[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/new2025lu/makefun-arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/new2025lu/makefun-arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# makefun-arcade-game-20261201 — "Prism Fall"

Entry for the make.fun bounty **"Make the best arcade game"** —
https://make.fun/bounty/best-arcade-game-20261201-2000

- Prize pool: **$100 USDC** (Solana), top 50 paid — 1st $20, 2nd $11,
  3rd $7, 4th $5, 5th $3, 6th–14th $2 each, 15th–50th $1 each.
- Entries close: **2026-12-02 20:00 UTC (04:00 CST, 3 Dec 2026)**.
  Blind rounds run during the contest; the next round starts
  2026-12-02 08:00 UTC (16:00 CST, 2 Dec 2026).
- Max 10 submissions a day, 20 in total; the last submission before the
  deadline is the final entry.

## The game

**Prism Fall** is an original arcade game, written for this entry:
light shards fall from the sky in two hues, amber and teal. You slide a
prism along the floor and flip its hue to match. Catch the light that
matches your prism; a wrong hue costs a life.

- **Move:** mouse or arrow keys. **Flip hue:** Space or click.
  **Clear the sky:** Shift (or right-click) once the clear charge is
  full. **Restart:** R or click on the game-over screen. M mutes.
- **Scoring:** a matching catch pays 10 × the combo multiplier
  (×1 to ×5, one step per 5 clean catches). Gold shards match either
  hue, fall fast and zigzag, and pay 50. A wrong-hue catch costs a
  life and resets the combo; letting a matching shard fall past costs
  the combo. Clearing the sky pays 5 per shard cleared.
- **Waves:** every 12 matches the wave rises — shards fall faster and
  spawn closer together, and pairs start falling from wave 2.
- **Lives:** 3. Lose all three and the game-over screen shows the
  final score, the wave reached and the best combo.

## How it is built

`game/` holds plain static files — `game/index.html` and ES modules
under `game/src/`, no library, no build step, no network request.
Open `game/index.html` in desktop Chrome and it plays. All art is
drawn on canvas and all sound is synthesized with WebAudio, so the
game ships no image, audio or font files at all.

| File | Job |
|---|---|
| `game/index.html` | Page shell: canvas + module entry |
| `game/src/main.js` | Entry point and frame loop |
| `game/src/game.js` | State machine, collisions, difficulty, restart |
| `game/src/config.js` | Every tuning number in one place |
| `game/src/shards.js` | Falling shards: spawn, fall, hues |
| `game/src/prism.js` | The catcher: move, flip hue, clear charge |
| `game/src/score.js` | Score, combo, lives, waves |
| `game/src/render.js` | Canvas drawing: scene, HUD, title, game over |
| `game/src/particles.js` | Burst particles and floating score text |
| `game/src/input.js` | Keyboard and mouse, edge-triggered |
| `game/src/audio.js` | Synthesized sound effects |
| `game/src/random.js` | Seeded random numbers |
| `game/src/shots.js` | Frozen screenshot scenes (?shot=…) |
| `main.ts` | Hand-in program: copies game/ + screenshots/ to /output, writes dossier.json |
| `vendor/makefun-game.ts` | Kit library, unchanged |
| `shots.json` | How each screenshot was taken |

Screenshots in `screenshots/` are real renders of the game's own code
in a browser (see `shots.json` for the `?shot=` scene of each one):
`1-cover.jpg` title, `2-play.jpg` mid-game, `3-surge.jpg` wave 5 with
a full clear charge, `4-gameover.jpg` game over with the final score.

## Run it locally

```
node serve.ts            # serves game/ on http://localhost:8080 (dev only)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
```

## Files

| File | Purpose |
|---|---|
| `main.ts` | The entry program (Node 22, standard library only) |
| `game/` | The game (static files, no build step) |
| `screenshots/` | 4 real renders of the game |
| `shots.json` | Screenshot scenes (query per shot) |
| `vendor/makefun-game.ts` | Kit library, unchanged |
| `README.md` | This file |
| `LICENSE` | MIT |
| `.makefun/owner.json` | Wallet claim file for the entry |
