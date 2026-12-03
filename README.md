# Echo Rhyme — a word game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hadiba924-prog/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hadiba924-prog/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original rhyme-chain word game. No hidden word to guess, no letters to
unscramble: a big word sits on screen, a clock ticks, and you echo it —
type every word that rhymes with it before time runs out. No libraries, no
images, no network: every letter, ring and sound is drawn or synthesised
in code.

## The game

Five rounds, 25 seconds each, a different rhyme family every round. Round
1 might ask you to rhyme with CAT (hat, bat, rat, mat…), round 2 with
LIGHT, round 3 with DREAM. Each family hides 9 rhymes; a round ends when
the clock does, and the game ends after round 5 with a rank title, from
RHYME ROOKIE to ECHO MASTER.

The twist is the chain: every rhyme in a row without a miss grows it, and
the chain pays. A wrong word — one that does not rhyme, one already used,
or the seed word itself — breaks the chain back to zero and the game tells
you exactly why, on screen, every time.

## Scoring

Each rhyme is worth 10 points times the chain multiplier:

| Chain | Multiplier |
| --- | --- |
| 0–2 | x1 |
| 3–4 | x2 |
| 5–7 | x3 |
| 8+ | x4 |

A perfect round (all 9 rhymes) pays 230 points; a perfect game pays
1,150. Two hints per round reveal the first letter and length of a rhyme
still hiding.

## Controls

| Input | Action |
| --- | --- |
| Type letters | Fill the guess box |
| Enter | Submit the guess / start / next round / play again |
| Backspace | Delete a letter |
| / | Hint (2 per round) |
| Esc | Pause |
| Mouse | Click START, NEXT ROUND, PLAY AGAIN, or the speaker (top right) to mute |

## How to run

Open `game/index.html` in any modern browser — the game runs entirely
locally. Or run the entry program, which copies the game and the
screenshots into the output directory and writes the entry dossier:

```sh
node main.ts
```

`main.ts` is Node 22, standard library only. It copies `game/` and
`screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
`dossier.json` there.

## Files

- `main.ts` — entry program (Node 22 stdlib-only).
- `game/index.html` — the game shell.
- `game/src/` — `config.js`, `words.js`, `random.js`, `state.js`,
  `input.js`, `render.js`, `audio.js`, `shots.js`, `main.js`, one clear
  job each.
- `screenshots/` — 4 real renders of the game's own code: the title
  screen with the rules, a round in progress, a round's results, and the
  game-over screen. They are staged by `shots.js`, which plays the real
  rules forward from a fresh game with an autopilot that types the
  round's own rhymes — every pixel comes from the game's renderer, and
  the same seed always gives the same frame.
- `vendor/makefun-game.ts` — kit dossier builder (unmodified kit copy).

## Verified

- Full game played end to end in headless Chrome, zero console errors:
  5 rounds, every rhyme accepted, wrong words rejected with a reason,
  chain multipliers, hints, pause and restart all confirmed live.
- `main.ts` run twice with different output directories — byte-identical
  output (deterministic).
- 4 screenshots, each 1280×480 JPEG, all renders of the game itself.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Aldi Sopa.
