# Life-sim visuals: source

The pixel art of the game, drawn entirely in code on a 320x200 canvas. There are no image files.
This folder is the source behind `vendor/thibault/life-sim.html`, which the web app turns into
`src/ui/pixel/lifesim.js` with `scripts/vendor-lifesim.mjs`.

## What is here

| File | What it is |
|---|---|
| `engine.js` | Palette, drawing calls, the character rig (`person()`), houses, boats, vehicles, rooms, and the part registry (`addPart`, `part`) |
| `themes.js` | Ten region themes: `wa ne sea na ee ru cn` plus `sa` (South Asia), `la` (Latin America), `mena` (Middle East and North Africa) |
| `scenes-core.js`, `scenes-jobs.js` | The 16 full-screen animated scenes the game uses today (fishing, flying, football, knitting, home, and 11 jobs) |
| `world.js` | Land and sky by climate and terrain, city or countryside, and the light of each stage of life (plus the ending night and the grey year) |
| `life.js` | The home scene: `drawLife(state, t, prev)` assembles one picture from a state (home, people, things, world event) |
| `app.js`, `index.html` | The scene picker used to review the full-screen scenes |
| `life-sim.html` | Single-file build of all of the above (`python3 tools/build.py`) |
| `PARTS_GUIDE.md` | The contract for the parts of the home scene, and who draws which group |
| `GAME_DATA.md` | Homes, kinds of work, festivals and religions per region, extracted from `src/sim` |
| `tools/` | Build, smoke tests and screenshot sheets |

## Status

- **Working:** the 16 full-screen scenes in all ten regions; land, sky and light for the home
  scene; placing the home, people and things; arrivals and departures.
- **Not drawn yet:** the parts of the home scene listed in `docs/design/DECISION_GRAPHICS_LIST.md`
  (homes, people, objects, work props, world events, other places, fixed screens). Until a part
  exists the scene shows a small stand-in house, the older figures, and a pink box for a missing
  object. `PARTS_GUIDE.md` lists every part and its key.
- The three new regions borrow their full-screen scene details from an older region (`th.base`)
  until they get their own.

## Use

```sh
open index.html                                # the scene picker
python3 tools/build.py                         # rebuild life-sim.html
node tools/smoke.js .                          # every scene, every region: must print 0 errors
node tools/smoke-parts.js . parts-x.js         # every part of a parts file
tools/lifeshot.sh out.png "" '[{"region":"sa","setting":"city","stage":4}]'   # whole home scenes
tools/partshot.sh out.png "parts-x.js" "life" "wa,sa"                          # a sheet of parts
```

The screenshot scripts expect Google Chrome on macOS.

## Taking a new build into the web app

`vendor/thibault/life-sim.html` is unchanged by this folder. To move the app to this build, copy
`life-sim/life-sim.html` over it and run `node scripts/vendor-lifesim.mjs`. The build adds three
region keys (`sa`, `la`, `mena`) and `drawLife`, which `scripts/vendor-lifesim.mjs` does not
export yet.
