# Mahjong

Quick mahjong with 36 tiles in the browser. Play with 2 to 4 players on
your own devices, or solo against AI players. A static site on GitHub Pages
with no server.

## Rules

The host chooses one of two rule sets:

- **SHAREcafe.** The variant from SHAREcafe, a board game café in Kōchi,
  Japan: a wall and a dead wall, dora indicators, yaku, riichi with furiten,
  and payment with chips. You need at least one yaku to win.
- **Original.** The rules of Taipa Supremacy Mahjong (タイパ至上主義麻雀) by
  TRYBE. There is no wall and no yaku: two combinations win. Players score
  points as 萬 tiles, so the pool of tiles gets smaller each set. A game is
  3 sets.

Each rule that a rulebook leaves open is a table setting.

The tiles are 3 suits (characters, dots and bamboo) with the numbers 1 to 3.
There are 4 copies of each tile. This project is unofficial and uses its own
tile art.

## Features

- **Play together.** Join a table with a 6-character code or a QR code.
  Devices connect peer-to-peer over WebRTC with
  [Trystero](https://github.com/dmotz/trystero), and use public Nostr relays
  to find each other, the same as [Chips](https://github.com/faijdherbe/chips).
- **AI players.** Easy, normal and strong. A bot fills each empty seat and
  takes over the seat of a player who drops out.
- **Controls.** Gamepad (standard mapping), keyboard and touch. On-screen
  hints show the buttons of the device you last used.
- **Layouts.** Landscape shows the full table. Portrait on a phone shows the
  table as rows, with your hand at thumb height.
- **Rules guide.** A full guide for both rule sets, with example hands and a
  glossary. In a game it opens over the table and the game goes on.
- **Sorting.** The game sorts your hand by suit and number, or you choose the
  order yourself. The order stays on your own device.
- **Languages.** Dutch, English, German and Japanese.
- **Installable PWA.** You can play solo offline.

## How it works

The host device holds the full game state and runs the bots. All players
see the public table: discards, calls, the wall count and the scores. Each
player gets only their own hand. Players send actions to the host, and the
host checks each one against the rules.

After each discard, the host waits the same time before the next turn, even
when no player can call. This way the wait does not show who is close to a
win.

When you set the time to call to "No limit", the host waits until every player
has called or passed. Each player must then pass on every discard, even with
nothing to call, so the wait still does not show who can call. Bots decide
right away. Players who have already won the set do not have to pass.

## Controls

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Choose a tile | ← → or h l | D-pad, left stick | Tap |
| Move the chosen tile (manual sorting) | Shift + ← → or Shift + h l | LT, RT | Drag |
| Scroll the opponents (portrait) | ↑ ↓ or k j | D-pad, left stick | Swipe |
| Discard, confirm | Enter, Space | A | Tap again |
| Pass, back | Esc | B | Pass |
| Win (tsumo, ron) | w | Y | Button |
| Call (pon, chii, kan) | c | X | Button |
| Riichi | r | RB | Button |
| Scores | Tab | LB | Menu |
| Rules and keys | ? | Select | Menu |
| Menu | m | Start | ☰ |

In the rules guide:

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Scroll | ↑ ↓, j k, Page Up, Page Down | D-pad up, down | Swipe |
| Go from link to link | ← →, h l, Tab | D-pad left, right | |
| Open a link | Enter | A | Tap |
| Back to the text, close | Esc | B | Back to the text, × |
| Previous, next section | p, n | LB, RB | Section bar |
| Other rule set | c | X | Button |
| Close | ? | Select | × |

## Develop

There is no build step. Serve the folder:

```sh
python3 -m http.server 8642
```

Open <http://localhost:8642>. Tabs in the same browser profile share one
Trystero identity, so use a private window or a second profile for a second
player.

Tests need Node.js:

```sh
node test/run.mjs      # rules, scoring examples, random games
node test/table.mjs    # whole games through the table and its timers
node test/guide.mjs    # rules guide: example hands, texts, glossary links
node test/bots.mjs 30  # bot levels against random players
```

`test/preview.html?rules=taipa&steps=40&stop=claim` shows the game screen at
a given moment, for screenshots. `test/net.html` plays a game between two
browsers over the network.

Libraries are vendored in `vendor/` (Trystero 0.27.0, qrcode-generator
1.4.4). `fonts/tilekanji.woff2` is a small subset of Shippori Mincho B1 for
the tile kanji (SIL Open Font License).

The texts of the rules guide are in `js/guide/`, one file per language. The
example hands are in `js/guide/data.js`, and `test/guide.mjs` plays each one
through the engine. When you change a rule, change the guide too.

When you change a file, bump `VERSION` in `sw.js` so installed apps update.

## Deploy

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.
