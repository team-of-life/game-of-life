# One Life

A contemplative life-simulation web game: you are born somewhere on Earth by real birth statistics and live one life shaped by that place.

Live site: https://blackbook75.github.io/one-life/

## Layout

- `index.html`, `src/`: the web app (Vite + TypeScript). Until the app lands, `index.html` is a placeholder page.
- `data/`: the real-statistics pipeline output and `SOURCES.md`. See `data/README.md`.
- `.github/workflows/deploy.yml`: every push to `main` tests, builds and deploys to GitHub Pages.

## Develop

```sh
npm ci
npm run dev     # local dev server
npm test        # simulation tests
npm run build   # type-check and build to dist/
```
