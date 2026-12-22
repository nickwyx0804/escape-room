# The Night Archivist

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nickwyx0804/escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nickwyx0804/escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, playable escape room in one frame. You are locked in a lamplit
archive at night: a stopped clock, a lighthouse painting with a clue in plain
sight, and three locks between you and dawn.

## The locks

1. **Keypad safe** — the clock stopped at 11:47; a note hidden behind the
   vent (screwdriver in the desk drawer) says the keeper leaves thirteen
   minutes after it stops. Four digits.
2. **Symbol dials** — the safe holds a clue card: three gold-marked book
   spines, in shelf order. Turn the cabinet dials to match.
3. **Iron key** — inside the cabinet, cold and heavy. One door left.

Inventory with select-and-use, a timer, hints that only whisper the next
step, WebAudio clicks/clunks/chimes, and a win screen with your time,
moves and hints used.

## Play

Open **`game/index.html`** in desktop Chrome. Static files only, no build
step, no network requests.

To produce the packaged deliverables (`game/`, `screenshots/`,
`dossier.json`) with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best escape room game" bounty.
