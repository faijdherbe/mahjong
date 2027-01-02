// Rule tests and a random self-play check. Run: node test/run.mjs
import {kinds, counts, decompose, code} from '../js/tiles.js'
import {arrange, moveTile} from '../js/hand.js'
import * as G from '../js/game.js'
import * as sc from '../js/rules/sharecafe.js'
import * as tp from '../js/rules/taipa.js'

let fails = 0
const ok = (cond, msg) => {
  if (!cond) fails++
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`)
}
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} → ${JSON.stringify(a)}`)

// ---------- shapes ----------
eq(decompose(counts(kinds('m1 m2 m3 p1 p1 p1')), 2).length, 1, 'sequence + triplet')
eq(decompose(counts(kinds('m1 m1 m2 m2 m3 m3')), 2).length, 1, 'two sequences')
eq(G.shapes('sharecafe', kinds('m1 m1 m2 m2 m3 m3'), []).length, 2, 'two sequences or three pairs')
eq(G.shapes('taipa', kinds('m1 m1 m2 m2 m3 m3'), []).length, 1, 'no three pairs in the original')
eq(G.waits('sharecafe', kinds('m1 m2 p2 p2 p2'), []).map(code), ['m3'], 'wait for m3')
eq(G.waits('sharecafe', kinds('m1 m1 p2 p2 s3'), []).map(code), ['s3'], 'three pairs wait')

// ---------- scoring with a built state ----------
function table(rules, n, patch) {
  const s = G.newGame({rules, seats: Array.from({length: n}, (_, i) => ({name: 'P' + i})), seed: 1})
  Object.assign(s.round, patch(s))
  return s
}
const items = res => res && Object.fromEntries(res.items.map(i => [i.key, i.pts]))

// Page 9: closed tsumo with all ones, two hidden triplets of the same number.
let s = table('sharecafe', 4, s => ({
  hands: [kinds('m1 m1 m1 p1 p1 p1'), [], [], []], melds: [[], [], [], []], doraInd: [kinds('s3')[0]],
  discards: [[{k: 4}], [], [], []], calls: 1, wall: new Array(5).fill(8)
}))
let res = G.evaluate(s, 0, 'tsumo', kinds('p1')[0])
eq([res?.total, items(res)], [10, {tsumo: 1, toitoi: 2, ankou: 2, doukou: 2, chinroutou: 3}], 'p.9 example: 10 points')

// Page 10, example 1: riichi, closed tsumo, two sequences, a dora and an ura dora.
s = table('sharecafe', 4, s => ({
  hands: [kinds('m1 m2 m3 p1 p2 p3'), [], [], []], melds: [[], [], [], []],
  doraInd: [kinds('m1')[0]], dead: kinds('m1 s1 p2 s1'), riichi: [{double: false, ippatsu: false}, null, null, null],
  discards: [[{k: 8}, {k: 8}], [], [], []], calls: 1, wall: new Array(5).fill(8)
}))
res = G.evaluate(s, 0, 'tsumo', kinds('p3')[0])
eq([res?.total, items(res)], [5, {riichi: 1, tsumo: 1, pinfu: 1, dora: 1, ura: 1}], 'p.10 example 1: 5 points')

// Page 10, example 2: open pon of 3 bamboo, ron on 2 characters.
s = table('sharecafe', 4, s => ({
  hands: [kinds('m2 m2 m2'), [], [], []], melds: [[{type: 'pon', kinds: kinds('s3 s3 s3'), open: true}], [], [], []],
  doraInd: [kinds('p3')[0]], discards: [[{k: 0}], [], [], []], calls: 1, wall: new Array(5).fill(8)
}))
res = G.evaluate(s, 0, 'ron', kinds('m2')[0])
eq([res?.total, items(res)], [2, {toitoi: 1, tanyao: 1}], 'p.10 example 2: 2 points')

// Page 10, example 3: open hand without yaku cannot win.
s = table('sharecafe', 4, s => ({
  hands: [kinds('m1 m2 m3'), [], [], []], melds: [[{type: 'chii', kinds: kinds('p1 p2 p3'), open: true}], [], [], []],
  doraInd: [kinds('s3')[0]], discards: [[{k: 8}], [], [], []], calls: 1, wall: new Array(5).fill(8)
}))
eq(G.evaluate(s, 0, 'ron', kinds('m3')[0]), null, 'p.10 example 3: no yaku, no win')

// Payment table, page 12.
const row = (n, pts) => {
  const dealerWins = sc.tsumoPay(pts, 0, 0, n, [...Array(n).keys()])[1]
  const other = sc.tsumoPay(pts, 1, 0, n, [...Array(n).keys()])
  return [dealerWins, other[2], other[0]]
}
eq([1, 2, 3, 4, 5, 6, 7, 8].map(p => row(4, p)), [[1, 0, 1], [1, 0, 2], [1, 1, 1], [2, 1, 2], [2, 1, 3], [2, 2, 2], [3, 2, 3], [3, 2, 4]], '4 players table')
eq([1, 2, 3, 4, 5, 6, 7, 8].map(p => row(3, p)), [[1, 0, 1], [1, 1, 1], [2, 1, 2], [2, 2, 2], [3, 2, 3], [3, 3, 3], [4, 3, 4], [4, 4, 4]], '3 players table')

// Original, example 1: two pons, reach, three dora = 8.
s = table('taipa', 4, s => ({
  hands: [kinds('p1 p1 p1 s2 s2 s2'), [], [], []], melds: [[], [], [], []], dora: kinds('p1')[0],
  riichi: [{}, null, null, null], discards: [[{k: 5}, {k: 4}, {k: 2, side: true}], [], [], []], calls: 0,
  wins: [{seat: 1}]
}))
res = G.evaluate(s, 0, 'tsumo', kinds('s2')[0])
eq(res?.total, 8, 'original example 1: 8 points')

// Original, example 2: two pons, one suit, three dora, first turn = 13.
s = table('taipa', 4, s => ({
  hands: [kinds('p1 p1 p1 p2 p2 p2'), [], [], []], melds: [[], [], [], []], dora: kinds('p1')[0],
  discards: [[], [], [], []], calls: 0, wins: []
}))
res = G.evaluate(s, 0, 'tsumo', kinds('p2')[0])
eq([res?.total, items(res)], [13, {pon: 2, zen: 1, byun3: 5, dora: 3}], 'original example 2: 13 points')
ok(JSON.stringify(res.items.filter(i => i.key === 'pon').length) === '2', 'two pons counted')

// Kanzen replaces kan and zen.
s = table('taipa', 4, s => ({
  hands: [kinds('m1 m2 m3'), [], [], []], melds: [[{type: 'kan', kinds: kinds('m3 m3 m3 m3'), open: false}], [], [], []],
  dora: kinds('s1')[0], discards: [[{k: 5}], [], [], []], calls: 1, wins: [{seat: 2}]
}))
eq(items(G.evaluate(s, 0, 'tsumo', 0)), {chi: 1, kanzen: 5}, 'kanzen')

eq(tp.takePoints([4, 4, 4, 4, 4, 4, 4, 4, 4], 8).map(code), ['m3', 'm3', 'm2'], 'take 8 points, fewest tiles')
eq(tp.takePoints([0, 0, 1, 4, 4, 4, 4, 4, 4], 4).map(code), ['m3', 'p1'], 'characters run out, then dots')

// ---------- claim window without a time limit (askAll) ----------
const throws = fn => {
  try {
    fn()
    return false
  } catch {
    return true
  }
}
// Seat 0 discards m1. Seat 1 can pon, seat 2 has nothing, seat 3 waits on m1.
const window0 = (rules, patch = {}) => {
  const st = table(rules, 4, () => ({
    hands: [kinds('m1 s1 s2 s3 p1 p3'), kinds('m1 m1 p1 p2 s3'), kinds('p1 p1 p2 s1 s3'), kinds('m2 m3 p1 p2 p3')],
    melds: [[], [], [], []], discards: [[], [], [], []], wall: new Array(6).fill(8), dora: 5, doraInd: [5],
    turn: 0, drawn: 0, ...patch.round
  }))
  return G.act({...st, askAll: true, ...patch.state}, 0, {t: 'discard', k: 0})
}
const PASS = {t: 'pass'}
for (const rules of ['sharecafe', 'taipa']) {
  let w = window0(rules)
  eq(G.pendingClaims(w), [1, 2, 3], `${rules}: every other human is asked`)
  eq([G.legal(w, 2), G.view(w, 2).round.claim.mine], [[PASS], []], `${rules}: a seat with no call can only pass`)
  ok(G.legal(w, 1).some(a => a.t === 'pon'), `${rules}: a seat with a call still has it`)
  ok(throws(() => G.act(w, 0, PASS)), `${rules}: the discarder is not asked`)
  const others = [0, 1, 3].map(p => JSON.stringify(G.view(w, p)))
  w = G.act(w, 2, PASS)
  ok([0, 1, 3].every((p, i) => JSON.stringify(G.view(w, p)) === others[i]), `${rules}: other views do not show an answer`)
  ok(throws(() => G.act(w, 2, PASS)), `${rules}: a seat passes once`)
  eq(G.pendingClaims(w), [1, 3], `${rules}: the others are still pending`)
  const timed = window0(rules, {state: {askAll: false}})
  ok(!G.pendingClaims(timed).includes(2) && G.view(timed, 2).round.claim.mine === null, `${rules}: with a time limit only seats with a call are asked`)
  // Bots are asked only when they have a call.
  const bots = {...w, seats: w.seats.map((x, i) => (i === 2 || i === 1 ? {...x, bot: 'easy'} : x))}
  eq(G.pendingClaims({...bots, round: {...bots.round, claim: {...bots.round.claim, answers: {}}}}), [1, 3], `${rules}: a bot without a call is not asked`)
}
{
  const riichi = [null, null, null, {double: false, ippatsu: false, at: 0}]
  const locked = window0('sharecafe', {round: {riichi, hands: [kinds('m1 s1 s2 s3 p1 p3'), kinds('p1 p2 p2 s1 s3'), kinds('p1 p1 p2 s1 s3'), kinds('m1 m1 p1 p2 s3')]}})
  eq(G.legal(locked, 3), [PASS], 'riichi: a locked hand can only pass')
  const furiten = window0('sharecafe', {round: {discards: [[], [], [], [{k: 0}]]}})
  ok(G.pendingClaims(G.act(furiten, 3, PASS)).join() === '1,2', 'furiten: asked, and can pass')
  const won = window0('taipa', {round: {done: [false, false, true, false], wins: [{seat: 2}]}})
  eq(G.pendingClaims(won), [1, 3], 'original: a player who has won is not asked')
}

// ---------- furiten ----------
// Seat 0 waits on p3 only. Seat 1 discards p3.
const ronOffered = (rules, mine) => {
  const st = table(rules, 4, () => ({
    hands: [kinds('m1 m2 m3 p1 p2'), kinds('p3 s1 s2 s3 m1 m2'), kinds('s1 s2 s3 m1 m2'), kinds('s1 s2 s3 m1 m2')],
    melds: [[], [], [], []], discards: [kinds(mine).map(k => ({k})), [], [], []], calls: 1, wall: new Array(6).fill(8),
    dora: 5, doraInd: [5], turn: 1, drawn: 5
  }))
  return G.legal(G.act(st, 1, {t: 'discard', k: 5}), 0).some(a => a.t === 'ron')
}
ok(ronOffered('sharecafe', 's1'), 'furiten: ron when the wait is not among your discards')
ok(!ronOffered('sharecafe', 's1 p3'), 'furiten: no ron after you discarded your wait')
ok(ronOffered('taipa', 's1 p3'), 'original: no furiten')
s = table('sharecafe', 4, () => ({
  hands: [kinds('m1 m2 m3 p1 p2 p3'), [], [], []], melds: [[], [], [], []], discards: [kinds('p3').map(k => ({k})), [], [], []],
  calls: 1, wall: new Array(6).fill(8), doraInd: [5], turn: 0, drawn: 5
}))
ok(G.legal(s, 0).some(a => a.t === 'tsumo'), 'furiten: tsumo is still allowed')

// ---------- the order of a hand ----------
// A discard must leave the other hands as they are, also when they hold that kind.
for (const rules of ['sharecafe', 'taipa']) {
  s = table(rules, 4, () => ({
    hands: [kinds('m1 m3 p2 p3 s1 s2'), kinds('m2 m3 p1 s3 s3'), kinds('m3 m3 p1 p1 s1'), kinds('m1 m2 m3 m3 m3')],
    turn: 0, drawn: kinds('s2')[0], afterCall: false
  }))
  const before = s.round.hands.slice(1).map(h => h.map(code).join(' '))
  eq(G.act(s, 0, {t: 'discard', k: kinds('m3')[0]}).round.hands.slice(1).map(h => h.map(code).join(' ')), before, `${rules}: a discard keeps the order of the other hands`)
}

// The order on the player's own screen. Tiles are objects, so equal ones differ.
const show = o => o.row.map(x => code(x.k)).join(' ')
const arranged = (o, hand, opts = {}) => arrange(o, kinds(hand), {...opts, drawnKind: opts.drawn ? kinds(opts.drawn)[0] : null})
const handOf = str => ({row: kinds(str).map(k => ({k})), drawn: null})
let o = arranged(handOf(''), 's1 m2 m1 m2 p3', {drawn: 'm2'})
eq(show(o), 'm1 m2 p3 s1 m2', 'a new hand is sorted, with the drawn tile on the right')
ok(o.drawn === o.row[4], 'the drawn tile is marked')
const from = handOf('s3 m1 p2 m1 s3')
o = arranged(from, 'm1 m1 p2 s3 s3')
ok(o.row.every((x, i) => x === from.row[i]), 'manual: the same hand keeps every tile in place')
o = arranged(from, 'm1 m1 m1 p2 s3 s3', {drawn: 'm1'})
eq(show(o), 's3 m1 p2 m1 s3 m1', 'manual: a drawn tile comes in on the right')
ok(o.drawn === o.row[5], 'manual: the new one of three equal tiles is the drawn tile')
const moved = {row: moveTile(o.row, o.drawn, 0), drawn: o.drawn}
eq(show(moved), 'm1 s3 m1 p2 m1 s3', 'manual: move a tile')
ok(arranged(moved, 'm1 m1 m1 p2 s3 s3', {drawn: 'm1'}).drawn === moved.row[0], 'manual: the drawn tile stays marked after a move')
for (const i of [0, 2, 4]) {
  const x = arranged(moved, 'm1 m1 p2 s3 s3', {gone: moved.row[i]})
  ok(x.row.length === 5 && x.row.every((y, j) => y === moved.row[j < i ? j : j + 1]) && x.drawn === null, `manual: the chosen one of three equal tiles goes (${i})`)
}
ok(arranged(moved, 'm1 m1 m1 p2 s3 s3', {drawn: 'm1', gone: moved.row[2]}).row.includes(moved.row[2]), 'manual: a discard that is not done yet takes nothing away')
eq(show(arranged(from, 'm1 p2 m1')), 'm1 p2 m1', 'manual: a call takes tiles, the rest keeps its order')
eq(show(arranged(from, 'm1 p2 p1 m2 m1')), 'm1 p2 m1 m2 p1', 'manual: more than one new tile, after missed views')
eq(show(arranged(moved, 'm1 m1 m1 p2 s3 s3', {drawn: 'm1', auto: true})), 'm1 m1 p2 s3 s3 m1', 'automatic: sorted, the drawn tile apart')
eq(show(arranged(moved, 'm1 m1 m1 p2 s3 s3', {auto: true})), 'm1 m1 m1 p2 s3 s3', 'automatic: sorted after the discard')
eq([-3, 9].map(to => show({row: moveTile(from.row, from.row[2], to)})), ['p2 s3 m1 m1 s3', 's3 m1 m1 s3 p2'], 'a move stops at the ends')

// ---------- random self-play ----------
function play(rules, n, seed) {
  let st = G.newGame({rules, seats: Array.from({length: n}, (_, i) => ({name: 'P' + i})), seed})
  let rnd = seed
  const pick = list => list[(rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) % list.length]
  let steps = 0
  while (st.phase !== 'over' && steps++ < 5000) {
    if (st.phase === 'claim') {
      for (const p of G.pendingClaims(st)) {
        const l = G.legal(st, p)
        st = G.act(st, p, l.find(a => a.t === 'ron') ?? pick(l))
      }
      st = G.act(st, -1, {t: 'resolve'})
    } else if (st.phase === 'result') {
      st = G.act(st, -1, {t: 'next'})
    } else {
      const l = G.legal(st, st.round.turn)
      if (!l.length) throw new Error('no legal action ' + JSON.stringify(st.round))
      st = G.act(st, st.round.turn, l.find(a => a.t === 'tsumo') ?? pick(l))
    }
    const rd = st.round
    const total = rd.wall.length + (rd.dead?.length ?? 0) + (rd.dora != null ? 1 : 0) +
      rd.hands.flat().length + rd.melds.flat().reduce((a, m) => a + m.kinds.length, 0) +
      rd.discards.flat().filter(d => !d.taken).length
    const removed = st.removed?.reduce((a, b) => a + b, 0) ?? 0
    if (st.phase !== 'result' && st.phase !== 'over' && total !== 36 - removed) throw new Error(`tiles ${total} != ${36 - removed}`)
  }
  return {st, steps}
}
for (const [rules, n] of [['sharecafe', 3], ['sharecafe', 4], ['taipa', 2], ['taipa', 3], ['taipa', 4]]) {
  let games = 0, wins = 0, rounds = 0
  try {
    for (let seed = 1; seed <= 40; seed++) {
      const {st} = play(rules, n, seed)
      if (st.phase !== 'over') throw new Error('game did not end')
      games++
      rounds += st.roundNo
      wins += st.events.filter(e => e.t === 'win').length
    }
    ok(true, `${rules} ${n}p: ${games} games, ${rounds} rounds`)
  } catch (e) {
    ok(false, `${rules} ${n}p: ${e.stack}`)
  }
}

console.log(fails ? `${fails} failed` : 'all passed')
process.exit(fails ? 1 : 0)
