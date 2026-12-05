# processed/

Spreadsheet-friendly CSV tables, generated from `../game/*.json` (pipeline v2, reference year 2023, causes of death 2019). Open them in Excel or Google Sheets.

| File | Rows | Contents |
|---|---|---|
| `countries_summary.csv` | 217 | One row per country: births and share of world births, life expectancy by sex, under-5 death risk (from the life table), GDP per person PPP, Gini, fertility, urban share, labour-force participation, schooling, number of estimated fields |
| `life_tables.csv` | 9,548 | Probability of dying (qx) by country, sex and age band (UN WPP 2024) |
| `causes_of_death.csv` | 139,482 | Share of deaths by cause, per country, sex and age band (WHO GHE 2019) |

Source of truth is `../game/<ISO3>.json`; each field there carries its source, year and an `estimated` flag in `provenance`. Do not edit these CSVs by hand.
