// The Table runs a whole game with bots and its timers. Run: node test/table.mjs
import * as G from '../js/game.js'
import {decide} from '../js/ai.js'
import {Table} from '../js/table.js'
for (const [rules, n] of [['sharecafe', 4], ['taipa', 3]]) {
  const seats = Array.from({length: n}, (_, i) => ({name: 'B' + i, bot: ['easy', 'normal', 'strong'][i % 3]}))
  const tb = new Table({rules, seats, seed: 42, opts: rules === 'taipa' ? {sets: 2} : {laps: 1}, timing: {bot: 1, pause: 1, claim: 5}})
  const t0 = Date.now()
  await new Promise((resolve, reject) => {
    tb.addEventListener('change', () => tb.state.phase === 'over' && resolve())
    setTimeout(() => reject(new Error('timeout')), 120000)
  }).then(() => console.log(`PASS ${rules}: ${tb.state.roundNo} rounds in ${Date.now() - t0} ms, score ${tb.state.score}`),
    e => (console.log(`FAIL ${rules}: ${e.message} phase ${tb.state.phase}`), process.exitCode = 1))
  tb.stop()
}

// ---------- no time limit ----------
const ok = (cond, msg) => {
  if (!cond) process.exitCode = 1
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`)
}
const sleep = ms => new Promise(r => setTimeout(r, ms))
const PASS = {t: 'pass'}
const timing = {bot: 5, pause: 10, claim: 0}
const LONG = 80 // much longer than the pause
const claiming = tb => tb.state.round.claim?.seat === 0 // the window of opened()

// A table of humans (`bots`: seats of bots) just after seat 0 discards m1.
// Seat 1 can pon; seats 2 and 3 have no call.
async function opened(rules, {bots = [], t = timing} = {}) {
  const state = G.newGame({rules, seats: [0, 1, 2, 3].map(i => ({name: 'P' + i, bot: bots.includes(i) ? 'easy' : null})), seed: 1})
  Object.assign(state.round, {
    hands: [[0, 6, 7, 8, 3, 5], [0, 0, 3, 4, 8], [3, 3, 4, 6, 8], [3, 4, 4, 6, 8]], wall: [8, 8, 7, 7, 5, 5], turn: 0, drawn: 0
  })
  const tb = new Table({state, timing: t})
  await sleep(0)
  tb.act(0, {t: 'discard', k: 0})
  return tb
}

for (const rules of ['sharecafe', 'taipa']) {
  let tb = await opened(rules)
  await sleep(LONG)
  ok(claiming(tb) && tb.view(1).claimLeft === null, `${rules}: the window has no deadline`)
  ok(tb.act(2, PASS) && tb.act(1, PASS), `${rules}: the host takes a pass with and without a call`)
  await sleep(LONG)
  ok(claiming(tb), `${rules}: the window waits for the last player`)
  tb.act(3, PASS)
  await sleep(LONG)
  ok(!claiming(tb) && tb.state.round.turn === 1, `${rules}: the last pass closes the window`)
  tb.stop()

  tb = await opened(rules)
  tb.act(1, {t: 'pon'})
  tb.act(2, PASS)
  await sleep(LONG)
  ok(claiming(tb), `${rules}: a call also waits for the others`)
  tb.act(3, PASS)
  await sleep(LONG)
  ok(tb.state.round.melds[1].length === 1, `${rules}: the call goes through after the last answer`)
  tb.stop()

  // Players drop out: with a call (1), without (2), and during the wait (3).
  tb = await opened(rules)
  tb.setAway(1, true)
  tb.setAway(2, true)
  await sleep(LONG)
  ok(claiming(tb), `${rules}: bots answer for two players, the third is still asked`)
  tb.setAway(3, true)
  await sleep(LONG)
  ok(!claiming(tb), `${rules}: the window closes when the last player drops out`)
  tb.stop()

  // A player drops out and is back before the bot answers.
  tb = await opened(rules)
  tb.act(1, PASS)
  tb.act(3, PASS)
  tb.setAway(2, true)
  tb.setAway(2, false)
  await sleep(LONG)
  ok(claiming(tb) && tb.view(2).legal.length === 1, `${rules}: a player who is back is asked again`)
  tb.act(2, PASS)
  await sleep(LONG)
  ok(!claiming(tb), `${rules}: and can close the window`)
  tb.stop()

  // A human takes the seat of a bot while the window is open.
  tb = await opened(rules, {bots: [2]})
  tb.setSeat(2, {name: 'New', bot: null})
  tb.act(1, PASS)
  tb.act(3, PASS)
  await sleep(LONG)
  ok(claiming(tb), `${rules}: a new player is asked`)
  tb.setSeat(2, {bot: 'easy'})
  await sleep(LONG)
  ok(!claiming(tb), `${rules}: a bot in the seat closes the window`)
  tb.stop()

  // Stored and loaded in the middle of a window.
  tb = await opened(rules)
  tb.act(1, PASS)
  tb.stop()
  tb = new Table(JSON.parse(JSON.stringify({state: tb.state, timing: tb.timing})))
  await sleep(LONG)
  ok(claiming(tb) && tb.view(2).claimLeft === null, `${rules}: a loaded game still has no deadline`)
  tb.act(2, PASS)
  tb.act(3, PASS)
  await sleep(LONG)
  ok(!claiming(tb), `${rules}: a loaded game goes on`)
  tb.stop()

  // Only bots left to answer.
  tb = await opened(rules, {bots: [1, 2, 3], t: {...timing, bot: 5000}})
  await sleep(LONG)
  ok(!claiming(tb), `${rules}: bots do not hold up the window`)
  tb.stop()

  // With a time limit, a player who does nothing still passes.
  tb = await opened(rules, {t: {...timing, claim: 40}})
  ok(tb.view(1).claimLeft > 0 && tb.act(2, PASS) === false, `${rules}: a time limit asks only players with a call`)
  await sleep(120)
  ok(!claiming(tb), `${rules}: a time limit closes the window`)
  tb.stop()

  // Whole games: two humans who answer at their own pace, one of them drops
  // out now and then, and two bots.
  tb = new Table({rules, seats: [0, 1, 2, 3].map(i => ({name: 'P' + i, bot: i > 1 ? 'normal' : null})), seed: 7, opts: rules === 'taipa' ? {sets: 2} : {laps: 1}, timing: {bot: 1, pause: 1, claim: 0}})
  let passes = 0
  const play = setInterval(() => {
    const p = Math.floor(Math.random() * 2)
    if (Math.random() < 0.1) tb.setAway(1, !tb.away.has(1))
    if (tb.isBot(p)) return
    const v = tb.view(p)
    const a = decide(v, 'normal')
    if (a && !(a.t === 'next' && v.ready[p]) && tb.act(p, a) && a.t === 'pass' && !v.round.claim.mine.length) passes++
  }, 1)
  for (let i = 0; i < 300 && tb.state.phase !== 'over'; i++) await sleep(100)
  clearInterval(play)
  ok(tb.state.phase === 'over' && passes > 0, `${rules}: whole game without a limit, ${tb.state.roundNo} rounds, ${passes} passes without a call`)
  tb.stop()
}
process.exit()
