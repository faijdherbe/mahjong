// The rules guide against the engine, and its texts. Run: node test/guide.mjs
import {readFileSync, readdirSync} from 'node:fs'
import * as G from '../js/game.js'
import * as sc from '../js/rules/sharecafe.js'
import * as tp from '../js/rules/taipa.js'
import {kinds, kindOf, code, fullSet, nextInSuit} from '../js/tiles.js'
import * as D from '../js/guide/data.js'
import en from '../js/guide/en.js'
import nl from '../js/guide/nl.js'
import de from '../js/guide/de.js'
import ja from '../js/guide/ja.js'

const TEXTS = {en, nl, de, ja}
let fails = 0
const ok = (cond, msg) => {
  if (!cond) fails++
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`)
}
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}${JSON.stringify(a) === JSON.stringify(b) ? '' : `: ${JSON.stringify(a)} is not ${JSON.stringify(b)}`}`)

// ---------- example hands ----------

// Lay out a whole table around an example with the 36 real tiles, and play the
// winning move. Returns the win, or null when the engine does not allow it.
function play(rules, x) {
  const n = 4
  const s = G.newGame({rules, seats: Array.from({length: n}, (_, i) => ({name: 'P' + i})), seed: 1})
  const rd = s.round
  const pool = fullSet()
  const take = k => {
    const i = pool.indexOf(k)
    if (i < 0) throw new Error(`no ${code(k)} left`)
    return pool.splice(i, 1)[0]
  }
  const hand = kinds(x.hand).map(take)
  const melds = (x.melds ?? []).map(([type, list, called]) => ({type, kinds: kinds(list).map(take), open: !!called, from: 1, k: kindOf(called ?? list.slice(0, 2))}))
  const win = take(kindOf(x.win))
  const mine = [...hand, win, ...melds.flatMap(m => m.kinds)]
  // Tiles that may not matter: an indicator that points at nothing in the hand.
  const dull = () => take(pool.find(k => !mine.includes(rules === 'sharecafe' ? nextInSuit(k) : k)))
  if (rules === 'sharecafe') {
    const ind = x.ind ? take(kindOf(x.ind)) : dull()
    const ura = x.ura ? take(kindOf(x.ura)) : dull()
    rd.dead = [ind, dull(), ura, dull()]
    rd.kans = melds.filter(m => m.type === 'kan').length
    rd.doraInd = rd.dead.slice(0, 1 + rd.kans)
  } else rd.dora = x.dora ? take(kindOf(x.dora)) : dull()
  const from = n - 1 // sits before seat 0, so seat 0 is first in line
  const ron = x.how === 'ron'
  rd.hands = [ron ? hand : [...hand, win], [], [], ron ? [win] : []]
  const fill = [5, 5, 5, ron ? 6 : 5]
  for (let p = 1; p < n; p++) while (rd.hands[p].length < fill[p]) rd.hands[p].push(pool.pop())
  rd.melds = [melds, [], [], []]
  const other = () => ({k: pool.splice(pool.findIndex(k => k !== win), 1)[0], side: false, taken: false})
  rd.discards = [x.first ? [] : [other()], [], [], []]
  rd.calls = x.first ? 0 : 1
  rd.riichi = [x.riichi || x.double ? {double: !!x.double, ippatsu: !!x.ippatsu, at: 0} : null, null, null, null]
  rd.rinshan = !!x.rinshan
  rd.wins = x.winner || rules === 'sharecafe' ? [] : [{seat: 1, total: 0}]
  rd.wall = x.last ? [] : pool
  rd.drawn = win
  rd.turn = ron ? from : 0
  s.dealer = x.first === 'other' || !x.first ? 1 : 0
  if (ron) {
    let st = G.act(s, from, {t: 'discard', k: win})
    if (!G.legal(st, 0).some(a => a.t === 'ron')) return null
    st = G.act(st, 0, {t: 'ron'})
    return G.act(st, -1, {t: 'resolve'}).round.wins.find(w => w.seat === 0)
  }
  if (!G.legal(s, 0).some(a => a.t === 'tsumo')) return null
  return G.act(s, 0, {t: 'tsumo'}).round.wins.find(w => w.seat === 0)
}

for (const [rules, list] of Object.entries(D.EXAMPLES)) {
  for (const [id, x] of Object.entries(list)) {
    const w = play(rules, x)
    if (!x.items) eq(w, null, `${rules} ${id}: cannot win`)
    else {
      const total = x.items.reduce((a, [, p]) => a + p, 0)
      eq([w?.items.map(i => [i.key, i.pts]), w?.total], [x.items, total], `${rules} ${id}: ${total} points`)
    }
  }
}

// Every value that the engine knows has an example that scores it.
for (const [rules, values] of [['sharecafe', {...sc.YAKU, dora: 1, ura: 1}], ['taipa', tp.POINTS]]) {
  const bad = Object.keys(values).filter(k => {
    const item = D.EXAMPLES[rules][k]?.items.find(i => i[0] === k)
    return !item || (!['dora', 'ura'].includes(k) && item[1] !== values[k])
  })
  eq(bad, [], `${rules}: an example for every value`)
}
eq(D.EXAMPLES.sharecafe.toitoiOpen.items, [['toitoi', D.OPEN_VALUE.toitoi]], 'open value of two triplets')

// ---------- other pictures ----------
eq(G.waits('sharecafe', kinds(D.FURITEN.hand), []).map(code), [D.FURITEN.wait], 'furiten example waits')
ok(D.FURITEN.discards.split(' ').includes(D.FURITEN.wait), 'furiten example discarded its wait')
eq(tp.takePoints(new Array(9).fill(4), D.TAKE.points, tp.defaults.pointTiles).map(code).join(' '), D.TAKE.tiles, 'points as tiles')
for (const [rules, list] of Object.entries(D.SHAPES)) {
  for (const x of list) {
    const groups = x.split('|').map(kinds)
    const melds = groups.filter(g => g.length === 4).map(g => ({type: 'kan', kinds: g, open: false}))
    ok(G.shapes(rules, groups.filter(g => g.length < 4).flat(), melds).length > 0, `${rules} shape ${x} is complete`)
  }
}

// Numbers in the texts about the wall and the pile, before the first draw.
for (const [rules, n, left] of [['sharecafe', 4, 12], ['sharecafe', 3, 17], ['taipa', 4, 15], ['taipa', 3, 20], ['taipa', 2, 25]]) {
  const s = G.newGame({rules, seats: Array.from({length: n}, () => ({name: 'P'})), seed: 1})
  eq(s.round.wall.length + 1, left, `${rules} ${n} players: ${left} tiles to draw`)
  for (const [lang, T] of Object.entries(TEXTS)) ok(T[rules].setup.includes(String(left)), `${lang} says so`)
}

// ---------- settings ----------
for (const [rules, list] of Object.entries(D.SETTINGS)) {
  for (const [key, , values] of list) if (values) ok(values.includes(G.RULES[rules].defaults[key]), `${rules} setting ${key} has its default`)
}

// ---------- texts ----------
const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[at + k, v]] : flat(v, `${at}${k}.`)))
const EN = Object.fromEntries(flat(en))
const figures = s => s.split('\n').filter(l => l.startsWith('@')).join()
const holes = s => (s.replace(/\[\[|\]\]/g, '').match(/\{[^}]+\}/g) ?? []).sort().join()
const heads = s => s.split('\n').map(l => (l.startsWith('## ') ? '#' : l.startsWith('- ') ? '-' : l.startsWith('@') ? '@' : 'p')).join('')
const links = s => [...s.matchAll(new RegExp(D.LINK, 'g'))]

for (const [lang, T] of Object.entries(TEXTS)) {
  const all = Object.fromEntries(flat(T))
  eq(Object.keys(all).sort(), Object.keys(EN).sort(), `${lang}: same keys as English`)
  eq(Object.keys(all).filter(k => !all[k].trim()), [], `${lang}: no empty text`)
  const same = f => Object.keys(EN).filter(k => f(all[k] ?? '') !== f(EN[k]))
  eq(same(figures), [], `${lang}: same figures`)
  eq(same(holes), [], `${lang}: same tiles and values`)
  eq(same(heads), [], `${lang}: same paragraphs`)
  eq(Object.keys(EN).filter(k => /\[\[|\]\]|\*\*/.test((all[k] ?? '').replace(new RegExp(D.LINK, 'g'), '').replace(/\*\*[^*]+\*\*/g, ''))), [], `${lang}: markup is closed`)
  // German nouns need their own label, because the default label is lower case.
  if (lang === 'de') eq(Object.keys(all).filter(k => links(all[k]).some(m => !m[2])), [], 'de: every link has a label')
  for (const rules of Object.keys(D.SECTIONS)) {
    const texts = [
      ...D.SECTIONS[rules].map(id => [id, D.sectionText(T, rules, id)]),
      ...D.TERMS[rules].map(id => [`term ${id}`, D.termOf(T, rules, id)?.[1]]),
      ...D.SETTINGS[rules].map(([k]) => [`setting ${k}`, T.set[k]])
    ]
    eq(texts.filter(([, x]) => !x).map(([id]) => id), [], `${lang} ${rules}: every section, term and setting has a text`)
    eq(D.SECTIONS[rules].filter(id => !T.title[id]), [], `${lang} ${rules}: every section has a title`)
    eq(texts.flatMap(([id, x]) => links(x ?? '').filter(m => !D.TERMS[rules].includes(m[1])).map(m => `${id}: ${m[1]}`)), [], `${lang} ${rules}: every link is in the glossary`)
  }
  eq(Object.keys(T.yaku), [...Object.keys(sc.YAKU), 'dora', 'ura'], `${lang}: a text for every yaku`)
  eq(Object.keys(T.points), Object.keys(tp.POINTS), `${lang}: a text for every combination`)
}

// ---------- the interface texts ----------
globalThis.document ??= {documentElement: {}}
if (!globalThis.navigator) globalThis.navigator = {language: 'en'}
const {D: UI} = await import('../js/i18n.js')
for (const lang of Object.keys(TEXTS)) eq(Object.keys(UI[lang]).sort(), Object.keys(UI.en).sort(), `${lang}: same interface keys as English`)

// ---------- offline ----------
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
const files = ['js', 'js/guide', 'js/rules'].flatMap(d => readdirSync(new URL(`../${d}`, import.meta.url)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`))
eq(files.filter(f => !sw.includes(`'${f}'`)), [], 'sw.js caches every module')

console.log(fails ? `${fails} failed` : 'all passed')
process.exit(fails ? 1 : 0)
