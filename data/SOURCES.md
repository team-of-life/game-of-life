# Sources, licences and versions

All raw files were fetched on **2026-12-05** (re-run `scripts/fetch_all.sh`). Raw files are never edited.
Attribution is required for every source below; the game must credit them (e.g. in an About / Data screen).

| Source | Used for | Version | Licence | Raw files |
|---|---|---|---|---|
| UN DESA, World Population Prospects (WPP) | births, TFR, sex ratio at birth, IMR, U5MR, e0, abridged life tables (qx, ex) | 2024 revision, Medium variant (estimates to 2023, projections 2024-2100) | CC BY 3.0 IGO | `raw/wpp/*.csv.gz` — https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/ |
| World Bank, World Development Indicators (WDI) | GDP PPP, Gini, income quintiles, poverty, work, education, HIV, homicide, health/infrastructure context | bulk CSV, "Last Updated Date" 2026-11-11 | CC BY 4.0 | `raw/worldbank/<code>.zip` (30 indicators; see `scripts/fetch_worldbank.py`) |
| WHO, Global Health Estimates (GHE) via the xmart public API (`GHE_FULL`) | deaths by cause, sex, age group (levels 0-2; years 2019, 2023) | GHE as served on 2026-12-05 | **TO CONFIRM** — WHO's terms for redistribution in a commercial product are open (spec Q3). WHO data is generally CC BY-NC-SA 3.0 IGO; check before any commercial release. | `raw/who/ghe_<ISO3>.json` (183 countries) |
| Our World in Data (OWID) grapher CSVs | life satisfaction (Cantril), smoking, mean & expected schooling, age at first marriage (women), upper-secondary enrolment, HDI | grapher CSVs as served on 2026-12-05 | CC BY 4.0 for OWID's processing; each series also carries its **original provider's terms** (UNDP, WHO, UNESCO UIS, Gallup/World Happiness Report, etc.) — confirm before commercial use | `raw/owid/*.csv` |

## Known gaps in what was fetched
- `SP.DYN.SMAM.FE/MA` (WB marriage age) and `SH.PRV.SMOK.FE/MA` (WB smoking) are listed in `fetch_worldbank.py` but not present in `raw/`; OWID supplies marriage age (41 countries) and smoking instead.
- OWID marriage age covers only ~41 countries, so most countries get a gap-filled value (see `profile/coverage.md`).
