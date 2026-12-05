# Data

Real-world statistics that drive the game. Never generate these numbers by hand or with AI; fetch them with scripts.

| Folder | Contents | In git? |
|---|---|---|
| `raw/` | Original downloads from each source, never edited | No (re-fetchable) |
| `processed/` | Normalized, validated per-country JSON the game loads | Yes |
| `game/` | Pipeline v2 output: one JSON per country (217 + index.json + schema), the data the game reads today | Yes |
| `profile/` | Coverage report for the v2 pipeline (what is real, what is estimated) | Yes |

Pipeline: fetch → normalize (`country_code, year, sex, age_band, indicator, value, source, estimated`) → fill gaps (mark `estimated=true`) → validate → export to `processed/`.

The game never calls external APIs at runtime. Record every dataset in `SOURCES.md`.

## Pipeline v2 (current)

`game/<ISO3>.json` holds, per country: life table qx by sex (UN WPP 2024), WHO causes of death by age band (GHE 2019), births and share of world births, GDP per capita PPP, Gini and quintile shares, labour-force participation by sex, fertility, urban share, education, and a `provenance` entry per field (source, year, estimated flag). `game/index.json` lists all countries with their region. Sources are listed in `SOURCES.md`.
