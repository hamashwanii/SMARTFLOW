# Darkhan — Part B test design and execution record

**Status:** Automated tests proposed on `feature/darkhan-partb-acceptance-tests`; the code must be reviewed and the suite rerun after #4 is merged. The black-box cases below have **not** been executed in a browser.

## Automated acceptance-oriented regression coverage

| Test | Module | Expected result |
|---|---|---|
| DT-01 | `Simulation.engine()` | 'adaptive' and 'fixed' select distinct correct engines |
| DT-02 | `Simulation.setTraffic()` | Valid Low / Medium / High / Extreme settings are accepted without generating vehicles before run; parameterized over four values |
| DT-03 | `Simulation.addCars()` | Manual cars added to the chosen road are received identically by both controllers; other road queues unchanged |
| DT-04 | `Simulation.clear()` | Only the chosen queue is cleared, other queues preserved, removed vehicles counted and no negative queue totals |
| DT-05 | `Engine.step()` | Empty adaptive junction stays all-red, idle and has no completed-trip average |
| DT-06 | `Simulation.reset()` | Resets elapsed time, queues, generated counts, history and averages; preserves selected traffic level |

**Cross-module tests:** `Simulation` is the paired-arrival/orchestration module, reviewed alongside controller-facing `Engine` behavior. This provides tests across several source modules, but whether the tests meet the lecturer's *individual teammate-module authorship* rule requires confirmation from the actual student team and independent PR review.

## Two pending browser black-box checks

| Case | Story in 17-story Part A report | Setup and steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| BB-D01 | US-10 four-way intersection | Open app, start with traffic, identify North/East/South/West, observe outgoing and incoming signal heads through a change | Four labeled approaches; never more than one green; yellow then all-red clearance before next green | Not yet observed | Not run |
| BB-D02 | US-11 road conditions | Pause, add 3 cars to North and 4 to East, inspect per-road cards/table; clear North | Correct selected approach queue/density/score data updates, East remains unchanged when North is cleared, no negative counts | Not yet observed | Not run |

For each execution record a timestamp, the browser/build commit SHA, screenshot/recording, expected result, actual result, and Pass/Fail. Do not use a code-level test as proof of the browser test.

## Execution summary

| Check | Result | Evidence |
|---|---|---|
| New Vitest test file | Not independently executed after commit | Local team must run `npm test` on this branch |
| Lint | Not executed on this branch | Run `npm run lint` |
| Production build | Not executed on this branch | Run `npm run build` |
| BB-D01 and BB-D02 | Not executed | Screenshots and actual measurements required |

For context, PR #4 reports 80 pre-existing tests passing on the integration branch and PR #5 reports 88 passing on its subsequent branch. Neither result establishes the pass status of the new acceptance tests in this PR.

This file and the tests were prepared with ChatGPT assistance, using the `derxaninanc-sketch` account. The student must inspect, run, understand, and truthfully disclose the assistance. Team members must supply genuine independent peer reviews and authorship evidence.
