# SMARTFLOW — CSE301 Part B Technical Report

**Submission draft, prepared 17 December 2026**  
**Team:** SMARTFLOW  
**Product:** browser-based adaptive traffic-signal simulation  
**Repository:** [hamashwanii/SMARTFLOW](https://github.com/hamashwanii/SMARTFLOW)

> This is a technical report draft grounded in the submitted Part A report, the checked source tree and the public GitHub history. The two Adam pull requests remain open, BB-03/BB-04 and the updated BB-01 rerun remain unexecuted, and the personal reflection still needs Adam's own wording. Do not submit it as a fully accepted final report until the outstanding evidence and review actions in the handoff are completed.

## 1. Executive summary

SMARTFLOW is a browser simulation for comparing adaptive and fixed-cycle control at a four-way junction. It represents roads North, East, South and West, moving vehicles, queues, traffic-light phases and operational measures. The two control strategies receive the same generated vehicle inputs, allowing the user to compare their simulated outcomes. The product is an educational simulation; it is not connected to traffic hardware or roadside sensors.

The Part A acceptance criteria require adaptive priority to consider queue size, waiting time, traffic density and fairness. Source inspection found that density categories were calculated and displayed but did not contribute to the adaptive priority score. Adam's PR #13 adds a bounded density-tier term, updates the displayed formula and tests category boundaries, empty approaches and a two-road decision where density changes which road wins. The 90-second starvation guard remains a distinct rule. Fixed-cycle control and signal-clearance phases remain separate from adaptive scoring.

The main remaining technical acceptance gap is browser verification of the updated scoring and controlled fairness scenarios. BB-01's recorded observation is from before the density change; it remains historical evidence. BB-02 remains inconclusive because East received green for the highest-score reason, not the starvation-guard reason. No current-code manual run or screenshot is claimed. Automated regression tests, lint and production build are recorded in `evidence/adam-checks-2026-12-17.txt` after the final rerun.

At the latest GitHub check on 17 December 2026, PRs #4, #5 and #12 were merged. Adam's PRs #13 and #14 were open. PR #13 had an outstanding comment from Ahmad asking for a behavioral selection test; Adam pushed that test in commit `b5cefb4`. PR #14 was still awaiting Ibrahim's review and correctly remained stacked on PR #13. Across the team, three of ten required PRs were merged; the repository had at least eleven submitted review events, meeting the ten-review team total. Adam still needs two personal reviews and two merged PRs.

## 2. Project purpose, scope and changes from Part A

Part A defines the problem as the poor fit between fixed timings and changing demand at a junction. A fixed schedule can allocate the same interval to a lightly used road and a long queue. SMARTFLOW demonstrates a comparison between an adaptive controller and a fixed-cycle controller in a controlled simulation.

The approved scope includes a single four-way virtual junction, configurable traffic intensity and run speed, start/pause/reset controls, manual vehicle entry and clearing, adaptive and fixed-cycle control, a comparison view, charts and summary measures. Physical traffic-signal control, live roadside detectors and deployment as a safety-critical traffic system are out of scope.

The submitted Part A report is the authoritative source for the 17 functional stories US-01–US-17 and seven non-functional requirements NFR-01–NFR-07. The repository's earlier requirements folder contains a separate eight-story draft. Its IDs are legacy references and must not replace the 17-story numbering in Part B.

The main change from the original software behavior is the explicit density contribution to adaptive scoring. The original implementation already classified queue density but omitted the tier from the score. PR #13 adds that term. The report does not claim this weight is optimal: the density tier is derived from queue count, so it is correlated with the queue term. Controlled calibration remains future work.

## 3. Implementation

The application uses React and TypeScript, Vite for development/build, Vitest for automated testing and CSS for the interface. The source separates simulation logic, UI components, render helpers and a React state hook.

### 3.1 Simulation and control flow

`useSimulation()` in `src/state/useSimulation.ts` owns the simulation instance and advances it from the browser animation loop. `Simulation` in `src/sim/simulation.ts` coordinates shared generated arrivals, manual vehicle operations, paired engines and comparison history. Each `Engine` in `src/sim/engine.ts` owns one junction state: vehicles and lanes, approach measurements, signal phases, score calculations, and decisions. React components display controls, road conditions, signal state, decision explanations, charts and summary measures. Helpers under `src/render/` draw the intersection and vehicles on a 2D canvas.

Both controller instances receive each shared vehicle specification. Their subsequent queue and wait outcomes may differ because signal selection differs. Adaptive mode selects among approaches with demand; fixed-cycle mode follows its configured approach sequence and duration. Signal changes pass through yellow and all-red clearance before another green. The adaptive controller stays idle with every light red when no approach has demand.

### 3.2 Adaptive priority and fairness

The adaptive score in `Engine.measure()` combines queue size, detected approaching vehicles, density tier, oldest stopped wait and red time while demand exists. The configured weights are in `src/sim/config.ts`:

`P = 6Q + 2A + 1.5D + 0.8W + 0.3R`

Here, `Q` is queued vehicles, `A` is approaching vehicles in the detector zone, `D` is the ordinal density tier, `W` is oldest stopped wait in seconds, and `R` is time with demand while red in seconds. Density tiers are empty 0, light 1, moderate 2, heavy 3 and jammed 4. The 1.5-point tier weight yields a maximum density term of 6 points, equal to one queued-vehicle term. This bound keeps the new term visible without allowing density alone to dominate a large queue. Density is calculated from queue size; it does not represent an independent sensor measurement.

Empty approaches score zero and are excluded from the adaptive candidate set. The 90-second starvation guard is checked separately at a decision point and can select an eligible long-waiting approach regardless of its ordinary score. The fixed-cycle path is independent from the adaptive score. The new test `lets the density term change the selected road when the non-density scores are close` exercises a two-road boundary: without density A's score is 24.39 and B's is 24; with density the scores are 25.89 and 27, so B is chosen. Parameterized tests separately verify the score calculations at density boundaries.

### 3.3 Coding standard

`CODING_STANDARD.md` records the project's TypeScript and React conventions, component organization, naming, typing and testing practices. The implementation uses typed domain unions for controller mode, traffic level, signal state and approach state; keeps signal constants and scoring weights in configuration; and uses Vitest for deterministic model checks. The standard is a project-level guide, not an independently measured maintainability result.

## 4. Architecture and UML

The system follows a browser UI, state hook, simulation coordination, controller/model and rendering arrangement. `Simulation` composes two `Engine` instances and shared vehicle inputs. Each `Engine` maintains one set of road measurements and signals. The UI reads the model and displays current state; the render layer draws the spatial view.

The report's diagrams in `adam-architecture-diagrams.md` include a class/module relationship view, a sequence from operator input through the hook and both engines, and a state diagram for idle, green, yellow and all-red phases. They reflect the implementation's actual classes and type interfaces. `Engine.active` is nullable because an idle adaptive controller has no selected road. The diagrams do not invent separate strategy subclasses or a hardware controller.

### 4.1 SOLID observations

These are bounded examples from a small codebase; they do not establish that every SOLID principle is fully applied.

| Principle | Source example | Application and limitation |
|---|---|---|
| Single Responsibility | `Simulation` and `Engine` in `src/sim/` | `Simulation` coordinates paired runs, arrivals and history; `Engine` advances one junction. `Engine` still combines motion and signal decisions, so its responsibility could be narrowed. |
| Open/Closed | `DemoStage` and `DEMO_STAGES` in `src/sim/simulation.ts` | Demo stages are represented as data with a `run(sim)` operation, so a new stage can be added to the stage list without another timer branch. This is a small extension point, not a claim about the whole application. |
| Interface Segregation | `VehicleSpec` and `Vehicle` in `src/sim/types.ts` | Arrival inputs contain identity/approach/turn data without requiring runtime motion fields. Display components still accept the full `Engine`, so narrower read-only view types are possible. |

The component boundaries also separate geometric path calculations in `src/sim/geometry.ts` from drawing helpers in `src/render/`, which reduces coupling between path rules and visual styling.

## 5. User-story implementation status

The Part A stories below are assessed against their stated acceptance criteria, not merely by whether a related control exists. “Done” means direct acceptance evidence exists for the core criterion; “Partly done” means source/tests or partial evidence exist but one or more acceptance conditions remain unverified. A full criterion-by-criterion table and manual evidence references are in `adam-partb-handoff.md`.

| Story | Part A requirement | Status | Current evidence or remaining check |
|---|---|---|---|
| US-01 | Choose control mode | Done | PR #9 captures show Adaptive and Fixed Cycle selected. |
| US-02 | Choose traffic level | Partly done | Four levels are wired to demand generation; run a controlled UI comparison. |
| US-03 | Set simulation speed | Partly done | Speed controls and animation loop exist; compare simulated-time progression. |
| US-04 | Start simulation | Done | PR #9 captures show running state, time and vehicle/signal movement. |
| US-05 | Pause and resume | Partly done | Controls exist; verify both movement and phase timing stop and resume in the UI. |
| US-06 | Reset simulation | Partly done | Automated tests cover counters, queues and history; verify signal display returns to initial state. |
| US-07 | Add a car | Partly done | Model path is tested; verify the one-car UI control changes only the selected road by one. |
| US-08 | Add heavy traffic | Partly done | Batch path exists; verify actual batch size and its next score in the UI. |
| US-09 | Clear one approach | Done | PR #9 before/after evidence shows North cleared while East remains populated. |
| US-10 | View the intersection | Done | PR #9 captures show all four approaches and green, amber and all-red states. |
| US-11 | View road conditions | Done | PR #9 captures show road measures changing when North is cleared. |
| US-12 | Score approach demand | Partly done | PR #13 implements density weighting and tests; PR remains open and current-code browser verification is pending. |
| US-13 | Apply fairness | Partly done | Starvation guard and automated regression pass; BB-02 is inconclusive and BB-04 is unrun. |
| US-14 | Run fixed cycle | Done | Automated rotation/duration checks and PR #9 phase captures support the core behavior. |
| US-15 | Compare controllers | Partly done | Shared-input code and tests exist; capture both displayed panels under the same scenario. |
| US-16 | View performance charts | Partly done | Chart/history components exist; verify both charts update during a browser run. |
| US-17 | View summary metrics | Partly done | KPI/stats components and model tests exist; verify all six metrics and reset in the browser. |

### 5.1 Non-functional requirements

| NFR | Part A target | Evidence status |
|---|---|---|
| NFR-01 Performance | For up to 100 vehicles, 95% of control actions update visible state within 1 second. | Not measured with a timed UI test. |
| NFR-02 Reliability | 15-minute continuous run without crash or loss of state. | Long simulated-time regression tests exist, but they are not a 15-minute continuous browser stability run. |
| NFR-03 Usability | At least 4/5 first-time users start, add a vehicle and reset within two minutes without help. | No user study or timed task records supplied. |
| NFR-04 Compatibility | Current stable Chrome, Edge and Firefox at 1366×768. | No cross-browser run evidence supplied. |
| NFR-05 Safety boundary | No physical control commands or dependency on live roadside sensors. | Source scope is a browser simulation; capture/request inspection is still needed for the stated verification method. |
| NFR-06 Maintainability | Strategies test independently; scoring changes need no queue-display changes. | Module structure and model tests support partial evidence; formal reviewer confirmation remains open. |
| NFR-07 Change control | Changed requirements record reason, source and acceptance check. | The density defect and PR acceptance checks are recorded; a complete change log for every altered requirement remains a team task. |

## 6. Automated and black-box testing

### 6.1 Automated tests

Adam's `src/sim/engine.test.ts` contribution contains parameterized density category boundaries for queue counts 0, 1, 3, 4, 8, 9, 15 and 16; a separate empty-approach assertion; and a two-road selection case showing the density term changes the selected road. It also runs alongside existing engine tests for starvation, fixed rotation, idle all-red, movement, reset determinism and signal-safety invariants.

Adam's `src/sim/simulation.test.ts` contains three parameter rows for fixed-green clamping, a `RangeError` case for positive infinity, a paired-controller add case and a paired-controller clear case. The `Simulation` module is Ibrahim's assigned area, as confirmed by Adam from the team/Part A assignment. The test belongs in PR #14, but Ibrahim's review is pending; therefore reviewed-teammate-module evidence is not complete yet.

The combined local verification record after the latest rerun gives the exact number of files/cases, lint output and production bundle result. It is not a CI run attached to either pull request. A passing test count alone does not prove individual authorship; the relevant PR diffs identify the cases attributed here.

### 6.2 Black-box cases

The complete cases, including inputs, steps and expected/actual outcomes, are in `adam-black-box-tests.md`.

| ID | Scenario | Recorded outcome |
|---|---|---|
| BB-01 | Adaptive priority selection, North 10 / East 1 / South 2 / West 0 | Historical PASS at 00:37 (North 44, East 36) before density scoring. Rerun against the current code is pending; historical numbers are not current-code results. |
| BB-02 | Fairness under North 60 / East 1 / South 60 / West 0 | INCONCLUSIVE. East received green for “Highest score,” not “Starvation guard”; do not count as a fairness manual PASS. |
| BB-03 | Paused density boundaries with North 3 / East 4 / South 9 / West 16 | Not run. Expected density/queue-only score values are N light/19.5, E moderate/27, S heavy/58.5, W jammed/102 before time-dependent terms accrue. |
| BB-04 | Controlled 90-second starvation decision with a lower ordinary score | Not run. Capture oldest wait, competing scores, chosen road and the explicit starvation-guard reason. |

No current-code browser automation or fresh screenshots were possible in this environment: no Playwright package/driver was installed, and the computer-use browser host reported unavailable. The manual procedures remain explicit and no outcomes are fabricated. Adam should run BB-01, BB-03 and BB-04 against the local PR #13 branch; preserve BB-02 as historical inconclusive evidence unless a new controlled execution is separately recorded.

## 7. Defect and review register

| ID | Finding | Status and evidence |
|---|---|---|
| DEF-AD-01 | Density was classified and displayed but omitted from adaptive score, contrary to Part A US-12 AC1. | Fixed in Adam PR #13; review and merge are pending. The 1.5-point tier is a starting calibration, not an optimum. |
| REV-08-01 | PR #8 class diagram types `Engine.active` and `averageWait` as non-null although implementation permits null. | Review finding prepared; Adam should personally verify and submit a review. |
| REV-09-01 | PR #9 removes the existing AI-use disclosure and retains a stale story-numbering statement. | Mohammed's current review requests changes; restore disclosure and update traceability. |

The review findings are not represented as GitHub issues; only DEF-AD-01 is a local defect-register identifier. Do not create a completed review record until a person submits the review.

## 8. GitHub collaboration and team contribution

The latest repository query found PR #4 (application integration), #5 (fixed-green validation) and #12 (reset tests) merged. PR #8 and #9 by Darkhan, #10 and #11 by Ibrahim, #13 and #14 by Adam, and #15 by Ahmad were open. PR #13 targets `main`; PR #14 targets `feature/adam-density-scoring` and includes the current scoring commit as an ancestor. Both Adam PRs had no reported CI check runs. The source package and local checks do not imply review or merge.

| Member | Merged PRs | Reviews submitted | Test cases identifiable in PR diffs | Remaining requirement |
|---|---|---|---|---|
| Mohammed Hiwa (`hamashwanii`) | #4, #5 | #8, #9, #10 (3) | 8 fixed-green cases in #5 | Meets 2 merged PRs, 2 reviews and 5 tests based on visible records. |
| Adam Daham (`adamD001-tech`) | None; #13 and #14 open | 0 | 10 in #13; 6 in #14 | Needs 2 merged PRs and 2 personal reviews; teammate review of #13/#14 also pending. |
| Darkhan Tahseen (`derxaninanc-sketch`) | None; #6/#7 closed unmerged | #4, #5 (2) | 12 in open #9 | Needs 2 merged PRs; address feedback on #8/#9. |
| Ibrahim Farhad (`ibrahim-farhad-ali`, profile `jxdoon`) | None; #10/#11 open | #5, #9, #12 (3) | 20 in #10; #11 repeats those plus 8 additional frame-delta cases | Needs 2 merged PRs; resolve reviewer feedback and avoid double-counting overlap. |
| Ahmad Azad (`ahmedazad06`) | #12; #15 open | #11, #13 (2) | 2 in merged #12; 6 in open #15 | Needs 1 more merged PR and 3 more accepted cases if only merged tests count; Ibrahim's #15 review is pending. |

These figures describe visible repository records, not a lecturer's final determination of individual test authorship. PR #9 is Darkhan's contribution, not Adam's. PR #15 is Ahmad's contribution, not Adam's. The team has three of ten merged PRs, so seven more are required. Eleven review events across eight PRs represent ten distinct reviewer/PR pairs, meeting the ten-review team total; Adam still needs two individual reviews, and the team's merged-PR minimum is not met.

### 8.1 Team actions

- **Mohammed:** review and merge eligible team PRs after checking their diffs. PR #13 requests Mohammed's review; Ahmad's selection-test request has been addressed in commit `b5cefb4`.
- **Adam:** obtain two merged PRs, submit reviews on #8 and #9, secure teammate review of #13 and #14, and complete current-code browser tests.
- **Darkhan:** update #8 types, SOLID examples and stale status text; restore the AI disclosure and correct the source-note in #9; then seek two merges.
- **Ibrahim:** review PR #14 and Ahmad's #15; address feedback on his own #10/#11 and obtain two merges.
- **Ahmad:** obtain one more merged PR; PR #15 has six metrics cases and awaits Ibrahim's review.

## 9. Results summary

The automated checks demonstrate that the source tree builds and the deterministic model tests pass for the checked local working tree. The density contribution is bounded and has direct boundary and decision-selection coverage. Separate engine tests continue to exercise the 90-second guard, fixed rotation, red/green safety and idle behavior.

Acceptance is not complete. PR #13/#14 are not merged, manual updated-code behavior has not been observed in a browser, the full team needs seven further merges, and some non-functional targets have not been measured. Browser screenshots in PR #9 support only the scenarios and commit they document; they are not evidence for Adam's new density scoring or starvation runs.

## 10. Reflection and contribution statement

### 10.1 Adam's contribution facts

Adam's work in this submission covers the adaptive density term, tests for its boundaries and selection effect, tests in Ibrahim's `Simulation` module, black-box procedures, source-grounded architecture/SOLID notes, story traceability and team handoff documentation. His two PRs are open; he has not submitted personal reviews on #8 or #9. He has not yet completed the requested browser runs. The report does not assign a percentage of work or claim that any other member's contribution belongs to Adam.

### 10.2 Personal reflection, for Adam to complete

Adam should replace this prompt with his own account of what changed in his understanding of scoring and starvation, what the code and tests showed, what reviewer feedback influenced the implementation, and what he would change next. The evidence suggests useful topics: density display alone did not satisfy the weighted-score criterion; the density term is correlated with queue and needs calibration; and a passing automated starvation test is different from a manual decision log that names the guard. No personal feelings or meeting discussions are invented here.

### 10.3 Team contribution statement

The team history shows merged work from Mohammed (#4/#5) and Ahmad (#12), open contributions from Darkhan (#8/#9), Ibrahim (#10/#11), Adam (#13/#14) and Ahmad (#15), and review activity from all members except Adam. The exact counts and outstanding items are in Section 8. No meeting record, attendance, percentage split, signature or unsubmitted review is claimed.

## 11. AI-use disclosure

ChatGPT and Codex assisted with code suggestions, test design, source inspection, review preparation and documentation drafting. Adam must inspect and understand every submitted change, verify the outcomes, adapt the reflection to his own experience and follow the course's disclosure rules. AI assistance does not represent teammate review or independent student authorship.

## 12. References

1. SMARTFLOW team, *SMARTFLOW Part A report*, submitted DOCX supplied by Adam, `SMARTFLOW_PartA_Finalllllllllllllll (3).docx` (the 17 user stories and seven NFRs used for this report). Keep the original separately with the submission; it is outside the repository package.
2. SMARTFLOW team, [official GitHub repository](https://github.com/hamashwanii/SMARTFLOW), source, tests, PR history and review records checked 17 December 2026.
3. SMARTFLOW team, [live application](https://smartflow-ukhh.vercel.app/). No new browser run was performed for this report.
4. Schwaber, K. and Sutherland, J., *The Scrum Guide* (2020), referenced in Part A for the team's chosen development framework.
5. Current project documentation: `README.md`, `CODING_STANDARD.md`, `DESIGN.md`, and the Part B documents in `docs/part-b/`.

## Appendix A. Deliverables and evidence map

| Artifact | Purpose |
|---|---|
| `adam-partb-handoff.md` | Detailed 17-story crosswalk, collaboration counts and human checklist. |
| `adam-black-box-tests.md` | Full BB-01–BB-04 input, procedure, expected/actual result and status. |
| `adam-architecture-diagrams.md` | Mermaid class, sequence and signal-state diagrams. |
| `adam-contribution.md` | Adaptive scoring explanation, bounded SOLID examples and PR contribution facts. |
| `adam-peer-review-reports.md` | Separate source-based review reports and draft comments for PR #8/#9. |
| `adam-pr-descriptions.md` | Current PR #13/#14 description, branch, reviewers and status. |
| `evidence/adam-checks-2026-12-17.txt` | Exact local automated, lint and production-build output summary. |

## Appendix B. Final handoff checklist

- [ ] Run current-code BB-01, BB-03 and BB-04; retain BB-02's inconclusive historical result.
- [ ] Adam personally submits independent reviews on PR #8 and PR #9.
- [ ] Mohammed reviews PR #13; Ibrahim reviews PR #14; do not merge without the required human review.
- [ ] After PR #13 merges, retarget existing PR #14 to `main` and confirm its diff.
- [ ] Complete Adam's personal reflection and ensure the AI-use disclosure matches course policy.
- [ ] Add authentic evidence for NFR-01–NFR-07 and complete team merge minimums.
- [ ] Include the original Part A DOCX separately if required by the submission instructions.
