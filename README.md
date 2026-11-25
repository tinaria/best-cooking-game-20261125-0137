# Warung Kilat — Dapur Kilat

A cooking-rush game for the make.fun bounty
**best-cooking-game-20261125-0137** ("Make the best cooking game").

You run a small warung kitchen for one 3-minute shift. Orders land on
the board with a patience timer; you fetch raw ingredients from the
crates at the bottom, cook each one at the right station (rice cooker,
wok, grill, chopping board), assemble the dish on the plating counter,
and serve it at the window before the customer walks away. Orders come
faster as the shift goes on, and three expired orders end the shift
early. Serving quickly builds a combo that multiplies your coins.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Or open `game/index.html` from any static server. The game runs
offline: every script, sound and image is a file under `game/` or drawn
in code. Sounds are synthesized with WebAudio — no audio files.

- **WASD / arrow keys** — move the cook
- **E / Space** — use a station (take, cook, plate, serve)
- **Click a station** — walk there and use it
- **X** — clear the plate on the counter
- **M** — music on/off, **P** — pause, **R** — restart after a shift

## Dishes

Nasi Goreng, Mie Goreng, Soto Ayam, Sate Ayam, Gado-Gado — each a
combination of the warung's seven ingredients (nasi, mie, ayam, telur,
sayur, bumbu, kecap), cooked at four stations.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
`screenshots/` holds four real renders of the game taken in headless
Chromium: the cover (a rush mid-shift), a plate ready to serve, the
title screen, and the end-of-shift screen.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/js/main.js` — boot, game loop, movement, demo states
- `game/js/recipes.js` — dishes and ingredients
- `game/js/kitchen.js` — stations, collision, station actions
- `game/js/orders.js` — the order board, patience, scoring
- `game/js/render.js` — all art, drawn in code
- `game/js/audio.js` — WebAudio sound effects and music
- `game/js/input.js` — keyboard and mouse
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

License: MIT.
