// Network tables over Trystero (WebRTC, found through public Nostr relays).
//
// The host runs the Table and is the only one that knows every hand. The
// lobby (seats, rules, settings) is room state that only the host writes.
// Each player gets their own view by a targeted 'view' message and sends
// actions back with 'act'.

import {joinRoom, roles} from '../vendor/trystero.mjs'
import qrcode from '../vendor/qrcode.mjs'
import {Table} from './table.js'
import {t} from './i18n.js'
import {h} from './ui.js'
import * as store from './store.js'
import {page, home, backBtn, showGame, botName, timingOf, getSetup} from './app.js'

const APP_ID = 'faijdherbe.github.io/mahjong'
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const LOBBY_OPTS = {roles: ['admin'], maxBytes: 16384}

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => CODE_CHARS[b % CODE_CHARS.length]).join('')
const normalizeCode = c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
const lobbyRoom = code => `lobby-${code}`
const cleanError = e => String(e?.message ?? e).replace(/^Trystero:\s*/, '')

let current = null // the open session

function joinUrl(code) {
  return `${location.origin}${location.pathname}#j/${code}`
}

function qrSvg(text) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const n = qr.getModuleCount()
  let d = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`
  const box = h('div', {class: 'qr', role: 'img', 'aria-label': joinUrl('')})
  box.innerHTML = `<svg viewBox="0 0 ${n + 4} ${n + 4}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`
  return box
}

function problemText(e) {
  return {banned: t('full'), 'decrypt-failed': t('wrongPassword'), 'relay-failed': t('relayFailed')}[e.code]
}

// ---------- host ----------

class Host {
  constructor({setup, roomId, password = '', saved}) {
    this.password = password
    this.table = null
    this.views = new Map() // uid -> last seq sent
    const base = {appId: APP_ID, password: password || undefined}
    if (roomId) {
      this.code = roomId.split('~')[0]
      this.room = joinRoom({...base, use: [roles()]}, roomId)
    } else {
      this.code = newCode()
      this.room = joinRoom({...base, use: [roles({selfAsAdmin: true})]}, this.code)
    }
    this.lobbyState = this.room.makeState('lobby', null, LOBBY_OPTS)
    this.profile = this.room.makeUserState('profile', {name: ''}, {maxBytes: 512})
    this.viewMsg = this.room.makeAction('view')
    this.actMsg = this.room.makeAction('act')
    this.actMsg.onMessage((msg, {userId}) => this.onAct(msg, userId))
    this.profile.onChange(() => this.seatEveryone())
    this.room.onUserJoin(() => this.seatEveryone())
    this.room.onUserLeave(({userId}) => this.onLeave(userId))
    this.room.onError(e => {
      const m = problemText(e)
      if (m) this.render(m)
    })
    this.ready = this.init(setup, saved)
  }

  async init(setup, saved) {
    const self = await this.room.getSelf()
    this.me = self.userId
    this.roomId = self.roomId
    this.profile.set({name: store.getName() || t('you')})
    if (saved) {
      this.lobby = saved.lobby
      this.timing = saved.timing
      if (saved.state) this.startTable(saved.state)
    } else {
      this.timing = timingOf(setup)
      const seats = [{kind: 'host', uid: this.me, name: store.getName() || t('you')}]
      setup.bots.slice(0, setup.n - 1).forEach((b, i) => seats.push(b === 'open' ? {kind: 'open', name: botName(i), level: 'normal'} : {kind: 'bot', name: botName(i), level: b}))
      this.lobby = {code: this.code, rules: setup.rules, opts: setup.opts[setup.rules], seats, started: false, gameId: 0}
    }
    await this.publish()
    this.openLobbyRoom()
    this.seatEveryone()
    this.render()
  }

  async publish() {
    await this.lobbyState.set(structuredClone(this.lobby))
    this.save()
  }

  save() {
    store.setHosted({roomId: this.roomId, code: this.code, password: this.password, lobby: this.lobby, timing: this.timing, state: this.table?.state.phase === 'over' ? null : this.table?.state ?? null})
  }

  // Answer short-code lookups in a separate lobby room.
  openLobbyRoom() {
    const lobby = joinRoom({appId: APP_ID, password: this.password || undefined}, lobbyRoom(this.code))
    const where = lobby.makeAction('where')
    const answer = target => where.send({roomId: this.roomId}, {target}).catch(() => {})
    lobby.onUserJoin(({userId}) => answer(userId))
    lobby.makeAction('hello').onMessage((_, {userId}) => answer(userId))
    this.lookup = lobby
  }

  online(uid) {
    return uid === this.me || !!this.room.getUsers()[uid]
  }

  seatOf(uid) {
    return this.lobby.seats.findIndex(s => s.uid === uid)
  }

  // Give each new player a seat: an open seat first, then a seat a bot holds for someone.
  seatEveryone() {
    if (!this.lobby) return
    const profiles = this.profile.getAll()
    let changed = false
    for (const [uid, p] of Object.entries(profiles)) {
      if (uid === this.me || !p?.name || !this.online(uid)) continue
      let i = this.seatOf(uid)
      if (i < 0) {
        i = this.lobby.seats.findIndex(s => s.kind === 'open')
        if (i < 0) continue
        this.lobby.seats[i] = {kind: 'human', uid, name: p.name.slice(0, 16)}
        this.toast(t('seatTaken', {name: p.name}))
        changed = true
      } else if (this.lobby.seats[i].name !== p.name.slice(0, 16)) {
        this.lobby.seats[i].name = p.name.slice(0, 16)
        changed = true
      }
      const ts = this.table?.state.seats[i]
      if (ts && (ts.bot || ts.name !== this.lobby.seats[i].name)) this.table.setSeat(i, {name: this.lobby.seats[i].name, bot: null})
      if (this.table?.away.has(i)) this.table.setAway(i, false)
    }
    if (changed) this.publish()
    if (!this.table) this.render()
    else this.sendViews(true)
  }

  onLeave(uid) {
    const i = this.seatOf(uid)
    if (i < 0) return
    if (!this.table) {
      // Before the start the seat opens again.
      this.lobby.seats[i] = {kind: 'open', name: botName(i - 1), level: 'normal'}
      this.publish()
      this.render()
    } else {
      this.table.setAway(i, true)
      this.toast(t('seatLeft', {name: this.lobby.seats[i].name}))
    }
  }

  start() {
    this.lobby.started = true
    this.lobby.gameId++
    this.publish()
    this.startTable()
  }

  startTable(state) {
    const seats = this.lobby.seats.map(s => ({name: s.name, bot: s.kind === 'bot' ? s.level : s.kind === 'open' ? 'normal' : null}))
    this.table?.stop()
    this.table = new Table({rules: this.lobby.rules, opts: this.lobby.opts, seats, seed: (Math.random() * 2 ** 31) | 0, state, timing: this.timing})
    // Seats whose players are not here yet: a bot plays for them.
    this.lobby.seats.forEach((s, i) => s.kind === 'human' && !this.online(s.uid) && this.table.setAway(i, true))
    this.subs = new Set()
    this.table.addEventListener('change', () => {
      this.client.view = this.table.view(0)
      this.sendViews()
      this.save()
      for (const fn of this.subs) fn(this.client.view)
    })
    this.client = {
      view: this.table.view(0),
      send: a => this.table.act(0, a),
      on: (ev, fn) => (this.subs.add(fn), () => this.subs.delete(fn))
    }
    this.screen = showGame(this.client, {
      onLeave: () => this.close(),
      onAgain: () => this.again(),
      extraMenu: () => [{id: 'code', label: `${t('code')}: ${this.code}`, run: () => this.toast(joinUrl(this.code))}]
    })
    this.sendViews(true)
  }

  again() {
    this.lobby.gameId++
    this.publish()
    this.startTable()
  }

  sendViews(force = false) {
    if (!this.table) return
    this.lobby.seats.forEach((s, i) => {
      if (s.kind !== 'human' || !this.online(s.uid)) return
      const v = this.table.view(i)
      const key = [v.seq, v.phase, v.legal.length, v.ready.join(), v.round.claim?.answered, v.away.join(), v.seats.map(x => x.name).join()].join('|')
      if (!force && this.views.get(s.uid) === key) return
      this.views.set(s.uid, key)
      this.viewMsg.send({gameId: this.lobby.gameId, view: v}, {target: s.uid}).catch(() => {})
    })
  }

  onAct(msg, uid) {
    const i = this.seatOf(uid)
    if (i < 0 || !this.table || msg?.gameId !== this.lobby.gameId) return
    if (this.table.isBot(i) && !this.table.away.has(i)) return
    // A late second tap on Pass must not answer the next discard.
    if (msg.seq != null && msg.seq !== this.table.state.seq) return
    this.table.act(i, msg.a)
  }

  toast(text) {
    const box = document.querySelector('.toasts') ?? document.body.appendChild(h('div', {class: 'toasts', 'aria-live': 'polite'}))
    const el = h('div', {class: 'toast'}, text)
    box.append(el)
    setTimeout(() => el.remove(), 3500)
  }

  render(problem) {
    if (this.table) return
    const seats = this.lobby?.seats ?? []
    const rows = seats.map((s, i) =>
      h('li', {class: 'seat'}, h('span', {class: 'pos'}, String(i + 1)),
        h('b', {}, s.kind === 'open' ? t('open') : s.name),
        h('span', {}, s.kind === 'host' ? t('you') : s.kind === 'human' ? t('human') : s.kind === 'open' ? t('bot.normal') : t(`bot.${s.level}`))))
    page(
      h('h1', {}, t('host')),
      h('p', {class: 'ref', 'data-rules': this.lobby?.rules}, `${t('rules.' + this.lobby?.rules)} · ${t('players')}: ${seats.length}`),
      h('span', {class: 'lbl'}, t('code')),
      h('p', {class: 'lobby-code'}, this.code),
      qrSvg(joinUrl(this.code)),
      h('p', {class: 'status'}, problem ?? t('shareHint')),
      h('ol', {class: 'seats'}, rows),
      h('div', {class: 'stack row'}, backBtn(() => this.close()), h('button', {class: 'act primary', autofocus: true, onclick: () => this.start()}, t('start')))
    )
  }

  async close() {
    this.table?.stop()
    store.setHosted(null)
    this.lookup?.leave()
    await this.room.leave().catch(() => {})
    current = null
    home()
  }
}

export function hostTable(setup) {
  current = new Host({setup})
}

export function resumeHost(saved) {
  current = new Host({roomId: saved.roomId, password: saved.password, saved})
}

// ---------- guest ----------

function lookupCode(code, password, {timeoutMs = 20000} = {}) {
  const lobby = joinRoom({appId: APP_ID, password: password || undefined}, lobbyRoom(code))
  const where = lobby.makeAction('where')
  const hello = lobby.makeAction('hello')
  return new Promise((resolve, reject) => {
    const done = (fn, v) => {
      clearTimeout(timer)
      clearInterval(ping)
      lobby.leave()
      fn(v)
    }
    const timer = setTimeout(() => done(reject, new Error(t('notFound'))), timeoutMs)
    const ping = setInterval(() => hello.send(1).catch(() => {}), 3000)
    where.onMessage(msg => {
      if (typeof msg?.roomId === 'string' && msg.roomId.startsWith(`${code}~`)) done(resolve, msg.roomId)
    })
    lobby.onUserJoin(() => hello.send(1).catch(() => {}))
    lobby.onError(e => e.code === 'decrypt-failed' && done(reject, new Error(t('wrongPassword'))))
  })
}

class Guest {
  constructor(roomId, password) {
    this.roomId = roomId
    this.code = roomId.split('~')[0]
    this.hostId = roomId.split('~')[1]
    this.room = joinRoom({appId: APP_ID, password: password || undefined, use: [roles()]}, roomId)
    this.lobbyState = this.room.makeState('lobby', null, LOBBY_OPTS)
    this.profile = this.room.makeUserState('profile', {name: ''}, {maxBytes: 512})
    this.viewMsg = this.room.makeAction('view')
    this.actMsg = this.room.makeAction('act')
    this.subs = new Set()
    this.client = {
      view: null,
      send: a => this.actMsg.send({gameId: this.gameId, seq: this.client.view.seq, a}, {target: this.hostId}).catch(() => {}),
      on: (ev, fn) => (this.subs.add(fn), () => this.subs.delete(fn))
    }
    this.viewMsg.onMessage((msg, {userId}) => {
      if (userId !== this.hostId || !msg?.view) return
      const v = msg.view
      // Keep the newest view only; views can arrive out of order.
      if (this.client.view && msg.gameId === this.gameId && v.seq < this.client.view.seq) return
      this.gameId = msg.gameId
      this.client.view = v
      if (!this.screen) this.screen = showGame(this.client, {onLeave: () => this.close()})
      for (const fn of this.subs) fn(v)
    })
    this.lobbyState.onChange(() => this.render())
    this.room.onUserLeave(({userId}) => userId === this.hostId && this.hostAway(true))
    this.room.onUserJoin(({userId}) => userId === this.hostId && this.hostAway(false))
    this.room.onError(e => {
      const m = problemText(e)
      if (m) this.render(m)
    })
    this.room.getSelf().then(self => {
      this.me = self.userId
      this.profile.set({name: store.getName() || t('human')})
      this.render()
    })
  }

  hostAway(away) {
    document.querySelector('.hostgone')?.remove()
    if (away) document.body.append(h('div', {class: 'update hostgone', role: 'status'}, t('hostGone')))
  }

  render(problem) {
    if (this.screen) return
    const lobby = this.lobbyState.get()
    const rows = (lobby?.seats ?? []).map((s, i) =>
      h('li', {class: 'seat'}, h('span', {class: 'pos'}, String(i + 1)),
        h('b', {}, s.kind === 'open' ? t('open') : s.name),
        h('span', {}, s.uid === this.me ? t('you') : s.kind === 'host' ? 'Host' : s.kind === 'human' ? t('human') : s.kind === 'open' ? '' : t(`bot.${s.level}`))))
    page(
      h('h1', {}, t('join')),
      h('p', {class: 'lobby-code'}, this.code),
      lobby && h('p', {class: 'ref', 'data-rules': lobby.rules}, `${t('rules.' + lobby.rules)} · ${t('players')}: ${lobby.seats.length}`),
      h('p', {class: 'status', role: 'status'}, problem ?? (lobby ? t('waitingStart') : t('connecting'))),
      h('ol', {class: 'seats'}, rows),
      h('div', {class: 'stack'}, backBtn(() => this.close()))
    ).querySelector('button')?.focus()
  }

  async close() {
    this.hostAway(false)
    await this.room.leave().catch(() => {})
    current = null
    home()
  }
}

export async function joinTable(rawCode, password) {
  const code = normalizeCode(rawCode)
  if (code.length !== 6) throw new Error(t('joinCode'))
  try {
    const roomId = await lookupCode(code, password)
    location.hash = `j/${code}`
    current = new Guest(roomId, password)
  } catch (e) {
    throw new Error(cleanError(e))
  }
}

export {getSetup}

// For test/net.html: the open session.
export const debugSession = () => current
