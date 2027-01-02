// Translations: Dutch, English, German and Japanese. t('key', {vars}).
// Game words (pon, chii, kan, riichi, ron, tsumo) stay the same in every
// Latin-script language and are katakana in Japanese.

import * as store from './store.js'

export const LANGS = {nl: 'Nederlands', en: 'English', de: 'Deutsch', ja: '日本語'}

export const D = {
  en: {
    tagline: 'Quick mahjong with 36 tiles',
    solo: 'Play solo', host: 'Open a table', join: 'Join a table', rules: 'Rules', settings: 'Settings',
    yourName: 'Your name', language: 'Language', back: 'Back', start: 'Start', close: 'Close',
    sound: 'Sound', on: 'On', off: 'Off', install: 'Install app',
    sortHand: 'Sort hand', 'sort.auto': 'Automatic', 'sort.manual': 'Manual',
    'sort.auto.d': 'By suit, then by number.', 'sort.manual.d': 'You choose the order. Move a tile with Shift + ←→, LT and RT, or drag it.',
    moveHint: 'move tile', dragHint: 'Drag a tile to move it',
    'rules.sharecafe': 'SHAREcafe', 'rules.taipa': 'Original',
    'rules.sharecafe.d': 'Wall, dora indicator, yaku and riichi. Pay with chips. 3 or 4 players.',
    'rules.taipa.d': 'No wall and no yaku: two combinations win. Points are tiles. 2 to 4 players, 3 sets.',
    ruleSet: 'Rule set', players: 'Players', seats: 'Seats', you: 'You', open: 'Open seat', human: 'Player',
    'bot.easy': 'Bot · easy', 'bot.normal': 'Bot · normal', 'bot.strong': 'Bot · strong',
    tableSettings: 'Table settings', startChips: 'Starting chips', laps: 'Length',
    'laps.2': 'Two laps (hanchan)', 'laps.1': 'One lap', sets: 'Sets', riichiLocks: 'Riichi locks the hand',
    lastStanding: 'A set ends when one player is left', claimTime: 'Time to call', botSpeed: 'Bot speed',
    'speed.slow': 'Slow', 'speed.normal': 'Normal', 'speed.fast': 'Fast', seconds: '{n} s',
    noLimit: 'No limit',
    round: 'Round {n}', set: 'Set {n} of {m}', wall: 'Wall', pile: 'Pile', dora: 'Dora', dealer: 'Dealer',
    chips: '{n} chips', points: '{n} points', pts: '{n} pt',
    discard: 'Discard', riichi: 'Riichi', tsumo: 'Tsumo', ron: 'Ron', pon: 'Pon', chii: 'Chii', kan: 'Kan', pass: 'Pass',
    riichiPick: 'Choose the tile to discard sideways',
    yourTurn: 'Your turn', afterCall: 'Discard a tile', waitingFor: '{name} is thinking', discards: '{name} discards',
    yourDiscards: 'Your discards', tapHint: 'Tap a tile to choose it, tap again to discard',
    calls: '{name} calls {call}', won: '{name} wins', away: 'away',
    'result.win': 'Round over', 'result.draw': 'The wall is empty. No one pays.', 'result.abort': 'The second kan ends the round. No one pays.',
    'result.taipa.draw': 'The pile is empty.', 'result.set': 'Set {n} is over',
    byTsumo: 'Tsumo', byRon: 'Ron from {name}', total: 'Total', change: 'Chips', took: 'Takes {tiles}',
    nextRound: 'Next round', waitingOthers: 'Waiting for the other players',
    over: 'Game over', winner: '{name} wins the game', playAgain: 'Play again', home: 'Home', leave: 'Leave table',
    leaveConfirm: 'Leave this game?', menu: 'Menu', resume: 'Resume', scores: 'Scores',
    code: 'Table code', joinCode: 'Enter the 6-character code', password: 'Password (optional)', connect: 'Join',
    connecting: 'Connecting…', notFound: 'No table found. Check the code and that the host is online.',
    wrongPassword: 'Wrong password for this table.', hostGone: 'The host is offline. The game waits.',
    relayFailed: 'Could not reach a signaling relay. Check your connection.',
    waitingStart: 'Waiting for the host to start', shareHint: 'Players scan the QR code or enter the code.',
    seatTaken: '{name} joined', seatLeft: '{name} left, a bot plays for now', full: 'The table is full.',
    started: 'The game has started', resumeGame: 'Resume game', newVersion: 'A new version is ready.', reload: 'Reload',
    controls: 'Controls', 'help.keys': 'Keys: ←→ choose · Enter discard · Shift + ←→ move tile · w win · c call · r riichi · Esc pass · Tab scores · m menu · ? rules',
    'help.pad': 'Gamepad: D-pad choose · A discard · LT/RT move tile · Y win · X call · RB riichi · B pass · LB scores · Start menu · Select rules',
    tileName: '{n} {suit}', 'suit.0': 'characters', 'suit.1': 'dots', 'suit.2': 'bamboo',
    'y.riichi': 'Riichi', 'y.double': 'Early riichi', 'y.ippatsu': 'One shot', 'y.tsumo': 'Closed tsumo',
    'y.rinshan': 'After a kan', 'y.haitei': 'Last draw', 'y.houtei': 'Last discard', 'y.tenhou': 'Start win (dealer)',
    'y.chiihou': 'Start win', 'y.pinfu': 'Two sequences', 'y.santoitsu': 'Three pairs', 'y.tanyao': 'No ones',
    'y.iikantsu': 'One quad', 'y.toitoi': 'Two triplets', 'y.ankou': 'Two hidden triplets',
    'y.doukou': 'Same triplet, two suits', 'y.chinitsu': 'One suit', 'y.chinroutou': 'All ones',
    'y.dora': 'Dora', 'y.ura': 'Ura dora',
    'y.pon': 'Pon', 'y.chi': 'Chi', 'y.kan': 'Kan', 'y.reach': 'Reach', 'y.byun': 'Byun', 'y.zen': 'Zen',
    'y.kanzen': 'Kanzen', 'y.byun3': 'Byun-Byun-Byun',
    unofficial: 'Unofficial. SHAREcafe variant by SHAREcafe, Kōchi. Taipa Supremacy is a game by TRYBE.'
  },
  nl: {
    tagline: 'Snelle mahjong met 36 stenen',
    solo: 'Solo spelen', host: 'Tafel openen', join: 'Meedoen', rules: 'Regels', settings: 'Instellingen',
    yourName: 'Je naam', language: 'Taal', back: 'Terug', start: 'Start', close: 'Sluiten',
    sound: 'Geluid', on: 'Aan', off: 'Uit', install: 'App installeren',
    sortHand: 'Hand sorteren', 'sort.auto': 'Automatisch', 'sort.manual': 'Handmatig',
    'sort.auto.d': 'Op kleur, dan op waarde.', 'sort.manual.d': 'Je kiest zelf de volgorde. Verplaats een steen met Shift + ←→, met LT en RT, of sleep hem.',
    moveHint: 'steen verplaatsen', dragHint: 'Sleep een steen om hem te verplaatsen',
    'rules.sharecafe': 'SHAREcafe', 'rules.taipa': 'Origineel',
    'rules.sharecafe.d': 'Muur, dora-indicator, yaku en riichi. Betalen met chips. 3 of 4 spelers.',
    'rules.taipa.d': 'Geen muur en geen yaku: twee combinaties winnen. Punten zijn stenen. 2 tot 4 spelers, 3 sets.',
    ruleSet: 'Regelset', players: 'Spelers', seats: 'Stoelen', you: 'Jij', open: 'Open stoel', human: 'Speler',
    'bot.easy': 'Bot · makkelijk', 'bot.normal': 'Bot · normaal', 'bot.strong': 'Bot · sterk',
    tableSettings: 'Tafelinstellingen', startChips: 'Startchips', laps: 'Lengte',
    'laps.2': 'Twee keer rond (hanchan)', 'laps.1': 'Eén keer rond', sets: 'Sets', riichiLocks: 'Riichi zet de hand vast',
    lastStanding: 'Een set stopt als één speler over is', claimTime: 'Tijd om te claimen', botSpeed: 'Snelheid van bots',
    'speed.slow': 'Langzaam', 'speed.normal': 'Normaal', 'speed.fast': 'Snel', seconds: '{n} s',
    noLimit: 'Geen limiet',
    round: 'Ronde {n}', set: 'Set {n} van {m}', wall: 'Muur', pile: 'Stapel', dora: 'Dora', dealer: 'Dealer',
    chips: '{n} chips', points: '{n} punten', pts: '{n} pt',
    discard: 'Weggooien', riichi: 'Riichi', tsumo: 'Tsumo', ron: 'Ron', pon: 'Pon', chii: 'Chii', kan: 'Kan', pass: 'Pas',
    riichiPick: 'Kies de steen die je dwars weggooit',
    yourTurn: 'Jouw beurt', afterCall: 'Gooi een steen weg', waitingFor: '{name} denkt na', discards: '{name} gooit weg',
    yourDiscards: 'Jouw worpen', tapHint: 'Tik om te kiezen, tik nog eens om weg te gooien',
    calls: '{name} roept {call}', won: '{name} wint', away: 'weg',
    'result.win': 'Ronde voorbij', 'result.draw': 'De muur is leeg. Niemand betaalt.', 'result.abort': 'De tweede kan stopt de ronde. Niemand betaalt.',
    'result.taipa.draw': 'De stapel is leeg.', 'result.set': 'Set {n} is voorbij',
    byTsumo: 'Tsumo', byRon: 'Ron van {name}', total: 'Totaal', change: 'Chips', took: 'Pakt {tiles}',
    nextRound: 'Volgende ronde', waitingOthers: 'Wacht op de andere spelers',
    over: 'Einde van het spel', winner: '{name} wint het spel', playAgain: 'Nog een keer', home: 'Begin', leave: 'Tafel verlaten',
    leaveConfirm: 'Dit spel verlaten?', menu: 'Menu', resume: 'Verder', scores: 'Stand',
    code: 'Tafelcode', joinCode: 'Vul de code van 6 tekens in', password: 'Wachtwoord (optioneel)', connect: 'Meedoen',
    connecting: 'Verbinden…', notFound: 'Geen tafel gevonden. Controleer de code en of de host online is.',
    wrongPassword: 'Verkeerd wachtwoord voor deze tafel.', hostGone: 'De host is offline. Het spel wacht.',
    relayFailed: 'Geen signaling-relay bereikbaar. Controleer je verbinding.',
    waitingStart: 'Wacht tot de host start', shareHint: 'Spelers scannen de QR-code of vullen de code in.',
    seatTaken: '{name} doet mee', seatLeft: '{name} is weg, een bot speelt nu', full: 'De tafel is vol.',
    started: 'Het spel is begonnen', resumeGame: 'Spel hervatten', newVersion: 'Er is een nieuwe versie.', reload: 'Herladen',
    controls: 'Besturing', 'help.keys': 'Toetsen: ←→ kiezen · Enter weggooien · Shift + ←→ steen verplaatsen · w winnen · c call · r riichi · Esc pas · Tab stand · m menu · ? regels',
    'help.pad': 'Gamepad: D-pad kiezen · A weggooien · LT/RT steen verplaatsen · Y winnen · X call · RB riichi · B pas · LB stand · Start menu · Select regels',
    tileName: '{n} {suit}', 'suit.0': 'karakters', 'suit.1': 'stippen', 'suit.2': 'bamboe',
    'y.riichi': 'Riichi', 'y.double': 'Vroege riichi', 'y.ippatsu': 'In één keer', 'y.tsumo': 'Gesloten tsumo',
    'y.rinshan': 'Na een kan', 'y.haitei': 'Laatste trekking', 'y.houtei': 'Laatste worp', 'y.tenhou': 'Startwinst (dealer)',
    'y.chiihou': 'Startwinst', 'y.pinfu': 'Twee reeksen', 'y.santoitsu': 'Drie paren', 'y.tanyao': 'Geen enen',
    'y.iikantsu': 'Eén kwartet', 'y.toitoi': 'Twee triplets', 'y.ankou': 'Twee verborgen triplets',
    'y.doukou': 'Zelfde triplet, twee kleuren', 'y.chinitsu': 'Eén kleur', 'y.chinroutou': 'Alleen enen',
    'y.dora': 'Dora', 'y.ura': 'Ura-dora',
    'y.pon': 'Pon', 'y.chi': 'Chi', 'y.kan': 'Kan', 'y.reach': 'Reach', 'y.byun': 'Byun', 'y.zen': 'Zen',
    'y.kanzen': 'Kanzen', 'y.byun3': 'Byun-Byun-Byun',
    unofficial: 'Onofficieel. SHAREcafe-variant van SHAREcafe, Kōchi. Taipa Supremacy is een spel van TRYBE.'
  },
  de: {
    tagline: 'Schnelles Mahjong mit 36 Steinen',
    solo: 'Solo spielen', host: 'Tisch eröffnen', join: 'Beitreten', rules: 'Regeln', settings: 'Einstellungen',
    yourName: 'Dein Name', language: 'Sprache', back: 'Zurück', start: 'Start', close: 'Schließen',
    sound: 'Ton', on: 'An', off: 'Aus', install: 'App installieren',
    sortHand: 'Hand sortieren', 'sort.auto': 'Automatisch', 'sort.manual': 'Manuell',
    'sort.auto.d': 'Nach Farbe, dann nach Zahl.', 'sort.manual.d': 'Du bestimmst die Reihenfolge. Verschiebe einen Stein mit Shift + ←→, mit LT und RT, oder ziehe ihn.',
    moveHint: 'Stein verschieben', dragHint: 'Ziehe einen Stein, um ihn zu verschieben',
    'rules.sharecafe': 'SHAREcafe', 'rules.taipa': 'Original',
    'rules.sharecafe.d': 'Mauer, Dora-Anzeiger, Yaku und Riichi. Bezahlt wird mit Chips. 3 oder 4 Spieler.',
    'rules.taipa.d': 'Keine Mauer und keine Yaku: zwei Kombinationen gewinnen. Punkte sind Steine. 2 bis 4 Spieler, 3 Sätze.',
    ruleSet: 'Regelwerk', players: 'Spieler', seats: 'Plätze', you: 'Du', open: 'Freier Platz', human: 'Spieler',
    'bot.easy': 'Bot · leicht', 'bot.normal': 'Bot · normal', 'bot.strong': 'Bot · stark',
    tableSettings: 'Tischeinstellungen', startChips: 'Startchips', laps: 'Länge',
    'laps.2': 'Zwei Runden (Hanchan)', 'laps.1': 'Eine Runde', sets: 'Sätze', riichiLocks: 'Riichi fixiert die Hand',
    lastStanding: 'Ein Satz endet, wenn ein Spieler übrig ist', claimTime: 'Zeit zum Rufen', botSpeed: 'Bot-Tempo',
    'speed.slow': 'Langsam', 'speed.normal': 'Normal', 'speed.fast': 'Schnell', seconds: '{n} s',
    noLimit: 'Ohne Limit',
    round: 'Runde {n}', set: 'Satz {n} von {m}', wall: 'Mauer', pile: 'Stapel', dora: 'Dora', dealer: 'Geber',
    chips: '{n} Chips', points: '{n} Punkte', pts: '{n} P',
    discard: 'Abwerfen', riichi: 'Riichi', tsumo: 'Tsumo', ron: 'Ron', pon: 'Pon', chii: 'Chii', kan: 'Kan', pass: 'Passen',
    riichiPick: 'Wähle den Stein, den du quer abwirfst',
    yourTurn: 'Du bist dran', afterCall: 'Wirf einen Stein ab', waitingFor: '{name} überlegt', discards: '{name} wirft ab',
    yourDiscards: 'Deine Abwürfe', tapHint: 'Tippen zum Wählen, noch einmal tippen zum Abwerfen',
    calls: '{name} ruft {call}', won: '{name} gewinnt', away: 'weg',
    'result.win': 'Runde vorbei', 'result.draw': 'Die Mauer ist leer. Niemand zahlt.', 'result.abort': 'Das zweite Kan beendet die Runde. Niemand zahlt.',
    'result.taipa.draw': 'Der Stapel ist leer.', 'result.set': 'Satz {n} ist vorbei',
    byTsumo: 'Tsumo', byRon: 'Ron von {name}', total: 'Summe', change: 'Chips', took: 'Nimmt {tiles}',
    nextRound: 'Nächste Runde', waitingOthers: 'Warte auf die anderen Spieler',
    over: 'Spielende', winner: '{name} gewinnt das Spiel', playAgain: 'Noch einmal', home: 'Start', leave: 'Tisch verlassen',
    leaveConfirm: 'Dieses Spiel verlassen?', menu: 'Menü', resume: 'Weiter', scores: 'Stand',
    code: 'Tischcode', joinCode: 'Gib den 6-stelligen Code ein', password: 'Passwort (optional)', connect: 'Beitreten',
    connecting: 'Verbinde…', notFound: 'Kein Tisch gefunden. Prüfe den Code und ob der Host online ist.',
    wrongPassword: 'Falsches Passwort für diesen Tisch.', hostGone: 'Der Host ist offline. Das Spiel wartet.',
    relayFailed: 'Kein Signaling-Relay erreichbar. Prüfe deine Verbindung.',
    waitingStart: 'Warte, bis der Host startet', shareHint: 'Spieler scannen den QR-Code oder geben den Code ein.',
    seatTaken: '{name} ist dabei', seatLeft: '{name} ist weg, ein Bot spielt jetzt', full: 'Der Tisch ist voll.',
    started: 'Das Spiel hat begonnen', resumeGame: 'Spiel fortsetzen', newVersion: 'Eine neue Version ist da.', reload: 'Neu laden',
    controls: 'Steuerung', 'help.keys': 'Tasten: ←→ wählen · Enter abwerfen · Shift + ←→ Stein verschieben · w gewinnen · c rufen · r Riichi · Esc passen · Tab Stand · m Menü · ? Regeln',
    'help.pad': 'Gamepad: Steuerkreuz wählen · A abwerfen · LT/RT Stein verschieben · Y gewinnen · X rufen · RB Riichi · B passen · LB Stand · Start Menü · Select Regeln',
    tileName: '{n} {suit}', 'suit.0': 'Zeichen', 'suit.1': 'Kreise', 'suit.2': 'Bambus',
    'y.riichi': 'Riichi', 'y.double': 'Frühes Riichi', 'y.ippatsu': 'Auf einen Schlag', 'y.tsumo': 'Geschlossenes Tsumo',
    'y.rinshan': 'Nach einem Kan', 'y.haitei': 'Letzter Zug', 'y.houtei': 'Letzter Abwurf', 'y.tenhou': 'Startsieg (Geber)',
    'y.chiihou': 'Startsieg', 'y.pinfu': 'Zwei Folgen', 'y.santoitsu': 'Drei Paare', 'y.tanyao': 'Keine Einsen',
    'y.iikantsu': 'Ein Vierling', 'y.toitoi': 'Zwei Drillinge', 'y.ankou': 'Zwei verdeckte Drillinge',
    'y.doukou': 'Gleicher Drilling, zwei Farben', 'y.chinitsu': 'Eine Farbe', 'y.chinroutou': 'Nur Einsen',
    'y.dora': 'Dora', 'y.ura': 'Ura-Dora',
    'y.pon': 'Pon', 'y.chi': 'Chi', 'y.kan': 'Kan', 'y.reach': 'Reach', 'y.byun': 'Byun', 'y.zen': 'Zen',
    'y.kanzen': 'Kanzen', 'y.byun3': 'Byun-Byun-Byun',
    unofficial: 'Inoffiziell. SHAREcafe-Variante von SHAREcafe, Kōchi. Taipa Supremacy ist ein Spiel von TRYBE.'
  },
  ja: {
    tagline: '36枚で遊ぶクイック麻雀',
    solo: 'ひとりで遊ぶ', host: 'テーブルを作る', join: 'テーブルに参加', rules: 'ルール', settings: '設定',
    yourName: '名前', language: '言語', back: '戻る', start: 'スタート', close: '閉じる',
    sound: 'サウンド', on: 'オン', off: 'オフ', install: 'アプリをインストール',
    sortHand: '手牌の並べ方', 'sort.auto': '自動', 'sort.manual': '手動',
    'sort.auto.d': '種類順、次に数字順に並べます。', 'sort.manual.d': '自分で並べます。Shift + ←→、LT と RT、またはドラッグで牌を動かします。',
    moveHint: '牌を動かす', dragHint: '牌をドラッグして動かせます',
    'rules.sharecafe': 'SHAREcafe', 'rules.taipa': 'オリジナル',
    'rules.sharecafe.d': '牌山、ドラ表示牌、役、リーチあり。チップで支払い。3〜4人。',
    'rules.taipa.d': '牌山も役もなし。組み合わせ2つであがり。点数は牌。2〜4人、3セット。',
    ruleSet: 'ルール', players: '人数', seats: '席', you: 'あなた', open: '空席', human: 'プレイヤー',
    'bot.easy': 'ボット・やさしい', 'bot.normal': 'ボット・ふつう', 'bot.strong': 'ボット・つよい',
    tableSettings: 'テーブル設定', startChips: '持ちチップ', laps: '長さ',
    'laps.2': '半荘（2周）', 'laps.1': '1周', sets: 'セット数', riichiLocks: 'リーチ後は手牌を変えない',
    lastStanding: '残り1人でセット終了', claimTime: '鳴きの時間', botSpeed: 'ボットの速さ',
    'speed.slow': 'ゆっくり', 'speed.normal': 'ふつう', 'speed.fast': 'はやい', seconds: '{n}秒',
    noLimit: '無制限',
    round: '第{n}局', set: '第{n}セット / {m}', wall: '山', pile: '山', dora: 'ドラ', dealer: '親',
    chips: '{n}チップ', points: '{n}点', pts: '{n}点',
    discard: '捨てる', riichi: 'リーチ', tsumo: 'ツモ', ron: 'ロン', pon: 'ポン', chii: 'チー', kan: 'カン', pass: 'パス',
    riichiPick: '横向きに捨てる牌を選んでください',
    yourTurn: 'あなたの番', afterCall: '牌を1枚捨ててください', waitingFor: '{name}が考え中', discards: '{name}が捨てました',
    yourDiscards: 'あなたの捨て牌', tapHint: 'タップで選択、もう一度タップで捨てる',
    calls: '{name}が{call}', won: '{name}のあがり', away: '離席',
    'result.win': '局の終了', 'result.draw': '流局。支払いはありません。', 'result.abort': '2回目のカンで流局。支払いはありません。',
    'result.taipa.draw': '山がなくなりました。', 'result.set': '第{n}セット終了',
    byTsumo: 'ツモ', byRon: '{name}からロン', total: '合計', change: 'チップ', took: '{tiles}を受け取る',
    nextRound: '次の局へ', waitingOthers: 'ほかのプレイヤーを待っています',
    over: 'ゲーム終了', winner: '{name}の優勝', playAgain: 'もう一度', home: 'ホーム', leave: 'テーブルを離れる',
    leaveConfirm: 'このゲームをやめますか？', menu: 'メニュー', resume: '続ける', scores: '点数',
    code: 'テーブルコード', joinCode: '6文字のコードを入力', password: 'パスワード（任意）', connect: '参加',
    connecting: '接続中…', notFound: 'テーブルが見つかりません。コードとホストの接続を確認してください。',
    wrongPassword: 'パスワードが違います。', hostGone: 'ホストがオフラインです。ゲームは待機中です。',
    relayFailed: 'シグナリングに接続できません。通信を確認してください。',
    waitingStart: 'ホストの開始を待っています', shareHint: 'QRコードを読み取るか、コードを入力してもらいます。',
    seatTaken: '{name}が参加しました', seatLeft: '{name}が離席。ボットが代わりに打ちます', full: '満席です。',
    started: 'ゲームが始まりました', resumeGame: 'ゲームを再開', newVersion: '新しいバージョンがあります。', reload: '再読み込み',
    controls: '操作', 'help.keys': 'キー：←→ 選択・Enter 捨てる・Shift + ←→ 牌を動かす・w あがり・c 鳴く・r リーチ・Esc パス・Tab 点数・m メニュー・? ルール',
    'help.pad': 'ゲームパッド：十字キー 選択・A 捨てる・LT/RT 牌を動かす・Y あがり・X 鳴く・RB リーチ・B パス・LB 点数・Start メニュー・Select ルール',
    tileName: '{n}{suit}', 'suit.0': '萬', 'suit.1': '筒', 'suit.2': '索',
    'y.riichi': 'リーチ', 'y.double': 'ダブルリーチ', 'y.ippatsu': '一発', 'y.tsumo': '門前清自摸和',
    'y.rinshan': '嶺上開花', 'y.haitei': '海底摸月', 'y.houtei': '河底撈魚', 'y.tenhou': '天和',
    'y.chiihou': '地和', 'y.pinfu': '平和', 'y.santoitsu': '三対子', 'y.tanyao': '断幺九',
    'y.iikantsu': '一槓子', 'y.toitoi': '対々和', 'y.ankou': '二暗刻',
    'y.doukou': '二色同刻', 'y.chinitsu': '清一色', 'y.chinroutou': '清老頭',
    'y.dora': 'ドラ', 'y.ura': '裏ドラ',
    'y.pon': 'ポン', 'y.chi': 'チー', 'y.kan': 'カン', 'y.reach': 'リーチ', 'y.byun': 'ビュン', 'y.zen': 'ゼン',
    'y.kanzen': 'カンゼン', 'y.byun3': 'ビュンビュンビュン',
    unofficial: '非公式。SHAREcafeルールは高知のSHAREcafeによるもの。タイパ至上主義麻雀はTRYBEのゲームです。'
  }
}

const pick = () => {
  const saved = store.getLang()
  if (D[saved]) return saved
  for (const l of navigator.languages ?? [navigator.language]) {
    const short = String(l).slice(0, 2)
    if (D[short]) return short
  }
  return 'en'
}

let lang = pick()

export const getLang = () => lang
export function setLang(l) {
  lang = D[l] ? l : 'en'
  store.setLang(lang)
  document.documentElement.lang = lang
}
document.documentElement.lang = lang

export function t(key, vars = {}) {
  const s = D[lang][key] ?? D.en[key] ?? key
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
}

const KANJI_NUM = ['一', '二', '三']
export const tileName = k =>
  t('tileName', {n: lang === 'ja' ? KANJI_NUM[k % 3] : (k % 3) + 1, suit: t(`suit.${Math.floor(k / 3)}`)})
