// Small synthesized sounds. Audio starts only after the first user input.

import * as store from './store.js'

let ctx = null
let on = store.getSound()

export const enabled = () => on
export function setEnabled(v) {
  on = v
  store.setSound(v)
}

const unlock = () => {
  if (!ctx) {
    try {
      ctx = new AudioContext()
    } catch {}
  }
  ctx?.resume?.()
}
addEventListener('pointerdown', unlock, {once: true, capture: true})
addEventListener('keydown', unlock, {once: true, capture: true})

function tone(freq, start, dur, type = 'triangle', gain = 0.12) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur)
  o.connect(g).connect(ctx.destination)
  o.start(ctx.currentTime + start)
  o.stop(ctx.currentTime + start + dur + 0.02)
}

export function play(name) {
  if (!on || !ctx || ctx.state !== 'running') return
  if (name === 'tap') tone(1400, 0, 0.05, 'square', 0.04)
  else if (name === 'call') {
    tone(660, 0, 0.12)
    tone(880, 0.08, 0.14)
  } else if (name === 'win') {
    tone(523, 0, 0.18)
    tone(659, 0.1, 0.18)
    tone(784, 0.2, 0.3)
  }
}
