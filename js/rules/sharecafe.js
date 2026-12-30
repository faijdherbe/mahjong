// SHAREcafe variant (provisional rules 251002/251003), as in the Quick
// Mahjong rulebook. Wall with dead wall, yaku required, riichi with furiten,
// payment in chips. The table choices of page 11 are the defaults here.

import {num, suit, nextInSuit} from '../tiles.js'

export const id = 'sharecafe'
export const players = [3, 4]

export const defaults = {
  startChips: 10,
  laps: 2, // 2 = hanchan, 1 = east only
  endOnBust: true
}

export const config = {
  wall: true,
  kanDraw: true, // a kan takes an extra tile and then discards
  secondKanAborts: true,
  riichiClosedOnly: true,
  riichiLocks: true,
  furiten: true,
  threePairs: true,
  needsYaku: true,
  chiiFromLeftOnly: true,
  chiiMinPlayers: 4,
  multiRon: true,
  winEndsRound: true
}

// The yaku names are keys for the translations.
export const YAKU = {
  riichi: 1, double: 2, ippatsu: 1, tsumo: 1, rinshan: 1, haitei: 1, houtei: 1,
  tenhou: 5, chiihou: 5, pinfu: 1, santoitsu: 1, tanyao: 1, iikantsu: 1,
  toitoi: 2, ankou: 2, doukou: 2, chinitsu: 3, chinroutou: 3
}

// Score one shape. `sets` are {type: 'tri'|'seq'|'quad', kinds, open, hidden}.
// `w` describes the win. Returns {items, yaku, total}.
export function scoreShape(sets, pairs, w) {
  const items = []
  const add = (key, pts) => items.push({key, pts})
  const all = w.allKinds
  const closed = w.closed

  if (w.riichi) add(w.riichi.double ? 'double' : 'riichi', w.riichi.double ? 2 : 1)
  if (w.riichi?.ippatsu) add('ippatsu', 1)
  if (closed && w.how === 'tsumo') add('tsumo', 1)
  if (w.rinshan) add('rinshan', 1)
  if (w.how === 'tsumo' && w.lastTile) add('haitei', 1)
  if (w.how === 'ron' && w.lastTile) add('houtei', 1)
  if (w.firstDraw && w.how === 'tsumo') add(w.dealer ? 'tenhou' : 'chiihou', 5)

  if (pairs) {
    add('santoitsu', 1)
  } else {
    const tris = sets.filter(s => s.type !== 'seq')
    if (closed && sets.every(s => s.type === 'seq')) add('pinfu', 1)
    if (sets.some(s => s.type === 'quad')) add('iikantsu', 1)
    if (tris.length === 2) {
      add('toitoi', closed ? 2 : 1)
      if (tris.every(s => s.hidden) && w.how === 'tsumo') add('ankou', 2)
      if (num(tris[0].kinds[0]) === num(tris[1].kinds[0])) add('doukou', 2)
    }
  }
  if (all.every(k => num(k) !== 1)) add('tanyao', 1)
  if (all.every(k => suit(k) === suit(all[0]))) add('chinitsu', 3)
  if (all.every(k => num(k) === 1)) add('chinroutou', 3)

  const yaku = items.reduce((a, b) => a + b.pts, 0)
  if (!yaku) return null
  const doraOf = list => list.reduce((n, ind) => n + all.filter(k => k === nextInSuit(ind)).length, 0)
  const dora = doraOf(w.doraInd)
  if (dora) items.push({key: 'dora', pts: dora})
  const ura = w.riichi ? doraOf(w.uraInd) : 0
  if (ura) items.push({key: 'ura', pts: ura})
  return {items, yaku, total: yaku + dora + ura}
}

// Tsumo payments from the table on page 12, as a formula.
// Returns the amount each seat pays (index = seat), 0 for the winner.
export function tsumoPay(points, winner, dealer, n, active) {
  const pay = new Array(n).fill(0)
  const others = active.filter(s => s !== winner)
  if (winner === dealer) {
    const each = Math.ceil(points / others.length)
    for (const s of others) pay[s] = each
  } else {
    const each = Math.floor(points / others.length)
    for (const s of others) pay[s] = each
    pay[dealer] = points - each * (others.length - 1)
  }
  return pay
}
