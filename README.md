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
