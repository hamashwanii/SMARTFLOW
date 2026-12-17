# Adam's published pull requests

These are the two existing Adam-authored PRs. They are not drafts to recreate. PR #13 has merged into `main`; PR #14 remains open and now targets `main`.

## PR #13 — Include traffic density in adaptive priority scoring

**URL:** https://github.com/hamashwanii/SMARTFLOW/pull/13

**Branch and base:** `feature/adam-density-scoring` into `main` (merged)

**Head at last check:** `b5cefb4` (`Test density impact on adaptive road selection`)

**Requested reviewer:** Mohammed Hiwa (`hamashwanii`)

The change adds the ordinal density tier to the adaptive priority score, updates the displayed formula and adds category-boundary, empty-road and decision-selection coverage. The starting weight is 1.5 points per tier, capped at 6; this equals one queued-car term. Density is derived from queue size, so it is correlated with queue. The value is a bounded, explainable initial calibration, not a measured optimum.

The existing queue, approaching-vehicle, waiting-time and red-time terms remain. The 90-second starvation guard is a separate decision rule; empty approaches remain ineligible and score zero. Fixed-cycle control and yellow/all-red clearance remain unchanged.

Ahmad's review asked for a two-road case where density changes the winner. Commit `b5cefb4` adds the case. In the fixture, A has a 24.39 non-density score and B has 24; the density term changes the full scores to 25.89 and 27, so B wins. The focused engine suite passed 36/36 after the change. PR #13 merged into `main` on 17 December 2026. Ahmad's review history includes a comment followed by an `APPROVED` review.

## PR #14 — Add Adam's Part B testing and contribution evidence

**URL:** https://github.com/hamashwanii/SMARTFLOW/pull/14

**Branch and base:** `docs/adam-partb-testing` into `main`

**Reviewers:** Ibrahim Farhad (`ibrahim-farhad-ali`, profile name `jxdoon`) and Ahmad Azad (`ahmedazad06`).

This contribution records the observed BB-01 result as historical, preserves BB-02 as inconclusive, and prepares unrun procedures for current density scoring and starvation behavior. It adds the 17-story Part A crosswalk, architecture and SOLID notes, a local defect record, test evidence, PR review preparation and team status. The automated test file preserves the original Simulation cases, parameterizes valid fixed-green clamping, and checks non-finite rejection across NaN and both infinities after setting a valid non-default duration.

Ibrahim submitted review feedback, and Ahmad submitted an `APPROVED` review. GitHub records Ibrahim's review events as `COMMENTED`, not `APPROVED`; the requested local changes are being addressed. The supplied Part A DOCX is an external source and is not included in this repository package.

PR #14 now targets `main`. Recheck its changed-file list after pushing local updates to confirm the comparison still contains only the testing and documentation contribution. The current local tree passes 108 tests across six files, lint, build and `git diff --check`; these results include unpushed changes and are not CI results or checks against the remote PR head. Do not recreate, merge or push this PR as part of this local task.

## Review handling

Do not recreate either PR. PR #13 is merged. Ibrahim submitted review comments on PR #14, and Ahmad submitted an `APPROVED` review; GitHub does not record an `APPROVED` review state from Ibrahim in the current review history. Adam should personally inspect and submit his two reviews on PR #8 and #9. Review drafts are in `adam-peer-review-reports.md`; they are not submitted reviews.
