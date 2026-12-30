# Mahjong

Quick mahjong with 36 tiles in the browser. Play with 2 to 4 players on
your own devices, or solo against AI players. A static site on GitHub Pages
with no server.

> Work in progress. This README describes the planned game.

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

## Develop

There is no build step. Serve the folder:

```sh
python3 -m http.server 8642
```

Open <http://localhost:8642>.

## Deploy

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.
