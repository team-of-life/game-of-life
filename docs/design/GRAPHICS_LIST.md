# Graphics list

For thibault. Generated from the decisions the simulation plays and from the scenes already drawn (`npm run sim:graphics`). Do not edit by hand: change `src/lifesim/content/` and generate it again.

The game has 73 decisions with 190 cards between them. Each decision is shown with one scene. "Seen in" is the share of 1,000 simulated lives, played with random choices, in which the item turned up. It shows what is worth drawing first.

Which scene goes with which decision is a proposal, in `src/lifesim/content/scenes.ts`. Correct it there.

## 1. What to draw first

- **Scenes.** 16 scenes are drawn. They are enough for 40 of the 73 decisions. The other 33 need 10 new scenes, listed in part 2 in order of how often a life reaches them.
- **Regions.** 7 looks are drawn. South Asia (20.9% of births), Middle East and North Africa (13.9% of births), Latin America and the Caribbean (7.1% of births) have no look of their own and are shown with another region’s. Part 3 has the table.
- **Changes inside a scene.** A life changes what a scene holds: a partner, children, a dog, a damaged home. Part 5 lists these 47 elements. The scenes do not show them yet.

## 2. Scenes

### New scenes needed

| Scene | What it has to show | Seen in | Decisions that use it |
|---|---|---|---|
| `family_couple` Two people | The player and a partner, side by side at the home. A wedding marker in the region’s style when they marry. No sex is implied for either figure. | 90% | partner |
| `place_street` The lane | The road outside: other children, passers-by, a wall to stand behind. City and countryside versions. | 89% | little-one, way-to-school, cigarette, old-quarrel, epidemic, unrest, friend-leaves, older-child, said-about-family, recruiter, wallet |
| `family_inside` Inside the home | One room in the evening: a lamp, a table, a mat or bed. Has to work with one figure alone and with the whole household. | 78% | passing-on, lamp, pain, early-hours, stories, coup, fever, parent-ill, uncle, first-child, grandchild, forgotten-name, photograph, crisis-money, crisis-bonds, crisis-joy, crisis-room |
| `family_festival` Festival | The region’s own celebration at or near the home: lights, flags or lamps, food, a crowd. | 31% | contest, festival-home, celebration |
| `hobby_gather` The gatherings | A shared place with people sitting together (lamp, bench, doorway). Must not name one religion. | 17% | pastime, crisis-bonds |
| `hobby_roam` Roaming | A child on a path leading away from the houses, into the region’s landscape. | 13% | pastime |
| `hobby_music` Music | Playing an instrument of the region with one other person. | 11% | pastime |
| `hobby_dance` Dancing | Dancing in the region’s festival clothes. | 11% | pastime |
| `hobby_read` Reading | Reading alone: a small stack of worn books and newspapers. | 10% | pastime |
| `hobby_tend` Looking after others | Countryside: two or three animals. City: small children from the lane. | 10% | pastime |

### Scenes already drawn

| Scene | Seen in | Decisions that use it |
|---|---|---|
| `family_home` | 96% | pastime, leave, children, care, slowing, growing-old, long-holiday, cousin-loan, money-put-by, patch, drought, flood, storm, earthquake, draft, theft, old-friend, fall, thin-dog, family-land, show-them, child-at-the-door, your-yard, the-journey |
| `study_class` | 95% | pastime, school, lamp, evening-lessons, letters, boom, teacher, certificate |
| `work_health` | 56% | pain, fever, parent-ill, cough, crisis-health |
| `work_shop` | 45% | work, coin, currency |
| `work_mech` | 39% | school |
| `travel_fly` | 30% | leave, recruiter, the-journey |
| `work_build` | 25% | boom |
| `sport_football` | 11% | pastime |
| `hobby_knit` | 10% | pastime |
| `work_teach` | 9% | passing-on, asked-to-teach |
| The work scene for the livelihood (`work_fish`, `work_farm`, `work_shop`, `work_build`, `work_factory`, `work_drive`, `work_teach`, `work_health`, `work_office`, `work_cook`, `work_mech`) | 92% | school, work, slowing, busy-season, evening-lessons, extra-shifts, festival-home, work-closes, accident, good-year, crisis-health, crisis-money |

Every new scene needs a version for each look in part 3, as the drawn ones have. For example, `family_home` is drawn as: West Africa: compound house, tin roof, shutters; Northern Europe: red timber house, chimney smoke; Southeast Asia: stilt house, thatch roof, ladder; North America: clapboard house, porch, shutters; Eastern Europe: white cottage, red tiles, flower boxes; Russia: log house, carved blue window frames; China: grey brick house, curved tile roof, lanterns.

## 3. Regions

Each country in the data names the look it is shown with. A row marked "borrowed" is a region of the data shown with a look drawn for another region.

| Region in the data | Shown with | Countries | Share of births | |
|---|---|---|---|---|
| Sub-Saharan Africa | West Africa | 48 | 31.6% |  |
| South Asia | Southeast Asia | 6 | 20.9% | borrowed |
| Middle East and North Africa | West Africa | 23 | 13.9% | borrowed |
| East Asia and Pacific | Southeast Asia | 29 | 8.1% |  |
| East Asia and Pacific | China | 8 | 7.9% |  |
| Latin America and the Caribbean | Southeast Asia | 41 | 5.5% | borrowed |
| North America | North America | 3 | 3.0% |  |
| Europe and Central Asia | Northern Europe | 29 | 2.8% |  |
| Europe and Central Asia | Russia | 6 | 2.4% |  |
| Europe and Central Asia | Eastern Europe | 22 | 2.0% |  |
| Latin America and the Caribbean | North America | 1 | 1.5% | borrowed |
| East Asia and Pacific | North America | 1 | 0.2% | borrowed |

Borrowed looks cover 42.1% of births. The share of births is how often a player is born there.

The text of the game already describes a home for each region, in city and countryside and at three levels of wealth (`src/sim/regions.ts`). A look for a new region can start from these:

| Region | Setting | Poor | Middle | Rich |
|---|---|---|---|---|
| Sub-Saharan Africa | city | a single rented room with a shared tap | a cement house in a busy quarter | a walled house with a gate |
| Sub-Saharan Africa | countryside | a mud house with a thatched roof | a brick house with a tin roof | a large compound for the whole family |
| South Asia | city | one room in a crowded lane | a flat above a shop | an apartment with a guard at the gate |
| South Asia | countryside | a mud-walled house | a brick house with a flat roof | a large house with a courtyard |
| East Asia and Pacific | city | a rented room near the factory | a narrow tube house | a high-rise apartment |
| East Asia and Pacific | countryside | a wooden house on stilts | a concrete house by the road | a big house with a tiled porch |
| Europe and Central Asia | city | a small flat in an old block | a flat in a quiet street | a house with a garden on the edge of town |
| Europe and Central Asia | countryside | an old farmhouse with a wood stove | a village house with a vegetable garden | a large farm with its own land |
| Middle East and North Africa | city | two rooms on a crowded street | a flat in a concrete block | a villa behind a high wall |
| Middle East and North Africa | countryside | a mud-brick house | a stone house with a flat roof | a big house with a courtyard |
| Latin America and the Caribbean | city | a cinder-block house on the hillside | a flat in a busy neighbourhood | a gated house with a guard |
| Latin America and the Caribbean | countryside | an adobe house | a small farmhouse | the big house on the ranch |
| North America | city | a small apartment over a laundromat | a row house | a big house in the suburbs |
| North America | countryside | a trailer on a gravel lot | a house with a porch | a farmhouse on wide land |

Eight countries (India, China, Nigeria, Pakistan, Indonesia, United States, Brazil, Thailand) have their own home descriptions in `src/sim/countries.ts`. In adult life the home follows the player’s own money, so one life can pass through several levels.

## 4. What is always on screen

The screen has four parts, top to bottom, and the layout never changes.

| Part | What has to be drawn |
|---|---|
| Life line | A thin line from birth to now. Three marks: a square (given), a ring (happened), a filled dot (chosen), and a dashed ring for "now". |
| Stats | Four small bars from 0 to 10 (Health, Bonds, Knowledge, Joy), each with a tick for the typical level and a heavier state with an arrow when it just moved. Money is shown as an amount beside them: savings, and income per year. |
| Scene | The scene for the moment, from part 2, with the elements of part 5 in it. |
| Moment | One sentence and two or three cards. A card has four states: closed (dashed, greyed, with its reason), open, opened (showing what it does), chosen. Tags on a card: an arrow up or down with a stat name or an amount, "lasts", "not certain". |

Five screens are not decisions and appear in every life:

| Screen | When | What has to be drawn |
|---|---|---|
| Birth | Once | The home from outside (`family_home`) with the family in front of it. The text gives country, city or countryside, sex and household wealth. |
| Arrival at a stage | Up to six times | `family_home` with the player at the new age and whoever is in the life now. |
| The years pass | Up to five times | The same scene, ageing: a change of light or season, figures older. |
| Keep one moment | Once, at the end | A frame that holds a small still of any earlier scene. |
| Ending | Once | The life line opened into a list, the stats beside their typical levels, and the people who remember the player. No death is shown. |

## 5. What a life adds to a scene

These appear, stay and leave as the player chooses. Each has to read at the size of a small figure or object inside any scene.

### People

| Element | What it has to show | Seen in | Used by |
|---|---|---|---|
| You | The player. Six ages: child (5-11), adolescent, young adult, midlife, later life, old. Female and male. | every life | from birth |
| Mother | Present from birth. Ages with the player; see also "Mother, old". | every life | from birth |
| Father | Present in most lives. Can fall ill and die. | most lives | from birth, parent-ill |
| Sibling | Older or younger brother or sister. Child and adult versions. | some lives | from birth |
| Grandmother | Present in some childhoods only. | some lives | from birth |
| Partner | Arrives in young adulthood or midlife. Not tied to one sex. Ages with the player. | 68% | partner |
| Friend | Arrives with a pastime in childhood. Same ages as the player. May leave and return in old age. | 42% | pastime, growing-old, friend-leaves |
| Children | One or two children, drawn as a pair. Three ages: small, school age, grown. | 25% | children, growing-old |
| Mother, old | The mother in old age, living in the player’s home. Seated. | 18% | care |
| More children | Added to "Children" for a big family: three more, different heights. | 6% | children |
| A child you took in | A neighbour’s child who joins the household late in the life. | 4% | child-at-the-door |

### Objects

| Element | What it has to show | Seen in | Used by |
|---|---|---|---|
| Tools | Pastime: making and mending; also learning a trade. Hand tools and a half-mended radio. | 45% | pastime, school |
| Schoolbooks | Staying in upper school. Exercise books on the table. | 18% | school |
| Garden patch | Old age. A patch of ground behind the house: wild, or dug over. | 15% | patch |
| Work clothes | Long hours of heavy work. Boots and work clothes by the door. | 14% | work |
| Path leading away | Pastime: roaming. A path or a gap in the wall leading out of the scene. | 13% | pastime |
| Shop sign | Your own business. A small painted sign or stall front on the home. | 13% | work |
| Ball | Pastime: playing ball. A worn ball in the yard. | 11% | pastime |
| Instrument | Pastime: music. One instrument per country or region; a generic stringed instrument works as a first version. | 11% | pastime |
| Festival clothes | Pastime: dancing. Bright clothes hung up; differs by country. | 11% | pastime |
| Books | Pastime: reading. A small stack of worn books and newspapers. | 10% | pastime |
| Place of gathering | Pastime: the gatherings. A sign of a shared place (lamp, bench, doorway) that does not name one religion. | 10% | pastime |
| Animals or small children | Pastime: looking after others. Countryside: two or three animals. City: small children from the lane. | 10% | pastime |
| Satchel | Pastime: lessons in town. A school bag by the door. | 10% | pastime |
| Dog | A thin dog kept from childhood. Lies across the doorway. | 9% | thin-dog |
| Cigarettes | The smoking habit. A packet and a thread of smoke. | 9% | cigarette |
| The thing you always wanted | Bought with a small inheritance. One proud object: a radio, a bicycle, a sewing machine. | 4% | uncle |
| Walking stick | Old age, after a fall. | 2% | fall |
| Uniform | Military service by lottery. A folded uniform. | 0% | draft |

### Homes

| Element | What it has to show | Seen in | Used by |
|---|---|---|---|
| The home you were born in | Per look: city and countryside, each poor, middle and rich. The descriptions are in `src/sim/regions.ts` and, for eight countries, `src/sim/countries.ts`. | every life | from birth |
| Home, damaged | Variant of any home after a flood, storm or earthquake: water mark, missing roof, cracks. | 62% | flood, storm, earthquake |
| A room in the city | After moving to the city. Uses the region’s city homes. | 17% | leave, work-closes |
| A shared room abroad | After going abroad for work. One generic room: bunk, suitcase, phone. | 9% | leave |
| Home, mended and painted | Variant of any home: new roof, fresh paint. | 7% | money-put-by |
| Bars on the window | Small addition to any home after a theft. | 6% | theft |
| Home, emptied | Variant of any home after everything was sold to pay a debt. | 3% | crisis-money |
| Your child’s house | Old age with your children. A fuller, busier version of a home in the same country. | 3% | growing-old |

### Event overlays

| Element | What it has to show | Seen in | Used by |
|---|---|---|---|
| Flood | Water to the height of a child across the scene. | 50% | flood |
| Festival | Lights, flags or lamps over the scene. Per look; the festivals are listed in `src/sim/regions.ts`. | 39% | coin, festival-home, celebration, your-yard |
| Drought | Cracked ground, bleached colours, empty pots. | 34% | drought |
| Epidemic | Closed shutters, an empty street, a cloth over faces. | 32% | epidemic |
| Unrest | A crowd with banners in the distance; closed shops. Nothing graphic. | 26% | unrest |
| Boom | Cranes and new buildings on the skyline. | 25% | boom |
| Money losing its worth | Prices chalked up and crossed out; a queue. | 22% | currency |
| Earthquake | Dust in the air, cracks, fallen things. | 13% | earthquake |
| Storm | Wind, rain, a dark sky, no lights. | 10% | storm |
| Coup | Soldiers at a distance, a television glow. Nothing graphic. | 7% | coup |

## 6. Every decision, its scene, and what each card changes

### Childhood

**The free hour** (`pastime`) · Turning point · childhood · seen in 96% of lives

> School is out and the chores are done. There is an hour of light left, and it is yours.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| A ball and the yard | `sport_football` | Ball, Friend | - |
| Singing, and a borrowed instrument | `hobby_music` (new) | Instrument | - |
| Books, wherever you can find them | `hobby_read` (new) | Books | - |
| Making and mending things | `hobby_knit` | Tools | - |
| The gatherings, and the people at them | `hobby_gather` (new) | Place of gathering, Friend | - |
| Roaming {roam} | `hobby_roam` (new) | Path leading away | - |
| Looking after {charges} | `hobby_tend` (new) | Animals or small children | - |
| Dancing, at every festival | `hobby_dance` (new) | Festival clothes, Friend | - |
| Lessons in town | `study_class` | Satchel, Friend | - |

**After supper** (`lamp`) · Everyday choice · childhood · seen in 22% of lives

> Supper is cleared away. There is an hour before sleep.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Do your lessons by the lamp | `study_class` | - | - |
| Listen to the grown-ups talk | same | - | - |

**The busy season** (`busy-season`) · Everyday choice · childhood · seen in 21% of lives

> It is the busy season at {work}, and {mother} could use small hands.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Help | same | - | - |
| Slip away with the other children | same | - | - |

**A coin of your own** (`coin`) · Everyday choice · childhood · seen in 21% of lives

> At festival time an uncle presses a coin into your hand.

Scene: `work_shop`. Over it while the decision is on screen: Festival.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Spend it on {food} | same | - | - |
| Give it to {mother} for the tin | same | - | - |

**The way to school** (`way-to-school`) · Everyday choice · childhood · seen in 20% of lives

> The way to school is long, and there are two ways to take it.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Run the whole way | same | - | - |
| Walk with the others and talk | same | - | - |

**Kept back after class** (`teacher`) · Event · childhood, adolescence · seen in 20% of lives

> A teacher keeps you back after class and says, quietly, that you could go far.

Scene: `study_class`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take the extra books home | same | - | - |
| Say thank you, and run to your friends | same | - | - |

**On the way home** (`older-child`) · Event · childhood · seen in 18% of lives

> An older child takes your things on the way home, day after day.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Tell {mother} | same | - | - |
| Fight back | same | - | - |

**The fever** (`fever`) · Event · childhood · seen in 16% of lives

> You are hot and heavy with {illness}. {mother} sits beside you and counts the coins in the tin.

Scene: `work_health`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Be carried to a doctor | same | - | - |
| Hold on to {mother}’s sleeve all night | `family_inside` (new) | - | - |

**A thin dog** (`thin-dog`) · Event · childhood · seen in 16% of lives

> A thin dog follows you all the way home and sits down at the door.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Keep it, and share your food | same | Dog | - |
| Leave it at the gate, as you were told | same | - | - |

**The little one** (`little-one`) · Everyday choice · childhood · seen in 13% of lives

> {sibling} is crying, and the grown-ups are all busy.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go to {sibling} | same | - | - |
| Finish your game first | same | - | - |

### Adolescence

**The upper school** (`school`) · Turning point · adolescence · seen in 95% of lives

> You are thirteen. The upper school is a long way off, and at home there is work that pays now.

Scene: `study_class`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Stay in school | same | Schoolbooks | - |
| Leave, and work at {work} | the work scene for the livelihood | - | - |
| Learn a trade from someone who knows it | `work_mech` | Tools | - |

**Behind the wall** (`cigarette`) · Everyday choice · adolescence · seen in 20% of lives

> Behind the wall the older ones are passing a cigarette. One of them holds it out to you.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take it | same | Cigarettes | - |
| Wave it away | same | - | - |

**The long holiday** (`long-holiday`) · Everyday choice · adolescence · seen in 20% of lives

> The long holiday begins. Your friends have plans, and your family has work that needs doing.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go with your friends | same | - | - |
| Work beside your family | same | - | - |

**The evenings** (`evening-lessons`) · Everyday choice · adolescence · seen in 19% of lives

> A teacher offers extra lessons in the evenings. On the same evenings, {work} needs hands.

Scene: `study_class`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take the lessons | same | - | - |
| Take the paid hours | the work scene for the livelihood | - | - |

**What the good jobs want** (`letters`) · Everyday choice · adolescence · seen in 19% of lives

> A cousin back from the city says the good jobs go to people who can read a contract and write a proper letter.

Scene: `study_class`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Practise every night | same | - | - |
| Sleep; you are tired enough | same | - | - |

**In the road** (`wallet`) · Event · adolescence, young adulthood · seen in 19% of lives

> You find a wallet in the road with a week’s wages in it, and a name you know.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take it to its owner | same | - | - |
| Keep it | same | - | - |

**The contest in town** (`contest`) · Everyday choice · adolescence · seen in 16% of lives

> There is a contest in town for {pastime}. Entering means days away from home and from work.

Scene: `family_festival` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Enter | same | - | - |
| Stay, and do what is needed | same | - | - |

**What was said** (`said-about-family`) · Event · adolescence · seen in 14% of lives

> Someone from the next lane has been saying things about your family, loudly, where people can hear.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Answer it with your fists | same | - | - |
| Let it pass | same | - | - |

**A man who is hiring** (`recruiter`) · Event · adolescence · seen in 12% of lives

> A man is going from house to house, hiring young people for a season of work far away. He pays the fare.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go for the season | `travel_fly` | - | - |
| Stay where you are known | same | - | - |

**A new child in the family** (`first-child`) · Event · adolescence, young adulthood · seen in 9% of lives

> {sibling} has a first child, and asks you to be the one that child can always turn to.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Say yes, and mean it | same | - | - |
| Say yes, lightly | same | - | - |

**The good year** (`good-year`) · Event · adolescence, young adulthood, midlife, later life · seen in 8% of lives

> It is the best harvest anyone can remember.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Sell it all while the price holds | same | - | - |
| Feast, and store the rest | same | - | - |

**{friend} is leaving** (`friend-leaves`) · Event · adolescence, young adulthood · seen in 6% of lives

> {friend} is leaving for the city, for good. The bus goes on Thursday.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Keep in touch, year after year | same | - | - |
| Throw yourself into new company | same | - | Friend |

### Young adulthood

**Someone** (`partner`) · Turning point · young adulthood, midlife · seen in 90% of lives

> There is someone. Or there could be. At every family gathering, people have started to ask.

Scene: `family_couple` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| The one you met through {friend} | same | Partner | - |
| Someone you met through work | same | Partner | - |
| The one your family suggests | same | Partner | - |
| Stay on your own, for now | same | - | - |
| Stay on your own | same | - | - |

**Stay or go** (`leave`) · Turning point · young adulthood, midlife · seen in 77% of lives

> You are grown. You know every face in the place you were born, and other places exist.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Stay where you were born | same | - | - |
| Move to the city | `travel_fly` | A room in the city | - |
| Move across the city, to where the work is | same | - | - |
| Go abroad for work | `travel_fly` | A shared room abroad | - |

**The work** (`work`) · Turning point · young adulthood, midlife · seen in 70% of lives

> There is more than one way to earn here, and none of them is all good.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Long hours at {work} | same | Work clothes | - |
| Steady, modest work near home | same | - | - |
| Work you care about | same | - | - |
| Start something of your own | `work_shop` | Shop sign | - |

**Children** (`children`) · Turning point · young adulthood, midlife · seen in 41% of lives

> {partner} asks, one evening, what the two of you want the house to sound like in ten years.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| One or two children | same | Children | - |
| A big family | same | Children, More children | - |
| No children | same | - | - |
| Not yet | same | - | - |

**The certificate** (`certificate`) · Event · young adulthood, midlife · seen in 19% of lives

> Because you left school early, the better post goes to someone younger who has the certificate.

Scene: `study_class`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go to night school, at your age | same | - | - |
| Make sure your own children stay in school | same | - | - |
| Let it go; you know your work | same | - | - |

**A forced door** (`theft`) · Event · young adulthood, midlife, later life, old age · seen in 13% of lives

> You come home to a forced door. The tin is gone.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Put bars on the window | same | Bars on the window | - |
| Ask the neighbours to keep watch, and watch theirs | same | - | - |

**A cousin asks** (`cousin-loan`) · Everyday choice · young adulthood, midlife, later life · seen in 12% of lives

> A cousin asks to borrow money. You both know it may not come back.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Lend it | same | - | - |
| Say you cannot | same | - | - |

**A little money** (`uncle`) · Event · young adulthood, midlife, later life · seen in 11% of lives

> An uncle you barely knew has died, and has left you a little money.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Put it away | same | - | - |
| Share it round the family | same | - | - |
| Spend it on the one thing you always wanted | same | The thing you always wanted | - |

**{father} falls ill** (`parent-ill`) · Event · young adulthood, midlife · seen in 7% of lives

> {father} has fallen ill, and the hospital wants money before it does anything.

Scene: `work_health`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Pay for the treatment | same | - | - |
| Borrow from everyone you know | same | - | - |
| Nurse him at home, and hope | `family_inside` (new) | - | Father |

**The gates are locked** (`work-closes`) · Event · young adulthood, midlife · seen in 6% of lives

> The place where you work closes without warning. One morning the gates are simply locked.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take the first work offered | same | - | - |
| Hold out for something as good | same | - | - |
| Go where the work is | same | A room in the city | - |

**The load slips** (`accident`) · Event · young adulthood, midlife · seen in 3% of lives

> A load slips at work, and your hand is under it.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Rest until it heals | same | - | - |
| Go back the next day | same | - | - |

**Extra shifts** (`extra-shifts`) · Everyday choice · young adulthood, midlife · seen in 0% of lives

> There are extra shifts on offer for the whole season.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take them | same | - | - |
| Keep your evenings | same | - | - |

**Festival time at home** (`festival-home`) · Everyday choice · young adulthood, midlife · seen in 0% of lives

> At home it is festival time. The fare is dear, and the holiday shift pays double.

Scene: `family_festival` (new). Over it while the decision is on screen: Festival.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go home | same | - | - |
| Work the holiday shift | the work scene for the livelihood | - | - |

**The draft lottery** (`draft`) · Event · young adulthood · seen in 0% of lives

> The draft lottery is held in public. Your name is drawn: two years in uniform.

Scene: `family_home`. Over it while the decision is on screen: Uniform.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Serve your time | same | - | - |
| Pay to be passed over | same | - | - |
| Volunteer, for a shorter term near home | same | - | - |

### Midlife

**{mother} grows old** (`care`) · Turning point · midlife, later life · seen in 57% of lives

> {mother} can no longer manage alone. In the family, everyone looks at you.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take her into your home | same | Mother, old | - |
| Send money for her care | same | - | - |
| Leave it to {sibling} | same | - | - |
| Visit when you can | same | - | - |

**A child at the door** (`child-at-the-door`) · Event · midlife, later life, old age · seen in 9% of lives

> Because people trust you, a neighbour’s child with nowhere to go is brought to your door.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take the child in | same | A child you took in | - |
| Find the child a place, and pay towards it | same | - | - |

**In your yard** (`your-yard`) · Event · midlife, later life, old age · seen in 8% of lives

> Because yours is the house people like to be in, they ask to hold the wedding in your yard.

Scene: `family_home`. Over it while the decision is on screen: Festival.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Host it properly | same | - | - |
| Lend the yard, and stay out of the way | same | - | - |

**The family house** (`family-land`) · Event · midlife, later life · seen in 5% of lives

> A cousin arrives with papers, claiming a share of the family house.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take it to court | same | - | - |
| Agree a split, and keep the peace | same | - | - |
| Let the cousin have it | same | - | - |

### Later life

**Slowing down** (`slowing`) · Turning point · later life, old age · seen in 52% of lives

> Your back aches in the mornings now. You could go on as you are, or not.

Scene: the work scene for the livelihood.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Keep working as before | same | - | - |
| Stop, and live on the pension | `family_home` | - | the work’s object |
| Stop, and lean on your children | `family_home` | - | the work’s object |
| Stop, and live on what you saved | `family_home` | - | the work’s object |

**The young ones ask** (`show-them`) · Event · later life, old age · seen in 21% of lives

> Because you never gave up {pastime}, the young ones ask you to show them how.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Give them your afternoons | same | - | - |
| Show them once, and leave them to it | same | - | - |

**What you pass on** (`passing-on`) · Turning point · later life, old age · seen in 15% of lives

> There are young people around you who will outlast you. Something of yours could go with them.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Money for a young person’s schooling | same | - | - |
| What you know how to do | `work_teach` | - | - |
| Nothing yet; you may need it | same | - | - |

**A pain that comes and goes** (`pain`) · Everyday choice · later life · seen in 11% of lives

> There is a pain that comes and goes. The clinic costs money and a day’s work.

Scene: `work_health`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go now | same | - | - |
| Wait; it may pass | `family_inside` (new) | - | - |

**Before the others wake** (`early-hours`) · Everyday choice · later life · seen in 11% of lives

> You wake before the others now. The first hour of the day is yours.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Walk, every morning | same | - | - |
| Use it for the accounts | same | - | - |

**A little money put by** (`money-put-by`) · Everyday choice · later life · seen in 11% of lives

> There is a little money put by, and two things it could do.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Mend the roof and paint the walls | same | Home, mended and painted | - |
| Lend it to a neighbour in trouble | same | - | - |

**An old quarrel** (`old-quarrel`) · Everyday choice · later life · seen in 10% of lives

> There is someone you have not spoken to in years, over something neither of you can quite name.

Scene: `place_street` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go and knock on the door | same | - | - |
| Let it lie | same | - | - |

**Two mornings a week** (`asked-to-teach`) · Event · later life, old age · seen in 4% of lives

> Because you know more than most people here, the school asks whether you would teach two mornings a week.

Scene: `work_teach`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Say yes | same | - | - |
| Write it all down for them instead | same | - | - |

**At the gate** (`old-friend`) · Event · later life, old age · seen in 2% of lives

> {friend} appears at the gate after years away: greyer, with the same laugh.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Cook everything in the house and make a night of it | same | - | - |
| Sit and talk until the tea goes cold | same | - | - |

**The cough** (`cough`) · Event · later life, old age · seen in 2% of lives

> Because you have smoked since you were young, the cough has settled in your chest for good.

Scene: `work_health`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Give them up at last | same | - | smoking |
| It is too late to change now | same | - | - |

**A grandchild** (`grandchild`) · Event · later life · seen in 1% of lives

> {child} has a first child, and asks whether you could mind the baby while they work.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Mind the baby | same | - | - |
| Pay towards a minder instead | same | - | - |

**The journey** (`the-journey`) · Event · later life · seen in 1% of lives

> Because you are still strong, there is a long journey you always spoke of that you could yet make.

Scene: `travel_fly`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go | same | - | - |
| Give the fare to someone younger | same | - | - |
| Stay, and tend what you have | `family_home` | - | - |

### Old age

**Where to grow old** (`growing-old`) · Turning point · old age · seen in 29% of lives

> The steps are steeper than they were. It is time to decide where the last years are spent.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| With your children | same | Your child’s house, Children | - |
| In your own home | same | - | - |
| Near {friend} | same | Friend | - |
| Somewhere smaller, with {partner} | same | - | - |
| A room where there are people | same | - | - |

**The celebration** (`celebration`) · Everyday choice · old age · seen in 17% of lives

> The young ones want you at the celebration. It will be loud, and it will be late.

Scene: `family_festival` (new). Over it while the decision is on screen: Festival.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go, and stay to the end | same | - | - |
| Stay home in the quiet | same | - | - |

**What it was like** (`stories`) · Everyday choice · old age · seen in 16% of lives

> A child asks what it was like when you were small.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Tell it all, properly | same | - | - |
| Write it down instead, slowly | same | - | - |

**The patch behind the house** (`patch`) · Everyday choice · old age · seen in 15% of lives

> The patch of ground behind the house has gone wild.

Scene: `family_home`. Over it while the decision is on screen: Garden patch.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Dig it over, a little each day | same | - | - |
| Sit in it as it is | same | - | - |

**The step** (`fall`) · Event · old age · seen in 3% of lives

> You fall on the step. Nothing is broken, the doctor says, this time.

Scene: `family_home`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Use a stick from now on | same | Walking stick | - |
| Carry on as before | same | - | - |

**A name** (`forgotten-name`) · Event · old age · seen in 3% of lives

> You reach for a name you have known all your life, and it is not there.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Laugh about it | same | - | - |
| See the doctor | same | - | - |

**An old photograph** (`photograph`) · Event · old age · seen in 2% of lives

> Someone finds an old photograph of you at twenty, squinting into the sun.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Say who everyone in it was | same | - | - |
| Keep it by the bed | same | - | - |

### World events (any stage, by the country’s rates)

**The water** (`flood`) · Event · any stage · seen in 50% of lives

> The water rises in the night. By morning it is inside the house, up to the height of a child.

Scene: `family_home`. Over it while the decision is on screen: Flood, Home, damaged.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Rebuild at once, on credit | same | - | Home, damaged |
| Help the neighbours first | same | - | - |
| Dry out what is left and make do | same | - | - |

**The dry year** (`drought`) · Event · any stage · seen in 34% of lives

> The rain does not come this year. Food costs twice what it did.

Scene: `family_home`. Over it while the decision is on screen: Drought.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Sell something to get through | same | - | - |
| Eat less, and wait | same | - | - |
| Take any work going, far from home | same | - | - |

**The illness** (`epidemic`) · Event · any stage · seen in 32% of lives

> A new illness spreads. Schools close, and the streets go quiet for months.

Scene: `place_street` (new). Over it while the decision is on screen: Epidemic.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Keep working; the household needs it | same | - | - |
| Stay in, and live on what is saved | same | - | - |
| Nurse the neighbours | same | - | - |

**Curfew** (`unrest`) · Event · adolescence, young adulthood, midlife, later life, old age · seen in 26% of lives

> There are protests, then curfews. Work stops for weeks, and people argue about it at every table.

Scene: `place_street` (new). Over it while the decision is on screen: Unrest.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Join the march | same | - | - |
| Stay in until it passes | same | - | - |
| Carry on as if nothing were happening | same | - | - |

**Work everywhere** (`boom`) · Event · adolescence, young adulthood, midlife, later life · seen in 25% of lives

> Suddenly there is work everywhere. New buildings rise where fields had been.

Scene: `work_build`. Over it while the decision is on screen: Boom.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Take the well-paid work while it lasts | same | - | - |
| Use the good times to learn something new | `study_class` | - | - |
| Borrow, and build something of your own | same | - | - |

**Paper money** (`currency`) · Event · adolescence, young adulthood, midlife, later life, old age · seen in 22% of lives

> In a single season, money loses half its worth. Prices are chalked up new each morning.

Scene: `work_shop`. Over it while the decision is on screen: Money losing its worth.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Buy rice, oil and soap before prices rise again | same | - | - |
| Hold on to the cash and hope | same | - | - |
| Take a second job | same | - | - |

**The ground** (`earthquake`) · Event · any stage · seen in 13% of lives

> The ground shakes for a full minute. When it stops, there is dust and a great quiet.

Scene: `family_home`. Over it while the decision is on screen: Earthquake, Home, damaged.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Dig for others before seeing to yourself | same | - | - |
| Get your own people to open ground, and stay there | same | - | - |

**The storm** (`storm`) · Event · any stage · seen in 10% of lives

> A storm tears across the land. The roof goes, and the power with it, for nine days.

Scene: `family_home`. Over it while the decision is on screen: Storm, Home, damaged.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Mend the roof yourself | same | - | Home, damaged |
| Pay to have it done | same | - | Home, damaged |

**The same music all day** (`coup`) · Event · adolescence, young adulthood, midlife, later life, old age · seen in 7% of lives

> Soldiers appear on television, and the same music plays all day. Life goes on, more carefully.

Scene: `family_inside` (new). Over it while the decision is on screen: Coup.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Keep your head down and keep working | same | - | - |
| Speak, carefully, among people you trust | same | - | - |
| Go to the square | same | - | - |

### Crises (any stage, when a stat hits the floor)

**Your body gives out** (`crisis-health`) · Crisis · any stage · seen in 35% of lives

> Your body gives out. You cannot stand without the room turning.

Scene: `work_health`.

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Rest for a season, whatever it costs | same | - | - |
| Pay for proper care | same | - | - |
| Carry on as if nothing were wrong | the work scene for the livelihood | - | - |

**Alone** (`crisis-bonds`) · Crisis · any stage · seen in 15% of lives

> A week passes in which nobody says your name.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Go where people gather, though you dread it | `hobby_gather` (new) | - | - |
| Go back to someone you let down, and say so | same | - | - |
| Stay as you are | same | - | - |

**Too much** (`crisis-room`) · Crisis · any stage · seen in 15% of lives

> There are more claims on you than there are hours in the day, and something is going to give.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Let go of {pastime} | same | - | the pastime’s object |
| Give up the long hours | same | - | the work’s object |
| Pay someone to help | same | - | - |
| Carry all of it | same | - | - |

**Nothing left** (`crisis-money`) · Crisis · any stage · seen in 7% of lives

> There is nothing left, and money is owed to people who have started to come to the door.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Sell what the household owns | same | Home, emptied | - |
| Ask everyone who trusts you | same | - | - |
| Take the hardest, worst-paid work there is | the work scene for the livelihood | - | - |

**A grey year** (`crisis-joy`) · Crisis · any stage · seen in 5% of lives

> A grey year. You get up, you do what must be done, you lie down.

Scene: `family_inside` (new).

| Card | Scene after | Appears | Leaves |
|---|---|---|---|
| Stop for a season | same | - | - |
| Push through it | same | - | - |

## 7. Notes

- Words in {braces} are filled in from the country and the people in the life: names, the place of work, food.
- Pastimes are the same nine everywhere, because the data has no pastimes per country. The instrument, the festival clothes and the place of gathering most need a version per look.
- Illness, death and violence are never shown in detail: a figure leaves the scene, a crowd is far away.
- The partner is not tied to one sex anywhere in the text. How that should look where the law forbids it is not decided.
