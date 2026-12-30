// Tile faces as SVG. Own drawings: characters, dots and bamboo, 1 to 3.

const KANJI = ['一', '二', '三']
const FONT = "TileKanji, 'Shippori Mincho B1', 'Noto Serif CJK JP', serif"

function face(k) {
  const s = Math.floor(k / 3)
  const n = (k % 3) + 1
  if (s === 0) {
    return `<text x="15" y="17.5" text-anchor="middle" font-size="13.5" font-weight="800" font-family="${FONT}" fill="var(--ink)">${KANJI[n - 1]}</text>` +
      `<text x="15" y="34" text-anchor="middle" font-size="14" font-weight="800" font-family="${FONT}" fill="var(--red)">萬</text>`
  }
  if (s === 1) {
    const pos = {1: [[15, 20, 9.5]], 2: [[15, 11, 6.5], [15, 29, 6.5]], 3: [[8.5, 9.5, 5.2], [15, 20, 5.2], [21.5, 30.5, 5.2]]}[n]
    return pos.map(([x, y, r], i) => {
      const ring = n === 3 && i === 1 ? 'var(--red)' : 'var(--blue)'
      const core = n === 1 ? 'var(--red)' : n === 3 && i === 1 ? 'var(--red)' : 'var(--blue)'
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${ring}" stroke-width="2.3"/>` +
        `<circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="${core}"/>`
    }).join('')
  }
  if (n === 1) {
    // The bird of 1 bamboo.
    return `<ellipse cx="14" cy="23" rx="7.5" ry="8.5" fill="var(--green)"/>` +
      `<circle cx="16.5" cy="11.5" r="4.6" fill="var(--green)"/>` +
      `<path d="M20.5 10.5 l5 1.6 -5 1.6z" fill="var(--red)"/>` +
      `<circle cx="17.6" cy="10.6" r="1.1" fill="var(--face)"/>` +
      `<path d="M8 21 q-4 -6 1 -11" stroke="var(--green)" stroke-width="2" fill="none"/>` +
      `<path d="M11 31 l-2.5 5.5 M17 31 l2.5 5.5" stroke="var(--red)" stroke-width="1.8" stroke-linecap="round"/>`
  }
  const stick = (x, y) =>
    `<rect x="${x - 2.3}" y="${y}" width="4.6" height="13" rx="2.2" fill="var(--green)"/>` +
    `<rect x="${x - 3}" y="${y + 5.5}" width="6" height="2" rx="1" fill="var(--green-dark)"/>`
  return n === 2 ? stick(15, 4.5) + stick(15, 22) : stick(15, 4.5) + stick(9, 22) + stick(21, 22)
}

// One tile: k = kind, or null for a back.
export function tileSvg(k) {
  if (k == null) return `<svg class="t back" viewBox="0 0 30 40" aria-hidden="true"><rect width="30" height="40" rx="4"/></svg>`
  return `<svg class="t" viewBox="0 0 30 40" aria-hidden="true"><rect class="f" width="30" height="40" rx="4"/>` +
    `<rect class="e" y="36" width="30" height="4" rx="2"/>${face(k)}</svg>`
}
