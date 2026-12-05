# The decision simulation

A text-only model of the experience design: the decisions, the four stats, money, and the rewards and penalties. It has no visual design on purpose. It exists so the experience can be played and its numbers changed before any of it is drawn.

The code is in `src/lifesim/`. It does not touch the illustrated game in `src/sim/` and `src/ui/`, and reads the same country data.

## Play it

| How | Command or address |
|---|---|
| In a browser | `/sim.html` on the deployed site, or `npm run dev` and open `/sim.html` |
| In a terminal | `npm run sim:play` |
| Let a rule play it | `npm run sim:play -- --auto health` (also `money`, `bonds`, `knowledge`, `joy`, `balanced`, `random`) |

Options for the browser page go in the address: `?seed=NAME` replays the same life, `&plan=dense`, `even` or `full` changes how many decisions a life holds, and `&country=NGA` fixes the birthplace by its three-letter code. The terminal takes the same: `npm run sim:play -- NAME --plan full --country NGA`.

## Change it

| To change | Edit |
|---|---|
| Any number: stat steps, money rules, how fast Bonds fade, seconds per screen | `src/lifesim/tuning.ts` |
| A decision, its cards, what they cost and what they change | `src/lifesim/content/` (`turning.ts`, `everyday.ts`, `events.ts`, `crises.ts`) |
| Which scene goes with a decision | `src/lifesim/content/scenes.ts` |
| What a life can add to a scene | `src/lifesim/content/elements.ts` |

Then run `npm run sim:report`. It plays 2,000 lives for each kind of automatic player and prints play length, length of life against the data, whether one way of playing beats the others, how often rewards and penalties fire, money by country, and how often each decision and card comes up. `npm run sim:graphics` writes `GRAPHICS_LIST.md` again. `npm test` checks the rules below still hold.

## How it works

- **A life** is six stages with three decisions each, 18 in all. Young adulthood and midlife hold two turning points and an event; the other stages hold a turning point, an everyday choice and an event.
- **Decisions** come in four types. Turning points last and cost upkeep every time the years pass. Everyday choices are small, and the same leaning twice becomes a habit. Events happen to the player; world events come at each region's rates. A crisis replaces the next decision when a stat is at 1 or below, when money is owed, or when the life holds more than it has room for.
- **Stats**: Health, Bonds, Knowledge and Joy from 0 to 10, each shown against the level typical for someone born the same way. The typical level is the median of 80 simulated lives from the same birth.
- **Money** is an amount: savings and income per year. A card can cost money, pay money, or change income.
- **Rewards**: doors open at stat levels, a strong stat softens a blow to another, habits pay upkeep, and late cards return what was built earlier ("Because you…").
- **Penalties**: closed doors with the reason and its source, crises, strain when a life holds more than three lasting things, and a shorter life at low Health.
- **Death**: the age comes from the country's life table for the player's sex and household, then moves 1.5 years for each point of Health above or below an uneventful life. The ending gives a cause drawn from what people of that age and sex die of there.

Every card shows what it moves before it is chosen. No more than three cards are shown, and never only closed ones.

## What is data and what is tuning

From the team data (`data/game/`, through `src/sim/realdata.ts` and `src/sim/countries.ts`): where a life is born, sex at birth, city or countryside, life expectancy, age at death, cause of death, GDP per person, each fifth's share of income, upper secondary enrolment, women in work, children per woman.

Not from data, and set by hand in `tuning.ts` to be changed by playing: every stat step, how much work pays for each point of Knowledge, the share of income saved, upkeep, when a crisis starts, how far Health moves the age at death, and the seconds a player is assumed to spend on each screen.

Rough guesses by income group or region, because the data has no field: pension coverage, passport strength, military service, how stable politics are, and how often each world event happens.

## What the last report showed

1,500 lives per player, plan `dense`.

- A life lived to old age takes 9 minutes at the assumed pace. The average over all lives is 7.9 minutes. 6% of lives are shorter than 5 minutes because they end in childhood or youth.
- Simulated lives last 68.7 years on average, against 70.3 in the data for the same births. 4% end before age 5, and 12% in Nigeria.
- No way of playing wins everything. Seeking Health gives the longest life (75.0 years) with the least learning. Seeking Money gives the most savings and the shortest life (62.1). Seeking Bonds brings the most crises, mostly from holding too much.
- 56% of lives meet at least one crisis. 12% of decisions show a closed door. A strong stat softens a blow about twice per life.
- Every life that reached adulthood was different from every other.
- A flood comes up in about half of all lives, which is too often.
- The draft lottery never comes up, because military service is not in the data.

## Gaps

- **Money is not earnings.** It is GDP per person scaled by the household's fifth. Household income or wages per country would replace it.
- **Marriage.** Age at first marriage exists for 38 of 217 countries, so early and arranged marriage are not modelled. The partner is never tied to one sex, and the law on that is not modelled either.
- **Pastimes** are the same nine everywhere.
- **Smoking, unemployment and work by sector** are loaded from the data, but no decision reads them yet.
- **Early deaths** end a life on the birth screen. Whether to soften, skip or keep that is a design question.
- **The seconds per screen** are guesses until people play it.
