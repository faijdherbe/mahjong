// The skeleton of the rules guide: sections, settings, glossary terms and
// example hands. Pure data. test/guide.mjs plays every example through the
// engine, so the points shown here are the points the game gives.

export const SECTIONS = {
  sharecafe: ['goal', 'tiles', 'setup', 'turn', 'calls', 'win', 'riichi', 'dora', 'score', 'pay', 'end', 'settings', 'controls', 'glossary'],
  taipa: ['goal', 'tiles', 'setup', 'turn', 'calls', 'win', 'reach', 'score', 'take', 'end', 'settings', 'controls', 'glossary']
}

// Table settings: [text key, i18n label, values]. The label is also the name
// of the option in RULES.defaults, which gives the default value.
export const SETTINGS = {
  sharecafe: [['players4', 'players'], ['startChips', 'startChips', [10, 15, 20]], ['laps', 'laps', [2, 1]], ['claim', 'claimTime'], ['speed', 'botSpeed']],
  taipa: [['players2', 'players'], ['sets', 'sets', [1, 3, 5]], ['riichiLocks', 'riichiLocks', [false, true]], ['lastStanding', 'lastStanding', [true, false]], ['claim', 'claimTime'], ['speed', 'botSpeed']]
}

// Glossary terms in the order of the guide. A text can differ per rule set.
const BOTH = ['suit', 'combination', 'sequence', 'triplet', 'pair', 'closed', 'open', 'discard', 'call', 'pon', 'chii', 'kan', 'wait', 'riichi', 'tsumo', 'ron', 'dora', 'dealer']
export const TERMS = {
  sharecafe: [...BOTH, 'yaku', 'furiten', 'ippatsu', 'indicator', 'ura', 'wall', 'deadwall', 'chips', 'round', 'lap', 'wind'],
  taipa: [...BOTH, 'set', 'pile', 'pool', 'zen', 'byun', 'kanzen']
}

// Points that differ when the hand is open.
export const OPEN_VALUE = {toitoi: 1}

// Example hands. `hand` is without the winning tile. Melds: [type, tiles,
// called tile]; a kan without a called tile is closed. Flags: riichi, double,
// ippatsu, rinshan (tile after a kan), last (the wall is empty), first ('dealer'
// or 'other': nothing discarded or called yet), winner (first win of the set).
// ind = dora indicator, ura = tile under it, dora = the open dora tile.
const TWO_CHI = {hand: 'm1 m2 m3 s1 s2', win: 's3', how: 'ron'}
export const EXAMPLES = {
  sharecafe: {
    riichi: {hand: 'm1 m2 m3 s3 s3', win: 's3', how: 'ron', riichi: true, items: [['riichi', 1]]},
    double: {hand: 'm1 m2 m3 s3 s3', win: 's3', how: 'ron', double: true, items: [['double', 2]]},
    ippatsu: {hand: 'p1 p1 p1 s1 s2', win: 's3', how: 'ron', riichi: true, ippatsu: true, items: [['riichi', 1], ['ippatsu', 1]]},
    tsumo: {hand: 'm1 m3 p2 p2 p2', win: 'm2', how: 'tsumo', items: [['tsumo', 1]]},
    rinshan: {hand: 'm1 m2', melds: [['kan', 'p3 p3 p3 p3', 'p3']], win: 'm3', how: 'tsumo', rinshan: true, items: [['rinshan', 1], ['iikantsu', 1]]},
    haitei: {hand: 'm1 m1', melds: [['chii', 'p1 p2 p3', 'p2']], win: 'm1', how: 'tsumo', last: true, items: [['haitei', 1]]},
    houtei: {hand: 's2 s2', melds: [['chii', 'm1 m2 m3', 'm3']], win: 's2', how: 'ron', last: true, items: [['houtei', 1]]},
    tenhou: {hand: 'm1 m2 m3 s2 s2', win: 's2', how: 'tsumo', first: 'dealer', items: [['tsumo', 1], ['tenhou', 5]]},
    chiihou: {hand: 'p1 p2 p3 m3 m3', win: 'm3', how: 'tsumo', first: 'other', items: [['tsumo', 1], ['chiihou', 5]]},
    pinfu: {hand: 'm1 m2 m3 p1 p3', win: 'p2', how: 'ron', items: [['pinfu', 1]]},
    santoitsu: {hand: 'm1 m1 p2 p2 s3', win: 's3', how: 'ron', items: [['santoitsu', 1]]},
    tanyao: {hand: 'm2 m2 p3 p3 s2', win: 's2', how: 'ron', items: [['santoitsu', 1], ['tanyao', 1]]},
    iikantsu: {hand: 'm1 m2', melds: [['kan', 's1 s1 s1 s1', 's1']], win: 'm3', how: 'ron', items: [['iikantsu', 1]]},
    toitoi: {hand: 'p1 p1 p1 s3 s3', win: 's3', how: 'ron', items: [['toitoi', 2]]},
    toitoiOpen: {hand: 's3 s3', melds: [['pon', 'p1 p1 p1', 'p1']], win: 's3', how: 'ron', items: [['toitoi', 1]]},
    ankou: {hand: 'm1 m1 m1 s2 s2', win: 's2', how: 'tsumo', items: [['tsumo', 1], ['toitoi', 2], ['ankou', 2]]},
    doukou: {hand: 's2 s2', melds: [['pon', 'p2 p2 p2', 'p2']], win: 's2', how: 'ron', items: [['toitoi', 1], ['doukou', 2], ['tanyao', 1]]},
    chinitsu: {hand: 'm1 m2 m3 m3 m3', win: 'm3', how: 'ron', items: [['chinitsu', 3]]},
    chinroutou: {hand: 'm1 m1 p1 p1 s1', win: 's1', how: 'ron', items: [['santoitsu', 1], ['chinroutou', 3]]},
    dora: {hand: 'm1 m1 m1 p1 p2', win: 'p3', how: 'ron', riichi: true, ind: 'p1', items: [['riichi', 1], ['dora', 1]]},
    ura: {hand: 'm1 m1 m1 p1 p2', win: 'p3', how: 'ron', riichi: true, ind: 's1', ura: 'm3', items: [['riichi', 1], ['ura', 3]]},
    // Shown in the text of the guide.
    noYaku: {hand: 'm1 m2', melds: [['chii', 'p1 p2 p3', 'p3']], win: 'm3', how: 'ron', items: null}
  },
  taipa: {
    pon: {hand: 'p2 p2 p2 s1 s2', win: 's3', how: 'ron', items: [['pon', 2], ['chi', 1]]},
    chi: {...TWO_CHI, items: [['chi', 1], ['chi', 1]]},
    kan: {hand: 'm1 m2', melds: [['kan', 's2 s2 s2 s2', 's2']], win: 'm3', how: 'ron', items: [['kan', 3], ['chi', 1]]},
    reach: {...TWO_CHI, riichi: true, items: [['chi', 1], ['chi', 1], ['reach', 1]]},
    byun: {...TWO_CHI, winner: true, items: [['chi', 1], ['chi', 1], ['byun', 1]]},
    zen: {hand: 'p1 p2 p3 p1 p2', win: 'p3', how: 'ron', items: [['chi', 1], ['chi', 1], ['zen', 1]]},
    dora: {hand: 'p2 p2 p2 s1 s2', win: 's3', how: 'ron', dora: 'p2', items: [['pon', 2], ['chi', 1], ['dora', 3]]},
    kanzen: {hand: 'p1 p1', melds: [['kan', 'p3 p3 p3 p3', 'p3']], win: 'p1', how: 'ron', items: [['pon', 2], ['kanzen', 5]]},
    byun3: {...TWO_CHI, first: 'other', winner: true, items: [['chi', 1], ['chi', 1], ['byun3', 5]]}
  }
}

// A waiting hand that cannot win by ron: its own discards hold the wait.
export const FURITEN = {hand: 'm1 m2 p2 p2 p2', wait: 'm3', discards: 's1 m3 p1'}

// Original rules: 8 points as tiles from a full pool.
export const TAKE = {points: 8, tiles: 'm3 m3 m2'}

// Complete hands and calls, as pictures. "|" splits the groups.
export const SHAPES = {
  sharecafe: ['m1 m2 m3|p2 p2 p2', 's1 s1|p2 p2|m3 m3'],
  taipa: ['m1 m2 m3|p2 p2 p2', 'p1 p2 p3|s3 s3 s3 s3']
}
export const MELDS = {pon: ['p2 p2 p2', 'p2'], chii: ['m1 m2 m3', 'm2'], kan: ['s3 s3 s3 s3', 's3']}

// Markup of the texts: [[term|label]], **bold** and {tiles or a value}.
export const LINK = /\[\[([\w]+)(?:\|([^\]]+))?\]\]/
export const INLINE = /(\[\[[^\]]+\]\]|\*\*.+?\*\*|\{[^}]+\})/

// The text of a section, and a glossary entry [name, text], per rule set.
export const sectionText = (T, rules, id) => T[rules][id] ?? T.both[id]
export const termOf = (T, rules, id) => T.terms[`${id}.${rules}`] ?? T.terms[id]
