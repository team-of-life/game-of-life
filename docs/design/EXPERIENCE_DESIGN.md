# Experience design, version 4

Working design for the life game discussed in #architecture (thread e41ce35d).
Scope: what the player experiences. How the app is built is decided in a separate thread.
Wireframe: `INTERFACE_WIREFRAME.png` in this folder (version 2; it still draws Money as a bar).
The design is built as a text-only simulation in `src/lifesim/`. See `SIMULATION.md`. Where this document and the simulation differ, the simulation is newer.

## Decided by Flo

- The tone is contemplative.
- Every play is a unique experience with a different outcome, with variation at every step.
- Every country's own properties (economics, geography, politics and so on) are in the design, at least at a simple level.
- Birthplace is always drawn by lottery. The player never chooses it.
- The first version covers today's world only. No past or future eras.
- One full life takes 5 to 10 minutes.
- Decisions must be meaningful and shown clearly, without overwhelming the player.
- Lifestyle decisions (pastimes, partners, children and the like) are part of the game, and they show up both in how the life turns out and in what the player sees along the way.
- Decisions are reflected in stats, shown at the top under the timeline, with the interface kept clean.
- There are more decisions than in version 2, and their effects are visible in the experience.
- A system rewards or punishes the player throughout the life, based on their decisions.
- The player can see how much money they have.
- The numbers come from the team's data in the repository, not from figures gathered for the design.

## What changed from version 3

Version 4 is the design as the simulation plays it.

- **Money is an amount.** The player sees savings and income per year in dollars, beside four bars. The scale is each country's GDP per person and each fifth's share of income. These are not measured earnings.
- **The length of a life comes from the life tables** for the country, sex and household, moved by Health. Small children die at the rates the data gives, so about 1 life in 25 ends before the first decision.
- **The ending names a cause of death**, drawn from what people of that age and sex die of in the country.
- **Stage ages changed**: later life is 50 to 64, old age is 65 and over.
- **Young adulthood and midlife hold two turning points each**, because partner, work, children and care compete there. A life still has 18 decisions.
- **Bonds fade every time the years pass**, and faster when the circle is wide. Without this, every life ended surrounded by people.
- **A fifth crisis**: holding more lasting things than a life has room for forces the player to give one up.
- **Births are drawn from 217 countries.** Eight have hand-written detail; the others take their region's.

## What changed from version 2

- Five stats are now visible under the life line. Version 2 kept them hidden.
- A life has 18 decisions instead of 12, in three types of different weight.
- "No score" is replaced by a system of rewards and penalties. There is still no single total; see "The ending".
- Choice cards show which stats they move.

## Principles

1. **One decision at a time, and no clock.** Nothing moves until the player chooses.
2. **Every choice moves a stat the player can see.** Most also change the scene, and many leave something that returns later.
3. **Every choice trades.** No card is simply the right one. What one choice gains, another would have gained elsewhere.
4. **Choices shift the odds; they never guarantee.** Luck and birthplace stay in the game.
5. **A blow always names its causes.** What was given, what happened by chance and what the player chose are kept apart, on screen and in the ending.
6. **Closed doors stay visible,** with the reason.
7. **Every event can explain itself.** "Why?" shows the statistic and its source.
8. **No country is a single story.**

## The shape of one life

| Part | What happens | Time |
|---|---|---|
| Opening | A globe of babies being born this second. One is you. A birth card says where and to whom, and sets your starting stats. | 30 s |
| Six stages | Three decisions each. | about 70 s each |
| Ending | The whole life on one screen. You keep one moment. | about 1 min |

That is 18 decisions and about eight and a half minutes for a full life. These times are estimates until someone plays it. If it runs long, the first thing to cut is the everyday choice in old age.

The six stages: childhood (5 to 11), adolescence (12 to 17), young adulthood (18 to 29), midlife (30 to 49), later life (50 to 64), old age (65 and over).

Each stage has the same beats:

1. **Arrival** (5 s). The scene shows your age, the home and who is there.
2. **Three decisions** (about 55 s): usually one turning point, one everyday choice and one event. Young adulthood and midlife hold two turning points and one event.
3. **The years pass** (10 s). The stats move on their own, as described below.

Lives end at the rates the data gives, shifted by Health, so some sessions are much shorter. Death, illness and violence are never shown in detail, and a gentler setting leaves out the hardest moments. (My decision; Flo can override.)

## The stats

Health, Bonds, Knowledge and Joy run from 0 to 10 and are drawn as small bars under the life line. Money is shown beside them as an amount: savings, and income per year.

| Stat | What it stands for | What it does |
|---|---|---|
| **Health** | The condition of body and mind | Sets the odds of illness and the length of the life |
| **Money** | Savings and yearly income, in dollars | Opens doors that cost something; pays for care and schooling where those cost money |
| **Bonds** | The people who would show up for you | Softens blows; decides who is there at the end |
| **Knowledge** | Schooling and skill | Opens work and study; sets how fast Money grows |
| **Joy** | How the life feels from inside | Slows the decline of Health; when low, fewer choices are offered |

Starting values come from the birth lottery. The country and household set Health and Money, the family sets Bonds, and Knowledge starts near zero for everyone.

**The typical mark.** Each bar carries a small tick: the level of a typical person born where and as you were, at your age. The bars are on one scale for every country, so a poor birth really does start low. The tick is what makes reward and punishment fair: the player sees what their own decisions added to or took from the life they were handed.

## How a stat moves

A stat moves in four ways, and the interface marks each one differently.

| Way | When | Size | Example |
|---|---|---|---|
| **A choice** | The moment you choose | 1 for an everyday choice, 2 for a turning point | Staying in school: Knowledge up, Money down |
| **Upkeep** | Each time the years pass, for every lasting thing in your life | 1 | Football: Health up. Children: Bonds up, Money down. Smoking: Health down |
| **Drift** | Each time the years pass | 1 | Health falls from midlife on. Money grows with Knowledge. Bonds fade unless tended. Joy returns towards the middle |
| **An event** | When something happens to you | Up to 3 | A drought, an illness, a job lost, a death in the family |

The country profile sets the rates behind drift and events: how fast Health declines, how much schooling pays, how often work is lost, which disasters occur. The sizes above are starting values to tune by playing.

## Rewards and penalties

### Rewards

- **Doors open.** Many cards need a stat at a certain level: Knowledge for study and skilled work, Money for moving or starting something, Bonds for help from others, Health for physical work and long journeys.
- **Blows are softened.** When an event hits one stat, a strong stat can absorb part of it, and the screen says which. Bonds soften a loss of Money (people share). Money softens a loss of Health where care costs money. Knowledge softens the loss of work (you find other work sooner). Joy softens the loss of a person.
- **Upkeep pays.** Lasting choices keep giving every stage for as long as you hold them.
- **Late doors.** A stat at 8 or more opens generous options late in life: teaching, giving, hosting, taking someone in. These are the moments the ending remembers best.
- **A longer life,** through Health.

### Penalties

- **Doors close,** and the card says which stat was too low.
- **Upkeep costs.** Habits and heavy work keep taking every stage until you drop them, and dropping them is its own decision.
- **Strain.** A life has room for three lasting things besides work and family of birth. A fourth can be taken on, but then Health and Joy each fall by 1 every stage until something is let go.
- **A crisis.** When a stat falls to 1 or below, the next decision is replaced by a crisis in which every card is hard.

| Stat at 1 or below | The crisis |
|---|---|
| Health | A serious illness. Rest costs Money; working on costs more Health and may end the life. |
| Money | Nothing left. Sell something, borrow from people (Bonds), or take a child out of school (their future, and your Bonds). |
| Bonds | Alone. Nobody softens the next blow. Joy falls each stage until someone is let back in. |
| Knowledge | No crisis, but most work doors stay closed and Money grows slowly. |
| Joy | A grey year. Only two cards are offered, and Health starts to fall with it. |

### Things that return later

Some choices leave a mark on the life that later moments look for. Cards that do this carry a small "lasts" tag.

- Smoking from 16 raises the odds of illness from 50.
- Leaving school early closes work doors at 20 and 35.
- Keeping up a pastime opens a door in later life (coaching, teaching, a place in the community).
- Moving away makes the decision about caring for a parent harder at 45.
- How you treated people decides who comes when you are old.

When one of these returns, the line names it: "Because you kept playing, …".

### Why this stays fair

- **No best life.** The five stats pull against each other, and midlife does not have room for all of them.
- **Luck is shown as luck.** An event that would have happened anyway is marked as "happened", not "chosen".
- **The typical mark** shows the player's own contribution against a life with the same start.

## The structure of decisions

### Three types

| Type | Per stage | Cards | What it does | Time |
|---|---|---|---|---|
| **Turning point** | 1 | 3 | Puts something lasting into the life or takes it out. Moves stats by 2 and sets upkeep. | 25 s |
| **Everyday choice** | 1 | 2 | How you spend ordinary time. Moves a stat by 1. Choosing the same way twice makes it a habit with upkeep. | 12 s |
| **Event** | 1 | 2 or 3 | Something happens, in your country or to someone close. Which cards you get depends on your stats. | 20 s |

### Where the turning points fall

Each stage draws the most pressing turning point that is open and not yet settled. The country profile moves the windows: where people marry at 17, the partner decision arrives in adolescence.

| Turning point | Usual window | Mainly moves |
|---|---|---|
| A pastime | Childhood | Joy, Bonds; Health through upkeep |
| School or work | Adolescence | Knowledge against Money |
| Stay or leave | Adolescence to young adulthood | Money against Bonds |
| A partner | Adolescence to midlife | Bonds, Joy; Money |
| Children | Young adulthood to midlife | Bonds against Money and room |
| The kind of work | Young adulthood to midlife | Money against Joy and Health |
| Caring for a parent | Midlife to later life | Bonds against Money and Health |
| Slowing down | Later life | Health and Joy against Money |
| Where and with whom to grow old | Old age | Bonds, Joy |
| What you pass on | Old age | Other people's lives; the ending |

### Everyday choices and events, by area of life

| Area | Everyday choices | Events |
|---|---|---|
| Learning | Study or play; read or earn; learn the language of the city | A teacher notices you; the school closes; fees rise |
| Work and money | Save or spend; a second job; lend to a cousin | Work is lost; prices double; a chance to start something |
| Body and habits | The cigarette, the drink; walk or ride; rest or push on; see the doctor or wait | An illness; an injury at work; an epidemic |
| People | Time with friends or family; forgive or hold on; visit home | A birth; a death; a friend leaves; a quarrel over land |
| Yourself | The pastime or the overtime; faith and community; time alone | An invitation; a loss of interest; a late talent |
| Place | Improve the home or save to move | A flood, a drought, an earthquake; the neighbourhood changes |
| The wider world | Speak up or keep your head down; join in or stay out | An election; unrest; military service; a border closes |

The country profile decides which of these exist in a given life and how often.

## One decision, moment to moment

Every decision runs the same way.

1. **The moment.** One sentence sets the situation. Two or three cards appear. Each card shows which stats it moves, with an arrow up or down, and a "lasts" tag if it stays in your life.
2. **Looking.** Tapping a card opens it: what it does now, what it keeps doing, what it costs.
3. **Choosing.** "Choose this" commits. There is no undo.
4. **What it changed.** The stats that moved are marked with an arrow. The scene shows the same change: a person arrives or leaves, an object appears, the home changes. One line says what happened.

When the years pass, a short list shows each movement with its mark: chosen (upkeep), given (drift), happened (events), and any blow that was softened and by what.

## The interface

Designed first for a phone held upright; it also works on a wide screen. (My assumption; the platform belongs to the app thread.)

From top to bottom, always in the same place:

1. **The life line.** Age and place, and a thin line from birth to now. Each decision or event adds one mark: a square for given, a ring for happened, a filled dot for chosen.
2. **The stats.** Four small bars in one row, each with its name and its typical mark, and Money as an amount beside them. A stat that just moved is drawn heavier with an arrow above it.
3. **The scene.** One illustrated view of your home and surroundings, with the people in your life and the things you chose.
4. **The moment.** One sentence and the cards.

### Limits that keep it calm

- One decision on screen at a time.
- Never more than three cards.
- A card shows at most three tags. Exact amounts are never shown, only direction.
- One sentence of situation, about 20 words at most.
- Digits appear only behind "why?" and in the ending.
- The layout never changes between decisions.
- No timers, no sounds that hurry, nothing that flashes while the player thinks. A stat that falls is marked as plainly as one that rises, not in red.

### The ending

The life line opens into the whole life as a list. Above it, the stats and money as they ended, each against its typical mark, the length of the life against life expectancy, and the cause of death. One sentence sums it up ("Four years longer than typical, with more people and less money"). The player keeps one moment. Then: who remembers you, and be born again.

There is no single total. The stats against their typical marks are the result. (My decision; a total would rank lives against each other, and mostly rank birthplaces. Flo can override.)

## Where uniqueness comes from

| Layer | What is drawn | What the player notices |
|---|---|---|
| Birth | Country, region, city or countryside, sex, household wealth, family shape | Starting stats, and which doors exist |
| Person | Two or three temperament traits and one aptitude | Which cards are offered and how they are worded |
| Cast | Three to five people with their own traits and fates | Who is there, who leaves, who stays to the end |
| Decisions | Three per stage from filtered pools | A different sequence each life |
| Options | Which cards a turning point offers | Different pastimes, partners and work each life |
| World | Events in your country during your lifetime, at real rates | A drought, an election or a currency collapse arriving in your home |
| Texture | Weather, the view from home, food, names, festivals, sounds | That this place is this place |
| Ending | When and how the life ends, what is left, who remembers | A different shape of life each time |

**Shared moments** happen in most lives and are written once with open slots that the country profile fills in. **Conditional moments** exist only where a profile field or an event allows them.

My rough guess for a first version: about 45 decisions per stage across the three types, so about 270 short ones in all. This is a guess to be tested by playing.

## The country profile

Every country has the same profile of about 20 to 25 fields. Each field does three jobs: it sets stats and rates, it opens or closes decisions, and it changes what the player sees.

| Group | Fields | Stats and rates | Decisions | What you see |
|---|---|---|---|---|
| Economics | Income level, inequality, main livelihoods, cost of school and care, pensions | Starting Money; how fast it grows; how much Knowledge pays; whether illness costs Money | Which work exists; whether old age depends on your children | The home, the street, what people do all day |
| Geography | Climate, terrain, coast or landlocked, natural hazards | How often disasters hit and what they cost | Farming or fishing lives; which pastimes exist | Light, weather, the view, the seasons |
| Politics | Type of government, stability or conflict, military service, rights by sex, freedom to leave | How often unrest or displacement hits | Service; doors closed by sex; whether you can move abroad | What is on the walls and in the news |
| Society and health | Languages, religions, family size, age at marriage, schooling, life expectancy, main illnesses, common habits | Starting Health and how fast it declines; starting Bonds | When the partner and children decisions arrive; which habits are offered | Names, gatherings, who cares for whom |
| Texture | Names, food, homes, festivals, pastimes | None | None | Almost everything on screen |

Rules for the profile:

- Fields other than texture come from open, citable data.
- Politics uses published indicators only. We do not write our own judgement of a country.
- Texture is written by hand, starting from regional templates with a few details specific to each country.
- A country with missing data takes its region's value, and "why?" says so.

## Assumptions not confirmed by Flo

- Web browser as the platform; phone held upright first.
- A 2D illustrated scene, assembled from parts.
- The twin: after a life, replay the same person from a different drawn birthplace.
- Early deaths: a life can end before the first decision, at the rate the data gives. Nothing softens or skips this yet.
- Four stats with these names (Health, Bonds, Knowledge, Joy) on a scale of 0 to 10, with Money as an amount.
- No single total at the end.
- **Partners where law or custom restricts them** (asked, not yet answered). My working default: the game follows the data. Where a marriage is arranged, the turning point is how you answer it (accept, delay, refuse), each with its cost. Where a relationship is illegal, the card is offered with its legal risk stated and sourced.

## Open

- Whether the twin replay is in the first version.
- How many countries the first version covers with hand-written texture, as opposed to regional templates only.
- Whether the gentler setting is on or off by default.
