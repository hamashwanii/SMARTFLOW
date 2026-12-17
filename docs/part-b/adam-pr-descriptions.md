# Adam Daham — Pull request drafts

These descriptions are prepared for the official `hamashwanii/SMARTFLOW` repository. PR #4 and PR #5 are merged into `main`. PR #1 and PR #2 should use current `main` as the base once the scoring work is in main; PR #2 should initially be stacked on PR #1 so its description and test are reviewed with the density implementation present. After PR #1 merges, retarget PR #2 to `main` and confirm its diff still contains only documentation and testing files.

## PR #1 — Adaptive density scoring

**Branch:** `feature/adam-density-scoring`  
**Base:** `main` (current main commit refreshed before branch creation)  
**Reviewer:** Mohammed Hiwa (`hamashwanii`)

**Title:** Include traffic density in adaptive priority scoring

**Description:**

The adaptive controller calculates and displays a density category, but the previous priority formula did not use density. This change adds the density tier to the configured score, updates the formula shown in the interface, and tests each category boundary and empty demand.

Density is ordinal: empty 0, light 1, moderate 2, heavy 3, jammed 4. The initial weight is 1.5 points per tier, capped at 6 points, equal to one queued-vehicle term. Because density is derived from queue size, it is correlated with queue size. This is a transparent starting calibration, not an empirically optimal weight; the team should review it using controlled scenarios.

The change leaves the 90-second starvation guard, fixed-cycle timing, empty-road eligibility, vehicle movement and signal-clearance phases in place. No live traffic feed or hardware control is introduced.

**Files:** `src/sim/config.ts`, `src/sim/engine.ts`, `src/sim/engine.test.ts`, `src/components/HowItWorks.tsx`.

**Checks:** On the scoring branch head, `npm.cmd test` passed with 5 files/99 tests. `npm.cmd run lint` was clean and `npm.cmd run build` passed in the combined workspace; the added documentation and `simulation.test.ts` do not alter the scoring source. The combined workspace also passed 6 files/105 tests. See `docs/part-b/evidence/adam-checks-2026-12-17.txt` for the combined run.

## PR #2 — Testing and Part B documentation

**Branch:** `docs/adam-partb-testing`  
**Initial base:** `feature/adam-density-scoring` (stacked so the documentation reflects PR #1)  
**Reviewer:** Ibrahim Farhad (`ibrahim-farhad-ali`, whose public profile name is `jxdoon`)

**Title:** Add Adam's Part B testing and contribution evidence

**Description:**

Record BB-01 as a historical successful observation from before the density-score change, retain BB-02 as inconclusive, and add unexecuted manual procedures for updated density scoring and starvation-guard behavior. Add a Part A acceptance-status table for all 17 stories, a source-grounded architecture and SOLID summary, a local defect record for the missing density term, verified team PR/review counts, and personal review/action prompts. Update project documentation to describe the current source and clarify that the older requirements folder uses a different story set.

The added automated tests preserve the existing fixed-green clamp and paired-controller cases, add a non-finite input error case, and do not claim that Ibrahim or another teammate has reviewed them. The BB-03 and BB-04 actual-result fields remain “Not run” until Adam carries them out.

**Files:** `README.md`, `CODING_STANDARD.md`, `DESIGN.md`, `docs/requirements/README.md`, `docs/part-b/adam-black-box-tests.md`, `docs/part-b/adam-contribution.md`, `docs/part-b/adam-partb-handoff.md`, `docs/part-b/adam-architecture-diagrams.md`, `docs/part-b/adam-pr-descriptions.md`, `docs/part-b/evidence/adam-checks-2026-12-17.txt`, `src/sim/simulation.test.ts`.

**Checks:** Run the complete suite, lint and production build on the stacked source. Keep actual result text and date in the PR description.

## Creating the PRs in GitHub

The GitHub CLI is not installed and browser automation is unavailable in this environment. After pushing the two prepared branches, open the repository's **Pull requests → New pull request** page. For PR #1 select `feature/adam-density-scoring` into `main`, paste the PR #1 title/description and request Mohammed. For PR #2 select `docs/adam-partb-testing` into `feature/adam-density-scoring`, paste the PR #2 title/description and request Ibrahim. After PR #1 is merged, edit PR #2's base to `main` and verify only the listed PR #2 files remain in its diff. Adam must personally submit his reviews on PR #8 and #9 after inspecting them; these drafts are not submitted on his behalf.
