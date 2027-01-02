// Keyboard, gamepad and touch become the same intents:
// left right up down confirm back win call riichi scores menu help, and
// moveLeft moveRight to move a tile in the hand.
// The active screen sets a handler; when it does not take an intent, the
// default moves the focus between buttons and clicks the focused one.

let handler = null
let device = 'keys'
let overlay = null // the rules guide: {intent(i), key(e)}, takes all input
let onHelp = null
let stale = false

export const setHandler = fn => (handler = fn)
export const setHelp = fn => (onHelp = fn)
// A key or button that is still down when the overlay opens or closes must
// not repeat into the other screen.
export function setOverlay(o) {
  overlay = o
  stale = true
  for (const x of held.values()) x.next = Infinity
}
export const lastDevice = () => device

function setDevice(d) {
  if (d === device) return
  device = d
  document.body.dataset.input = d
}
document.body.dataset.input = device

function send(intent) {
  if (overlay) return overlay.intent(intent)
  if (handler?.(intent)) return
  if (intent === 'help') return onHelp?.()
  defaultNav(intent)
}

// Move between focusable controls in reading order, or by position.
function defaultNav(intent) {
  const scope = document.querySelector('dialog[open]') ?? document.getElementById('app')
  const items = [...scope.querySelectorAll('button:not([disabled]), input, select, a[href], [tabindex="0"]')].filter(el => el.offsetParent)
  if (!items.length) return
  const cur = items.indexOf(document.activeElement)
  if (intent === 'confirm') {
    if (cur >= 0 && document.activeElement.tagName !== 'INPUT') document.activeElement.click()
    else if (cur < 0) items[0].focus()
    return
  }
  if (intent === 'back') {
    const back = scope.querySelector('[data-back]')
    back?.click()
    return
  }
  if (!['left', 'right', 'up', 'down'].includes(intent)) return
  if (cur < 0) return items[0].focus()
  // Pick the nearest control in the direction of the intent.
  const r = items[cur].getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  let best = null
  for (const el of items) {
    if (el === items[cur]) continue
    const b = el.getBoundingClientRect()
    const dx = b.left + b.width / 2 - cx
    const dy = b.top + b.height / 2 - cy
    const along = {left: -dx, right: dx, up: -dy, down: dy}[intent]
    if (along <= 4) continue
    const across = intent === 'left' || intent === 'right' ? Math.abs(dy) : Math.abs(dx)
    const score = along + across * 2.5
    if (!best || score < best.score) best = {el, score}
  }
  if (best) best.el.focus()
  else if (intent === 'down' || intent === 'right') items[(cur + 1) % items.length].focus()
  else items[(cur - 1 + items.length) % items.length].focus()
}

// ---------- keyboard ----------

const KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', h: 'left', l: 'right', k: 'up', j: 'down',
  Enter: 'confirm', ' ': 'confirm', Escape: 'back', Backspace: 'back', w: 'win', c: 'call', r: 'riichi',
  Tab: 'scores', m: 'menu', '?': 'help'
}
// With Shift. A screen that does not take these gets the key without Shift.
const SHIFT = {ArrowLeft: 'moveLeft', ArrowRight: 'moveRight', H: 'moveLeft', L: 'moveRight'}

addEventListener('keydown', e => {
  if (!e.repeat) stale = false
  else if (stale) return e.preventDefault()
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
  if (typing && !['Escape', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  if (typing && e.key === 'Enter') return
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (overlay?.key(e)) {
    setDevice('keys')
    return e.preventDefault()
  }
  const move = e.shiftKey && !overlay && SHIFT[e.key]
  if (move && handler?.(move)) {
    setDevice('keys')
    return e.preventDefault()
  }
  const intent = KEYS[e.key]
  if (!intent) return
  setDevice('keys')
  // Let the browser handle Enter and Space on a focused button (a click).
  if ((e.key === 'Enter' || e.key === ' ') && !handler && !overlay && document.activeElement?.tagName === 'BUTTON') return
  e.preventDefault()
  send(intent)
})

addEventListener('pointerdown', e => setDevice(e.pointerType === 'mouse' ? 'keys' : 'touch'), {capture: true})

// ---------- gamepad (standard mapping) ----------

const PAD = {0: 'confirm', 1: 'back', 2: 'call', 3: 'win', 4: 'scores', 5: 'riichi', 6: 'moveLeft', 7: 'moveRight', 8: 'help', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right'}
const REPEAT = {first: 380, next: 140}
const held = new Map()

function poll(now) {
  const pads = navigator.getGamepads?.() ?? []
  const down = new Set()
  for (const p of pads) {
    if (!p || p.mapping !== 'standard') continue
    p.buttons.forEach((b, i) => b.pressed && PAD[i] && down.add(PAD[i]))
    const [x, y] = p.axes
    if (x < -0.6) down.add('left')
    if (x > 0.6) down.add('right')
    if (y < -0.6) down.add('up')
    if (y > 0.6) down.add('down')
  }
  for (const intent of down) {
    const h = held.get(intent)
    const dir = ['left', 'right', 'up', 'down', 'moveLeft', 'moveRight'].includes(intent)
    if (!h) {
      held.set(intent, {at: now, next: now + REPEAT.first})
      setDevice('pad')
      send(intent)
    } else if (dir && now >= h.next) {
      h.next = now + REPEAT.next
      send(intent)
    }
  }
  for (const k of [...held.keys()]) if (!down.has(k)) held.delete(k)
  requestAnimationFrame(poll)
}
addEventListener('gamepadconnected', () => setDevice('pad'))
requestAnimationFrame(poll)

// Short rumble, where the pad or phone supports it.
export function buzz(ms = 60) {
  for (const p of navigator.getGamepads?.() ?? []) {
    p?.vibrationActuator?.playEffect?.('dual-rumble', {duration: ms, strongMagnitude: 0.5, weakMagnitude: 0.4}).catch(() => {})
  }
  if (device === 'touch') navigator.vibrate?.(ms)
}
