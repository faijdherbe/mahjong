// The game screen. It renders a seat's view and turns input into actions.
// `client` has: view (latest), send(action), on('view', fn), and leave().

import {t, tileName} from './i18n.js'
import {tileSvg} from './tilesvg.js'
import {nextInSuit} from './tiles.js'
import {arrange, moveTile} from './hand.js'
import {h} from './ui.js'
import {setHandler, buzz} from './input.js'
import {openGuide} from './guide.js'
import * as sound from './sound.js'
import * as store from './store.js'

const WINDS = ['東', '南', '西', '北']
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c])
const tile = (k, cls = '') => `<span class="tile ${cls}" ${k == null ? '' : `title="${esc(tileName(k))}"`}>${tileSvg(k)}</span>`

// Opponent position on the landscape table, by seats after me.
const POS = {2: ['top'], 3: ['right', 'left'], 4: ['right', 'top', 'left']}

export class GameScreen {
  constructor(root, client, {onLeave, onAgain, extraMenu} = {}) {
    this.root = root
    this.client = client
    this.onLeave = onLeave
    this.onAgain = onAgain
    this.extraMenu = extraMenu
    this.manual = store.getSort() === 'manual' // I sort my hand myself
    this.hand = {row: [], drawn: null} // my tiles in the order on screen, see hand.js
    this.sel = null // the chosen tile, one of the objects in my hand
    this.gone = null // the tile I discarded, until the table takes it
    this.drag = null // a finger or mouse on a tile: {id, tile, from, x, grab, on}
    this.dropped = false // the click after a drag is not a tap
    this.riichiMode = false
    this.claimSel = 0
    this.overlay = null // 'menu' | 'scores' | null
    this.seen = 0
    root.innerHTML = ''
    this.opps = h('div', {class: 'opps'})
    this.el = h('div', {class: 'game'}, this.opps)
    this.shouts = h('div', {class: 'shouts', 'aria-live': 'polite'})
    root.append(this.el, this.shouts)
    this.onResize = () => this.layout()
    addEventListener('resize', this.onResize)
    this.layout()
    this.el.addEventListener('click', e => this.click(e))
    this.el.addEventListener('pointerdown', e => this.dragDown(e))
    // On the window: a render replaces the tile under the finger.
    this.off = new AbortController()
    for (const [type, fn] of [['pointermove', e => this.dragMove(e)], ['pointerup', e => this.dragEnd(e)], ['pointercancel', e => this.dragEnd(e, true)]]) {
      addEventListener(type, fn, {signal: this.off.signal})
    }
    setHandler(i => this.intent(i))
    this.unsub = client.on('view', v => this.render(v))
    if (client.view) this.render(client.view)
  }

  destroy() {
    removeEventListener('resize', this.onResize)
    this.off.abort()
    this.unsub?.()
    setHandler(null)
  }

  layout() {
    const portrait = innerHeight > innerWidth * 1.1
    this.el.classList.toggle('portrait', portrait)
    this.el.classList.toggle('landscape', !portrait)
  }

  get v() {
    return this.client.view
  }

  name(p) {
    const s = this.v.seats[p]
    return p === this.v.me ? t('you') : s.name
  }

  // ---------- derived state ----------

  // Bring my hand on screen in line with the view. The order is only here: the
  // table does not know it.
  syncHand(v) {
    const rd = v.round
    // A new round, or a new game at the same table, starts with a sorted hand.
    if (v.roundNo !== this.handRound || v.seq < this.handSeq) {
      this.hand = {row: [], drawn: null}
      this.sel = this.gone = null
    }
    this.handRound = v.roundNo
    this.handSeq = v.seq
    const myTurn = v.phase === 'turn' && rd.turn === v.me
    const at = this.hand.row.indexOf(this.sel)
    this.hand = arrange(this.hand, Array.isArray(rd.hands[v.me]) ? rd.hands[v.me] : [], {
      drawnKind: myTurn && !rd.afterCall ? rd.drawn : null,
      gone: this.gone,
      auto: !this.manual
    })
    const row = this.hand.row
    if (!myTurn || !row.includes(this.gone)) this.gone = null
    // When the chosen tile is gone, choose the one that took its place.
    if (!row.includes(this.sel)) this.sel = row[at < 0 ? row.length - 1 : Math.min(at, row.length - 1)] ?? null
    if (this.drag && !row.includes(this.drag.tile)) {
      this.dropped = this.drag.on
      this.drag = null
    }
  }

  myTurn() {
    const v = this.v
    return v.phase === 'turn' && v.round.turn === v.me && v.legal.some(a => a.t === 'discard')
  }

  discardable(k) {
    return this.v.legal.some(a => a.t === 'discard' && a.k === k && (!this.riichiMode || a.riichi))
  }

  // ---------- rendering ----------

  render(v) {
    if (!v) return
    this.announce(v)
    this.syncHand(v)
    if (this.myTurn()) {
      const key = `${v.roundNo}:${v.round.discards[v.me].length}:${v.round.melds[v.me].length}:${v.round.afterCall}`
      if (key !== this.mineKey) {
        this.mineKey = key
        this.sel = this.hand.drawn ?? this.hand.row.at(-1)
        this.riichiMode = false
        buzz(40)
      }
    }
    const c = v.round.claim
    const claimKey = c?.mine && !c.answered ? `${v.roundNo}:${c.seat}:${v.round.discards[c.seat].length}` : ''
    if (claimKey && claimKey !== this.claimKey) {
      this.claimSel = 0
      buzz(80)
    }
    this.claimKey = claimKey
    // Keep the buttons when nothing changed, so another player's pass does not
    // break a tap that is under way.
    const [bar, opps, rest] = [this.bar(v), this.opponents(v), this.me(v) + this.resultSheet(v) + this.overlaySheet(v)]
    const html = bar + opps + rest
    if (html !== this.html) {
      this.html = html
      // The opponents element stays in place: it scrolls in portrait, and a new
      // one would lose the scroll position and break off a swipe.
      for (const el of [...this.el.children]) if (el !== this.opps) el.remove()
      this.opps.innerHTML = opps
      this.opps.insertAdjacentHTML('beforebegin', bar)
      this.opps.insertAdjacentHTML('afterend', rest)
    }
    this.el.dataset.rules = v.rules
    this.el.dataset.n = v.n
    const timer = this.el.querySelector('.timer i')
    if (timer) {
      // The same view again, after a key or a drag: the time runs on.
      if (v !== this.timed) this.timerEnd = performance.now() + v.claimLeft
      this.timed = v
      const ms = Math.max(0, this.timerEnd - performance.now())
      timer.style.transition = 'none'
      timer.style.width = `${v.claimLeft ? (ms / v.claimLeft) * 100 : 0}%`
      requestAnimationFrame(() => {
        timer.style.transition = `width ${ms}ms linear`
        timer.style.width = '0%'
      })
    }
    const focus = this.el.querySelector('[data-focus]')
    if (focus && !this.el.contains(document.activeElement)) focus.focus({preventScroll: true})
    else focus?.focus({preventScroll: true})
    this.placeDrag()
  }

  bar(v) {
    const rd = v.round
    let left
    if (v.rules === 'sharecafe') {
      left = `<div><span class="lbl">${t('round', {n: v.roundNo})}</span><b>${WINDS[0]} ${esc(this.name(v.dealer))}</b></div>`
    } else {
      left = `<div><span class="lbl">${t('set', {n: v.roundNo, m: v.opts.sets})}</span><b>${t('points', {n: v.score[v.me]})}</b></div>`
    }
    const wall = `<div><span class="lbl">${t(v.rules === 'sharecafe' ? 'wall' : 'pile')}</span><b class="big">${rd.wall}</b></div>`
    const dora = v.rules === 'sharecafe'
      ? rd.doraInd.map(i => `${tile(i, 'xs')}<span class="arrow">→</span>${tile(nextInSuit(i), 'xs')}`).join('<span class="gap"></span>')
      : tile(rd.dora, 'xs')
    return `<header class="bar">${left}${wall}<div class="dora"><span class="lbl">${t('dora')}</span><span class="row">${dora}</span></div>` +
      `<button class="icon menu" data-act="menu" aria-label="${t('menu')}">☰</button></header>`
  }

  seatHead(v, p) {
    const wind = v.rules === 'sharecafe' ? `<span class="wind">${WINDS[(p - v.dealer + v.n) % v.n]}</span>` : ''
    const score = v.rules === 'sharecafe' ? t('chips', {n: v.score[p]}) : t('points', {n: v.score[p]})
    const away = v.away?.includes(p) ? ` <span class="away">${t('away')}</span>` : ''
    return `<div class="who">${wind}<b>${esc(this.name(p))}</b>${away}<span class="score">${score}</span></div>`
  }

  discardRow(v, p) {
    const rd = v.round
    const list = rd.discards[p]
    const last = rd.claim?.seat === p ? list.length - 1 : -1
    return `<div class="discards">${list
      .map((d, i) => tile(d.k, `${d.side ? 'side' : ''} ${d.taken ? 'taken' : ''} ${i === last ? 'last' : ''}`))
      .join('')}</div>`
  }

  meldRow(v, p) {
    const ms = v.round.melds[p]
    if (!ms.length) return ''
    return `<div class="melds">${ms
      .map(m => {
        const closed = m.type === 'kan' && !m.open
        const tiles = m.kinds.map((k, i) => {
          if (closed && (i === 0 || i === 3)) return tile(null, 'sm')
          const side = m.open && i === m.kinds.indexOf(m.k)
          return tile(k, `sm ${side ? 'side' : ''}`)
        })
        return `<span class="meld">${tiles.join('')}</span>`
      })
      .join('')}</div>`
  }

  opponents(v) {
    const rd = v.round
    const out = []
    for (let i = 1; i < v.n; i++) {
      const p = (v.me + i) % v.n
      const pos = POS[v.n][i - 1]
      const hand = rd.hands[p]
      const backs = Array.isArray(hand)
        ? `<div class="revealed">${hand.map(k => tile(k, 'sm')).join('')}</div>`
        : `<div class="backs">${'<i></i>'.repeat(hand)}</div>`
      const cls = ['opp', pos, rd.turn === p && v.phase !== 'result' ? 'turn' : '', rd.riichi[p] ? 'riichi' : '', rd.done[p] ? 'done' : '']
      out.push(`<section class="${cls.join(' ')}" data-seat="${p}">${this.seatHead(v, p)}<div class="line">${this.discardRow(v, p)}${this.meldRow(v, p)}</div>${backs}</section>`)
    }
    return out.join('')
  }

  me(v) {
    const rd = v.round
    const mine = this.myTurn()
    const playing = v.phase === 'turn' || v.phase === 'claim'
    const hand = this.hand.row
      .map((x, i) => {
        const k = x.k
        const ok = mine && this.discardable(k)
        const sel = x !== this.sel ? '' : mine ? 'sel' : this.manual && playing ? 'held' : ''
        const cls = `${sel} ${x === this.hand.drawn ? 'drawn' : ''} ${mine && !ok ? 'off' : ''} ${this.drag?.on && x === this.drag.tile ? 'drag' : ''}`
        return `<button class="tile big ${cls}" data-act="tile" data-i="${i}" ${x === this.sel && mine && !v.round.claim ? 'data-focus' : ''} aria-label="${esc(tileName(k))}" ${mine && !ok ? 'aria-disabled="true"' : ''}>${tileSvg(k)}</button>`
      })
      .join('')
    const L = v.legal
    const btn = (act, label, key, extra = '', cls = '') => `<button class="act ${act} ${cls}" data-act="${act}" ${extra}><span class="key k-${key}"></span>${label}</button>`
    let actions = ''
    let status = ''
    if (mine) {
      if (L.some(a => a.t === 'tsumo')) actions += btn('tsumo', t('tsumo'), 'win')
      for (const a of L.filter(a => a.t === 'kan')) actions += btn('kan', `${t('kan')} ${tile(a.k, 'xs')}`, 'call', `data-k="${a.k}"`)
      if (L.some(a => a.riichi)) actions += btn('riichi', t('riichi'), 'riichi', this.riichiMode ? 'aria-pressed="true"' : '')
      actions = btn('discard', t('discard'), 'confirm', '', 'primary') + actions
      status = this.riichiMode ? t('riichiPick') : rd.afterCall ? t('afterCall') : t('yourTurn')
    } else if (this.claimOpen()) {
      const c = rd.claim
      status = `<span class="claimed-line">${esc(t('discards', {name: this.name(c.seat)}))} ${tile(c.k, 'sm')}</span>`
      actions = this.claimButtons()
    } else if (v.phase === 'turn' || v.phase === 'claim') {
      const who = v.phase === 'claim' ? rd.claim.seat : rd.turn
      status = rd.done[v.me] ? t('won', {name: t('you')}) : v.phase === 'claim' ? (v.claimLeft === null ? t('waitingOthers') : t('discards', {name: this.name(who)})) : t('waitingFor', {name: this.name(who)})
    }
    const score = v.rules === 'sharecafe' ? t('chips', {n: v.score[v.me]}) : t('points', {n: v.score[v.me]})
    const wind = v.rules === 'sharecafe' ? `<span class="wind">${WINDS[(v.me - v.dealer + v.n) % v.n]}</span> ` : ''
    const cls = ['me', rd.riichi[v.me] ? 'riichi' : '', mine ? 'turn' : '']
    return `<section class="${cls.join(' ')}">` +
      `<div class="mehead"><span class="lbl">${t('yourDiscards')}</span>${this.manual && playing ? `<span class="movehint"><span class="key k-move"></span>${t('moveHint')}</span>` : ''}<span class="lbl">${wind}${score}</span></div>` +
      `<div class="line">${this.discardRow(v, v.me)}${this.meldRow(v, v.me)}</div>` +
      `<div class="hand ${this.manual ? 'manual' : ''}">${hand}</div>` +
      `<p class="status">${status.startsWith('<') ? status : esc(status)}</p>` +
      `<div class="actions">${actions}</div>` +
      (this.claimOpen() && v.claimLeft !== null ? `<div class="timer"><i></i></div>` : '') +
      `<p class="hint touch-only">${mine ? t('tapHint') : this.manual && playing ? t('dragHint') : ''}</p>` +
      `</section>`
  }

  claimOpen() {
    const c = this.v.round.claim
    return this.v.phase === 'claim' && !!c?.mine && !c.answered
  }

  claimButtons() {
    const c = this.v.round.claim
    const opts = [...c.mine, {t: 'pass'}]
    if (this.claimSel >= opts.length) this.claimSel = 0
    const key = {ron: 'win', pon: 'call', mkan: 'call', chii: 'call', pass: 'back'}
    const label = a => (a.t === 'mkan' ? t('kan') : a.t === 'chii' ? `${t('chii')} ${a.use.map(k => tile(k, 'xs')).join('')}` : t(a.t))
    return opts
      .map((a, i) => `<button class="act ${a.t === 'ron' ? 'primary' : ''}" data-act="claim" data-i="${i}" ${i === this.claimSel ? 'data-focus' : ''}><span class="key k-${key[a.t]}"></span>${label(a)}</button>`)
      .join('')
  }

  resultSheet(v) {
    if (v.phase !== 'result' && v.phase !== 'over') return ''
    const r = v.result
    if (!r) return ''
    const rows = []
    for (const w of r.wins) {
      const how = w.how === 'ron' ? t('byRon', {name: this.name(w.from)}) : t('byTsumo')
      const tiles = w.hand.map(k => tile(k, `sm ${k === w.k ? 'win' : ''}`)).join('') +
        w.melds.map(m => `<span class="meld">${m.kinds.map(k => tile(k, 'sm')).join('')}</span>`).join('')
      const items = w.items.map(i => `<li><span>${esc(t('y.' + i.key))}</span><b>${i.pts}</b></li>`).join('')
      rows.push(`<div class="win"><p class="who"><b>${esc(this.name(w.seat))}</b> · ${esc(how)}</p><div class="row">${tiles}</div>` +
        `<ul class="yaku">${items}<li class="total"><span>${t('total')}</span><b>${t('points', {n: w.total})}</b></li></ul>` +
        (r.taken ? `<p class="took">${t('took', {tiles: ''})}${(r.taken.find(x => x.seat === w.seat)?.tiles ?? []).map(k => tile(k, 'xs')).join('')}</p>` : '') +
        `</div>`)
    }
    const title = v.rules === 'sharecafe'
      ? r.kind === 'win' ? t('result.win') : t(r.kind === 'abort' ? 'result.abort' : 'result.draw')
      : t('result.set', {n: v.roundNo}) + (r.kind === 'win' ? '' : ` ${t('result.taipa.draw')}`)
    const order = [...Array(v.n).keys()].sort((a, b) => v.score[b] - v.score[a])
    const scores = order
      .map(p => {
        const d = r.delta[p]
        return `<li class="${p === v.me ? 'me' : ''}"><span>${esc(this.name(p))}</span><span class="delta ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : ''}${d || ''}</span><b>${v.score[p]}</b></li>`
      })
      .join('')
    let foot
    if (v.phase === 'over') {
      const top = v.score[order[0]]
      const winners = order.filter(p => v.score[p] === top).map(p => this.name(p)).join(' · ')
      foot = `<p class="final">${esc(t('winner', {name: winners}))}</p><div class="opts">` +
        (this.onAgain ? `<button class="act primary" data-act="again" data-focus><span class="key k-confirm"></span>${t('playAgain')}</button>` : '') +
        `<button class="act" data-act="leave" ${this.onAgain ? '' : 'data-focus'}><span class="key k-back"></span>${t('home')}</button></div>`
    } else {
      const ready = v.ready[v.me]
      foot = ready
        ? `<p class="status">${t('waitingOthers')}</p>`
        : `<div class="opts"><button class="act primary" data-act="next" data-focus><span class="key k-confirm"></span>${t('nextRound')}</button></div>`
    }
    return `<div class="sheet result" role="dialog" aria-label="${esc(title)}"><h2>${v.phase === 'over' ? t('over') : esc(title)}</h2>` +
      `<div class="wins">${rows.join('')}</div><ul class="scores">${scores}</ul>${foot}</div>`
  }

  overlaySheet(v) {
    if (!this.overlay) return ''
    if (this.overlay === 'scores') {
      const rows = [...Array(v.n).keys()].map(p => `<li class="${p === v.me ? 'me' : ''}"><span>${esc(this.name(p))}</span><b>${v.score[p]}</b></li>`).join('')
      return `<div class="sheet small"><h2>${t('scores')}</h2><ul class="scores">${rows}</ul>` +
        `<div class="opts"><button class="act" data-act="close" data-focus data-back><span class="key k-back"></span>${t('close')}</button></div></div>`
    }
    const extra = (this.extraMenu?.() ?? []).map(x => `<button class="act" data-act="extra" data-id="${x.id}">${esc(x.label)}</button>`).join('')
    return `<div class="sheet small menu"><h2>${t('menu')}</h2><div class="opts col">` +
      `<button class="act primary" data-act="close" data-focus data-back>${t('resume')}</button>` +
      `<button class="act" data-act="scores">${t('scores')}</button>` +
      `<button class="act" data-act="rules">${t('rules')}</button>` +
      `<button class="act" data-act="sound">${t('sound')}: ${sound.enabled() ? t('on') : t('off')}</button>` +
      `<button class="act" data-act="sort">${t('sortHand')}: ${t(this.manual ? 'sort.manual' : 'sort.auto')}</button>` +
      extra +
      `<button class="act" data-act="leave">${t('leave')}</button></div></div>`
  }

  // ---------- events from the engine ----------

  announce(v) {
    for (const e of v.events) {
      if (e.n <= this.seen) continue
      if (this.seen === 0 && v.events.length > 1 && e.n < v.seq) continue
      if (e.t === 'discard') {
        sound.play('tap')
        if (e.riichi) this.shout(e.seat, t('riichi'))
      } else if (e.t === 'call') {
        sound.play('call')
        this.shout(e.seat, t(e.call === 'kan' ? 'kan' : e.call))
      } else if (e.t === 'win') {
        sound.play('win')
        this.shout(e.seat, t(e.how))
      }
    }
    this.seen = v.seq
  }

  shout(seat, text) {
    const v = this.v
    const rel = (seat - v.me + v.n) % v.n
    const pos = rel === 0 ? 'me' : POS[v.n][rel - 1]
    const el = h('div', {class: `shout at-${pos}`}, `${text}!`)
    this.shouts.append(el)
    setTimeout(() => el.remove(), 1400)
  }

  // ---------- input ----------

  click(e) {
    // A click from a key or a script has no detail: that one counts.
    const drop = this.dropped && e.detail > 0
    this.dropped = false
    const b = e.target.closest('[data-act]')
    if (!b || drop) return
    const act = b.dataset.act
    const v = this.v
    if (act === 'tile') {
      if (!this.myTurn() && !this.manual) return
      const x = this.hand.row[b.dataset.i]
      if (this.sel === x) this.discardSel()
      else {
        this.sel = x
        this.render(v)
      }
    } else if (act === 'discard') this.discardSel()
    else if (act === 'riichi') this.toggleRiichi()
    else if (act === 'tsumo') this.client.send({t: 'tsumo'})
    else if (act === 'kan') this.client.send({t: 'kan', k: Number(b.dataset.k)})
    else if (act === 'claim') this.claim(Number(b.dataset.i))
    else if (act === 'next') this.client.send({t: 'next'})
    else if (act === 'again') this.onAgain?.()
    else if (act === 'leave') this.onLeave?.()
    else if (act === 'menu') this.setOverlay('menu')
    else if (act === 'close') this.setOverlay(null)
    else if (act === 'scores') this.setOverlay('scores')
    else if (act === 'rules') this.openRules()
    else if (act === 'sound') {
      sound.setEnabled(!sound.enabled())
      this.render(v)
    } else if (act === 'sort') {
      this.manual = !this.manual
      this.drag = null
      store.setSort(this.manual ? 'manual' : 'auto')
      this.render(v)
    } else if (act === 'extra') this.extraMenu?.().find(x => x.id === b.dataset.id)?.run()
  }

  setOverlay(o) {
    this.overlay = o
    this.render(this.v)
  }

  // The guide lies over the game. The game goes on below it.
  openRules() {
    if (this.overlay) this.setOverlay(null)
    openGuide({rules: this.v.rules})
  }

  toggleRiichi() {
    this.riichiMode = !this.riichiMode
    if (this.riichiMode) {
      if (!this.discardable(this.sel?.k)) this.sel = this.hand.row.find(x => this.discardable(x.k)) ?? null
    }
    this.render(this.v)
  }

  discardSel() {
    if (!this.myTurn()) return
    const k = this.sel?.k
    if (k == null || !this.discardable(k)) return
    this.gone = this.sel
    this.client.send({t: 'discard', k, riichi: this.riichiMode || undefined})
    this.riichiMode = false
  }

  // ---------- my own order ----------

  // Move the chosen tile one place, with a key or a gamepad.
  moveSel(step) {
    const at = this.hand.row.indexOf(this.sel)
    if (at < 0) return
    this.hand.row = moveTile(this.hand.row, this.sel, at + step)
    this.render(this.v)
  }

  dragDown(e) {
    if (!e.isPrimary) return
    this.dropped = false
    const b = e.target.closest('.hand [data-act="tile"]')
    if (!this.manual || !b || e.button) return
    const from = Number(b.dataset.i)
    const r = b.getBoundingClientRect()
    this.drag = {id: e.pointerId, tile: this.hand.row[from], from, x: e.clientX, y: e.clientY, grab: e.clientX - r.left - r.width / 2, on: false}
  }

  dragMove(e) {
    const d = this.drag
    if (e.pointerId !== d?.id) return
    if (!d.on) {
      if (!e.buttons) return (this.drag = null) // let go outside the window
      // A small move is still a tap.
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return
      d.on = true
      // The game element stays when a render replaces the tile.
      try {
        this.el.setPointerCapture(d.id)
      } catch {}
      d.x = e.clientX
      this.render(this.v)
    }
    d.x = e.clientX
    // Pass a neighbour when the middle of the tile comes near its middle.
    const at = this.hand.row.indexOf(d.tile)
    const x = d.x - d.grab
    let to = 0
    this.handTiles().forEach((el, i) => {
      if (i !== at && x > this.middle(el) + el.offsetWidth * (i < at ? 0.3 : -0.3)) to++
    })
    if (to === at) return this.placeDrag()
    this.hand.row = moveTile(this.hand.row, d.tile, to)
    this.render(this.v)
  }

  dragEnd(e, cancel = false) {
    const d = this.drag
    if (e.pointerId !== d?.id) return
    this.drag = null
    if (!d.on) return
    this.dropped = true
    if (cancel) this.hand.row = moveTile(this.hand.row, d.tile, d.from)
    this.render(this.v)
  }

  handTiles() {
    return [...this.el.querySelectorAll('.hand .tile')]
  }

  // The place of a tile in the row, without its transform.
  middle(el) {
    return this.el.getBoundingClientRect().left + el.offsetLeft + el.offsetWidth / 2
  }

  // Keep the dragged tile under the finger, also after a render.
  placeDrag() {
    const d = this.drag
    const el = d?.on && this.handTiles()[this.hand.row.indexOf(d.tile)]
    if (el) el.style.transform = `translate(${d.x - d.grab - this.middle(el)}px, -12%)`
  }

  claim(i) {
    const c = this.v.round.claim
    const opts = [...c.mine, {t: 'pass'}]
    const a = opts[i]
    if (a) this.client.send(a)
  }

  intent(i) {
    const v = this.v
    if (!v) return false
    if (i === 'help') return this.openRules(), true
    if (i === 'menu') {
      this.setOverlay(this.overlay ? null : 'menu')
      return true
    }
    if (this.overlay) {
      if (i === 'back' || (i === 'scores' && this.overlay === 'scores')) {
        this.setOverlay(null)
        return true
      }
      return false // default navigation inside the sheet
    }
    if (i === 'scores') return this.setOverlay('scores'), true
    if (v.phase === 'result' || v.phase === 'over') {
      if (i === 'confirm' && document.activeElement?.dataset?.act) return false
      if (i === 'confirm' && v.phase === 'result' && !v.ready[v.me]) return this.client.send({t: 'next'}), true
      return false
    }
    // Also when it is not my turn, and next to a choice of calls. In automatic
    // order the keys do what they do without Shift.
    if (i === 'moveLeft' || i === 'moveRight') {
      if (this.manual) this.moveSel(i === 'moveLeft' ? -1 : 1)
      return this.manual
    }
    const c = v.round.claim
    if (v.phase === 'claim' && c?.mine && !c.answered) {
      const opts = [...c.mine, {t: 'pass'}]
      if (i === 'left' || i === 'up') this.claimSel = (this.claimSel - 1 + opts.length) % opts.length
      else if (i === 'right' || i === 'down') this.claimSel = (this.claimSel + 1) % opts.length
      else if (i === 'confirm') return this.claim(this.claimSel), true
      else if (i === 'back') return this.claim(opts.length - 1), true
      else if (i === 'win') {
        const r = opts.findIndex(a => a.t === 'ron')
        if (r >= 0) this.claim(r)
        return true
      } else if (i === 'call') {
        const r = opts.findIndex(a => ['pon', 'mkan', 'chii'].includes(a.t))
        if (r >= 0) this.claim(r)
        return true
      } else return true
      this.render(v)
      return true
    }
    if (i === 'up' || i === 'down') return this.opps.scrollBy(0, i === 'up' ? -60 : 60), true
    if (!this.myTurn() && !(this.manual && (i === 'left' || i === 'right'))) return true
    if (i === 'left' || i === 'right') {
      const row = this.hand.row
      const step = i === 'left' ? -1 : 1
      let s = Math.max(0, row.indexOf(this.sel))
      for (let n = 0; n < row.length; n++) {
        s = (s + step + row.length) % row.length
        if (!this.riichiMode || this.discardable(row[s].k)) break
      }
      this.sel = row[s] ?? null
      this.render(v)
    } else if (i === 'confirm') this.discardSel()
    else if (i === 'riichi') {
      if (v.legal.some(a => a.riichi)) this.toggleRiichi()
    } else if (i === 'win') {
      if (v.legal.some(a => a.t === 'tsumo')) this.client.send({t: 'tsumo'})
    } else if (i === 'call') {
      const k = v.legal.find(a => a.t === 'kan')
      if (k) this.client.send(k)
    } else if (i === 'back' && this.riichiMode) this.toggleRiichi()
    return true
  }
}
