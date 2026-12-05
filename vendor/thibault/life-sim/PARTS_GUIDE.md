# Parts guide for the design sub-agents

You are one of ten sub-agents drawing the art of a life-simulation game. There are no image
files: every picture is drawn in JavaScript on a 320x200 canvas, pixel-art style (think of an
early handheld console game). The game shows **one home scene** (a home, its surroundings, the
people of a life and the things they chose). Each decision changes that scene: a person arrives
or leaves, an object appears, the home changes. You draw one group of the **parts** that scene is
assembled from. A composer (`life.js`, not yours) places the parts.

## Read first (in this folder)

1. `engine.js`: lines 1-60 (style rules, palette `P`, drawing calls) and the last 40 lines
   (`addPart`, `part`, `LAY`). Skim `person()`, `house()`, `vehicle()`, `interior()`, `wallTex()`.
2. `themes.js`: the ten region themes (`wa ne sea na ee ru cn sa la mena`). `th.key` is the region,
   `th.base` the older region it borrows from.
3. `world.js` and `life.js`: how the scene is put together and where parts go.
4. `docs/design/DECISION_GRAPHICS_LIST.md` (from the repository root): the product owner's list of
   every decision and the scene parts it needs. Your section below says which rows are yours.
5. `GAME_DATA.md`: the homes, kinds of work, festivals and religions the game has per region.
6. `scenes-jobs.js`: an example of finished art in this style (do not edit it).

## Rules for every part

- **Your own file only.** Write the file named in your section. Never edit `engine.js`,
  `themes.js`, `world.js`, `life.js`, anything in `tools/`, or another agent's file. If you need a
  change there, say so in your final report.
- Wrap the file in `(() => { ... })();` unless your section says to export a named function.
- Register every part with `addPart(key, { group, title, w, h, variants, regional, at, draw(x, by, o, t) })`.
  `(x, by)` is the **bottom-centre** of the part. The drawing must stay inside the box
  `x - w/2 .. x + w/2`, `by - h .. by` (2 px below `by` is allowed for a shadow).
- `o.th` is always the region theme. `o.v` is the variant (one of `variants`; when missing, draw
  the first). `t` is seconds; use it only for small idle motion, stepped: `Math.floor(t * n)`.
- A part with `regional: true` must look right for **all ten** `th.key` values. Keep the
  per-region details in a small table keyed by region, with a fallback:
  `const row = TBL[th.key] || TBL[th.base] || TBL.wa`.
- Colours come only from the palette `P` (and from the theme, which uses `P`). No hex colours.
- Draw with `R`, `ell`, `line` on whole pixels. Never `g.scale()`, never `Math.random()`
  (use `hash(n)`). One pixel size everywhere. `g.save()/g.translate()/g.clip()/g.restore()` are allowed.
- **Never draw a person by hand.** Use `person(x, by, outfit, pose)`. Adults are 48 px tall,
  children 38. Size everything against that: a door is about 42 px tall and 20 wide, a table
  top is 22 px above the floor, a chair seat 15, a bicycle is about 44 px long.
- A part is a pure function of its arguments: no stored state.
- States (`o.s`) of a room or a place: also list them as `variants` and read `o.s || o.v`, so the
  sheet and the smoke test draw every state.
- **Hard moments.** Death, illness and violence are never shown in detail. An empty chair, a
  closed door, a distant crowd. No blood, no bodies, no weapons in use, no real flags, party
  symbols or slogans, no readable text (the 5x7 font in the engine has only a few glyphs; use
  marks and blank lines instead of words).
- No country is one look. Where a region has several faiths or styles, offer variants.
- It must read at a glance, without its label, at 2x zoom. Prefer a clear silhouette and three
  or four flat colours over fine noise. Make it stand out against the ground and wall colours of
  every region (check light and dark themes, for example `ru` is snow white and `wa` is red earth).

## How to check your work (required before you report)

```sh
cd vendor/thibault/life-sim
node tools/smoke-parts.js . <your-file.js>        # must end: 0 errors, 0 bad calls, 0 outside their box
tools/partshot.sh shots/<your-name>/a.png "<your-file.js>" "<group>" "wa,sa,cn" "q=<text>" 1980 1400
tools/lifeshot.sh shots/<your-name>/b.png "<your-file.js>" '[{"region":"sa","setting":"city","things":["life_bus"]}]'
```

- `partshot.sh` draws every part of the given groups, each next to a 48 px adult for scale, once
  per variant, and once per listed region when the part is regional. Arguments: output PNG, your
  file(s), group(s), regions, extra query (`q=text` keeps keys containing the text, `scale=3`,
  `t=1.2`, `improved`, `hot`, `view=in`, `s=<state>`), window width, window height. Create your
  shots folder first (`mkdir -p`). If the sheet is cut off, raise the height or filter with `q=`.
- `lifeshot.sh` draws whole scenes from a JSON list of states (see the top of `life.js`).
- **Open each PNG with the Read tool and look at it critically.** Fix what looks wrong and shoot
  again. Do not report a part as done if you have not looked at it. Expect several rounds.
- Keep the code compact, in the style of `scenes-jobs.js` (short helpers, small tables).

## Your final report (under 300 words)

The keys you registered, what you could not finish, any change you need in the shared files,
and the paths of your final screenshots. Report honestly: a part that looks rough is "rough".

---

# Sections (one per sub-agent)

## 1. homes-country: `parts-homes-country.js`

Thirty homes: `home_<region>_countryside_<level>` for the ten regions and `poor | middle | rich`.
`group: 'home'`. The composer calls `draw(LAY.homeX, LAY.homeBy, o, t)`; the box is 168 x 124.
`GAME_DATA.md` describes each (for example South Asia: a mud-walled house / a brick house with a
flat roof / a large house with a courtyard). Region to data: wa = sub_saharan_africa and nigeria,
sa = south_asia, india, pakistan, sea = east_asia_pacific, indonesia, thailand, cn = china,
na = north_america, la = latin_america_caribbean and brazil, mena = middle_east_north_africa,
ee and ne = europe_central_asia (ee: Eastern Europe and Central Asia village houses; ne: Northern
and Western Europe), ru = Russia (log house, dacha, larger brick house).
- Build them from one parametric builder plus a table per region, starting from `th.house`
  (materials, roof, door colours) so a home matches its region's other art.
- The level must read at a glance: poor is small and patched, middle is sound and modest, rich is
  larger and finer (second storey, veranda, wall and gate, garden, satellite dish, car port).
- `o.improved === true` draws the same home after the family improved it (list row E18): a new
  roof, an extra room or lean-to, fresh paint. Clearly visible, same footprint rules.
- Return hotspots, in canvas pixels: `{ wall: {x,y,w,h}, roof: {x,y,w,h}, door: {x,y,w,h},
  windows: [{x,y,w,h}, ...], sign: {x,y} }`. `wall` is the main front wall, `door` the door
  opening at ground level, `windows` the glass areas (the composer lights them at night),
  `sign` the centre of a free patch of wall about 24 x 16 where a notice or poster can go.
- Check with `"home"` as group, several regions, and also with `improved` and `hot` in the extra
  query (`hot` outlines your hotspots).

## 2. homes-city: `parts-homes-city.js`

Thirty homes: `home_<region>_city_<level>`. Same contract, hotspots and checks as section 1
(read it). City homes are often one unit in a larger building: a room in a crowded lane, a flat
above a shop, a block of flats, a gated house. Draw the building (or the part of it that fits
the 168 x 124 box) so that the family's own unit is clearly the focus (its door at ground level,
or a marked window and the building entrance as `door`). A high-rise is suggested by drawing its
lower floors up to the top of the box. Use the descriptions in `GAME_DATA.md` (homes, city).
The backdrop behind a city home already has pale neighbouring buildings and a paved street.

## 3. inside: `parts-room.js`

The inside view of the home, and its furniture.
- `room_poor`, `room_middle`, `room_rich` (`group: 'room'`, `regional: true`). Called as
  `draw(0, H, o, t)` and fills the whole canvas. Start from `interior(th, t, op)` and `th.room`
  (wall, floor, window, seat type, feature) and furnish by level and region.
  `o.s` is the state: none, `'crowded'` (extra bedding, more belongings), `'emptied'` (things
  sold: bare room, pale marks where they stood), `'damaged'` (cracks, fallen plaster),
  `'flooded'` (water over the floor, things raised).
  Return `{ slots: { floor: [[x,y],...], table: [[x,y]], shelf: [[x,y]], photo: [[x,y]],
  bed: [[x,y]], seat: [[x,y]], door: [[x,y]], sill: [[x,y]] } }`: anchors where the composer
  puts things and people. `bed` is where a lying figure goes (centre of the mattress top),
  `seat` where a sitting figure goes (seat level, as `person()` with `sit`), `table` the centre
  of the table top, `shelf` a free place on a shelf, `photo` a free place on the wall,
  `floor` three free places on the floor. Keep the floor between x = 130 and 260 free at
  y = 190: people stand there.
- Furniture (`group: 'life'`, `at` as given): `life_bed` (variants `bed`, `mat`, `extra`; at
  `floor`), `life_cot` (at `floor`), `life_table` (variants `bare`, `meal`, `full`, `empty`; at
  `floor`), `life_shelf` (variants `full`, `sparse`, `empty`; at `photo`), `life_chair`
  (variants `plain`, `empty`: the empty chair that marks someone gone, with a shawl or hat left
  on it; at `floor`), `life_item` (the household item bought by saving: variants `radio`, `tv`,
  `phone`, `fan`, `fridge`; at `floor`), `life_photo` (framed family photo; at `photo`),
  `life_lamp` (variants `oil`, `desk`; at `table`).
- Check rooms with group `room` (add `s=crowded` and so on to the extra query), furniture with
  group `life`, and whole inside scenes with `lifeshot.sh` and `"view":"in"`.

## 4. people: `people.js`

The figures. Export top-level functions (no IIFE around these two): `lookFor(who)` and
`figure(x, by, who, t)`; keep every other name inside an IIFE or prefixed `PPL_`.
- `figure(x, by, who, t)` draws one person with `person()` and returns what `person()` returns.
  `who = { th, role, age, sex, seed, pose, dir, step, mask, hurt, uniform, mourning, carry, outfit }`
  - `role`: player, mother, father, sibling, grandmother, friend, partner, child, teacher, cousin,
    lender, neighbour, learner. `age`: baby, child, teen, adult, old. `sex`: f, m.
  - `seed`: a number for the life. The same seed and role always give the same look; different
    seeds give visibly different people. **One neutral figure style, with skin, hair and clothing
    varied per life, not per country**: each region has a pool of skin tones, hair and clothing
    (start from `th.people`), a family shares a close skin tone, and no region has a single look.
  - `pose`: `standing` (default), `tired` (head down, eyes closed, slumped: use `lean`), `bed`
    (lying under a blanket, head on a pillow; anchor is the centre of the mattress top; about
    50 px wide), `bag` (carrying a bag or bundle, ready to leave), `sit`, `wave`, `back` (facing
    away). `dir` and `step` are passed through to `person()` (the composer animates walking).
  - `age: 'baby'` is a small swaddled baby (about 14 px, sitting or lying). `carry: true` on an
    adult draws them holding a baby. `old` uses `pz.old`, grey or white hair, a slight stoop,
    optionally a stick. `teen` uses `pz.teen`.
  - `mask: true` (epidemic), `hurt: 'bandage' | 'crutch'` (injury, shown lightly), `uniform: true`
    (military service, plain green, no insignia), `mourning: true` (the region's mourning dress).
  - `outfit`: overrides merged last (work clothing comes from another agent).
  - The six ages of the player (list row F3): child, teen, young adult, midlife, later life, old.
    Accept `age` as a number of years too and map it.
- For the sheet and the smoke test, also register preview parts: `addPart('people_<role>', {
  group: 'people', regional: true, w: 60, h: 60, variants: [...poses and ages worth seeing],
  draw: (x, by, o, t) => figure(x, by, { th: o.th, role, ... }, t) })`. Show at least: the player
  at six ages in both sexes, every role, every pose, four different seeds per region.
- Check with group `people` across all ten regions.

## 5. small-objects: `parts-small.js`

Pastime objects and the small things of a life. Each must look right standing on the ground
and, when `o.held` is true, held in a hand (then `(x, by)` is the hand and the drawing is about
16 px or less, unless the object is naturally bigger, like a kite).
- `group: 'pastime'` (list row T1; at `yard`): `pastime_ball` (regional: the ball game of the
  region), `pastime_instrument` (regional: one instrument per region, as variants too so the
  game can pick), `pastime_drawing`, `pastime_book`, `pastime_rod` (variants `rod`, `swim`),
  `pastime_dance` (regional dance item), `pastime_boardgame` (regional: mancala, chess, xiangqi,
  carrom, backgammon, dominoes, checkers...), `pastime_kite` (variants `ground`, `flying`),
  `pastime_familywork` (a child-size tool and basket).
- `group: 'life'`: `life_schoolbag`, `life_books`, `life_coins`, `life_savings` (variants `tin`,
  `bankbook`), `life_phrasebook` (a book and a sign in another script, shown as shapes),
  `life_envelope` (variants `plain`, `money`), `life_phone` (variants `idle`, `ringing`),
  `life_letter`, `life_key`, `life_medicine`, `life_cigarettes` (variants `one`, `pack`,
  `ashtray`; at `sill`), `life_bottles` (variants `glass`, `bottle`, `many`; `many` at `door`),
  `life_toys` (variants by kind), `life_suitcase` (variants `suitcase`, `bundle`),
  `life_drawcard` (variants `card`, `letter`: the military service draw), `life_gift`.
- Check with groups `pastime` and `life` across several regions.

## 6. outdoor-objects: `parts-outdoor.js`

Larger things around the home (`group: 'life'`).
- Vehicles (at `street`; use or imitate `vehicle()`): `life_bus` (regional, box up to 112 x 64;
  variants `bus`, `stop`), `life_bicycle`, `life_motorbike` (regional).
- Markers, both `regional: true` with variants where a region has several traditions:
  `life_wedding` (garland, ring, cloth, flower arch, red paper: a marker, not a ceremony; at
  `door`) and `life_mourning` (a simple, respectful marker by region: white or black cloth, a
  candle and flowers, a wreath, a ribbon on the door; never the death itself; at `door`).
- Work and money: `life_stall` (a stall or shop front with a sign; variants `blank`, `open`,
  `closed`; box up to 72 x 64), `life_shopsign` (at `wall`), `life_priceboard` (variants
  `normal`, `doubled`), `life_tools` (tools hung up for good; at `wall`).
- Notices and public life: `life_notice` (variants `fee`, `forsale`, `demolition`, `closed`; at
  `wall`), `life_poster` (election posters, invented neutral shapes; variants `a`, `b`; at
  `wall`), `life_banner` (a blank banner on two poles for a small crowd).
- The land and hard times: `life_fence` (variants `fence`, `marker`: the boundary in a quarrel
  over land), `life_tent` (tarpaulin shelter), `life_well` (variants `full`, `empty`),
  `life_animal` (regional: the animal a family would sell; variants by animal), `life_laundry`
  (a washing line: the home is crowded), `life_belongings` (a bundle saved from a flood; at
  `roof`), `life_boards` (boards nailed over a window; at `sill`; anchor is the bottom-centre of
  a 22 x 20 window), `life_crutch`, `life_uniform` (folded, with boots), `life_chairout`
  (regional: the chair or bench outside the home; variants `plain`, `empty`).
- Check with group `life` across regions, and whole scenes with `lifeshot.sh`.

## 7. overlays: `parts-overlays.js`

World events laid over the whole scene, and the states of the home.
- `group: 'overlay'`, called as `draw(0, H, o, t)` twice per frame: `o.pass === 'back'` (after
  the land and sky, before the home) and `o.pass === 'front'` (after the people). `o.hot` holds
  the home's hotspots (`wall`, `roof`, `door`, `windows`, `sign`), or null when `o.inside` is
  true (the view is the room: then draw only something modest, such as water on the floor,
  rain on the window at x 22..108, y 20..92, or nothing).
  Keys (list rows V1-V10 and V25): `overlay_flood` (water over the ground, waterline on the
  home), `overlay_drought` (dry cracked ground, pale sky, withered field), `overlay_earthquake`
  (cracks in the ground and the wall, dust; the scene may shake 1 px in the first second),
  `overlay_storm` (dark sky, rain, bent trees), `overlay_epidemic` (empty street, closed-door
  mark, a notice; the figures' masks are drawn by another agent), `overlay_prices` (a price board
  and a queue in the distance, emptier), `overlay_boom` (a crane and new buildings in the
  distance, bunting), `overlay_election` (posters on walls, a queue at a distance),
  `overlay_unrest` (a crowd far away, smoke, shutters down: nothing violent), `overlay_coup`
  (soldiers at a distance, standing; nothing aimed), `overlay_border` (a fence and closed gate
  far away).
- `group: 'state'`, called as `draw(LAY.homeX, LAY.homeBy, o, t)` with the same two passes and
  `o.hot`: `state_crowded` (washing, extra bedding, more belongings around the home),
  `state_damaged` (cracks, a hole in the roof, a tarpaulin, rubble), `state_emptied` (things
  gone, door ajar, bare yard), `state_flooded` (after the water: mud line on the wall, debris).
  They must work on any home, using only the hotspots.
- Check with groups `overlay` and `state` (the sheet draws them over a whole scene), several
  regions, `setting=city` and `view=in` in the extra query.

## 8. places: `parts-places.js`

Other places (list section 7, "Other places"). Full-size places stand where the home stands:
`group: 'place'`, same anchor, 168 x 124 box and hotspot return value as a home (read section 1).
Regional materials from `th.house`. `o.s` is the state.
- `place_school` (states `open`, `closed`: a closed gate with a notice), `place_clinic`,
  `place_work` (a workplace gate; states `open`, `closed`), `place_worship` (regional default,
  and variants `temple`, `mosque`, `church`, `shrine` so the game can pick; drawn plainly and
  with respect), `place_hall` (a community hall or meeting place), `place_poll` (a polling
  place; state `queue` adds a short queue drawn with `person()`), `place_carehome`,
  `place_abroad` (the new place after moving abroad: an unfamiliar street front with signs in
  another script shown as shapes; not a specific country), `place_station` (a bus station).
- Small versions for the horizon: `group: 'far'`, box up to 56 x 40, anchor bottom-centre:
  `far_school`, `far_clinic`, `far_worship` (same variants), `far_city` (a skyline), `far_factory`,
  `far_carehome`. Pale colours (`th.far`, `th.farDark`, `th.far2`) so they sit in the distance.
- Check with group `place` (and `s=closed`, `s=queue`) and group `far`, across regions.

## 9. work-props: `parts-work.js`

One prop set per kind of work in `GAME_DATA.md` (every "work" line, regional templates and the
eight countries). A prop set stands in the yard by the home and says "this is the work":
a stall with goods, a sewing machine on a table, a hoe and a basket of yams, a net and floats,
a headset and screen on a desk, a delivery box, a rickshaw... `group: 'work'`, box up to 64 x 56.
- Many kinds of work share a prop; aim for about 30 distinct props with variants, and draw them
  regional where the same work looks different by region.
- Also export one top-level function (outside the IIFE): `workFor(livelihood, th)` returning
  `{ key, v, outfit }` for any livelihood string of the game (match with regular expressions,
  and fall back to a sensible prop). `outfit` is the work clothing as `person()` outfit
  overrides (`pattern: 'apron' | 'hivis' | 'suit' | 'scrubs' | 'overalls'`, `hat`, colours).
- Check with group `work`; list in your report the livelihood strings and what each maps to.

## 10. screens: `parts-screens.js`

Fixed screens and interface marks (list sections 1 and 6).
- `group: 'screen'`, called as `draw(0, H, o, t)`, full canvas: `screen_globe` (F1: a globe with
  points of light for births; variants `all`, `one` with one point singled out; slow stepped
  turn), `screen_birthcard` (F2: a card frame with a picture window and space for text lines),
  `screen_ending` (F5: the layout of the ending: a life line as a list, five stat bars with
  typical ticks, a place for the "who remembers you" group and a small night picture),
  `screen_keepsake` (F6: a frame that holds an earlier scene as a small picture).
  Each returns the rectangles the game fills in: `{ picture: {x,y,w,h}, text: {x,y,w,h}, ... }`.
  Draw frames and placeholders only, no words.
- `group: 'mark'`, small (16 x 16 or less): `mark_health`, `mark_money`, `mark_bonds`,
  `mark_knowledge`, `mark_joy`, `mark_tick` (the typical-level tick), `mark_up`, `mark_down`
  (a stat just moved), `mark_given` (square), `mark_happened` (ring), `mark_chosen` (filled dot),
  `mark_tagup`, `mark_tagdown`, `mark_lasts`, `mark_closed` (a closed door), `mark_softened`,
  `mark_why`, `mark_strain`, and `mark_bar` (a stat bar 0-10: `o.value`, `o.typical`, `o.moved`).
  A falling stat is marked as plainly as a rising one, not in red.
- Check with groups `screen` and `mark` (use `scale=4` for marks).
