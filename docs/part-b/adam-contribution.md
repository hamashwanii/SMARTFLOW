# Adam Daham — Part B contribution notes

This note describes source-level examples for the presentation and proposed pull requests. The supplied Part A report defines US-01 through US-17; use those stories for final Part B traceability. `docs/requirements/03-requirements.md` is an older, separate US-01 through US-08 draft.

## Adaptive priority score

`Engine.measure()` in `src/sim/engine.ts` calculates priority from queued vehicles (Q), approaching vehicles in the detector zone (A), density tier (D), oldest stopped wait (W), and red time while demand exists (R). `src/sim/config.ts` owns the weights. Density is ordinal: empty 0, light 1, moderate 2, heavy 3, jammed 4. Its weight is 1.5 score points per tier, capped at 6 points for jammed. A queued vehicle contributes 6 points, so the maximum density term equals one queued-vehicle term. Density is derived from queue size, so it is correlated with Q rather than an independent detector reading. The modest bounded weight is a transparent way to make the displayed density tier explicit in scoring; its effect at category boundaries still needs calibration against observed scenarios. This is a proposed starting weight, not a measured traffic-engineering optimum.

The 90-second starvation guard remains a separate selection rule in `Engine.control()`: it chooses a qualifying waiting approach at the next decision, independent of the score. Empty approaches retain score zero and are excluded from adaptive candidates. Fixed-cycle selection remains separate.

## SOLID examples in the current source

| Principle | Source | Application | If the boundary were absent |
|---|---|---|---|
| Single Responsibility (SRP) | `Engine` in `src/sim/engine.ts` and `Simulation` in `src/sim/simulation.ts` | `Engine` owns one junction's movement, measurements and signal control. `Simulation` coordinates two engines, shared arrivals, settings and run history. | Combining both responsibilities would couple controller rules to paired-run orchestration, making either harder to change and test independently. |
| Open/Closed (OCP), at the demo-stage boundary | `DemoStage` and `DEMO_STAGES` in `src/sim/simulation.ts` | The demo runner advances a list of stages using each stage's `run` operation; adding a stage is data in the stage list rather than a new branch in the timer logic. | If the runner encoded every stage in conditionals, each new demo step would require changing and retesting the scheduler logic. |
| Interface Segregation (ISP), narrowly applied | `DemoStage` in `src/sim/simulation.ts` | A stage exposes only its title, detail and `run(sim)` behavior; the runner does not require unrelated simulation operations on a stage object. | A broad stage contract with unrelated controls would force every stage definition to provide unused data and behavior. |

These are modest examples in a small educational application, not a claim that every SOLID principle is fully implemented. The project docs describe a browser-only simulation with one four-way junction, shared generated arrivals, fixed and adaptive controllers, and a canvas renderer; they do not describe a deployed traffic-control system.

## Proposed pull requests

### PR #13 — Add density to adaptive priority scoring

**Title:** Include traffic density in adaptive priority scoring

**Description:** Add a configurable, bounded density-tier contribution to the adaptive score, keep the starvation guard and fixed controller unchanged, and update the controller explanation so its formula reflects the implementation. Add parameterized tests for density score tiers and preserve the empty-road zero-score behavior. The 1.5-per-tier weight is a transparent initial calibration and should be reviewed by the team.

**Files:** `src/sim/config.ts`, `src/sim/engine.ts`, `src/sim/engine.test.ts`, `src/components/HowItWorks.tsx`.

**Reviewer feedback and response:** Ahmad asked for a two-road case showing the density term can change the selected approach. Commit `b5cefb4` adds a decision-boundary case: without the density term A's ordinary score is 24.39 versus B's 24; with density A is 25.89 and B is 27, so the controller selects B. This is a controlled decision-state test; the parameterized tests separately verify measured density categories and scores. The focused engine suite passed 36/36 after the change. The full combined suite and build are rerun in the current handoff evidence.

**Current GitHub state:** PR #13 is merged into `main` at merge time 19:41 UTC on 17 December 2026. Ahmad submitted a comment followed by an `APPROVED` review. The added decision-selection case was included in the merged PR.

**Reviewer:** Mohammed Hiwa (hamashwanii), with Ibrahim asked to comment on the `Simulation`/controller boundary where relevant.

### PR #14 — Document black-box and automated test contribution

**Title:** Record Adam's black-box tests and Part B contribution

**Description:** Correct BB-01 and BB-02 to reflect the provided manual observations, retain BB-02 as inconclusive, add BB-03 for density-score boundaries and BB-04 for starvation-guard verification, separate automated from manual evidence, document source-grounded architecture/SOLID examples, report status for all 17 Part A stories, and record verified GitHub collaboration status without inventing reviews or test results.

**Files:** `README.md`, `CODING_STANDARD.md`, `DESIGN.md`, `docs/requirements/README.md`, `docs/part-b/adam-black-box-tests.md`, `docs/part-b/adam-contribution.md`, `docs/part-b/adam-partb-handoff.md`, `docs/part-b/adam-architecture-diagrams.md`, `docs/part-b/adam-pr-descriptions.md`, `docs/part-b/evidence/adam-checks-2026-12-17.txt`, `src/sim/simulation.test.ts`.

**Current GitHub state:** PR #14 is open and targets `main`. Ibrahim has submitted review feedback; GitHub records his review state as `COMMENTED`, not `APPROVED`. Ahmad submitted an `APPROVED` review. Adam's latest local update addresses Ibrahim's invalid-duration test request; it has not been pushed. The reviewer's comments also requested current PR/handoff status and removal of a duplicate section number.

**Reviewer:** Ibrahim Farhad (`ibrahim-farhad-ali`, profile name `jxdoon`). His review comments are submitted; no formal `APPROVED` review state from Ibrahim appears in GitHub's review history as of the latest read.
