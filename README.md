# Harbor Twins — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ningchangrun-arch/makefun-spot-difference-20261215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ningchangrun-arch/makefun-spot-difference-20261215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two harbour pictures sit side by side, and the twin on the right is quietly
lying about eight small things. The sun may have lost its rays, an extra
gull may have joined the flock, the pier sign may insist it is pier 9
today, and on market morning the cat may have wandered off entirely.
Harbor Twins is a spot-the-difference game about one cozy harbour at three
hours of the day: Harbor Dawn, Market Morning, and Lighthouse Night.

The pictures are the whole interface. They fill the window, a single big
counter overhead reads how many changes are found and how many remain, and
every find rings the spot in bright green on both panels at once. Click
either picture to mark a change. A wrong click shakes the panel, costs 25
points, and adds five seconds to the clock; three hints per scene pulse an
amber ring around something you have missed. Finishing a scene earns a
time bonus and up to three stars, and the keyboard plays too — H for a
hint, R to restart, 1–3 to jump between scenes, and the arrow keys move a
mirrored crosshair that Enter marks with.

## How it is built

Everything is drawn from code. `game/src/scene.js` paints each harbour as
one inline SVG from small shape helpers — lighthouse, cottages, sailboats,
buoy, pier, crates, cat — and declares each scene's eight differences with
the exact centre and radius a click must land in. The right-hand twin is
the same drawing with those eight alterations switched on while painting,
so the picture and the answer key can never drift apart. `game/src/game.js`
holds the state, the mirrored markers, the timer and scoring, the hint and
win flow, and deterministic `?shot=start|play|near|win` presets that freeze
real game states for the screenshots. `game/src/audio.js` makes every sound
with WebAudio oscillators — wooden-block dings that climb as you find
more, a low buzz for a miss, a small bell fanfare for a win — so the game
needs no audio files, no libraries, and no network: open
`game/index.html` in a desktop browser and it plays offline.

## Run

```sh
node serve.ts        # then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to `/output` and
writes the dossier):

```sh
node main.ts
# locally, without touching /output:
MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

## License

MIT. See [LICENSE](LICENSE).
