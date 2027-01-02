// The order of the player's own hand on this device. Pure functions only.
//
// A hand is {row, drawn}: the tiles from left to right as objects {k}, so that
// two equal tiles are still two different ones, and the tile just drawn or null.

import {counts} from './tiles.js'

// Bring the hand in line with the kinds the table says we hold. Tiles we still
// have stay in place and new ones come in on the right. `gone` is the tile the
// player chose to discard: of equal tiles that one goes, otherwise the one
// furthest to the right. With `auto` the hand is sorted by suit and number, and
// the drawn tile stays apart on the right.
export function arrange({row, drawn}, kinds, {drawnKind = null, gone = null, auto = false} = {}) {
  const have = counts(kinds)
  const extra = counts(row.map(x => x.k)).map((c, k) => c - have[k])
  const out = new Set()
  for (const x of [gone, ...row.slice().reverse()]) {
    if (!row.includes(x) || out.has(x) || extra[x.k] <= 0) continue
    extra[x.k]--
    out.add(x)
  }
  const kept = row.filter(x => !out.has(x))
  const fresh = extra.flatMap((c, k) => new Array(Math.max(0, -c)).fill(k)).map(k => ({k}))
  let mark = null
  if (drawnKind != null) {
    mark = fresh.find(x => x.k === drawnKind)
    if (mark) fresh.push(...fresh.splice(fresh.indexOf(mark), 1))
    else mark = kept.includes(drawn) && drawn.k === drawnKind ? drawn : kept.slice().reverse().find(x => x.k === drawnKind) ?? null
  }
  const all = [...kept, ...fresh]
  if (auto) all.sort((a, b) => (a === mark) - (b === mark) || a.k - b.k)
  return {row: all, drawn: mark}
}

// The row with one tile moved to another index.
export function moveTile(row, tile, to) {
  const rest = row.filter(x => x !== tile)
  rest.splice(Math.max(0, Math.min(rest.length, to)), 0, tile)
  return rest
}
