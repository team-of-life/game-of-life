# Decision list for graphics, draft 1

For thibault and the graphics agent. Built from `EXPERIENCE_DESIGN.md` version 3 and the country file in the repo (`src/sim/countries.ts`, eight countries).

## Read this first

- **Status of the content.** The decision types, the ten turning points, the everyday choices, the events and the crises come from the design document. The simulation's decision file is not written yet, so the cards under each decision are my draft wording, and the IDs are mine. When the simulation's file lands, it becomes the source of truth and this list gets reconciled against it.
- **What a decision needs drawn.** The design has no full-screen illustration per decision. There is one scene (home, surroundings, people, chosen things), and each choice changes it: a person arrives or leaves, an object appears, the home changes. So each decision below lists the **scene parts** it needs. Section 7 collects them into one inventory, which is the real work list.
- **Cards are text.** A card carries a label and stat arrows only. Whether cards also get a small icon is an open question (section 8).
- **Countries in the first data set:** India, China, Nigeria, Pakistan, Indonesia, United States, Brazil, Thailand. Each has city and countryside, and three household levels (poor, middle, rich).

Columns: **Cards** are the options the player sees. **Scene parts** is what must exist as art for the result to show.

## 1. Fixed screens (every life)

| ID | Screen | Needs |
|---|---|---|
| F1 | Opening | Globe with points of light for births; one point singled out |
| F2 | Birth card | Card frame; newborn; home exterior for country, setting and household level; family group |
| F3 | Arrival at a stage (six times) | The scene at that age: the player figure at six ages, home, people present |
| F4 | The years pass | Same scene, aged: light or season change, people older; list marks (given, happened, chosen) |
| F5 | Ending | Life line opened as a list; stat bars with typical ticks; "who remembers you" group; night version of the scene with a simple marker |
| F6 | Keep one moment | A frame that holds any earlier scene as a small picture |

## 2. Turning points (10, three cards each, lasting)

| ID | Decision | Stage | Cards (draft) | Scene parts |
|---|---|---|---|---|
| T1 | A pastime | Childhood | Three drawn from the pastime pool: ball game, music, drawing, reading, swimming or fishing, dance, board game, kite, helping at the family's work | One object per pastime, placed at the home; a friend figure who joins |
| T2 | School or work | Adolescence | Stay in school; leave for work; stay home to help the household | School bag and books; school building in the distance; work tool or apron by livelihood; younger sibling being minded |
| T3 | Stay or leave | Adolescence to young adulthood | Stay; move to the city; go abroad | Bus or suitcase; city backdrop; "abroad" backdrop; family figures left behind (shown smaller, or as a photo on the wall) |
| T4 | A partner | Adolescence to midlife | Someone from your pastime; someone from work or home; stay on your own. Where marriages are arranged: accept, delay, refuse | Partner figure; a wedding marker (garland, ring, cloth, by country); second chair or shared home detail |
| T5 | Children | Young adulthood to midlife | One child; several; none | Baby, child and teenager figures; cot; toys; a crowded version of the home |
| T6 | The kind of work | Young adulthood to midlife | Steady local work; better-paid work that is heavy or far; something of your own | Work clothing or tool per livelihood; a shop front or stall with a sign; a tired pose for the player |
| T7 | Caring for a parent | Midlife to later life | Bring them to live with you; send money; move back and care yourself | Elderly parent figure in the home; extra bed; envelope or phone; empty chair if they die |
| T8 | Slowing down | Later life | Stop and live on a pension (closed in many countries); keep working; rely on your children; pick the pastime back up and teach it | Chair outside the home; tools hung up; pastime object returns with a young learner |
| T9 | Where and with whom to grow old | Old age | Stay in your own home; move in with a child; go back to where you were born; a care home (where they exist) | Old-age player figure; child's home interior or exterior; birthplace backdrop reused; care home exterior |
| T10 | What you pass on | Old age | The home or savings to family; your skill or pastime to someone young; a gift to the community; your story | Object handed over (key, pastime object, envelope); young figure holding it; listener group |

## 3. Everyday choices (20, two cards each)

Twice the same way becomes a habit, which then shows in the scene for as long as it lasts.

| ID | Area | Choice | Scene parts |
|---|---|---|---|
| E1 | Learning | Study or play | Book and lamp; the pastime object |
| E2 | Learning | Read or earn | Book; coins or a small job prop |
| E3 | Learning | Learn the city's language or keep to your own | Phrase book or sign in another script |
| E4 | Work and money | Save or spend | Savings tin or bank book; one new household item (radio, phone, television, by era and level) |
| E5 | Work and money | A second job or your evenings | Second work prop; night version of the scene |
| E6 | Work and money | Lend to a cousin or refuse | Cousin figure at the door; envelope |
| E7 | Body and habits | The cigarette: take it or turn it down | Cigarette; as a habit, a pack or ashtray on the sill |
| E8 | Body and habits | The drink: join in or go home | Glass or bottle; as a habit, bottles by the door |
| E9 | Body and habits | Walk or ride | Bicycle, motorbike or bus stop, by country |
| E10 | Body and habits | Rest or push on | Bed or mat; tired pose |
| E11 | Body and habits | See the doctor or wait | Clinic exterior; medicine on the shelf |
| E12 | People | Time with friends or with family | Friend group; family meal |
| E13 | People | Forgive or hold on | One figure at the edge of the scene, facing in or away |
| E14 | People | Visit home or stay | Birthplace backdrop reused; bus |
| E15 | Yourself | The pastime or the overtime | Pastime object against work prop |
| E16 | Yourself | Faith and community: join or stay away | Place of worship or meeting place by country (temple, mosque, church, shrine, community hall); a small group |
| E17 | Yourself | Time alone or with company | Empty scene with one figure; a gathering |
| E18 | Place | Improve the home or save to move | Home in a repaired or extended state (new roof, extra room, paint) |
| E19 | The wider world | Speak up or keep your head down | Small crowd with a banner; closed shutters |
| E20 | The wider world | Join in or stay out | Queue or meeting; the home with the door shut |

## 4. Events (two or three cards each)

World events land on the whole scene before anyone chooses, so they need a **scene overlay** as well as props. The country file decides which ones exist where; the countries with each are listed.

| ID | Event | Where | Cards (draft) | Scene parts |
|---|---|---|---|---|
| V1 | Flood | India, China, Nigeria, Pakistan, Indonesia, Brazil, Thailand | Stay and save what you can; leave for higher ground; shelter the neighbours | Water over the ground, waterline on the home; belongings on the roof; damaged home state |
| V2 | Drought | India, Nigeria, Brazil, Thailand | Sell an animal or goods; borrow; one of you leaves to earn | Dry, cracked ground and pale sky; empty well or field |
| V3 | Earthquake | China, Pakistan, Indonesia | Rebuild here; move in with family; leave | Cracked or fallen home state; tent or tarpaulin |
| V4 | Storm | United States | Shelter in place; drive out; open your home to others | Dark sky, bent trees; boarded windows; roof damage |
| V5 | Epidemic | All eight | Stay in; keep working; care for someone sick | Empty street; masks on figures; a closed door mark |
| V6 | Prices double (currency) | China, Nigeria, Pakistan, United States, Brazil | Spend the savings; cut back; take extra work | Emptier shelf or table; price board; queue |
| V7 | A good year (boom) | India, China, Indonesia, United States, Thailand | Save it; spend it on the home; put it into something of your own | New building or crane in the distance; fuller table |
| V8 | Election | All except China | Vote; stay out; help a campaign | Posters on walls; a queue at a polling place |
| V9 | Unrest | India, Nigeria, Pakistan, Brazil, Thailand | Stay inside; join; leave the city for a while | Crowd in the distance, smoke; shutters down. Nothing violent shown |
| V10 | Coup | Thailand | Carry on; speak; go quiet | Soldiers at a distance; a television or radio in the home |
| V11 | Military service | Thailand (lottery), United States and Brazil (registration) | Draw; volunteer; defer through study | Draw card or letter; uniform; the player absent from the scene |
| V12 | A teacher notices you | All | Take the extra lessons; say no; ask what it costs | Teacher figure; school interior |
| V13 | The school closes or fees rise | All | Travel further; pay; stop | Closed school gate; fee notice |
| V14 | Work is lost | All | Take anything; wait for the right thing; move for work | Closed workplace gate; player at home in daytime |
| V15 | A chance to start something | All | Put the savings in; borrow from people; let it pass | Stall or shop front with a blank sign |
| V16 | An illness | All | Rest; work through it; pay for care | Player in bed; medicine; clinic |
| V17 | An injury at work | All | Rest; return early; change work | Bandaged pose or crutch; work prop set aside |
| V18 | A birth in the family | All | Help; send something; stay away | Baby figure; visitors |
| V19 | A death in the family | All | Go home; pay for the funeral; grieve alone | A figure removed from the scene; empty chair; a simple mourning marker by country. Never the death itself |
| V20 | A friend leaves | All | Keep in touch; let it fade; follow them | Friend figure with a bag; later, a letter or phone |
| V21 | A quarrel over land or the home | All | Give way; fight it; split it | Boundary marker or fence; second family at the edge |
| V22 | An invitation | All | Go; decline; bring someone | Envelope; a gathering |
| V23 | A late talent | Later life, all | Take it up; teach it; leave it | A new pastime object in old hands |
| V24 | The neighbourhood changes | All | Stay; sell and move; organise | New buildings behind the home; a "for sale" or demolition notice |
| V25 | A border closes | Where the player or family is abroad | Stay abroad; return while you can; wait | Fence or closed gate in the distance; a phone call |

## 5. Crises (replace the next decision when a stat is at 1 or below)

| ID | Crisis | Cards (from the design) | Scene parts |
|---|---|---|---|
| C1 | Health: a serious illness | Rest (costs Money); work on (costs Health, may end the life) | Player in bed; dimmed scene; medicine |
| C2 | Money: nothing left | Sell something; borrow from people; take a child out of school | Emptied home state (objects gone); lender figure; child with school bag put down |
| C3 | Bonds: alone | Let someone back in; stay alone | The scene with no people in it; one figure at a distance |
| C4 | Joy: a grey year | Only two cards, drawn from the normal ones | A desaturated version of the whole scene |

## 6. Interface marks (small, drawn once)

| What | Count |
|---|---|
| Stat icons: Health, Bonds, Knowledge, Joy as bars, and Money as an amount with savings and yearly income (Flo's latest request) | 5 |
| Typical-level tick on a bar; "just moved" arrow up and down | 3 |
| Life line marks: square (given), ring (happened), filled dot (chosen) | 3 |
| Card tags: stat arrow up, stat arrow down, "lasts", closed door with reason, "softened by" | 5 |
| "Why?" source marker; strain marker (more than three lasting things) | 2 |

## 7. The inventory this adds up to

This is the list to design against. Counts are estimates from the tables above.

| Group | What | Variants | About |
|---|---|---|---|
| Backdrops | Sky and land per climate and terrain | Monsoon plains, continental hills, tropical plains, arid plains, tropical islands, temperate plains, tropical coast; city and countryside each | 14 |
| Backdrop states | Time of life (six stages plus the ending night); desaturated (C4) | Colour treatments, not new drawings | 8 |
| Homes | Exterior per country, setting and household level | 8 x 2 x 3 | 48 |
| Home states | Improved, crowded, damaged, emptied, flooded | Overlays on each home if possible | 5 |
| Other places | School, clinic, workplace gate, place of worship or meeting place, polling place, care home, "abroad" | Some need a per-country version | 10 to 20 |
| People | Player at six ages, two sexes; mother, father, sibling, grandmother, friend, partner, child (roles in the simulation), plus teacher, cousin, lender | Ages: baby, child, adult, old. Poses: standing, tired, in bed, carrying a bag | about 15 figures x 4 poses |
| Pastime objects | Ball, instrument, drawing things, book, fishing rod, dance item, board game, kite, family-work prop | Per-country version for instrument and board game | 9 to 15 |
| Work props | One per livelihood in the country file | About 7 per country | about 55 |
| Life objects | School bag, suitcase, bus, bicycle or motorbike, cot, toys, extra bed, chair, envelope, phone, savings tin, household item, medicine, cigarette pack, bottles, letter, key, wedding marker, mourning marker, shop sign, notice | Wedding and mourning markers per country | about 25 |
| World overlays | Flood, drought, earthquake, storm, epidemic, prices, boom, election, unrest, coup, border | One each, laid over any backdrop | 11 |
| Fixed screens | Globe, birth card frame, ending layout, keepsake frame | | 4 |
| Interface marks | Section 6 | | 18 |

**Biggest costs:** the 48 homes and the roughly 55 work props, both driven by per-country detail. If time is short, draw homes per region and household level first and add country detail after.

## 8. Decisions needed before drawing starts

1. **Scene only, or scene plus card icons?** The design says the scene carries the change. Card icons would add about 150 small drawings (one per card). My recommendation: no card icons in the first version.
2. **How specific per country?** 48 distinct homes, or about six regional home styles with country details added. Recommendation: regional first.
3. **How people are drawn.** Eight countries need figures that do not reduce a country to one look. Recommendation: one neutral figure style with skin, hair and clothing varied per life, not per country.
4. **The hard moments.** The design says death, illness and violence are never shown in detail. The rows above follow that (an empty chair, a distant crowd). Confirm that this is the rule the graphics should keep.
