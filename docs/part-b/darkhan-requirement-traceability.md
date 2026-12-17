# SMARTFLOW Part B — Requirements traceability and acceptance review

**Source basis:** GitHub `docs/requirements/03-requirements.md` (8 draft stories) and the application's `src/` modules proposed in PR #4. The team's separate Part A report uses a 17-story scheme; that numbering is listed for reconciliation below, **not** treated as identical to the committed GitHub story IDs. No unexecuted black-box check is marked Pass.

## A. Existing GitHub requirements → source and acceptance checks

| GitHub requirement | Priority | Application module or interface | Acceptance verification | Status |
|---|---|---|---|---|
| US-01 Run control | Must | `useSimulation.ts`, Controls, `Simulation.reset()` | Start advances time; pause holds state; reset clears queues, history and counters | Source present; browser check pending |
| US-02 Demand and speed | Should | Controls, `Simulation.setTraffic`, UI speed state | Test four traffic levels and all speed options; settings alone do not process cars before Start | Source present; browser check pending |
| US-03 Manual traffic | Must | `Simulation.addCars/clear`, `Engine.enqueue/clear`, approach UI | Add cars to A; other roads unchanged; clear A makes A's waiting queue zero; no negative counters | Source present; browser check pending |
| US-04 Adaptive road selection | Must | `Engine.measure/decide`, `CONFIG.weights` | With traffic only on A, A receives green; with no demand, adaptive stays all-red | Source present; browser check pending |
| US-05 Safe transition | Must | `Engine.control` phase machine; `CONFIG.yellow/allRed` | Green → yellow → all-red before the next approach; never two greens | Source present; browser check pending |
| US-06 Fixed-cycle model | Must | `Engine` fixed mode; `Simulation.fixedGreen` | A → B → C → D; configured green interval applies to future service periods | Source present; browser check pending |
| US-07 Comparable outcomes | Must | `Simulation.addCars/tick`, paired engines, `HistoryPoint` | Equal generated-arrival counts; report no completed-trip average when none exists | Source present; browser check pending |
| US-08 Live measures/explanation | Should | ApproachTable, KPI, Charts, Comparison, DecisionLog | Road conditions, totals and charts update; no false average before first completion | Source present; browser check pending |
| NFR-01 Control responsiveness | Should | UI controls / render loop | Record 20 actions at 1×, at least 19 reflect in UI within 1 second | Not measured |
| NFR-02 Keyboard access and names | Must | React controls and labels | All visible controls keyboard reachable with discernible accessible names | Not measured |
| NFR-03 Nonnegative counters | Should | Engine and Simulation | Repeat 100 reset/run cycles, find no negative queue or processed values | Not measured |
| NFR-04 Change traceability | Should | Git workflow, requirements docs | Every changed requirement gets ID, rationale, source, priority and acceptance test | Pending |
| NFR-05 Educational-use statement | Should | Page footer / About copy | Main page clearly describes simulation-only scope | Browser check pending |

**Important mismatch:** `docs/requirements/04-backlog-and-traceability.md` currently follows 8 stories, while the team's Part A report describes 17. The Product Owner must confirm which version is authoritative, update the final report consistently, and capture the decision in a real reviewed PR.

## B. 17-story Part A report scheme — source inspection working checklist

This section captures the 17-story numbering supplied by the team for the Part B report. It is deliberately separate from Section A. A source path is evidence of an implementation path, **not** an executed acceptance test.

| Part A report ID | Feature | Priority | Code area | Actual result |
|---|---|---|---|---|
| US-01 | Select Adaptive / Fixed Cycle | Must | Controls / controller selection | Not executed |
| US-02 | Select Low / Medium / High / Extreme | Must | `Simulation.setTraffic` | Not executed |
| US-03 | Set simulation speed | Could | `useSimulation` / Controls | Not executed |
| US-04 | Start simulation | Must | UI run loop | Not executed |
| US-05 | Pause and resume | Should | UI running state | Not executed |
| US-06 | Reset | Must | `Simulation.reset` | Not executed |
| US-07 | Add a car to an approach | Must | `Simulation.addCars` | Not executed |
| US-08 | Add heavy traffic batch | Should | Manual traffic controls | Not executed |
| US-09 | Clear an approach | Could | `Simulation.clear` | Not executed |
| US-10 | Display four-way intersection | Must | Intersection / signal renderer | Not executed |
| US-11 | Display road conditions | Must | ApproachTable | Not executed |
| US-12 | Demand priority scoring | Must | `Engine.measure/decide` | Not executed; density is currently displayed but not an independent scoring weight |
| US-13 | Fairness / starvation guard | Must | `Engine.decide`, red time | Not executed |
| US-14 | Fixed cycle | Must | Fixed engine `control/decide` | Not executed |
| US-15 | Compare control strategies | Should | Paired Simulation / Comparison | Not executed |
| US-16 | Performance charts | Should | Charts / history | Not executed |
| US-17 | Six summary measures | Must | EngineStats / KPI components | Not executed |

### Acceptance checklist (test in a browser after PR #4 integration)

| Check | Setup and action | Expected | Actual / evidence |
|---|---|---|---|
| BB-D01 / report US-10 | Open junction and inspect signals | All four approaches labeled N/E/S/W and one clear signal each | Pending screenshot |
| BB-D02 / report US-11 | Add cars to A and B while paused | Queue/approaching/wait/density values update for the correct roads | Pending screenshot |
| BB-D03 / GitHub US-05 | Let a fixed phase switch | Only one green; outgoing yellow followed by all-red clearance | Pending capture |
| BB-D04 / report US-01 | Switch Adaptive ↔ Fixed | Selected mode/controller view changes, both remain simulation-only | Pending screenshot |

## C. Change decisions to bring to team

1. **Story IDs.** Preserve the existing 8-story GitHub history, but use the team-approved final Part A report version as the submission reference; add a clearly labeled crosswalk or update the backlog. Do not describe conflicting IDs as a single definitive set.
2. **Adaptive density term.** Current source computes `density` categories using `queue` but its score weights are `queue`, `approaching`, `wait` and `red`, without a separate density coefficient. Confirm whether the Part A acceptance criteria require density as a *separate independent* factor or whether queue already represents it. If a new density weight is added, document possible double counting and run calibration/regression tests.
3. **Object model.** The code uses a single `Engine` class for adaptive and fixed strategies (mode branches), not an inheritance hierarchy. UML must match this.
4. **Testing status.** PR #4 reports 80 Vitest passes / lint / build in its own validation log, but the team must execute and record final browser acceptance and contribution evidence before claiming the submission is complete.

## D. How to close this record

- Fill Actual/Evidence with screenshots or recorded output and the exact tested commit.
- Mark Done only when the acceptance criteria are actually executed.
- Add links to review comments, merged PRs and contributor notes.
- Review and acknowledge any AI assistance; no fabricated peer assessments or student signatures.
