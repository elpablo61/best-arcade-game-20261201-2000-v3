# Comet Courier

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/elpablo61/best-arcade-game-20261201-2000-v3/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![entries](https://make.fun/badge/best-arcade-game-20261201-2000/elpablo61/best-arcade-game-20261201-2000-v3/entries.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/elpablo61/best-arcade-game-20261201-2000-v3/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Comet Courier** is a complete, original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). Pilot a courier ship through a drifting asteroid field, collect floating supply crates, and deliver them to a moving beacon ring before your fuel runs out.

## How to play

- **Arrows / WASD** — thrust the ship
- **Mouse** — hold to steer and thrust toward the cursor
- **P** — pause · **R** — instant restart · **Enter** — start

One rule, learned in ten seconds: **grab crates, reach the beacon, don't hit rocks.** Depth comes from the chase: waves escalate with more and faster asteroids and a faster-moving beacon, consecutive deliveries without a hit raise your combo multiplier (up to x5), near misses pay +25, and a fuel timer forces the pace — run dry and you lose a hull.

- **Score** — top centre, with the combo multiplier beneath it
- **Hull (lives)** — top left, three hearts
- **Wave** — top right, with a fuel bar at the bottom

## Run it

Open `game/index.html` in a desktop browser, or serve the `game/` folder with any static HTTP server. No build step, no network requests, no external assets — all art is drawn on canvas and all sounds are WebAudio bleeps coded in `game/src/audio.js`.

## Structure

- `game/index.html` — the page and canvas shell
- `game/src/config.js` — every tuning number in one place
- `game/src/input.js` — keyboard + mouse state, deterministic RNG
- `game/src/world.js` — game state and rules: score, hull, waves, fuel, combo
- `game/src/entities.js` — ship, asteroids, crates, beacon and how each moves
- `game/src/render.js` — everything the player sees, HUD included
- `game/src/audio.js` — WebAudio sound effects, no audio files
- `game/src/particles.js` — explosions, trails, sparkles, floating score text
- `game/src/shots.js` — the deterministic `?shot=start|play|end` screenshot states
- `game/src/main.js` — the frame loop and screen transitions
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

## Screenshots

Real renders of the game itself: the title screen, mid-play on wave 3, and the game-over screen with the final score.

## License

MIT — see [LICENSE](LICENSE).
