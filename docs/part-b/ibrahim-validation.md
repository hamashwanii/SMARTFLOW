# Ibrahim Farhad - vehicle movement and traffic-controller verification

## Scope
This contribution is limited to the application-developer/simulation-tester responsibilities:
- `src/sim/simulation.ts`: guard invalid programmatic input. Invalid durations, step sizes and vehicle counts are rejected before state changes; zero cars and zero simulated time remain valid no-ops.
- `src/state/useSimulation.ts`: fix a browser-only startup failure found during black-box testing. An initial animation frame could produce a non-positive/invalid delta and throw from `Simulation.advance`, leaving the UI at `00:00`. The animation loop now skips only that invalid frame and continues on the next frame.
- `src/state/frameDelta.ts`: centralize the frame-delta cap and retain the last valid timestamp after invalid browser input; the recovery sequence is covered by parameterized timing tests.
- `src/sim/ibrahim.test.ts`: automated Vitest coverage for vehicle arrival/departure, green/yellow/all-red transitions, fixed-cycle rotation, reset, adaptive selection, and parameterized invalid inputs. Geometry and controller are teammate/shared modules also covered.

## Test evidence and limitations
Executed locally on 17 December 2026 with Node/npm installed in the workspace. `npm.cmd` was used because PowerShell blocks `npm.ps1`.

- `npm.cmd test -- --reporter=verbose`: **136 tests passed across 8 files** on latest `main` commit `67e38a7`.
- `npm.cmd run lint`: **passed**.
- `npm.cmd run build`: **passed**; Vite production bundle generated successfully.
- Browser run at the local Vite server: the first run exposed the animation-loop startup exception described above. After the fix, a fresh reload started and advanced without a page error. The replacement running capture records `Sim time 00:01` while the UI was still `Running`.

## Black-box test procedures and observed results
| ID | Steps | Expected | Actual | Verdict |
| --- | --- | --- | --- | --- |
| BB-IB-01 Add vehicle | Reset, click **+1** for North, inspect the map/queue, start and pause the simulation. | One North vehicle is added to both controller simulations and the run advances. | North row showed queue `1`; both comparison counts showed `1`. The replacement running capture shows `Sim time 00:01` and `Running`; no page error occurred. | **Pass after fix** |
| BB-IB-02 Fixed Cycle | Reset, set fixed green to `10 s`, select Fixed cycle, select `10x`, run and pause. | Fixed controller reports a 10-second North -> East -> South -> West rotation with clearance. | The replacement capture shows `Green · South (C)`, `10 s left of 10 s planned`, and North/East/West red. The controller explanation displayed the A->B->C->D order. | **Pass** |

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
- [Bug issue #16 - invalid input and animation timing](https://github.com/hamashwanii/SMARTFLOW/issues/16) tracks the defects fixed by these PRs.
- [PR #10 - simulation validation and Ibrahim tests](https://github.com/hamashwanii/SMARTFLOW/pull/10) is merged into `main`.
- [PR #11 - frame-delta regression hardening](https://github.com/hamashwanii/SMARTFLOW/pull/11) is merged into `main` through the ChatGPT GitHub connection at Ibrahim's request; its merge commit is `67e38a7`.
- PR #11's conflict resolution was committed in `9ad7a38`, retaining the named frame cap, invalid-input handling, and valid -> invalid -> valid recovery test.
- [Bug issue #16](https://github.com/hamashwanii/SMARTFLOW/issues/16) is closed with state reason `completed`.

### Submitted peer-review record

The six peer-review submissions made by Ibrahim are listed explicitly below. These are separate from the teammate approval reviews on Ibrahim's own PRs.

| Review | Reviewer | Target | Recorded position / scope |
| --- | --- | --- | --- |
| [PR #5 review](https://github.com/hamashwanii/SMARTFLOW/pull/5) (`PRR_kwDOVVrBNc8AAAABfT6llA`) | `ibrahim-farhad-ali` | PR #5 | **Commented**: fixed-cycle validation analysis and evidence review. |
| [PR #9 review](https://github.com/hamashwanii/SMARTFLOW/pull/9) (`PRR_kwDOVVrBNc8AAAABfT7gXA`) | `ibrahim-farhad-ali` | PR #9 | **Commented**: source/evidence review; GitHub identifies the PR author as Darkhan, not Adam. |
| [PR #12 review](https://github.com/hamashwanii/SMARTFLOW/pull/12) (`PRR_kwDOVVrBNc8AAAABfUDsiA`) | `ibrahim-farhad-ali` | PR #12 | **Commented**: reset coverage review and suggestion for processed-counter reset coverage. |
| [PR #14 review 1](https://github.com/hamashwanii/SMARTFLOW/pull/14) (`PRR_kwDOVVrBNc8AAAABfVsaVQ`) | `ibrahim-farhad-ali` | PR #14 | **Commented**: Simulation-test and documentation review. |
| [PR #14 review 2](https://github.com/hamashwanii/SMARTFLOW/pull/14) (`PRR_kwDOVVrBNc8AAAABfWhr2Q`) | `ibrahim-farhad-ali` | PR #14 | **Commented**: follow-up review of retargeting, report status, and test evidence. |
| [PR #15 review](https://github.com/hamashwanii/SMARTFLOW/pull/15) (`PRR_kwDOVVrBNc8AAAABfVtS7Q`) | `ibrahim-farhad-ali` | PR #15 | **Commented**: metrics test review and additional coverage suggestions. |

Ahmad's independent reviews on PRs #10 and #11 are recorded separately in GitHub; they are not counted in Ibrahim's six peer-review submissions.

## Ibrahim reflection
During Part B of the SMARTFLOW project, my main responsibilities involved vehicle movement, traffic light transitions, simulation testing, and improving the reliability of the adaptive and fixed-cycle controllers.

My contributions included fixing invalid simulation inputs and resolving an animation timing problem that prevented the simulation from running correctly. I also contributed automated tests covering vehicle queues, signal transitions, fixed-cycle rotation, reset behavior, and invalid inputs.

Through this project, I developed a better understanding of software testing, debugging, version control, and collaborative development. I contributed two successfully merged pull requests and submitted six peer-review events across five teammate pull requests. Resolving merge conflicts demonstrated the importance of preserving teammates' contributions while integrating my own changes.

One important lesson from this project is that successful software development requires more than implementing features. Testing, documentation, communication, and reviewing code are equally important for producing reliable software.

AI-assisted tools, including ChatGPT and Codex, were used for code suggestions, test design, source inspection, review preparation, and documentation drafting. I reviewed the resulting changes, ran the verification commands, checked the browser evidence, and retained the required AI-use disclosure.

*Assistance disclosure: source changes and draft documentation were prepared with AI assistance. Review and verification by the student and team are still required.*
