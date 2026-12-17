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
| US-12 | Score approach demand | Partly done | PR #13 has merged the weighted density tier and boundary/selection tests into `main`. BB-03 has not been run in the UI, so the browser acceptance check remains pending. |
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

**Local record DEF-AD-01 — Density omitted from adaptive score.** Part A US-12 AC1 requires density among the four-approach score inputs. The previous implementation derived and displayed density categories, but `Engine.measure()` did not use density in `st.score`. PR #13 added the configurable ordinal term, category-boundary cases, empty-demand behavior and a decision-selection regression; PR #13 is merged into `main`. The source defect is closed; BB-03's manual acceptance run remains open. This is a local report identifier, not a GitHub issue number.

## Test evidence

The latest combined working-tree results are recorded in `evidence/adam-checks-2026-12-17.txt`: 6 test files and 108 tests passed; lint, build and `git diff --check` passed. The density tests use parameterized category-boundary inputs; `simulation.test.ts` includes fixed-green clamp cases, parameterized non-finite `RangeError` cases that preserve both controllers' prior valid value, and paired add/clear cases. The engine suite also covers starvation guard, fixed rotation, empty all-red, movement, reset determinism and safety invariants. These are local checks, not CI results for pushed PR heads. Passing automated checks do not replace manual BB-01 rerun, BB-03 or BB-04 runs.

## GitHub collaboration snapshot

The repository and review history were checked after PR #13 merged. PR #4, #5, #12 and #13 are merged. PR #8, #9, #10, #11, #14 and #15 are open; #1 is open; #6 and #7 are closed without merging. PR #14 now targets `main`. Ibrahim submitted two `COMMENTED` review events on #14; Ahmad submitted an `APPROVED` review. GitHub does not record a formal `APPROVED` review from Ibrahim in the current review history. Local checks are distinct from CI results.

| Team member / GitHub identity | Merged PRs | Submitted reviews on distinct PRs | Test contribution evidenced in PR history | Remaining minimums (2 merged PRs, 2 reviews, 5 tests per person) |
|---|---|---|---|---|
| Mohammed Hiwa / `hamashwanii` | #4, #5 (2) | #8, #9, #10 (3) | PR #5 contains eight fixed-green test cases. | Meets the listed minimums in the observed history. |
| Adam Daham / `adamD001-tech` | #13 (1); #14 open on `main` | None found on other PRs (0) | PR #13 has ten density-scoring cases; PR #14 has eight `Simulation` cases after the local parameterized error-test update. | Needs one more merged PR and two personal reviews. Ibrahim submitted review feedback; GitHub records `COMMENTED`, while Ahmad's #14 review is `APPROVED`. |
| Darkhan Tahseen / `derxaninanc-sketch` | None found; #6 and #7 closed unmerged | #4, #5 (2) | Open PR #9 contains 12 road/controller acceptance cases. | Needs two merged PRs; #9 is open. |
| Ibrahim Farhad / `ibrahim-farhad-ali` (profile name `jxdoon`) | None found; #10 and #11 are open | #5, #9, #12, #14 (4 distinct PRs) | Open PR #10 contains 20 simulation cases; #11 reuses those cases and adds eight frame-delta cases. Do not double-count the reused cases. | Needs two merged PRs. Part A/team confirmation identifies Ibrahim as the `Simulation` owner. |
| Ahmad Azad / `ahmedazad06` | #12 (1); PR #15 is open | #11, #13, #14 (3 distinct PRs) | Merged PR #12 has two reset cases; open PR #15 adds six metrics cases. | Needs one more merged PR. Five or more tests are identifiable if #15 is accepted; only two are in merged PRs today. |

The merged PR minimum is currently 4 of 10 team-wide. Fifteen review events appear across nine PRs, representing twelve distinct reviewer/PR pairs. Mohammed has three, Darkhan two, Ibrahim four and Ahmad three; Adam has submitted no reviews on another member's PR. The team-wide ten-review minimum is met, while Adam still needs two personal reviews. Test counts describe cases visible in attributable PR diffs, not lecturer-confirmed authorship. Open-PR tests remain subject to merge. The local suite total is not proof of individual contribution.

## Review comments Adam should submit personally

These are review drafts only; Adam has not submitted either review. Live review status: PR #8 has a `COMMENTED` review from Mohammed asking for the 17-story numbering decision, distinct SOLID examples, and a partly-implemented US-12 status before approval. PR #9 has a `CHANGES_REQUESTED` review from Mohammed and a `COMMENTED` review from Ibrahim. See `adam-peer-review-reports.md` for a separate assessment of each actual diff and review position.

### PR #8 — Architecture and story crosswalk

Suggested inline comment on the `Engine.active` field in the Mermaid class diagram:

> Could this field be shown as `Approach | null`? `Engine.active` is `null` while the adaptive engine is idle, so the current diagram omits a meaningful state used by the implementation.

The crosswalk otherwise matches the 17 story titles in the supplied Part A report. The report itself is stored outside the repository; add a stable report reference to the submission package so the story source remains auditable.

### PR #9 — Road acceptance and regression tests

Suggested comment on the “Required verification before merge” list:

> PR #4 is merged and this PR targets `main`. Please update the checklist to record the actual base and merge state. The current review reports 90/90 tests on its then-current head; retain the exact run output with that commit so the result is reproducible.

The five supplied browser screenshots were inspected: the three D01 images show green, amber and all-red states; the D02 before/after images show North cleared and East retained. These support the described scenarios. Adam must submit any review after checking the complete files and decide whether the evidence is sufficient for the course rubric.

## Reflection and team contribution statement

**Draft contribution facts:** Part A assigns Adam documentation/reporting and development work on adaptive scoring/fairness. This local work adds the density score term and tests, records black-box scenarios and prepares report evidence. The branch/PR and peer-review contributions are not complete until Adam commits/pushes the separated changes, requests reviews, receives teammate reviews and has the PRs merged. This work was prepared with AI assistance; Adam should review and be able to explain every submitted change, and follow the course's disclosure rules.

**Personal reflection to complete:** Adam should add what he learned about the scoring and starvation mechanisms, which manual or automated evidence changed his view, what feedback from Mohammed/Ibrahim changed the implementation, and what he would improve in a future iteration. These are prompts, not a fabricated reflection.

## Human action checklist

- Adam: re-run BB-01 against the current density code; execute BB-03 and BB-04 in a browser; record actual values, reason, screenshot, date and tested commit. BB-03/04 have exact procedures in `adam-black-box-tests.md` and have not been executed.
- Adam: personally submit written reviews for PR #8 and PR #9 after checking each diff; use the review drafts above as a starting point, not as a substitute for his judgment.
- Mohammed: PR #13 is merged into `main`; Ahmad's requested two-road selection test is in commit `b5cefb4`.
- Ibrahim: submitted review feedback on PR #14. The local update addresses his non-finite-duration test request; do not push until authorized. GitHub records Ibrahim's review state as `COMMENTED`, while Ahmad's review is `APPROVED`. Adam confirmed from the Part A/team assignment that Ibrahim owns `Simulation`.
- Darkhan: obtain two merged PRs. PR #8 needs the nullable UML types, current PR #4/numbering statements and the requested distinct SOLID examples; PR #9 needs the AI disclosure and requirements note restored before the requested changes can close.
- Ibrahim: obtain two merged PRs; #10 and #11 are both open. Address their reviewer feedback and avoid counting their overlapping 20 cases twice.
- Ahmad: obtain one additional merged PR. His three distinct PR reviews are recorded; PR #15 contains six metrics-test cases and awaits Ibrahim's review. Three additional attributable cases are needed if only merged tests count.
- Team: reconcile the seven non-functional requirements with measured evidence, add authentic defect/meeting/review records, and complete the final presentation/report after required PR merges.
- Adam: include the submitted Part A DOCX in the final submission package or provide the lecturer's requested citation; this workspace has the source report outside the repository.
