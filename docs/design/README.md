# Design documents

Working design for the game, copied from the #architecture thread. These describe what the player experiences, not how the app is built.

| File | What it is | Status |
|---|---|---|
| `EXPERIENCE_DESIGN.md` | Experience design, version 3: the shape of a life, the stats, the decision types, rewards and penalties, the interface, the country profile | Working draft. Its "Assumptions not confirmed" and "Open" sections list what is undecided |
| `INTERFACE_WIREFRAME.png` | Layout wireframe, version 2, for the design above | Layout only, with an invented example |
| `DECISION_GRAPHICS_LIST.md` | Every decision with its cards and the scene parts it needs drawn, and the resulting art inventory | Draft 1. Card wording and IDs are provisional until the simulation's decision file exists |

Known gaps:

- The design document still shows Money as a bar. It was since decided that the player sees money as an amount (savings and yearly income).
- The graphics list was written against the eight countries in `src/sim/countries.ts`. The data in `data/game/` now covers many more, so its per-country counts are a lower bound.
