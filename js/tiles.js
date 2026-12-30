// Tiles, hand shapes and a seeded random generator. Pure functions only.
//
// A tile kind is 0..8: suit = kind / 3 (0 characters, 1 dots, 2 bamboo),
// number = kind % 3 + 1. The set has 4 copies of each kind.

export const KINDS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
export const COPIES = 4
export const suit = k => Math.floor(k / 3)
export const num = k => (k % 3) + 1
export const code = k => 'mps'[suit(k)] + num(k)
export const kindOf = c => 'mps'.indexOf(c[0]) * 3 + Number(c[1]) - 1
export const kinds = s => s.trim().split(/\s+/).filter(Boolean).map(kindOf)

// The dora after an indicator: next number in the same suit, 3 wraps to 1.
export const nextInSuit = k => suit(k) * 3 + (num(k) % 3)

export function counts(list) {
  const c = new Array(9).fill(0)
  for (const k of list) c[k]++
  return c
}

export const fullSet = () => KINDS.flatMap(k => new Array(COPIES).fill(k))

// Every set of 3: a triplet of each kind and the 1-2-3 sequence of each suit.
export const SETS = [
  ...KINDS.map(k => ({type: 'tri', kinds: [k, k, k]})),
  ...[0, 1, 2].map(s => ({type: 'seq', kinds: [s * 3, s * 3 + 1, s * 3 + 2]}))
]

// All ways to split the tiles in `c` (counts) into exactly `m` sets.
export function decompose(c, m) {
  const out = []
  const total = c.reduce((a, b) => a + b, 0)
  if (total !== m * 3) return out
  const walk = (start, picked) => {
    if (picked.length === m) {
      out.push(picked.slice())
      return
    }
    for (let i = start; i < SETS.length; i++) {
      const s = SETS[i]
      if (!s.kinds.every(k => c[k] >= s.kinds.filter(x => x === k).length)) continue
      for (const k of s.kinds) c[k]--
      picked.push(s)
      walk(i, picked)
      picked.pop()
      for (const k of s.kinds) c[k]++
    }
  }
  walk(0, [])
  return out
}

// Three different pairs, as kinds, or null.
export function threePairs(c) {
  const pairs = KINDS.filter(k => c[k] === 2)
  return pairs.length === 3 && c.reduce((a, b) => a + b, 0) === 6 ? pairs : null
}

// Seeded PRNG (mulberry32). The state is a plain number so it can be saved.
export function rand(state) {
  let t = (state.seed = (state.seed + 0x6d2b79f5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export function shuffle(list, state) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand(state) * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export const sortKinds = list => list.slice().sort((a, b) => a - b)
