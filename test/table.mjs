// The Table runs a whole game with bots and its timers. Run: node test/table.mjs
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
