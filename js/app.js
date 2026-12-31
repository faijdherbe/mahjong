// Screens: home, setup, join, lobby and the game. Solo games run a local
// Table; network games go through net.js.

import {t, setLang, getLang, LANGS} from './i18n.js'
import {h} from './ui.js'
import {setHandler} from './input.js'
import {Table} from './table.js'
import {GameScreen} from './view.js'
import {RULES} from './game.js'
import * as store from './store.js'
import * as sound from './sound.js'

const app = document.getElementById('app')
let screen = null // the active GameScreen
let table = null // a solo Table
let net = null // a network session (host or guest)
let installPrompt = null

addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installPrompt = e
})

let swReg = null
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadController = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => hadController && location.reload())
  navigator.serviceWorker.register('sw.js').then(reg => {
    swReg = reg
    if (reg.waiting && navigator.serviceWorker.controller) updateReady()
    reg.addEventListener('updatefound', () => {
      const w = reg.installing
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) updateReady()
      })
    })
  }).catch(() => {})
}

// Offer a reload for a new version, but never in the middle of a game.
let updateWaiting = false
function updateReady() {
  updateWaiting = true
  if (!screen) showUpdate()
}
function showUpdate() {
  if (!updateWaiting || document.querySelector('.update')) return
  document.body.append(h('div', {class: 'update', role: 'status'}, t('newVersion'), ' ', h('button', {class: 'act', onclick: () => (swReg?.waiting ? swReg.waiting.postMessage('skip-waiting') : location.reload())}, t('reload'))))
}

const SPEED = {slow: {bot: 1200, pause: 1200}, normal: {bot: 700, pause: 900}, fast: {bot: 350, pause: 550}}

function defaultSetup() {
  return {
    rules: 'sharecafe',
    n: 4,
    bots: ['normal', 'normal', 'normal'],
    opts: {sharecafe: {...RULES.sharecafe.defaults}, taipa: {...RULES.taipa.defaults}},
    claim: 4,
    speed: 'normal'
  }
}

export const getSetup = () => {
  const s = {...defaultSetup(), ...store.getSetup()}
  s.opts = {sharecafe: {...RULES.sharecafe.defaults, ...s.opts?.sharecafe}, taipa: {...RULES.taipa.defaults, ...s.opts?.taipa}}
  return s
}

export const timingOf = setup => ({...SPEED[setup.speed], claim: setup.claim * 1000})

// ---------- screens ----------

function clear() {
  screen?.destroy()
  screen = null
  setHandler(null)
  app.innerHTML = ''
  showUpdate()
}

function page(...kids) {
  clear()
  const el = h('main', {class: 'page'}, ...kids)
  app.append(el)
  el.querySelector('[autofocus]')?.focus()
  return el
}

const backBtn = fn => h('button', {class: 'act ghost', 'data-back': true, onclick: fn}, t('back'))

export function home() {
  location.hash = ''
  const name = h('input', {id: 'name', value: store.getName(), maxLength: 16, autocomplete: 'nickname', placeholder: t('yourName'), onchange: e => store.setName(e.target.value.trim())})
  const solo = store.getSolo()
  const hosted = store.getHosted()
  page(
    h('header', {class: 'brand'}, h('h1', {}, 'Mahjong'), h('p', {}, t('tagline'))),
    h('label', {class: 'field'}, h('span', {}, t('yourName')), name),
    h('div', {class: 'stack'},
      solo && h('button', {class: 'act primary', onclick: () => resumeSolo(solo)}, t('resumeGame')),
      h('button', {class: `act ${solo ? '' : 'primary'}`, autofocus: true, onclick: () => setup('solo')}, t('solo')),
      hosted && h('button', {class: 'act', onclick: () => import('./net.js').then(m => m.resumeHost(hosted))}, `${t('resumeGame')} · ${hosted.code}`),
      h('button', {class: 'act', onclick: () => setup('host')}, t('host')),
      h('button', {class: 'act', onclick: () => joinScreen()}, t('join')),
      h('button', {class: 'act ghost', onclick: () => rulesScreen()}, t('rules')),
      h('button', {class: 'act ghost', onclick: () => settingsScreen()}, t('settings')),
      installPrompt && h('button', {class: 'act ghost', onclick: () => installPrompt.prompt()}, t('install'))
    ),
    h('p', {class: 'fine'}, t('unofficial'))
  )
}

function settingsScreen() {
  const langs = Object.entries(LANGS).map(([k, label]) =>
    h('button', {class: `act ${getLang() === k ? 'primary' : ''}`, 'aria-pressed': getLang() === k, onclick: () => (setLang(k), settingsScreen())}, label))
  page(
    h('h1', {}, t('settings')),
    h('section', {class: 'group'}, h('h2', {}, t('language')), h('div', {class: 'chips'}, langs)),
    h('section', {class: 'group'}, h('h2', {}, t('sound')),
      h('div', {class: 'chips'},
        h('button', {class: `act ${sound.enabled() ? 'primary' : ''}`, onclick: () => (sound.setEnabled(true), settingsScreen())}, t('on')),
        h('button', {class: `act ${!sound.enabled() ? 'primary' : ''}`, onclick: () => (sound.setEnabled(false), settingsScreen())}, t('off')))),
    h('section', {class: 'group'}, h('h2', {}, t('controls')), h('p', {class: 'ref'}, t('help.keys')), h('p', {class: 'ref'}, t('help.pad'))),
    h('div', {class: 'stack'}, backBtn(home))
  ).querySelector('button')?.focus()
}

function rulesScreen() {
  const block = id => {
    const R = RULES[id]
    const pts = id === 'sharecafe' ? R.YAKU : R.POINTS
    return h('section', {class: 'group'},
      h('h2', {}, t('rules.' + id)),
      h('p', {class: 'ref'}, t('ref.' + id)),
      h('h3', {}, t(id === 'sharecafe' ? 'ref.yaku' : 'ref.points')),
      h('ul', {class: 'yaku'}, Object.entries(pts).map(([k, p]) => h('li', {}, h('span', {}, t('y.' + k)), h('b', {}, id === 'sharecafe' && k === 'toitoi' ? '2 / 1' : String(p))))))
  }
  page(h('h1', {}, t('rules')), block('sharecafe'), block('taipa'), h('div', {class: 'stack'}, backBtn(home))).querySelector('button')?.focus()
}

// Setup for a solo game or a hosted table.
export function setup(mode) {
  const s = getSetup()
  const R = () => RULES[s.rules]
  const save = () => store.setSetup(s)
  const rerender = () => {
    save()
    const focus = document.activeElement?.dataset?.key
    draw()
    if (focus) app.querySelector(`[data-key="${focus}"]`)?.focus()
  }
  const choice = (key, options, get, set) =>
    h('div', {class: 'chips'}, options.map(([v, label]) =>
      h('button', {class: `act ${get() === v ? 'primary' : ''}`, 'aria-pressed': get() === v, 'data-key': `${key}:${v}`, onclick: () => (set(v), rerender())}, label)))
  const draw = () => {
    const [min, max] = R().players
    s.n = Math.min(max, Math.max(min, s.n))
    while (s.bots.length < s.n - 1) s.bots.push(mode === 'host' ? 'open' : 'normal')
    const o = s.opts[s.rules]
    const seatRows = []
    seatRows.push(h('li', {class: 'seat'}, h('span', {class: 'pos'}, '1'), h('b', {}, store.getName() || t('you')), store.getName() && h('span', {}, t('you'))))
    for (let i = 0; i < s.n - 1; i++) {
      const level = x => t(`bot.${x}`).replace(/^.*[·・]\s*/, '')
      const levels = [...(mode === 'host' ? [['open', t('open')]] : []), ['easy', level('easy')], ['normal', level('normal')], ['strong', level('strong')]]
      seatRows.push(h('li', {class: 'seat'}, h('span', {class: 'pos'}, String(i + 2)), h('b', {}, botName(i)),
        choice(`seat${i}`, levels, () => (mode !== 'host' && s.bots[i] === 'open' ? 'normal' : s.bots[i]), v => (s.bots[i] = v))))
    }
    const rows = []
    if (s.rules === 'sharecafe') {
      rows.push(setting(t('startChips'), choice('chips', [[10, '10'], [15, '15'], [20, '20']], () => o.startChips, v => (o.startChips = v))))
      rows.push(setting(t('laps'), choice('laps', [[2, t('laps.2')], [1, t('laps.1')]], () => o.laps, v => (o.laps = v))))
    } else {
      rows.push(setting(t('sets'), choice('sets', [[1, '1'], [3, '3'], [5, '5']], () => o.sets, v => (o.sets = v))))
      rows.push(setting(t('riichiLocks'), choice('lock', [[false, t('off')], [true, t('on')]], () => o.riichiLocks, v => (o.riichiLocks = v))))
      rows.push(setting(t('lastStanding'), choice('last', [[true, t('on')], [false, t('off')]], () => o.lastStanding, v => (o.lastStanding = v))))
    }
    rows.push(setting(t('claimTime'), choice('claim', [[3, t('seconds', {n: 3})], [4, t('seconds', {n: 4})], [6, t('seconds', {n: 6})], [0, t('noLimit')]], () => s.claim, v => (s.claim = v))))
    rows.push(setting(t('botSpeed'), choice('speed', [['slow', t('speed.slow')], ['normal', t('speed.normal')], ['fast', t('speed.fast')]], () => s.speed, v => (s.speed = v))))
    page(
      h('h1', {}, t(mode === 'host' ? 'host' : 'solo')),
      h('section', {class: 'group'}, h('h2', {}, t('ruleSet')),
        h('div', {class: 'cards'}, ['sharecafe', 'taipa'].map(id =>
          h('button', {class: `card ${s.rules === id ? 'on' : ''}`, 'aria-pressed': s.rules === id, 'data-key': `rules:${id}`, onclick: () => ((s.rules = id), rerender())},
            h('b', {}, t('rules.' + id)), h('span', {}, t(`rules.${id}.d`)))))),
      h('section', {class: 'group'}, h('h2', {}, t('players')),
        choice('n', Array.from({length: max - min + 1}, (_, i) => [min + i, String(min + i)]), () => s.n, v => (s.n = v)),
        h('ol', {class: 'seats'}, seatRows)),
      h('section', {class: 'group'}, h('h2', {}, t('tableSettings')), rows),
      h('div', {class: 'stack row'}, backBtn(home), h('button', {class: 'act primary', autofocus: true, onclick: () => (save(), mode === 'host' ? startHost(s) : startSolo(s))}, t(mode === 'host' ? 'host' : 'start')))
    )
  }
  draw()
}

const setting = (label, control) => h('div', {class: 'setting'}, h('span', {}, label), control)

// ---------- solo ----------

function soloClient(tbl, me) {
  const subs = new Set()
  const client = {
    view: tbl.view(me),
    send: a => tbl.act(me, a),
    on: (ev, fn) => (subs.add(fn), () => subs.delete(fn))
  }
  tbl.addEventListener('change', () => {
    client.view = tbl.view(me)
    for (const fn of subs) fn(client.view)
    store.setSolo(tbl.state.phase === 'over' ? null : {state: tbl.state, timing: tbl.timing})
  })
  return client
}

function playSolo(tbl) {
  table?.stop()
  table = tbl
  clear()
  location.hash = 'play'
  screen = new GameScreen(app, soloClient(tbl, 0), {
    onLeave: () => {
      tbl.stop()
      table = null
      if (tbl.state.phase === 'over') store.setSolo(null)
      home()
    },
    onAgain: () => startSolo(getSetup())
  })
}

function startSolo(s) {
  const seats = [{name: store.getName() || t('you'), bot: null}, ...s.bots.slice(0, s.n - 1).map((b, i) => ({name: botName(i), bot: b === 'open' ? 'normal' : b}))]
  playSolo(new Table({rules: s.rules, opts: s.opts[s.rules], seats, seed: (Math.random() * 2 ** 31) | 0, timing: timingOf(s)}))
}

function resumeSolo(saved) {
  try {
    playSolo(new Table({state: saved.state, timing: saved.timing}))
  } catch {
    store.setSolo(null)
    home()
  }
}

const BOT_NAMES = ['Tosa', 'Niyodo', 'Kagami', 'Muroto']
export const botName = i => `Bot · ${BOT_NAMES[i % BOT_NAMES.length]}`

// ---------- network ----------

async function startHost(s) {
  const m = await import('./net.js')
  m.hostTable(s)
}

export function joinScreen(code = '') {
  const input = h('input', {id: 'code', value: code, maxLength: 7, autocapitalize: 'characters', autocomplete: 'off', placeholder: 'ABC123', class: 'code-input'})
  const pass = h('input', {id: 'pass', type: 'password', placeholder: t('password'), autocomplete: 'off'})
  const msg = h('p', {class: 'status', role: 'status'})
  const go = async () => {
    msg.textContent = t('connecting')
    const m = await import('./net.js')
    m.joinTable(input.value, pass.value).catch(e => (msg.textContent = e.message))
  }
  page(
    h('h1', {}, t('join')),
    h('label', {class: 'field'}, h('span', {}, t('joinCode')), input),
    h('label', {class: 'field'}, h('span', {}, t('password')), pass),
    msg,
    h('div', {class: 'stack row'}, backBtn(home), h('button', {class: 'act primary', onclick: go}, t('connect')))
  )
  input.focus()
  input.addEventListener('keydown', e => e.key === 'Enter' && go())
  if (code) go()
}

// Used by net.js to show a network game.
export function showGame(client, opts) {
  clear()
  screen = new GameScreen(app, client, opts)
  return screen
}

export {page, clear, backBtn, setting}

// ---------- start ----------

function route() {
  const hash = location.hash.replace(/^#\/?/, '')
  const join = hash.match(/^j\/([A-Za-z0-9]{6})/)
  if (join) return joinScreen(join[1].toUpperCase())
  if (hash === 'play' && store.getSolo()) return resumeSolo(store.getSolo())
  if (hash === 'solo' || hash === 'host') return setup(hash)
  if (hash === 'rules') return rulesScreen()
  home()
}
route()
