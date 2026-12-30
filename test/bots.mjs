// Bot strength check: each level plays against random players. Run: node test/bots.mjs
import * as G from '../js/game.js'
import {decide} from '../js/ai.js'

let seed = 7
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
const randomMove = l => l.find(a => a.t === 'ron' || a.t === 'tsumo') ?? l[Math.floor(rnd() * l.length)]

function game(rules, levels, gseed) {
  let s = G.newGame({rules, seats: levels.map((l, i) => ({name: 'P' + i})), seed: gseed})
  const move = p => {
    const v = G.view(s, p)
    return levels[p] === 'random' ? randomMove(v.legal) : decide(v, levels[p], rnd)
  }
  let guard = 0
  while (s.phase !== 'over' && guard++ < 4000) {
    if (s.phase === 'claim') {
      for (const p of G.pendingClaims(s)) s = G.act(s, p, move(p))
      s = G.act(s, -1, {t: 'resolve'})
    } else if (s.phase === 'result') s = G.act(s, -1, {t: 'next'})
    else s = G.act(s, s.round.turn, move(s.round.turn))
  }
  return s.score
}

const N = Number(process.argv[2] ?? 30)
for (const rules of ['sharecafe', 'taipa']) {
  for (const level of ['easy', 'normal', 'strong']) {
    const t0 = Date.now()
    let mine = 0, others = 0
    for (let g = 1; g <= N; g++) {
      const seat = g % 4
      const levels = ['random', 'random', 'random', 'random']
      levels[seat] = level
      const sc = game(rules, levels, g)
      mine += sc[seat]
      others += (sc.reduce((a, b) => a + b, 0) - sc[seat]) / 3
    }
    console.log(`${rules} ${level}: avg ${(mine / N).toFixed(1)} vs random ${(others / N).toFixed(1)} (${((Date.now() - t0) / N).toFixed(0)} ms/game)`)
  }
}
