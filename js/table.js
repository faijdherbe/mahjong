// A table runs one game: the engine state, the bots, the timers of the claim
// window, and a view for each seat. Solo play and the network host both use it.

import * as G from './game.js'
import {decide} from './ai.js'

// Milliseconds. `claim: 0` means no time limit: the claim window stays open
// until every human has called or passed. (Infinity does not survive JSON.)
export const TIMING = {bot: 700, pause: 900, claim: 4000}

export class Table extends EventTarget {
  // seats: [{name, bot: null|'easy'|'normal'|'strong'}]
  constructor({rules, opts, seats, seed, state, timing}) {
    super()
    this.timing = {...TIMING, ...timing}
    this.noLimit = this.timing.claim === 0
    this.s = {...(state ?? G.newGame({rules, opts, seats, seed})), askAll: this.noLimit}
    this.away = new Set() // human seats that a bot plays for now
    this.timers = []
    this.claimEnds = 0
    this.claimStarted = 0
    this.paused = false
    queueMicrotask(() => this.step())
  }

  get state() {
    return this.s
  }

  isBot(seat) {
    return !!this.s.seats[seat].bot || this.away.has(seat)
  }

  view(seat) {
    const v = G.view(this.s, seat)
    // null: no time limit.
    v.claimLeft = this.s.phase !== 'claim' ? 0 : this.noLimit ? null : Math.max(0, this.claimEnds - Date.now())
    v.away = [...this.away]
    return v
  }

  act(seat, action) {
    if (this.paused) return
    try {
      this.s = G.act(this.s, seat, action)
    } catch (e) {
      console.warn(e.message)
      return false
    }
    this.step()
    return true
  }

  // Seat a human in place of a bot, or the other way round.
  setSeat(seat, patch) {
    this.s = {...this.s, seats: this.s.seats.map((x, i) => (i === seat ? {...x, ...patch} : x))}
    this.step()
  }

  setAway(seat, away) {
    if (away) this.away.add(seat)
    else this.away.delete(seat)
    this.step()
  }

  clear() {
    for (const t of this.timers) clearTimeout(t)
    this.timers = []
  }

  later(ms, fn) {
    this.timers.push(setTimeout(fn, ms))
  }

  stop() {
    this.clear()
    this.paused = true
  }

  // Decide what happens next and tell every seat.
  step() {
    this.clear()
    const s = this.s
    if (s.phase === 'claim' && !this.claimStarted) {
      this.claimStarted = Date.now()
      const humans = G.pendingClaims(s).filter(p => !this.isBot(p))
      this.claimEnds = this.claimStarted + (humans.length ? this.timing.claim : this.timing.pause)
    }
    if (s.phase !== 'claim') this.claimStarted = this.claimEnds = 0
    this.dispatchEvent(new Event('change'))
    if (this.paused) return

    if (s.phase === 'turn') {
      const seat = s.round.turn
      if (this.isBot(seat)) this.later(this.timing.bot, () => this.botMove(seat))
    } else if (s.phase === 'claim') {
      for (const p of G.pendingClaims(s)) {
        // Bots answer within the pause, so the window never closes on them.
        if (this.isBot(p)) this.later(Math.random() * this.timing.pause * 0.5, () => this.botMove(p))
      }
      const now = Date.now()
      const done = G.pendingClaims(s).length === 0
      const wait = done ? Math.max(0, this.claimStarted + this.timing.pause - now) : Math.max(0, this.claimEnds - now)
      // Without a limit, only the last answer closes the window. When a bot takes
      // over a seat, step() runs again and the bot answers for it.
      if (done || !this.noLimit) this.later(wait, () => this.act(-1, {t: 'resolve'}))
    } else if (s.phase === 'result') {
      // Away seats are ready at once; the round goes on when every human is.
      for (const p of this.away) if (!s.ready[p]) this.later(0, () => this.act(p, {t: 'next'}))
      if (s.ready.every(Boolean)) this.later(this.timing.pause * 3, () => this.act(-1, {t: 'next'}))
    }
  }

  botMove(seat) {
    const v = G.view(this.s, seat)
    const level = this.s.seats[seat].bot ?? 'normal'
    const a = decide(v, level)
    if (a) this.act(seat, a)
  }
}
