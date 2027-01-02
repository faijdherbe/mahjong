// localStorage helpers. Every access is guarded: storage can be unavailable.

const P = 'mahjong.'

function read(key, fallback) {
  try {
    const v = localStorage.getItem(P + key)
    return v == null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(P + key)
    else localStorage.setItem(P + key, JSON.stringify(value))
  } catch {}
}

export const getName = () => read('name', '')
export const setName = n => write('name', n)
export const getLang = () => read('lang', '')
export const setLang = l => write('lang', l)
export const getSound = () => read('sound', true)
export const setSound = v => write('sound', v)
// How the own hand is sorted: 'auto' or 'manual'.
export const getSort = () => read('sort', 'auto')
export const setSort = v => write('sort', v)

// The last setup, so the next game starts the same way.
export const getSetup = () => read('setup', null)
export const setSetup = s => write('setup', s)

// A solo game in progress, restored after a refresh.
export const getSolo = () => read('solo', null)
export const setSolo = s => write('solo', s)

// A hosted game in progress: {roomId, password, lobby, state}.
export const getHosted = () => read('hosted', null)
export const setHosted = s => write('hosted', s)
