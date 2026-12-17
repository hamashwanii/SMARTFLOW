# Part B user-story crosswalk and acceptance checklist

## Authoritative Part A numbering and legacy crosswalk

The current repository's `docs/requirements/03-requirements.md` defines **eight** functional stories (US-01 through US-08) and five NFRs. The separately supplied Part A report uses **seventeen** differently numbered stories. They cannot be treated as the same IDs. The 17-story Part A report is authoritative for Part B; the eight GitHub IDs below are legacy references only.

| GitHub requirements ID | GitHub requirement | Main implementation path (PR #4) | Source review |
|---|---|---|---|
| US-01 | Run, pause and reset | `src/state/useSimulation.ts`, `src/sim/simulation.ts` | Implemented path; browser verification pending |
| US-02 | Traffic level and speed | Controls, `Simulation.setTraffic()`, UI loop | Implemented path; browser verification pending |
| US-03 | Add or clear cars | `Simulation.addCars()`, `Simulation.clear()` | Implemented path; browser verification pending |
| US-04 | Adaptive road selection | `Engine.measure()`, `Engine.decide()` | Implemented path; browser verification pending |
| US-05 | Safe phase transition | `Engine.control()`, `CONFIG.yellow/allRed` | Implemented path; browser verification pending |
| US-06 | Fixed cycle | `Engine` fixed mode, `fixedGreen` | Implemented path; browser verification pending |
| US-07 | Comparable arrivals | `Simulation.tick()`, shared `VehicleSpec` | Implemented path; browser verification pending |
| US-08 | Live measures and explanation | `ApproachTable`, `KpiStrip`, `Charts`, `DecisionLog` | Implemented path; browser verification pending |

**Part A report's 17-story numbering (distinct):**

| Part A story | Feature | Priority | Source review finding |
|---|---|---|---|
| US-01 | Controller selector | Must | Controls/selected mode present |
| US-02 | Traffic-level selector | Must | Traffic-level setting present |
| US-03 | Simulation speed | Could | Speed setting present |
| US-04 | Start | Must | Run state present |
| US-05 | Pause | Should | Pause control present |
| US-06 | Reset | Must | Simulation reset implemented |
| US-07 | Add vehicle | Must | `addCars` implemented |
| US-08 | Heavy traffic batch | Should | UI/manual batch controls present |
| US-09 | Clear road | Could | `clear` implemented |
| US-10 | Four-way intersection | Must | Canvas renderer and four approaches present |
| US-11 | Road condition display | Must | Per-approach measurements present |
| US-12 | Adaptive score (incl. density) | Must | Partially implemented: priority based on queue/approaching/wait/red; density is a display classification, not a separate weighted term |
| US-13 | Fairness / starvation | Must | Starvation guard present |
| US-14 | Fixed cycle | Must | Round-robin fixed mode present |
| US-15 | Strategy comparison | Should | Paired simulations and comparison panel present |
| US-16 | Charts | Should | History and charts present |
| US-17 | Summary metrics | Must | Stats and KPI components present |

**Interpretation:** “present” means the source contains a plausible implementation, **not** that all acceptance conditions have passed. The final Product Owner-approved story statuses must follow executed acceptance tests and the final merged commit.

## Two assigned browser black-box scenarios

| Case | Reference | Setup | Steps | Expected | Actual / evidence | Result |
|---|---|---|---|---|---|---|
| BB-D01 | Part A US-10 | Open the merged app in a browser | Observe all approaches; run until at least one signal change | North/East/South/West displayed, one green maximum, yellow and all-red clearance visible | Executed on model-tests commit 5bfcc99; see PR #9 evidence | Pass |
| BB-D02 | Part A US-11 | Pause simulation, disable random arrival if available | Add three cars to North and four to East, inspect road cards, clear North | Correct queues and road conditions update, East remains populated when North cleared, no negative values | Executed on model-tests commit 5bfcc99; see PR #9 evidence | Pass |

## Requirements verification steps

1. Record the actual source commit, browser, date and screenshot for each case.
2. Record *actual* observations and select Pass or Fail; do not copy expected results into the Actual column.
3. Investigate and log any discrepancy as a reproducible defect.
4. Use the authoritative 17-story Part A numbering in the final report.
5. Verify NFR-02 keyboard operability separately; presence of buttons does not establish accessibility.
