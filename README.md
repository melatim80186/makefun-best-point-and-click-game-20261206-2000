# The Last Lighthouse

[![Best Point and Click Game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/melatim80186/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/melatim80186/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A single-scene point-and-click adventure game, built for the make.fun
"Make the best point and click game" competition. It runs entirely offline
in a desktop browser from static files — no network requests, no images,
no audio files.

## The story

Nara is the keeper of the last lighthouse on a purple dusk sea. The great
lamp is dry, the lens room is locked, and Marmalade the cat is asleep on
his cushion — on top of something that glints. Light the lamp before dawn,
and every ship out there can find its way home.

## How to play

- **Click a hotspot** — Nara walks to it first, then acts. Hotspots glow
  with dashed outlines and name labels; hovering one shows the verb.
- **Use inventory items** — click an item in the strip (or press `1`–`5`),
  then click a hotspot. `Escape` cancels a selection.
- **Solve the six-step chain** — oil the lamp, wake the cat, find the key,
  open the lens room, and light the lamp. Wrong combinations answer with a
  sensible line and change nothing.
- **Marmalade remembers** — the cat's dialogue is different before the oil
  is poured, after it is poured, after the door is unlocked, and after the
  lamp is lit. The logbook on the table records your progress.

## The puzzle

1. Take the brass oil can from the shelf.
2. Pour the oil into the great lamp.
3. Give the dried fish to Marmalade — he hops off his cushion.
4. Take the brass key hidden underneath.
5. Unlock the lens-room door with the key.
6. Light the great lamp with your hand lantern.

The ending shows the lamp shining with rotating beams over the sea at
dawn, and a play-again button that fully resets the game.

## Craft

- **Art:** every pixel is drawn on canvas with layered gradients and
  shapes in a painted style — stone walls, a round window over a purple
  sunset sea, a brass great lamp, Nara in her dark teal cloak and red
  scarf, readable by silhouette.
- **Sound:** every sound is synthesised with Web Audio (click, pickup
  chime, pouring, key turn, cat meow, lighting whoosh, win fanfare).
- **Structure:** one file per clear job — `config.js` (configuration and
  dialogue), `world.js` (state and puzzle rules), `scene.js` (painting),
  `input.js` (input and cursor), `sound.js` (synthesis), `main.js` (loop
  and screen control), `shots.js` (staged screenshot scenes).

## Play it

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome, for example:

```sh
cd game && python3 -m http.server 8080
```

## Screenshots

Four staged scenes, each a real render of the game's own code via
`?shot=start|play|use|end`: the opening, mid-puzzle with the key revealed,
the door opening, and the dawn ending.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` with
the kit's vendored dossier builder.

## License

MIT — see `LICENSE`.
