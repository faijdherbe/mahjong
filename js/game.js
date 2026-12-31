// The game engine: a pure state machine for both rule sets.
//
// newGame() makes a state. legal(state, seat) lists what a seat can do now.
// act(state, seat, action) returns the next state; it never changes its input.
// view(state, seat) is what one seat may see. Seat -1 is the host: it ends a
// claim window ({t: 'resolve'}) and starts the next round ({t: 'next'}).

import {counts, decompose, threePairs, fullSet, shuffle, sortKinds, nextInSuit, rand} from './tiles.js'
import * as sharecafe from './rules/sharecafe.js'
import * as taipa from './rules/taipa.js'

export const RULES = {sharecafe, taipa}
const EVENTS_MAX = 30

export function newGame({rules = 'sharecafe', opts = {}, seats, seed = Date.now()}) {
  const R = RULES[rules]
  const n = seats.length
  if (n < R.players[0] || n > R.players[1]) throw new Error(`${rules} needs ${R.players.join('-')} players`)
  const s = {
    v: 1,
    rules,
    opts: {...R.defaults, ...opts},
    rng: {seed: seed | 0},
    n,
    seats: seats.map(x => ({name: x.name, bot: x.bot ?? null})),
    score: new Array(n).fill(rules === 'sharecafe' ? opts.startChips ?? R.defaults.startChips : 0),
    roundNo: 0,
    events: [],
    seq: 0,
    phase: 'turn',
    result: null,
    ready: []
  }
  s.dealer = Math.floor(rand(s.rng) * n)
  if (rules === 'sharecafe') s.dealerMoves = 0
  else s.removed = new Array(9).fill(0)
  startRound(s)
  return s
}

const R = s => RULES[s.rules]
const C = s => RULES[s.rules].config
const clone = s => structuredClone(s)
const r = s => s.round

function emit(s, e) {
  s.events.push({n: ++s.seq, ...e})
  if (s.events.length > EVENTS_MAX) s.events.splice(0, s.events.length - EVENTS_MAX)
}

// ---------- setup ----------

function startRound(s) {
  s.roundNo++
  const pool = fullSet()
  if (s.removed) for (let k = 0; k < 9; k++) for (let i = 0; i < s.removed[k]; i++) pool.splice(pool.indexOf(k), 1)
  shuffle(pool, s.rng)
  const n = s.n
  const round = {
    wall: [],
    dead: null,
    doraInd: [],
    dora: null,
    hands: Array.from({length: n}, () => []),
    drawn: null,
    melds: Array.from({length: n}, () => []),
    discards: Array.from({length: n}, () => []),
    riichi: new Array(n).fill(null),
    done: new Array(n).fill(false),
    wins: [],
    calls: 0,
    kans: 0,
    turn: s.dealer,
    afterCall: false,
    rinshan: false,
    claim: null
  }
  s.round = round
  if (C(s).wall) {
    // Two stacks away from one end make the dead wall: [indicator, kan
    // indicator, ura below 1, ura below 2]. Players take from the other end.
    round.dead = pool.splice(pool.length - 4, 4)
    round.doraInd = [round.dead[0]]
  } else {
    round.dora = pool.pop()
  }
  for (let i = 0; i < 5; i++) for (let p = 0; p < n; p++) round.hands[(s.dealer + p) % n].push(pool.shift())
  round.wall = pool
  round.hands = round.hands.map(sortKinds)
  s.phase = 'turn'
  s.result = null
  s.ready = []
  emit(s, {t: 'round', no: s.roundNo, dealer: s.dealer})
  draw(s, s.dealer)
}

// Minimum tiles to start a set: 5 per player, the dora tile and one draw.
export const canDeal = s => fullSet().length - (s.removed?.reduce((a, b) => a + b, 0) ?? 0) >= s.n * 5 + 2

function draw(s, seat, fromEnd = false) {
  const rd = r(s)
  if (!rd.wall.length) return exhaust(s)
  const k = fromEnd ? rd.wall.pop() : rd.wall.shift()
  rd.hands[seat].push(k)
  rd.hands[seat] = sortKinds(rd.hands[seat])
  rd.drawn = k
  rd.turn = seat
  rd.afterCall = false
  rd.rinshan = fromEnd
  s.phase = 'turn'
  emit(s, {t: 'draw', seat})
}

// ---------- hand analysis ----------

function setsOf(melds) {
  return melds.map(m => ({
    type: m.type === 'kan' ? 'quad' : m.type === 'pon' ? 'tri' : 'seq',
    kinds: m.kinds,
    open: m.open,
    hidden: !m.open
  }))
}

// All complete shapes of a hand: {sets, pairs}. `hand` holds the closed tiles.
export function shapes(rules, hand, melds) {
  const need = 2 - melds.length
  const out = []
  if (need < 0) return out
  const c = counts(hand)
  for (const d of decompose(c, need)) out.push({sets: [...setsOf(melds), ...d.map(x => ({...x, hidden: true}))], pairs: null})
  if (RULES[rules].config.threePairs && !melds.length) {
    const p = threePairs(c)
    if (p) out.push({sets: [], pairs: p})
  }
  return out
}

// Kinds that would complete the hand (shape only, no yaku check).
export function waits(rules, hand, melds) {
  const used = counts([...hand, ...melds.flatMap(m => m.kinds)])
  const out = []
  for (let k = 0; k < 9; k++) {
    if (used[k] >= 4) continue
    if (shapes(rules, [...hand, k], melds).length) out.push(k)
  }
  return out
}

const isClosed = melds => melds.every(m => !m.open)

// Score a win for `seat` with the tiles in hand (winning tile included).
export function evaluate(s, seat, how, winTile) {
  const rd = r(s)
  const hand = rd.hands[seat]
  const melds = rd.melds[seat]
  const all = [...hand, ...melds.flatMap(m => m.kinds)]
  const firstDraw = rd.calls === 0 && rd.discards[seat].length === 0
  const w = {
    how,
    allKinds: all,
    closed: isClosed(melds),
    riichi: rd.riichi[seat],
    rinshan: how === 'tsumo' && rd.rinshan,
    lastTile: rd.wall.length === 0,
    firstDraw,
    firstTurn: firstDraw,
    first: rd.wins.length === 0,
    dealer: seat === s.dealer,
    doraInd: rd.doraInd,
    uraInd: rd.dead ? [rd.dead[2], ...(rd.kans ? [rd.dead[3]] : [])] : [],
    dora: rd.dora
  }
  let best = null
  for (const sh of shapes(s.rules, hand, melds)) {
    // A triplet completed by ron is not hidden.
    const sets = sh.sets.map(x => (how === 'ron' && x.hidden && x.type === 'tri' && x.kinds[0] === winTile ? {...x, hidden: false} : x))
    const sc = R(s).scoreShape(sets, sh.pairs, w)
    if (sc && (!best || sc.total > best.total)) best = {...sc, sets: sh.sets, pairs: sh.pairs}
  }
  return best
}

const furiten = (s, seat) => {
  const rd = r(s)
  const ws = waits(s.rules, rd.hands[seat], rd.melds[seat])
  return rd.discards[seat].some(d => ws.includes(d.k))
}

// Seats still playing this round, in turn order after `from`.
function after(s, from) {
  const out = []
  for (let i = 1; i < s.n; i++) {
    const p = (from + i) % s.n
    if (!r(s).done[p]) out.push(p)
  }
  return out
}

const nextSeat = (s, from) => after(s, from)[0] ?? from

// ---------- legal actions ----------

// The calls a seat may choose from, or null when it is not asked. With
// `askAll` every human is asked, also with nothing to call: the wait then does
// not show who can call.
function asked(s, seat) {
  const rd = r(s)
  const opts = rd.claim.options[seat]
  if (opts) return opts
  return s.askAll && after(s, rd.claim.seat).includes(seat) && !s.seats[seat].bot ? [] : null
}

export function legal(s, seat) {
  if (s.phase === 'over') return []
  if (s.phase === 'result') return seat === -1 || !s.ready[seat] ? [{t: 'next'}] : []
  const rd = r(s)
  if (s.phase === 'claim') {
    if (seat === -1) return [{t: 'resolve'}]
    const opts = asked(s, seat)
    if (!opts || rd.claim.answers[seat]) return []
    return [...opts, {t: 'pass'}]
  }
  if (seat !== rd.turn || rd.done[seat]) return []
  const hand = rd.hands[seat]
  const melds = rd.melds[seat]
  const out = []
  const locked = rd.riichi[seat] && (C(s).riichiLocks || s.opts.riichiLocks)
  if (!rd.afterCall && evaluate(s, seat, 'tsumo', rd.drawn)) out.push({t: 'tsumo'})
  if (!rd.afterCall && !locked && rd.wall.length + (C(s).kanDraw ? 0 : 1) > 0) {
    const c = counts(hand)
    for (let k = 0; k < 9; k++) {
      const ankan = c[k] === 4
      const added = c[k] >= 1 && melds.some(m => m.type === 'pon' && m.kinds[0] === k)
      if (!ankan && !added) continue
      // Without a kan draw the hand must keep tiles to build its last set.
      if (!C(s).kanDraw && hand.length - (ankan ? 4 : 1) < 1) continue
      out.push({t: 'kan', k})
    }
  }
  const kinds = [...new Set(hand)]
  const discards = locked ? [rd.drawn] : kinds
  const canRiichi = !rd.riichi[seat] && (!C(s).riichiClosedOnly || isClosed(melds)) && rd.wall.length > 0
  for (const k of discards) {
    out.push({t: 'discard', k})
    if (canRiichi) {
      const rest = hand.slice()
      rest.splice(rest.indexOf(k), 1)
      if (waits(s.rules, rest, melds).length) out.push({t: 'discard', k, riichi: true})
    }
  }
  return out
}

// ---------- actions ----------

export function act(state, seat, a) {
  const ok = legal(state, seat).some(x => same(x, a))
  if (!ok) throw new Error(`Not allowed: ${JSON.stringify(a)}`)
  const s = clone(state)
  const fn = {discard, tsumo, kan, pass: answer, ron: answer, pon: answer, chii: answer, mkan: answer, resolve, next}[a.t]
  fn(s, seat, a)
  return s
}

function same(x, a) {
  if (x.t !== a.t) return false
  if (x.t === 'discard') return x.k === a.k && !!x.riichi === !!a.riichi
  if (x.t === 'kan') return x.k === a.k
  if (x.t === 'chii') return x.use.join() === a.use?.join()
  return true
}

function discard(s, seat, a) {
  const rd = r(s)
  const hand = rd.hands[seat]
  hand.splice(hand.indexOf(a.k), 1)
  const side = !!a.riichi
  if (side) {
    const double = C(s).riichiClosedOnly && rd.calls === 0 && rd.discards[seat].length === 0
    rd.riichi[seat] = {double, ippatsu: true, at: rd.discards[seat].length}
  } else if (rd.riichi[seat]?.ippatsu && rd.riichi[seat].at < rd.discards[seat].length) {
    // One go-around ends at your own next discard.
    rd.riichi[seat].ippatsu = false
  }
  rd.discards[seat].push({k: a.k, side, taken: false})
  rd.drawn = null
  rd.rinshan = false
  emit(s, {t: 'discard', seat, k: a.k, riichi: side})
  openClaim(s, seat, a.k)
}

function openClaim(s, seat, k) {
  const rd = r(s)
  const options = {}
  const left = after(s, seat)[0]
  for (const p of after(s, seat)) {
    const hand = rd.hands[p]
    const melds = rd.melds[p]
    const o = []
    const locked = rd.riichi[p] && (C(s).riichiLocks || s.opts.riichiLocks)
    // Check furiten first: the waits are those of the hand without this tile.
    const blocked = C(s).furiten && furiten(s, p)
    hand.push(k)
    const win = !blocked && evaluate(s, p, 'ron', k)
    hand.splice(hand.indexOf(k), 1)
    if (win) o.push({t: 'ron'})
    if (!locked && rd.wall.length > 0) {
      const c = counts(hand)
      // A call must leave at least one tile to discard (or, after a kan
      // without a draw, one tile to build on).
      if (c[k] >= 2 && hand.length > 2) o.push({t: 'pon'})
      if (c[k] >= 3 && hand.length > 3) o.push({t: 'mkan'})
      const chiiOk = s.n >= C(s).chiiMinPlayers && (!C(s).chiiFromLeftOnly || p === left)
      if (chiiOk && hand.length > 2) {
        const base = Math.floor(k / 3) * 3
        const use = [base, base + 1, base + 2].filter(x => x !== k)
        if (use.every(x => c[x] >= 1)) o.push({t: 'chii', use})
      }
    }
    if (o.length) options[p] = o
  }
  rd.claim = {seat, k, options, answers: {}}
  s.phase = 'claim'
}

function answer(s, seat, a) {
  r(s).claim.answers[seat] = a
}

// End the claim window: missing answers count as a pass.
function resolve(s) {
  const rd = r(s)
  const {seat: from, k, answers} = rd.claim
  const order = after(s, from)
  const rons = order.filter(p => answers[p]?.t === 'ron')
  rd.claim = null
  if (rons.length) {
    const winners = C(s).multiRon ? rons : rons.slice(0, 1)
    rd.discards[from][rd.discards[from].length - 1].taken = true
    for (const p of winners) rd.hands[p] = sortKinds([...rd.hands[p], k])
    return win(s, winners, 'ron', from, k)
  }
  const big = order.find(p => ['pon', 'mkan'].includes(answers[p]?.t))
  const chii = order.find(p => answers[p]?.t === 'chii')
  const p = big ?? chii
  if (p != null) return call(s, p, answers[p], from, k)
  if (!rd.wall.length) return exhaust(s)
  draw(s, nextSeat(s, from))
}

function call(s, seat, a, from, k) {
  const rd = r(s)
  const hand = rd.hands[seat]
  const take = a.t === 'chii' ? a.use : new Array(a.t === 'mkan' ? 3 : 2).fill(k)
  for (const x of take) hand.splice(hand.indexOf(x), 1)
  const type = a.t === 'chii' ? 'chii' : a.t === 'pon' ? 'pon' : 'kan'
  rd.melds[seat].push({type, kinds: sortKinds([...take, k]), open: true, from, k})
  rd.discards[from][rd.discards[from].length - 1].taken = true
  rd.calls++
  for (const ri of rd.riichi) if (ri) ri.ippatsu = false
  emit(s, {t: 'call', seat, call: type, k, from})
  rd.turn = seat
  rd.drawn = null
  if (type === 'kan') return afterKan(s, seat)
  rd.afterCall = true
  s.phase = 'turn'
}

function kan(s, seat, a) {
  const rd = r(s)
  const hand = rd.hands[seat]
  const pon = rd.melds[seat].find(m => m.type === 'pon' && m.kinds[0] === a.k)
  if (pon && hand.filter(x => x === a.k).length < 4) {
    hand.splice(hand.indexOf(a.k), 1)
    pon.type = 'kan'
    pon.kinds = [a.k, a.k, a.k, a.k]
  } else {
    for (let i = 0; i < 4; i++) hand.splice(hand.indexOf(a.k), 1)
    rd.melds[seat].push({type: 'kan', kinds: [a.k, a.k, a.k, a.k], open: false, from: null, k: a.k})
  }
  rd.calls++
  for (const ri of rd.riichi) if (ri) ri.ippatsu = false
  rd.drawn = null
  emit(s, {t: 'call', seat, call: 'kan', k: a.k, from: null})
  afterKan(s, seat)
}

function afterKan(s, seat) {
  const rd = r(s)
  rd.kans++
  if (C(s).secondKanAborts && rd.kans >= 2) return abort(s)
  if (C(s).kanDraw) {
    if (rd.dead && rd.doraInd.length < 2) rd.doraInd.push(rd.dead[1])
    return draw(s, seat, true)
  }
  // Original rules: no discard after a kan, the turn passes on.
  if (!rd.wall.length) return exhaust(s)
  draw(s, nextSeat(s, seat))
}

function tsumo(s, seat) {
  win(s, [seat], 'tsumo', null, r(s).drawn)
}

// ---------- wins and round ends ----------

function win(s, seats, how, from, k) {
  const rd = r(s)
  const results = []
  for (const p of seats) {
    const sc = evaluate(s, p, how, k)
    const res = {seat: p, how, from, k, hand: rd.hands[p].slice(), melds: structuredClone(rd.melds[p]), ...sc}
    rd.wins.push(res)
    rd.done[p] = true
    results.push(res)
    emit(s, {t: 'win', seat: p, how, from, k, total: sc.total})
  }
  if (C(s).winEndsRound) return endShare(s, results)
  // Original rules: the set goes on until all have won or the pile is empty.
  const left = rd.done.filter(x => !x).length
  if (left === 0 || (s.opts.lastStanding && left <= 1)) return endSet(s)
  if (how === 'ron') {
    if (!rd.wall.length) return endSet(s)
    return draw(s, nextSeat(s, from))
  }
  if (!rd.wall.length) return endSet(s)
  draw(s, nextSeat(s, seats[0]))
}

function exhaust(s) {
  if (C(s).winEndsRound) return endShare(s, [])
  endSet(s)
}

function abort(s) {
  emit(s, {t: 'abort'})
  endShare(s, [], 'kan')
}

// SHAREcafe: pay the winners, move the dealer marker.
function endShare(s, wins, reason = null) {
  const rd = r(s)
  const n = s.n
  const delta = new Array(n).fill(0)
  const all = [...Array(n).keys()]
  for (const w of wins) {
    if (w.how === 'ron') {
      delta[w.from] -= w.total
      delta[w.seat] += w.total
    } else {
      const pay = sharecafe.tsumoPay(w.total, w.seat, s.dealer, n, all)
      for (let p = 0; p < n; p++) delta[p] -= pay[p]
      delta[w.seat] += pay.reduce((a, b) => a + b, 0)
    }
  }
  for (let p = 0; p < n; p++) s.score[p] += delta[p]
  const dealerWon = wins.some(w => w.seat === s.dealer)
  s.result = {
    kind: wins.length ? 'win' : reason === 'kan' ? 'abort' : 'draw',
    wins,
    delta,
    hands: rd.hands.map(h => h.slice()),
    ura: wins.some(w => w.riichi) && rd.dead ? [rd.dead[2], ...(rd.kans ? [rd.dead[3]] : [])] : [],
    dealerStays: dealerWon
  }
  if (!dealerWon) {
    s.nextDealer = (s.dealer + 1) % n
    s.dealerMoves++
  } else s.nextDealer = s.dealer
  const bust = s.opts.endOnBust && s.score.some(x => x < 0)
  s.result.last = bust || s.dealerMoves >= s.opts.laps * n
  finishRound(s)
}

// Original: winners take their points as tiles; the pool shrinks.
function endSet(s) {
  const rd = r(s)
  const pool = new Array(9).fill(4).map((c, k) => c - s.removed[k])
  const delta = new Array(s.n).fill(0)
  const taken = []
  for (const w of rd.wins) {
    const tiles = taipa.takePoints(pool, w.total, s.opts.pointTiles)
    for (const k of tiles) {
      pool[k]--
      s.removed[k]++
    }
    delta[w.seat] += w.total
    taken.push({seat: w.seat, tiles})
  }
  for (let p = 0; p < s.n; p++) s.score[p] += delta[p]
  s.result = {kind: rd.wins.length ? 'win' : 'draw', wins: rd.wins, delta, taken, hands: rd.hands.map(h => h.slice())}
  s.nextDealer = (s.dealer + 1) % s.n
  s.result.last = s.roundNo >= s.opts.sets || !canDeal(s)
  finishRound(s)
}

function finishRound(s) {
  s.phase = 'result'
  s.ready = s.seats.map(x => !!x.bot)
  emit(s, {t: 'result', kind: s.result.kind})
}

function next(s, seat) {
  if (seat >= 0) s.ready[seat] = true
  if (seat !== -1 && !s.ready.every(Boolean)) return
  if (s.result.last) {
    s.phase = 'over'
    emit(s, {t: 'over'})
    return
  }
  s.dealer = s.nextDealer
  startRound(s)
}

// ---------- views ----------

// What one seat may see. Other hands become tile counts; the wall a count.
export function view(s, seat) {
  const rd = r(s)
  const v = {
    rules: s.rules,
    opts: s.opts,
    n: s.n,
    me: seat,
    seats: s.seats,
    score: s.score,
    dealer: s.dealer,
    roundNo: s.roundNo,
    dealerMoves: s.dealerMoves ?? null,
    removed: s.removed ?? null,
    phase: s.phase,
    events: s.events,
    seq: s.seq,
    ready: s.ready,
    result: s.result,
    round: {
      wall: rd.wall.length,
      doraInd: rd.doraInd,
      dora: rd.dora,
      hands: rd.hands.map((h, p) => (p === seat || rd.done[p] ? h : h.length)),
      drawn: rd.turn === seat ? rd.drawn : null,
      melds: rd.melds,
      discards: rd.discards,
      riichi: rd.riichi.map(x => !!x),
      done: rd.done,
      wins: rd.wins,
      turn: rd.turn,
      afterCall: rd.afterCall,
      claim: rd.claim && {seat: rd.claim.seat, k: rd.claim.k, mine: asked(s, seat), answered: !!rd.claim.answers[seat]}
    },
    legal: seat >= 0 ? legal(s, seat) : []
  }
  if (seat >= 0) v.waits = waits(s.rules, rd.hands[seat].length % 3 === 2 ? rd.hands[seat] : [], rd.melds[seat])
  return v
}

// Seats that still have to answer the open claim window.
export const pendingClaims = s =>
  s.phase === 'claim' ? [...s.seats.keys()].filter(p => asked(s, p) && !r(s).claim.answers[p]) : []

export {nextInSuit}
