// The rules guide: an overlay above any screen, also above a running game.
// The game below keeps its state, its timers and its connection. While the
// guide is open it takes all input (input.js) and #app is inert.

import {t, getLang, tileName} from './i18n.js'
import {tileSvg} from './tilesvg.js'
import {kinds, kindOf, nextInSuit} from './tiles.js'
import {h} from './ui.js'
import {setOverlay, lastDevice} from './input.js'
import {RULES} from './game.js'
import {SECTIONS, SETTINGS, TERMS, OPEN_VALUE, EXAMPLES, FURITEN, TAKE, SHAPES, MELDS, LINK, INLINE, sectionText, termOf} from './guide/data.js'
import en from './guide/en.js'
import nl from './guide/nl.js'
import de from './guide/de.js'
import ja from './guide/ja.js'

const TEXTS = {en, nl, de, ja}
let open = null

export function openGuide({rules = 'sharecafe', onClose} = {}) {
  open ??= new Guide(rules, onClose)
}

// ---------- content ----------

const tile = (k, cls = 'sm') =>
  h('span', {class: `tile ${cls}`, role: 'img', 'aria-label': k == null ? '' : tileName(k), title: k == null ? '' : tileName(k), innerHTML: tileSvg(k)})
const tiles = (codes, cls) => kinds(codes).map(k => tile(k, cls))
const group = (...kids) => h('span', {class: 'meld'}, kids)
const hint = (key, label) => h('span', {class: 'g-hint'}, h('span', {class: `key k-${key}`}), label)

// Everything that depends on the language and the rule set.
class Content {
  constructor(rules) {
    this.rules = rules
    this.T = TEXTS[getLang()] ?? en
    this.vars = RULES[rules].defaults
  }

  link(id, label) {
    return h('a', {class: 'g-link', role: 'link', tabindex: 0, 'data-term': id}, label ?? termOf(this.T, this.rules, id)[0].toLocaleLowerCase(getLang()))
  }

  inline(text) {
    return text.split(INLINE).filter(Boolean).map(s => {
      const link = s.match(LINK)
      if (link) return this.link(link[1], link[2])
      if (s.startsWith('**')) return h('b', {}, this.inline(s.slice(2, -2)))
      if (/^\{[mps]\d/.test(s)) return h('span', {class: 'g-tiles'}, tiles(s.slice(1, -1), 'xs'))
      if (s.startsWith('{t:')) return t(s.slice(3, -1))
      if (s.startsWith('{')) return String(this.vars[s.slice(1, -1)])
      return s
    })
  }

  // Lines become paragraphs, headings, lists and figures.
  blocks(text) {
    const out = []
    let list = null
    for (const line of text.split('\n')) {
      if (line.startsWith('- ')) {
        if (!list) out.push((list = h('ul', {})))
        list.append(h('li', {}, this.inline(line.slice(2))))
        continue
      }
      list = null
      if (line.startsWith('## ')) out.push(h('h3', {}, line.slice(3)))
      else if (line.startsWith('@')) out.push(this.figure(...line.slice(1).split(':')))
      else out.push(h('p', {}, this.inline(line)))
    }
    return out
  }

  // A hand: closed tiles, the winning tile apart, then the melds.
  hand(x) {
    const melds = (x.melds ?? []).map(([, list, called]) => this.meld(list, called))
    return h('div', {class: 'g-hand'}, group(tiles(x.hand)), x.win && group(tile(kindOf(x.win), 'sm g-win')), melds)
  }

  meld(list, called) {
    const at = called ? kinds(list).indexOf(kindOf(called)) : -1
    return group(kinds(list).map((k, i) => tile(k, i === at ? 'sm side' : 'sm')))
  }

  example(id) {
    const x = EXAMPLES[this.rules][id]
    const u = this.T.ui
    const total = x.items?.reduce((a, [, p]) => a + p, 0)
    const parts = x.items?.map(([k, p]) => `${t('y.' + k)} ${p}`).join(' + ')
    const show = (label, k) => h('span', {class: 'g-ind'}, label, tile(kindOf(k), 'xs'))
    return h('div', {class: 'g-example'},
      this.hand(x),
      h('p', {}, h('b', {}, t(x.how)), ' · ', x.items ? (x.items.length > 1 ? `${parts} = ` : `${t('y.' + x.items[0][0])} `) : u.noWin, x.items && h('b', {}, String(total)),
        x.ura ? show(u.ura, x.ura) : x.ind && show(u.ind, x.ind),
        x.dora && show(t('dora'), x.dora)))
  }

  valueTable(values, texts) {
    return h('ul', {class: 'g-values'}, Object.entries(values).map(([k, p]) => h('li', {},
      h('b', {class: 'g-name'}, t('y.' + k)),
      h('b', {class: 'g-pts'}, OPEN_VALUE[k] && this.rules === 'sharecafe' ? `${p} / ${OPEN_VALUE[k]}` : String(p)),
      h('p', {}, texts[k]),
      h('div', {class: 'g-examples'}, this.example(k), EXAMPLES[this.rules][k + 'Open'] && this.example(k + 'Open')))))
  }

  payTable(n) {
    const u = this.T.ui
    const all = [...Array(n).keys()]
    const th = (text, props) => h('th', {scope: 'col', ...props}, text)
    return h('table', {class: 'g-pay'},
      h('caption', {}, u.payPlayers.replace('{n}', n)),
      h('thead', {},
        h('tr', {}, th(u.payTotal, {rowSpan: 2}), th(u.payDealer), th(u.payOther, {colSpan: 2})),
        h('tr', {}, th(u.payEach), th(u.payRest), th(u.payDeal))),
      h('tbody', {}, [1, 2, 3, 4, 5, 6, 7, 8].map(p => {
        const dealer = RULES.sharecafe.tsumoPay(p, 0, 0, n, all)
        const other = RULES.sharecafe.tsumoPay(p, 1, 0, n, all)
        return h('tr', {}, h('th', {scope: 'row'}, p), h('td', {}, dealer[1]), h('td', {}, other[2]), h('td', {}, other[0]))
      })))
  }

  settings() {
    const u = this.T.ui
    const name = (key, v) => (typeof v === 'boolean' ? t(v ? 'on' : 'off') : key === 'laps' ? t(`laps.${v}`) : String(v))
    return h('dl', {class: 'g-settings'}, SETTINGS[this.rules].map(([key, label, values]) => [
      h('dt', {}, t(label)),
      h('dd', {}, values && h('p', {class: 'g-options'}, `${values.map(v => name(key, v)).join(' · ')} – ${u.default}: `, h('b', {}, name(key, this.vars[key]))), h('p', {}, this.T.set[key]))
    ]))
  }

  figure(name, arg) {
    const u = this.T.ui
    const labelled = (label, ...x) => h('span', {class: 'g-labelled'}, h('span', {class: 'g-hand'}, x), label)
    const fig = (cls, ...x) => h('div', {class: `g-fig ${cls}`}, x)
    switch (name) {
      case 'tiles':
        return fig('col', [0, 1, 2].map(s => h('div', {class: 'g-suit'}, h('span', {class: 'g-hand'}, [0, 1, 2].map(i => tile(s * 3 + i))), t(`suit.${s}`))))
      case 'dead':
        return fig('', labelled(u.ind, tile(3)), labelled(u.ind2, tile(null)), labelled(u.ura, tile(null), tile(null)))
      case 'meld':
        return fig('', this.meld(...MELDS[arg]))
      case 'shapes':
        return fig('', SHAPES[this.rules].map(x => h('span', {class: 'g-hand'}, x.split('|').map(g => group(tiles(g))))))
      case 'noYaku':
        return this.example('noYaku')
      case 'furiten':
        return fig('', labelled(u.hand, tiles(FURITEN.hand)), labelled(u.waits, tile(kindOf(FURITEN.wait), 'sm g-win')), labelled(t('yourDiscards'), tiles(FURITEN.discards)))
      case 'dora':
        return fig('', [3, 4, 5].map(k => h('span', {class: 'g-hand'}, tile(k), h('span', {class: 'arrow'}, '→'), tile(nextInSuit(k)))))
      case 'take':
        return fig('', h('b', {}, `${t('points', {n: TAKE.points})} =`), h('span', {class: 'g-hand'}, tiles(TAKE.tiles)))
      case 'yaku':
        return this.valueTable({...RULES.sharecafe.YAKU, dora: 1, ura: 1}, this.T.yaku)
      case 'points':
        return this.valueTable(RULES.taipa.POINTS, this.T.points)
      case 'pay':
        return this.payTable(Number(arg))
      case 'settings':
        return this.settings()
      case 'keys':
        return h('div', {class: 'g-keys'}, h('p', {}, t('help.keys')), h('p', {}, t('help.pad')))
      case 'glossary':
        return h('dl', {class: 'g-terms'}, TERMS[this.rules].map(id => {
          const [label, text] = termOf(this.T, this.rules, id)
          return h('div', {tabindex: -1, 'data-entry': id}, h('dt', {}, label), h('dd', {}, this.inline(text)))
        }))
    }
  }

  sections() {
    return SECTIONS[this.rules].map(id => h('section', {'data-section': id}, h('h2', {}, this.T.title[id]), this.blocks(sectionText(this.T, this.rules, id))))
  }
}

// ---------- the overlay ----------

class Guide {
  constructor(rules, onClose) {
    this.onClose = onClose
    this.app = document.getElementById('app')
    this.before = document.activeElement
    this.trail = [] // links to go back to
    const u = (TEXTS[getLang()] ?? en).ui
    this.tabs = h('div', {class: 'g-tabs', role: 'group', 'aria-label': t('ruleSet')}, Object.keys(SECTIONS).map(id =>
      h('button', {class: 'act', 'data-rules': id, onclick: () => this.show(id)}, t('rules.' + id))))
    this.nav = h('nav', {class: 'g-nav', 'aria-label': t('rules')})
    this.body = h('div', {class: 'g-body', tabindex: -1})
    this.backBtn = h('button', {class: 'act primary g-back', hidden: true, onclick: () => this.back()}, h('span', {class: 'key k-back'}), u.back)
    this.el = h('div', {class: 'guide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('rules')},
      h('header', {class: 'g-head'}, this.tabs, h('button', {class: 'icon g-close', 'aria-label': t('close'), onclick: () => this.close()}, '×')),
      this.nav,
      this.body,
      h('footer', {class: 'g-foot'}, this.backBtn,
        hint('scroll', u.scroll), hint('links', u.links), hint('confirm', u.follow), hint('section', u.section), hint('call', u.swap), hint('back', u.return), hint('help', t('close'))))
    this.el.addEventListener('click', e => {
      const a = e.target.closest('[data-term]')
      if (a) this.follow(a)
    })
    this.body.addEventListener('scroll', () => this.mark(), {passive: true})
    this.app.inert = true
    document.body.append(this.el)
    setOverlay({intent: i => this.intent(i), key: e => this.key(e)})
    this.show(rules)
    this.body.focus({preventScroll: true})
  }

  // Show a rule set, in the same section when it has one.
  show(rules) {
    if (rules === this.rules) return
    const at = this.current
    this.rules = rules
    const c = new Content(rules)
    this.ids = SECTIONS[rules]
    this.trail = []
    this.backBtn.hidden = true
    this.body.replaceChildren(...c.sections())
    this.nav.replaceChildren(...this.ids.map(id => h('button', {'data-to': id, onclick: () => this.jump(id)}, c.T.title[id])))
    for (const b of this.tabs.children) b.setAttribute('aria-pressed', b.dataset.rules === rules)
    this.current = null
    this.jump(this.ids.includes(at) ? at : this.ids[0])
    // The link that had the focus is gone.
    if (!this.el.contains(document.activeElement)) this.body.focus({preventScroll: true})
  }

  section(id) {
    return this.body.querySelector(`[data-section="${id}"]`)
  }

  jump(id) {
    this.trail = []
    this.backBtn.hidden = true
    this.body.scrollTop = id === this.ids[0] ? 0 : this.section(id).offsetTop
    this.mark()
  }

  // Previous or next section. Previous first goes to the start of this one.
  step(dir) {
    const i = this.ids.indexOf(this.current)
    const inside = this.body.scrollTop - this.section(this.current).offsetTop > 40
    const to = this.ids[dir < 0 && inside ? i : i + dir]
    if (to) this.jump(to)
    if (this.body.contains(document.activeElement)) this.body.focus({preventScroll: true})
  }

  // Mark the section at the top of the view.
  mark() {
    const top = this.body.scrollTop + 60
    let id = this.ids[0]
    for (const x of this.ids) if (this.section(x).offsetTop <= top) id = x
    if (id === this.current) return
    this.current = id
    for (const b of this.nav.children) {
      const on = b.dataset.to === id
      b.setAttribute('aria-current', on)
      if (!on) continue
      this.nav.scrollLeft = b.offsetLeft - (this.nav.clientWidth - b.offsetWidth) / 2
      this.nav.scrollTop = b.offsetTop - (this.nav.clientHeight - b.offsetHeight) / 2
    }
  }

  inView(el) {
    const r = el.getBoundingClientRect()
    const b = this.body.getBoundingClientRect()
    return r.bottom > b.top + 4 && r.top < b.bottom - 4
  }

  // Move the focus over all buttons and links, starting from what is in view.
  move(dir) {
    const all = [...this.el.querySelectorAll('button, [data-term]')].filter(x => x.offsetParent)
    const inBody = all.filter(x => this.body.contains(x))
    const cur = document.activeElement
    const i = all.indexOf(cur)
    let to
    if (i >= 0 && (!this.body.contains(cur) || this.inView(cur))) to = all[(i + dir + all.length) % all.length]
    else {
      // No link has the focus here: take the first one after the focused
      // glossary entry, or else the first one in view.
      const entry = cur?.dataset?.entry && this.inView(cur) ? cur : null
      const list = dir > 0 ? inBody : inBody.toReversed()
      const side = dir > 0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING
      const edge = this.body.getBoundingClientRect()
      to = list.find(x => (entry ? entry.compareDocumentPosition(x) & side : dir > 0 ? x.getBoundingClientRect().top >= edge.top : x.getBoundingClientRect().bottom <= edge.bottom)) ?? all[0]
    }
    to.focus({preventScroll: true})
    if (this.body.contains(to) && !this.fullyInView(to)) to.scrollIntoView({block: 'center'})
    else if (this.nav.contains(to)) to.scrollIntoView({block: 'nearest', inline: 'nearest'})
  }

  fullyInView(el) {
    const r = el.getBoundingClientRect()
    const b = this.body.getBoundingClientRect()
    return r.top >= b.top && r.bottom <= b.bottom
  }

  follow(a) {
    const entry = this.body.querySelector(`[data-entry="${a.dataset.term}"]`)
    this.trail.push({a, top: this.body.scrollTop})
    this.backBtn.hidden = false
    entry.scrollIntoView({block: 'center'})
    entry.focus({preventScroll: true})
  }

  // Back to the link that was followed, or out of the guide.
  back() {
    const from = this.trail.pop()
    if (!from) return this.close()
    this.backBtn.hidden = !this.trail.length
    this.body.scrollTop = from.top
    if (!this.fullyInView(from.a)) from.a.scrollIntoView({block: 'center'})
    from.a.focus({preventScroll: true})
  }

  confirm() {
    const a = document.activeElement
    if (a?.matches('.guide button, .guide [data-term]') && (!this.body.contains(a) || this.inView(a))) a.click()
    else this.page(1)
  }

  page(dir) {
    this.body.scrollTop += dir * this.body.clientHeight * 0.85
  }

  // The guide takes every intent, so none reaches the game.
  intent(i) {
    const line = lastDevice() === 'pad' ? 110 : 60
    if (i === 'up') this.body.scrollTop -= line
    else if (i === 'down') this.body.scrollTop += line
    else if (i === 'left') this.move(-1)
    else if (i === 'right') this.move(1)
    else if (i === 'scores') this.step(-1)
    else if (i === 'riichi') this.step(1)
    else if (i === 'call') this.show(this.ids === SECTIONS.taipa ? 'sharecafe' : 'taipa')
    else if (i === 'confirm') this.confirm()
    else if (i === 'back') this.back()
    else if (i === 'help' || i === 'menu') this.close()
  }

  // Keys that only a keyboard has.
  key(e) {
    if (e.key === 'Tab') this.move(e.shiftKey ? -1 : 1)
    else if (e.key === 'n') this.step(1)
    else if (e.key === 'p') this.step(-1)
    else if (e.key === 'PageDown') this.page(1)
    else if (e.key === 'PageUp') this.page(-1)
    else if (e.key === 'Home') this.body.scrollTop = 0
    else if (e.key === 'End') this.body.scrollTop = this.body.scrollHeight
    else return false
    return true
  }

  close() {
    open = null
    setOverlay(null)
    this.app.inert = false
    this.el.remove()
    // The second tap of a double tap must not land on the game below.
    const shield = h('div', {class: 'g-shield'})
    document.body.append(shield)
    setTimeout(() => shield.remove(), 350)
    const focus = this.app.querySelector('[data-focus]') ?? (this.before?.isConnected ? this.before : this.app.querySelector('[autofocus], button'))
    focus?.focus({preventScroll: true})
    this.onClose?.()
  }
}
