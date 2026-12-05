# One Life

A contemplative life-simulation web game: you are born somewhere on Earth by real birth statistics and live one life shaped by that place.

Live site: https://one-life-ashy.vercel.app

## Layout

- `index.html`, `src/`: the web app (Vite + TypeScript). Until the app lands, `index.html` is a placeholder page.
- `data/`: the real-statistics pipeline output and `SOURCES.md`. See `data/README.md`.
- Deploy: Vercel (project `one-life`). Production: https://one-life-ashy.vercel.app

## Develop

```sh
npm ci
npm run dev     # local dev server
npm test        # simulation tests
npm run build   # type-check and build to dist/
```

## Decision simulation (text only)

`src/lifesim/` is a working model of the design in `docs/design/EXPERIENCE_DESIGN.md`: decisions, four stat bars, money as an amount, rewards and penalties. It has no visual design and is separate from the illustrated game in `src/ui/`.

- In the browser: `/sim.html` on the dev server or the live site. Add `?seed=NAME` to replay a life.
- In the terminal: `npm run sim:play -- [SEED] [--auto random|balanced|health|money|bonds|knowledge|joy] [--country thailand]`
  (country ids are the lower-case ISO3 code, such as `nor`, or the English name for the eight hand-written countries)
- Tuning report over many lives: `npm run sim:report -- --lives 2000`

Decisions live in `src/lifesim/content/`, and every tunable number in `src/lifesim/tuning.ts`. Births, life expectancy, GDP per person and income shares come from `data/game/` through `src/sim/realdata.ts`.
