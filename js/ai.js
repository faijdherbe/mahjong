// AI players. A bot sees only its own view: its hand and the open table.
//
// With 9 tile kinds and 5 tiles in hand, a bot can list every complete hand
// it could still make. Each target hand is worth its points, weighted by the
// chance to draw the missing tiles from the tiles it cannot see.

import {counts, SETS, KINDS, nextInSuit, num, suit} from './tiles.js'
import {RULES} from './game.js'

export const LEVELS = {
  // callMargin: how much better a call must look. The original rules reward
  // speed, so there bots call more (measured with test/bots.mjs).
  easy: {noise: 0.35, defend: false, breadth: false, callMargin: 0, taipaCallMargin: 0},
  normal: {noise: 0.08, defend: true, breadth: true, callMargin: 0.15, taipaCallMargin: -0.1},
  strong: {noise: 0, defend: true, breadth: true, callMargin: 0.05, taipaCallMargin: -0.3}
}

// Tiles this seat cannot see, per kind.
export function unseen(v) {
  const rd = v.round
  const seen = counts([
    ...rd.hands[v.me],
    ...rd.melds.flat().flatMap(m => m.kinds),
    ...rd.discards.flat().filter(d => !d.taken).map(d => d.k),
    ...rd.doraInd,
    ...(rd.dora != null ? [rd.dora] : []),
    ...rd.hands.flatMap((h, p) => (p !== v.me && Array.isArray(h) ? h : []))
  ])
  return KINDS.map(k => Math.max(0, 4 - (v.removed?.[k] ?? 0) - seen[k]))
}

const setKinds = m => ({type: m.type === 'kan' ? 'quad' : m.type === 'pon' ? 'tri' : 'seq', kinds: m.kinds, open: m.open, hidden: !m.open})

// Expected value of a waiting hand (closed tiles between turns).
function handValue(v, hand, melds, cfg, avail) {
  const R = RULES[v.rules]
  const need = 2 - melds.length
  if (need < 0) return 0
  const h = counts(hand)
  const meldKinds = counts(melds.flatMap(m => m.kinds))
  const U = Math.max(1, avail.reduce((a, b) => a + b, 0))
  const active = v.round.done.filter(x => !x).length || 1
  const D = Math.max(1, Math.floor(v.round.wall / active))
  const closed = melds.every(m => !m.open)
  const base = {
    how: 'tsumo',
    closed,
    riichi: closed && R.config.riichiClosedOnly ? {double: false, ippatsu: false} : null,
    doraInd: v.round.doraInd,
    uraInd: [],
    dora: v.round.dora,
    first: !v.round.wins.length,
    dealer: v.me === v.dealer
  }
  let total = 0
  let best = 0
  const consider = (target, sets, pairs) => {
    // target: counts of the closed tiles the hand needs.
    let d = 0
    let w = 1
    for (let k = 0; k < 9; k++) {
      if (target[k] + meldKinds[k] > 4) return
      const miss = Math.max(0, target[k] - h[k])
      if (miss > avail[k]) return
      d += miss
      for (let i = 0; i < miss; i++) w *= (avail[k] - i) / U
    }
    // Only one tile can change per turn: the hand has 5 tiles and needs 6.
    if (d < 1) return
    let f = 1
    for (let i = 1; i <= d; i++) f *= D / i
    const p = Math.min(1, w * f)
    const all = []
    for (let k = 0; k < 9; k++) for (let i = 0; i < target[k]; i++) all.push(k)
    const sc = R.scoreShape([...melds.map(setKinds), ...sets], pairs, {...base, allKinds: [...all, ...melds.flatMap(m => m.kinds)]})
    if (!sc) return
    const val = p * sc.total
    total += val
    if (val > best) best = val
  }
  for (let i = 0; i < SETS.length; i++) {
    const seconds = need === 2 ? SETS.slice(i) : [null]
    for (const second of seconds) {
      const sets = second ? [SETS[i], second] : [SETS[i]]
      consider(counts(sets.flatMap(x => x.kinds)), sets.map(x => ({...x, hidden: true})), null)
    }
  }
  if (R.config.threePairs && !melds.length) {
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) {
      const t = new Array(9).fill(0)
      t[a] = t[b] = t[c] = 2
      consider(t, [], [a, b, c])
    }
  }
  return cfg.breadth ? total : best
}

// How dangerous a discard is when someone said riichi (0 safe .. 1 risky).
function danger(v, k, avail) {
  const rd = v.round
  let d = 0
  for (let p = 0; p < v.n; p++) {
    if (p === v.me || !rd.riichi[p] || rd.done[p]) continue
    if (RULES[v.rules].config.furiten && rd.discards[p].some(x => x.k === k)) continue
    d = Math.max(d, 0.4 + 0.15 * avail[k])
  }
  return d
}

const without = (hand, ks) => {
  const out = hand.slice()
  for (const k of ks) out.splice(out.indexOf(k), 1)
  return out
}

function bestDiscard(v, hand, melds, cfg, avail, options) {
  const threat = cfg.defend && v.round.riichi.some((x, p) => x && p !== v.me)
  let best = null
  for (const a of options) {
    let ev = handValue(v, without(hand, [a.k]), melds, cfg, avail)
    if (threat) ev -= danger(v, a.k, avail) * 2
    // Keep dora when it is a close call.
    ev -= isDora(v, a.k) * 0.01
    if (!best || ev > best.ev) best = {a, ev}
  }
  return best
}

const isDora = (v, k) => (v.round.doraInd.some(i => nextInSuit(i) === k) || v.round.dora === k ? 1 : 0)

export function decide(v, level = 'normal', rnd = Math.random) {
  const cfg = LEVELS[level] ?? LEVELS.normal
  const L = v.legal
  if (!L.length) return null
  const find = t => L.find(a => a.t === t)
  if (find('next')) return find('next')
  if (find('ron')) return find('ron')
  if (find('tsumo')) return find('tsumo')
  const avail = unseen(v)
  const rd = v.round
  const hand = rd.hands[v.me]
  const melds = rd.melds[v.me]

  if (v.phase === 'claim') {
    const k = rd.claim.k
    const now = handValue(v, hand, melds, cfg, avail)
    const margin = v.rules === 'taipa' ? cfg.taipaCallMargin : cfg.callMargin
    let best = {a: find('pass'), ev: now * (1 + margin) + 1e-9}
    for (const a of L) {
      if (a.t === 'pass') continue
      const use = a.t === 'chii' ? a.use : new Array(a.t === 'mkan' ? 3 : 2).fill(k)
      const type = a.t === 'chii' ? 'chii' : a.t === 'pon' ? 'pon' : 'kan'
      const meld = {type, kinds: [...use, k].sort(), open: true}
      const rest = without(hand, use)
      let ev
      if (type === 'kan' && !RULES[v.rules].config.kanDraw) ev = handValue(v, rest, [...melds, meld], cfg, avail)
      else {
        const opts = [...new Set(rest)].map(x => ({t: 'discard', k: x}))
        ev = opts.length ? bestDiscard(v, rest, [...melds, meld], cfg, avail, opts).ev : 0
      }
      // A second kan ends a SHAREcafe round.
      if (type === 'kan' && RULES[v.rules].config.secondKanAborts && rd.melds.flat().some(m => m.type === 'kan')) ev = -1
      if (cfg.noise && rnd() < cfg.noise) ev *= 0.5 + rnd()
      if (ev > best.ev) best = {a, ev}
    }
    return best.a
  }

  // Own turn: kan when it does not hurt.
  const kan = L.filter(a => a.t === 'kan')
  const anyKan = rd.melds.flat().some(m => m.type === 'kan')
  if (kan.length && !(RULES[v.rules].config.secondKanAborts && anyKan)) return kan[0]

  const discards = L.filter(a => a.t === 'discard' && !a.riichi)
  if (cfg.noise && rnd() < cfg.noise) {
    // Easy bots sometimes just throw a tile that looks lonely.
    const c = counts(hand)
    const lonely = discards.filter(a => c[a.k] === 1 && !hand.some(x => x !== a.k && suit(x) === suit(a.k) && Math.abs(num(x) - num(a.k)) === 1))
    const pool = lonely.length ? lonely : discards
    return pool[Math.floor(rnd() * pool.length)]
  }
  const best = bestDiscard(v, hand, melds, cfg, avail, discards)
  const riichi = L.find(a => a.t === 'discard' && a.riichi && a.k === best.a.k)
  return riichi ?? best.a
}
