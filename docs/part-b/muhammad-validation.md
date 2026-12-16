# Muhammad Hiwa — Part B validation evidence

Checked on 16 December 2026 with assistance from ChatGPT. Application: PR #5's code at `b63a054375b268115be4ebc6fde75638e2528a3a`, which includes the application integration from PR #4. A local production bundle was exercised in headless Chromium 158.0.8127.0 (1366 × 900). This is a local test of the PR code; it does not establish that the deployment or main branch contains these changes.

## Black-box results

| Test | Steps and expected result | Actual result | Verdict |
|---|---|---|---|
| BB-01 / US-01 — select a controller | Click Fixed cycle, then Adaptive. The selected button and KPI heading should match the controller. | Fixed cycle selected the Fixed-cycle controller KPI panel, then Adaptive selected the Adaptive controller KPI panel. Only one mode button was selected after each change. | Pass |
| BB-02 / US-02 — select a traffic level | Set Low, Medium, High and Extreme. Reset before each run. Check the displayed hourly rate and compare the arrivals after roughly one simulated minute at 10×. | Each selection and hourly rate matched expectations. All four runs generated traffic, and counts increased across these runs. See observations below. | Pass |

| Traffic level | Displayed vehicles/hour | Simulation clock at pause | Cars arrived |
|---|---:|---:|---:|
| Low | 500 | 01:00 | 10 |
| Medium | 1,000 | 01:01 | 22 |
| High | 1,500 | 01:00 | 29 |
| Extreme | 2,000 | 01:03 | 32 |

Counts are observations from one seeded run per setting with slightly different stop times. They are not exact rate measurements. Expected displayed rates apply to generated demand, not the number of vehicles served.

- [Fixed-cycle selection screenshot](evidence/control-mode.jpg)
- [Extreme traffic selection screenshot](evidence/traffic-level.jpg)

## Automated checks

Ran `npm test`, `npm run lint`, and `npm run build`: 88 tests passed across four files; lint and build exited successfully. See [the terminal output](evidence/automated-checks.txt).

## Contribution and review status

- PR #4 integrates the existing application, test commands, and TypeScript documentation.
- PR #5 validates fixed-cycle timing inputs and adds eight test cases. This evidence commit documents the browser checks.
- The PRs were open with no recorded teammate review at the time of this check. Do not report them as independently reviewed, merged, or evidence of unaided student test authorship.
- The only open teammate PR found was draft #1. Suggested review points for Muhammad to verify: the P3 plan refers to a solo contributor although SMARTFLOW has five members; its checklist uses older requirement IDs and should be mapped to the final Part A backlog before reuse. No review was submitted.
