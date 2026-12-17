# Ibrahim Farhad - vehicle movement and traffic-controller verification

## Scope
This contribution is limited to the application-developer/simulation-tester responsibilities:
- `src/sim/simulation.ts`: guard invalid programmatic input. Invalid durations, step sizes and vehicle counts are rejected before state changes; zero cars and zero simulated time remain valid no-ops.
- `src/state/useSimulation.ts`: fix a browser-only startup failure found during black-box testing. An initial animation frame could produce a non-positive/invalid delta and throw from `Simulation.advance`, leaving the UI at `00:00`. The animation loop now skips only that invalid frame and continues on the next frame.
- `src/sim/ibrahim.test.ts`: automated Vitest coverage for vehicle arrival/departure, green/yellow/all-red transitions, fixed-cycle rotation, reset, adaptive selection, and parameterized invalid inputs. Geometry and controller are teammate/shared modules also covered.

## Test evidence and limitations
Executed locally on 17 December 2026 with Node/npm installed in the workspace. `npm.cmd` was used because PowerShell blocks `npm.ps1`.

- `npm.cmd test -- --reporter=verbose`: **108 tests passed across 5 files**.
- `npm.cmd run lint`: **passed**.
- `npm.cmd run build`: **passed**; Vite production bundle generated successfully.
- Browser run at the local Vite server: the first run exposed the animation-loop startup exception described above. After the fix, a fresh reload started and advanced to `00:08` without a page error.

## Black-box test procedures and observed results
| ID | Steps | Expected | Actual | Verdict |
| --- | --- | --- | --- | --- |
| BB-IB-01 Add vehicle | Reset, click **+1** for North, inspect the map/queue, start and pause the simulation. | One North vehicle is added to both controller simulations and the run advances. | North row showed queue `1`; both comparison counts showed `1`; after Start, simulated time advanced and no page error occurred. | **Pass after fix** |
| BB-IB-02 Fixed Cycle | Reset, set fixed green to `10 s`, select Fixed cycle, select `10x`, run and pause. | Fixed controller reports a 10-second North -> East -> South -> West rotation with clearance. | Fixed-cycle explanation displayed the expected A->B->C->D order and `10 s` green; at capture, South was green with North/East/West red after multiple rotations. | **Pass** |

Evidence files captured from the browser:
- [Add Vehicle before/after evidence](./evidence/add-vehicle-black-box.png)
- [Add Vehicle running evidence](./evidence/add-vehicle-running.png)
- [Fixed Cycle evidence](./evidence/fixed-cycle-black-box.png)

## Manual verification of simulation behavior
- Vehicle movement: automated and browser checks cover entry, forward movement, and advancing simulation time.
- Traffic transitions: automated tests cover green/yellow/all-red and only one green approach.
- Adaptive: with traffic only on D and random arrivals paused, green is awarded to D.
- Fixed: empty approaches still receive green in A-B-C-D order.

## PR and review evidence
- [PR #10 - simulation validation and Ibrahim tests](https://github.com/hamashwanii/SMARTFLOW/pull/10) is open and contains the executed 116-test/browser evidence update.
- [PR #11 - frame-delta regression hardening](https://github.com/hamashwanii/SMARTFLOW/pull/11) is open as a separate follow-up and contains the 116-test focused timing suite.
- [Review on Muhammad/Mohammed's merged PR #5](https://github.com/hamashwanii/SMARTFLOW/pull/5#pullrequestreview-6396224916) records the fixed-cycle validation analysis.
- [Review on PR #9](https://github.com/hamashwanii/SMARTFLOW/pull/9#pullrequestreview-6396239964) records a second genuine source review, but GitHub identifies its author as `derxaninanc-sketch`/Darkhan rather than Adam. No Adam-authored PR or non-empty Adam branch was discoverable, so an Adam review is still blocked pending the correct PR link.

## Reflection draft for Ibrahim to personalize
My responsibilities are vehicle movement, signal transitions, fixed and adaptive controller testing, and regression coverage. I investigated the simulation API, identified invalid numeric inputs that could cause stalled stepping or unintended vehicle counts, and found a separate browser-only startup failure while executing the Add Vehicle test. I added guard conditions, parameterized tests, a frame-delta guard, and browser evidence for adding a vehicle and rotating traffic lights. I still need independent teammate approvals and should personalize this reflection with what I learned from the reviews and any final corrections.

*Assistance disclosure: source changes and draft documentation were prepared with AI assistance. Review and verification by the student and team are still required.*
