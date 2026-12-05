# Coverage report

Reference year 2023 (causes of death: 2019); 217 countries in game/ (20 WPP entities excluded for lacking World Bank metadata: AIA, BES, BLM, COK, ESH, FLK, GGY, GLP, GUF, JEY, MSR, MTQ, MYT, NIU, REU, SHN, SPM, TKL, VAT, WLF).

Counts of countries per fill method (spec §7). `observed` = real value within 10 years of the reference year.

| field | observed | interp | peer_median | region_median | global_median | gini_lognormal | null_no_data | clipped_to_[0,1] | % real |
|---|---|---|---|---|---|---|---|---|---|
| `birth` | 217 | · | · | · | · | · | · | · | 100% |
| `causes_of_death` | 180 | · | · | 37 | · | · | · | · | 83% |
| `context.electricity` | 214 | · | 3 | · | · | · | · | · | 99% |
| `context.hdi` | 193 | · | 22 | 2 | · | · | · | · | 89% |
| `context.internet` | 209 | · | 7 | 1 | · | · | · | · | 96% |
| `context.life_satisfaction` | 162 | · | 52 | 3 | · | · | · | · | 75% |
| `context.net_migration` | 216 | · | 1 | · | · | · | · | · | 100% |
| `context.physicians_per_1000` | 191 | · | 25 | 1 | · | · | · | · | 88% |
| `context.urban_share` | 216 | · | 1 | · | · | · | · | · | 100% |
| `context.water` | 214 | · | 3 | · | · | · | · | · | 99% |
| `education.literacy` | 124 | · | 85 | 5 | 3 | · | · | · | 57% |
| `education.lower_secondary_completion` | 183 | · | 32 | 2 | · | · | · | 28 | 84% |
| `education.mean_years_schooling` | 145 | · | 68 | 4 | · | · | · | · | 67% |
| `education.primary_completion` | 184 | · | 31 | 2 | · | · | · | 51 | 85% |
| `education.tertiary_enrol` | 174 | 2 | 37 | 4 | · | · | · | 10 | 80% |
| `education.upper_secondary_enrol` | 191 | 1 | 25 | · | · | · | · | 56 | 88% |
| `family.adolescent_fertility` | 216 | · | 1 | · | · | · | · | · | 100% |
| `family.age_first_marriage_f` | 38 | · | · | · | · | · | 179 | · | 18% |
| `family.tfr` | 217 | · | · | · | · | · | · | · | 100% |
| `family_income.gdp_pc_ppp` | 199 | · | 16 | 2 | · | · | · | · | 92% |
| `family_income.gini` | 158 | · | 53 | 6 | · | · | · | · | 73% |
| `family_income.poverty_rate` | 158 | · | 53 | 6 | · | · | · | · | 73% |
| `family_income.quintile_share` | 158 | · | · | · | · | 59 | · | · | 73% |
| `risks.hiv_prevalence` | 152 | · | 60 | 5 | · | · | · | · | 70% |
| `risks.homicide_per_100k` | 168 | · | 47 | 2 | · | · | · | · | 77% |
| `risks.smoking` | 166 | · | 47 | 4 | · | · | · | · | 76% |
| `survival` | 217 | · | · | · | · | · | · | · | 100% |
| `work.lfp.F` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.lfp.M` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.sector_share.agriculture` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.sector_share.industry` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.sector_share.services` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.unemployment.F` | 186 | · | 29 | 2 | · | · | · | · | 86% |
| `work.unemployment.M` | 186 | · | 29 | 2 | · | · | · | · | 86% |

## Validation

PASSED: all spec §8 checks
