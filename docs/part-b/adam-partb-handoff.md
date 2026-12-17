# Adam Daham — Part B status and handoff

This is a working Part B section based on the submitted Part A report `SMARTFLOW_PartA_Finalllllllllllllll (3).docx` supplied from Downloads, repository source, local automated checks, and public GitHub PR metadata retrieved on 17 December 2026. The report defines US-01 through US-17 and the criteria below; the older eight-story requirements folder is not the authority for those IDs. “Done” means the stated acceptance criteria have execution evidence. Source code alone is not enough.

## Implementation status against the 17 Part A stories

| ID | Part A story | Status | Evidence and remaining check |
|---|---|---|---|
| US-01 | Choose control mode | Done | Browser captures in PR #9 show Adaptive and Fixed Cycle selected, with the fixed-green control visible in Fixed Cycle. |
| US-02 | Choose traffic level | Partly done | The UI exposes Low/Medium/High/Extreme and the simulation schedules arrivals from the selected setting. Re-run a browser scenario to verify each level changes subsequent arrival rate. |
| US-03 | Set simulation speed | Partly done | Speed controls and the animation loop exist. Run and record a controlled comparison of selected speeds and simulated-time progression. |
| US-04 | Start simulation | Done | PR #9 captures show Running status, advancing simulation time, vehicle movement and signal transitions. |
| US-05 | Pause and resume | Partly done | Pause control and state are present. Capture a pause and resume run proving both vehicle movement and signal timing stop and continue from the same state. |
| US-06 | Reset simulation | Partly done | Automated reset tests cover queues, counters, time and history. Add a direct signal-display assertion or browser capture after reset to verify the full acceptance criteria. |
| US-07 | Add a car | Partly done | `Simulation.addCars()` is tested for paired controllers. Verify the one-car UI control increments only the selected approach by one. |
| US-08 | Add heavy traffic | Partly done | The UI has a batch-add control and `addCars()` supports batches. Verify the actual batch size and that the next adaptive score sees those vehicles. |
| US-09 | Clear one approach | Done | PR #9 before/after evidence shows North cleared while East remains at four vehicles. |
| US-10 | View the intersection | Done | PR #9 green, amber and all-red captures show all four approaches and the signal sequence updating. |
| US-11 | View road conditions | Done | PR #9 before/after captures show queue and density values changing for the cleared approach while East remains populated. |
| US-12 | Score approach demand | Partly done | Before this local change density was displayed but not included in the score. The current feature branch adds a weighted tier and boundary tests; run BB-03 manually and merge/review PR #1 before marking complete. |
| US-13 | Apply fairness | Partly done | The 90-second starvation guard and lower-score automated regression test pass. Adam's manual run BB-02 remains inconclusive; run BB-04 and record the guard reason. |
| US-14 | Run fixed cycle | Done | Automated controller tests verify A–B–C–D rotation and configured green duration; PR #9 also captures fixed-cycle green/amber/all-red behavior. |
| US-15 | Compare controllers | Partly done | Paired simulation code and tests show shared vehicle inputs. Capture both result panels and confirm the displayed comparison uses the same arrival stream. |
| US-16 | View performance charts | Partly done | History and chart components exist. Capture queue and completed-wait charts changing during an executed run. |
| US-17 | View summary metrics | Partly done | Stats and KPI components exist; tests cover counters/reset. Capture all six listed metrics updating and returning to their initial state after reset. |

NFR-01 through NFR-07 also require acceptance evidence. In particular, response-time targets, 15-minute stability, first-use usability, browser compatibility and keyboard accessibility have not been fully measured in this handoff.

## Implementation and architecture

`useSimulation()` in `src/state/useSimulation.ts` owns the page's `Simulation` instance and animation loop. `Simulation` in `src/sim/simulation.ts` coordinates traffic generation, paired `Engine` instances and comparison history. Each `Engine` in `src/sim/engine.ts` maintains one junction's movement, approach measurements and signal state. React components render controls, tables, KPIs, charts and the decision explanation; `src/render/` draws the map and vehicles on a 2D canvas.

The current code is a browser-only educational simulation. It has no physical traffic-light connection or live road sensors. The adaptive score considers queue size, approaching vehicles, density tier, oldest stopped wait and red time. Density is derived from queue size, so it is correlated with queue rather than an independent detector. The current 1.5-point-per-tier term is capped at 6 points, equal to one queued-vehicle term. This makes the term visible but bounded; calibration against controlled scenarios is still needed. The 90-second starvation guard remains a separate rule that can select a qualifying road regardless of ordinary score. Fixed-cycle timing remains separate.

## SOLID observations

| Principle | Code example | Evidence and limitation |
|---|---|---|
| Single Responsibility | `Simulation` coordinates paired runs; `Engine` advances one junction. | This separation keeps paired-arrival orchestration outside individual vehicle and signal updates. `Engine` itself still combines movement and controller logic. |
| Open/Closed | `DemoStage` and `DEMO_STAGES` in `src/sim/simulation.ts`. | The demo timer iterates stage data through `run(sim)`; a stage can be added without a new timer branch. This is a narrow example, not a claim that the whole engine is extension-only. |
| Interface Segregation | `VehicleSpec` and `Vehicle` in `src/sim/types.ts`. | Arrival inputs need not carry runtime motion fields such as speed and position. UI components still receive the full `Engine`, so narrower view interfaces remain possible. |

## Defect record

**Local record DEF-AD-01 — Density omitted from adaptive score.** Part A US-12 AC1 requires density among the four-approach score inputs. The implementation derived and displayed density categories, but `Engine.measure()` did not use density in `st.score`. This handoff's scoring branch adds the configurable ordinal term and tests each density boundary plus empty demand. Status: fixed locally, checks passing after final rerun, PR #1 pending reviewer and merge. This is a local report identifier, not a GitHub issue number.

## Test evidence

The exact combined working-tree results are recorded in `evidence/adam-checks-2026-12-17.txt`: 6 test files and 105 tests passed; lint and build passed. The density tests use parameterized category-boundary inputs; `simulation.test.ts` includes fixed-green clamp cases, an invalid-value `RangeError` case and tests for paired add/clear behavior. The engine suite also covers starvation guard, fixed rotation, empty all-red, movement, reset determinism and safety invariants. These are local checks, not CI results for pushed PR heads. Passing automated checks do not replace manual BB-03 and BB-04 runs.

## GitHub collaboration snapshot

The public repository API was checked on 17 December 2026. PR #4 and #5 are merged; #12 is also merged. PR #8, #9, #10 and #11 are open; #1 is open; #6 and #7 were closed without merging. The authored branch/PR list observed is:

| Team member / GitHub identity | Merged PRs | Submitted reviews on distinct PRs | Test contribution evidenced in PR history | Remaining minimums (2 merged PRs, 2 reviews, 5 tests per person) |
|---|---|---|---|---|
| Mohammed Hiwa / `hamashwanii` | #4, #5 (2) | #8, #9, #10 (3) | PR #5 records eight fixed-green test cases. | The repository history satisfies the stated minimums. |
| Adam Daham / `adamD001-tech` | None merged; scoring PR #13 and testing/documentation PR #14 are open | None found | PR #13 contains nine density-category cases; PR #14 adds six `Simulation` cases. Both contributions are published and await teammate review. | Needs two merged PRs and two submitted reviews. The test work needs teammate review and PR merge for repository evidence. |
| Darkhan Tahseen / `derxaninanc-sketch` | None found; #6 and #7 closed unmerged | #4, #5 (2) | Open PR #9 adds 12 road/controller acceptance test cases. | Needs two merged PRs; the open tests must merge to count as merged contribution. |
| Ibrahim Farhad / `ibrahim-farhad-ali` (profile name `jxdoon`) | None found; #10 and #11 open | #5, #9, #12 (3) | Open PR #10 includes 20 simulation test cases; #11 includes those same tests plus eight frame-delta cases. Do not double-count overlapping tests. | Needs two merged PRs. The Part A schedule and Adam's confirmation identify Ibrahim as the `Simulation` owner. |
| Ahmad Azad / `ahmedazad06` | #12 (1) | None found | Merged PR #12 adds two reset tests. | Needs one more merged PR, two reviews, and at least three more attributable tests. |

The merged PR minimum is currently 3 of 10 team-wide. Nine review submissions appear on six distinct PRs, leaving at least one more to reach the team-wide 10; Adam and Ahmad each still need two reviews. Individual unit-test credit should be checked with the lecturer because imported tests and open PR tests do not establish individual contribution by themselves. The whole local suite's size is not proof of how many tests each member authored.

## Review comments Adam should submit personally

These are review drafts only; no review has been submitted by Adam.

### PR #8 — Architecture and story crosswalk

Suggested inline comment on the `Engine.active` field in the Mermaid class diagram:

> Could this field be shown as `Approach | null`? `Engine.active` is `null` while the adaptive engine is idle, so the current diagram omits a meaningful state used by the implementation.

The crosswalk otherwise matches the 17 story titles in the supplied Part A report. The report itself is stored outside the repository; add a stable report reference to the submission package so the story source remains auditable.

### PR #9 — Road acceptance and regression tests

Suggested comment on the “Required verification before merge” list:

> PR #4 is now merged and this PR now targets `main`. Could you update this checklist to record the actual base/merge state and remove the stale instruction to merge #4 and then retarget? Please also capture the exact `npm test` output for this head alongside the stated 100/100 total so the run is reproducible from the evidence file.

The five supplied browser screenshots were inspected: the three D01 images show green, amber and all-red states; the D02 before/after images show North cleared and East retained. These support the described scenarios. Adam must submit any review after checking the complete files and decide whether the evidence is sufficient for the course rubric.

## Reflection and team contribution statement

**Draft contribution facts:** Part A assigns Adam documentation/reporting and development work on adaptive scoring/fairness. This local work adds the density score term and tests, records black-box scenarios and prepares report evidence. The branch/PR and peer-review contributions are not complete until Adam commits/pushes the separated changes, requests reviews, receives teammate reviews and has the PRs merged. This work was prepared with AI assistance; Adam should review and be able to explain every submitted change, and follow the course's disclosure rules.

**Personal reflection to complete:** Adam should add what he learned about the scoring and starvation mechanisms, which manual or automated evidence changed his view, what feedback from Mohammed/Ibrahim changed the implementation, and what he would improve in a future iteration. These are prompts, not a fabricated reflection.

## Human action checklist

- Adam: verify BB-03 scores against the updated local app; execute BB-04 and capture the wait, competing scores, selected approach and starvation reason; save screenshots with date and tested commit.
- Adam: personally submit written reviews for PR #8 and PR #9 after checking each diff; use the review drafts above as a starting point, not as a substitute for his judgment.
- Mohammed: review the density contribution and 1.5-per-tier calibration in Adam PR #1.
- Ibrahim: review the test/documentation contribution in Adam PR #2 and confirm the `Simulation` ownership boundary. Adam has confirmed from Part A/team assignment that Ibrahim owns `Simulation`.
- Darkhan: complete his two required merged PRs; PR #8 and #9 remain open at this snapshot.
- Ibrahim: merge two of his own PRs after review; #10 and #11 remain open at this snapshot.
- Ahmad: complete one more merged PR, two reviews and three additional attributable unit tests.
- Team: reconcile the seven non-functional requirements with measured evidence, add authentic defect/meeting/review records, and complete the final presentation/report after required PR merges.
- Adam: include the submitted Part A DOCX in the final submission package or provide the lecturer's requested citation; this workspace has the source report outside the repository.
