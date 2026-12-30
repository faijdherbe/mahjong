// The original rules of Taipa Supremacy Mahjong (タイパ至上主義麻雀) by TRYBE,
// from the official rulebook pages. No wall and no yaku: two combinations
// win. Points are paid as character tiles, so the pool shrinks each set.

import {suit} from '../tiles.js'

export const id = 'taipa'
export const players = [2, 4]

export const defaults = {
  sets: 3,
  riichiLocks: false, // the press says you can change your hand after reach
  lastStanding: true, // a set ends when one player has not won yet
  pointTiles: 'high' // which tiles a winner takes: 'high' (fewest) or 'low'
}

export const config = {
  wall: false,
  kanDraw: false, // after a kan you do not discard and do not draw
  secondKanAborts: false,
  riichiClosedOnly: false,
  riichiLocks: false,
  furiten: false,
  threePairs: false,
  needsYaku: false,
  chiiFromLeftOnly: false,
  chiiMinPlayers: 2,
  multiRon: false,
  winEndsRound: false
}

export const POINTS = {pon: 2, chi: 1, kan: 3, reach: 1, byun: 1, zen: 1, dora: 1, kanzen: 5, byun3: 5}

export function scoreShape(sets, pairs, w) {
  if (pairs) return null
  const items = []
  const add = (key, pts) => items.push({key, pts})
  const all = w.allKinds
  const zen = all.every(k => suit(k) === suit(all[0]))
  const kan = sets.some(s => s.type === 'quad')
  for (const s of sets) {
    if (s.type === 'tri') add('pon', 2)
    if (s.type === 'seq') add('chi', 1)
    if (s.type === 'quad' && !zen) add('kan', 3)
  }
  if (kan && zen) add('kanzen', 5)
  else if (zen) add('zen', 1)
  if (w.riichi) add('reach', 1)
  if (w.firstTurn) add('byun3', 5)
  else if (w.first) add('byun', 1)
  const dora = all.filter(k => k === w.dora).length
  if (dora) add('dora', dora)
  return {items, yaku: 0, total: items.reduce((a, b) => a + b.pts, 0)}
}

// Take `points` worth of tiles from the pool: characters first, then dots,
// then bamboo. A tile is worth its number. Returns the kinds taken.
export function takePoints(pool, points, prefer = 'high') {
  const order = []
  for (const s of [0, 1, 2]) {
    const nums = prefer === 'low' ? [0, 1, 2] : [2, 1, 0]
    for (const i of nums) order.push(s * 3 + i)
  }
  // Exact sum with the fewest tiles where possible (small knapsack).
  const avail = order.flatMap(k => new Array(pool[k]).fill(k))
  let best = null
  const walk = (i, left, picked) => {
    if (left === 0) {
      if (!best || picked.length < best.length) best = picked.slice()
      return
    }
    if (i >= avail.length || left < 0 || (best && picked.length >= best.length)) return
    const k = avail[i]
    picked.push(k)
    walk(i + 1, left - ((k % 3) + 1), picked)
    picked.pop()
    let j = i + 1
    while (j < avail.length && avail[j] === k) j++
    walk(j, left, picked)
  }
  walk(0, points, [])
  if (!best) {
    // No exact sum: take tiles in order until the points are covered or the pool is empty.
    best = []
    let left = points
    for (const k of avail) {
      if (left <= 0) break
      best.push(k)
      left -= (k % 3) + 1
    }
  }
  return best
}
