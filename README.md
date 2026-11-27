# Wattle's Great Thanksgiving Escape

[![competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/pabloojoji/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/pabloojoji/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A side-scrolling turkey escape game: Wattle the turkey runs from the farmyard
to the kitchen, chased by Farmer Silas, dodging the oven and the carving
knife, to reach the Freedom Gate at 1,800 m — three days before Thanksgiving.

## How to play

- **SPACE / W / click** — jump (press twice for a double flap; J works too)
- **S / Down** — duck / slide under the swinging knife and the clothesline
- **SHIFT** — feather dash (costs 1 feather, brief speed + invulnerability; K works too)
- **H (hold, near a haystack)** — hide in the hay; Silas loses the trail
- **P / Esc** — pause, **R** — restart, **M** — mute

Grab corn (+50) and pumpkin pie (+100). Jump fences, hay bales, crates,
tables and ovens; duck the knife and the clothesline. Three hearts. If
Silas touches you, you're caught.

## Stages

1. **Farmyard** (0–600 m) — bright blue sky, red barn, fences and hay.
2. **Barn** (600–1,200 m) — sunlit beams, hanging lamps, crates and knives.
3. **Kitchen** (1,200–1,800 m) — warm bright kitchen, the glowing oven, the
   carving knife, and the Freedom Gate.

## Build

Pure static files, no build step, no libraries, no network. All art is drawn
in canvas code; all sound is synthesised with the Web Audio API.

```
node serve.ts   # then open http://localhost:8080
```

Screenshots are deterministic scenes: open `game/index.html?shot=title`,
`?shot=farm`, `?shot=kitchen` or `?shot=win` (with `&seed=1`).
