# Data

Real-world statistics that drive the game. Never generate these numbers by hand or with AI; fetch them with scripts.

| Folder | Contents | In git? |
|---|---|---|
| `raw/` | Original downloads from each source, never edited | No (re-fetchable) |
| `processed/` | Normalized, validated per-country JSON the game loads | Yes |

Pipeline: fetch → normalize (`country_code, year, sex, age_band, indicator, value, source, estimated`) → fill gaps (mark `estimated=true`) → validate → export to `processed/`.

The game never calls external APIs at runtime. Record every dataset in `SOURCES.md`.
