# Fixed-cycle duration regression checks

## Problem and change

The duration setter clamps finite values to 10–60 seconds, but previously accepted NaN and infinity. NaN propagated into both engines' timing configuration. Non-finite values now raise RangeError before either controller is mutated.

## Added tests

src/sim/fixedGreen.test.ts adds five individual cases: lower clamp, upper clamp, fractional rounding, both-engine propagation and reset preservation. Three parameterized error cases check NaN, positive infinity and negative infinity, including preservation of the previous value.

## Executed checks

On 16 December 2026, in the assistant execution environment with Node v24.24.0:

- npm test: 4 files passed, 88 tests passed.
- npm run lint: passed (exit 0).
- npm run build: passed (exit 0).

This work was prepared and validated with ChatGPT assistance. Muhammad must review and understand the tests; they must not be presented as independently written by a student. A teammate must review the PR, and whether assisted tests satisfy individual assessment requirements is determined by the lecturer.

This PR depends on the application integration branch. Merge the application integration PR first, then retarget this PR to main and review the remaining timing/test diff. Browser black-box tests remain pending.
