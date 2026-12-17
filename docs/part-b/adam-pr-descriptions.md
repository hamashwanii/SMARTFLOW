# Adam's published pull requests

These are the two existing Adam-authored PRs. They are not drafts to recreate. Status and review metadata below were refreshed from GitHub on 17 December 2026. Neither PR has been merged.

## PR #13 — Include traffic density in adaptive priority scoring

**URL:** https://github.com/hamashwanii/SMARTFLOW/pull/13

**Branch and base:** `feature/adam-density-scoring` into `main`

**Head at last check:** `b5cefb4` (`Test density impact on adaptive road selection`)

**Requested reviewer:** Mohammed Hiwa (`hamashwanii`)

The change adds the ordinal density tier to the adaptive priority score, updates the displayed formula and adds category-boundary, empty-road and decision-selection coverage. The starting weight is 1.5 points per tier, capped at 6; this equals one queued-car term. Density is derived from queue size, so it is correlated with queue. The value is a bounded, explainable initial calibration, not a measured optimum.

The existing queue, approaching-vehicle, waiting-time and red-time terms remain. The 90-second starvation guard is a separate decision rule; empty approaches remain ineligible and score zero. Fixed-cycle control and yellow/all-red clearance remain unchanged.

Ahmad's `COMMENTED` review asked for a two-road case where density changes the winner. Commit `b5cefb4` adds the case. In the fixture, A has a 24.39 non-density score and B has 24; the density term changes the full scores to 25.89 and 27, so B wins. The focused engine suite passed 36/36 after the change. The local full-suite/lint/build results are in `evidence/adam-checks-2026-12-17.txt`; they are local results, not GitHub checks. At last query the PR was open, requested Mohammed, and had no reported check runs. No review response has been posted.

## PR #14 — Add Adam's Part B testing and contribution evidence

**URL:** https://github.com/hamashwanii/SMARTFLOW/pull/14

**Branch and base:** `docs/adam-partb-testing` into `feature/adam-density-scoring`

**Requested reviewer:** Ibrahim Farhad (`ibrahim-farhad-ali`, profile name `jxdoon`)

This contribution records the observed BB-01 result as historical, preserves BB-02 as inconclusive, and prepares unrun procedures for current density scoring and starvation behavior. It adds the 17-story Part A crosswalk, architecture and SOLID notes, a local defect record, test evidence, PR review preparation and team status. The automated test file preserves the five original Simulation cases and adds the non-finite fixed-green error case; its parameterized inputs cover valid fixed-green clamping.

The local documentation deliberately does not claim that Ibrahim or another teammate has reviewed Adam's test. The supplied Part A DOCX is an external source and is not included in this repository package.

PR #14 remains stacked because PR #13 is still open. Its head includes PR #13's current `b5cefb4` commit as an ancestor, so the PR #14 diff is its testing/documentation contribution rather than a duplicate scoring diff. Retarget this existing PR to `main` after PR #13 merges, then verify the diff still contains only PR #14 files. At last query, PR #14 was open with Ibrahim requested and no review or check runs reported.

## Review handling

Do not recreate either PR. Mohammed's density-selection feedback has been addressed in source and pushed as `b5cefb4`; Adam can respond after Mohammed reviews the updated head. Ibrahim's review of PR #14 remains outstanding. Adam should personally inspect and submit his two reviews on PR #8 and #9. Review drafts are in `adam-peer-review-reports.md`; they are not submitted reviews.
