# Ibrahim Farhad - vehicle movement and traffic-controller verification

## Scope
This contribution is limited to the application-developer/simulation-tester responsibilities:
- `src/sim/simulation.ts`: guard invalid programmatic input. Invalid durations, step sizes and vehicle counts are rejected before state changes; zero cars and zero simulated time remain valid no-ops.
- `src/state/useSimulation.ts`: fix a browser-only startup failure found during black-box testing. An initial animation frame could produce a non-positive/invalid delta and throw from `Simulation.advance`, leaving the UI at `00:00`. The animation loop now skips only that invalid frame and continues on the next frame.
- `src/state/frameDelta.ts`: centralize the frame-delta cap and retain the last valid timestamp after invalid browser input; the recovery sequence is covered by parameterized timing tests.
- `src/sim/ibrahim.test.ts`: automated Vitest coverage for vehicle arrival/departure, green/yellow/all-red transitions, fixed-cycle rotation, reset, adaptive selection, and parameterized invalid inputs. Geometry and controller are teammate/shared modules also covered.

## Test evidence and limitations
Executed locally on 17 December 2026 with Node/npm installed in the workspace. `npm.cmd` was used because PowerShell blocks `npm.ps1`.

- `npm.cmd test -- --reporter=verbose`: **118 tests passed across 6 files**.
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
- [PR #10 - simulation validation and Ibrahim tests](https://github.com/hamashwanii/SMARTFLOW/pull/10) is open and contains the executed 118-test/browser evidence update.
- [PR #11 - frame-delta regression hardening](https://github.com/hamashwanii/SMARTFLOW/pull/11) is open as a separate follow-up and contains the 118-test focused timing suite.
- [Review on Muhammad/Mohammed's merged PR #5](https://github.com/hamashwanii/SMARTFLOW/pull/5#pullrequestreview-6396224916) records the fixed-cycle validation analysis.
- [Review on PR #9](https://github.com/hamashwanii/SMARTFLOW/pull/9#pullrequestreview-6396239964) records a second genuine source review; GitHub identifies its author as `derxaninanc-sketch`/Darkhan rather than Adam.
- PR #11's merge conflict was resolved in `f02c307` by retaining the named frame cap, invalid-input handling, and valid -> invalid -> valid recovery test; GitHub now reports the PR as mergeable.

### Submitted peer-review record

The five submitted review events used for this contribution are listed explicitly below. These records are evidence of submitted reviews, not independent approvals for Ibrahim's open PRs.

| Review | Reviewer | Target | Recorded position / scope |
| --- | --- | --- | --- |
| [Review 6395861308](https://github.com/hamashwanii/SMARTFLOW/pull/10#pullrequestreview-6395861308) | `hamashwanii` | PR #10 | **Changes requested**: invalid animation-frame timestamp, executed documentation, black-box evidence, reflection wording, reviewer and issue follow-up. |
| [Review 6396217985](https://github.com/hamashwanii/SMARTFLOW/pull/10#pullrequestreview-6396217985) | `hamashwanii` | PR #10 | **Commented**: requested genuine running and Fixed Cycle replacement screenshots and corrected screenshot/document alignment. |
| [Review 6397362750](https://github.com/hamashwanii/SMARTFLOW/pull/11#pullrequestreview-6397362750) | `ahmedazad06` | PR #11 | **Commented**: requested valid -> invalid -> valid loop-level recovery coverage; addressed in the follow-up branch. |
| [Review 6396224916](https://github.com/hamashwanii/SMARTFLOW/pull/5#pullrequestreview-6396224916) | `ibrahim-farhad-ali` | PR #5 | **Commented**: fixed-cycle validation analysis and evidence review. |
| [Review 6396239964](https://github.com/hamashwanii/SMARTFLOW/pull/9#pullrequestreview-6396239964) | `ibrahim-farhad-ali` | PR #9 | **Commented**: source/evidence review; GitHub identifies the PR author as Darkhan, not Adam. |

Adam's separate PR #14 documentation identifies Adam's own PR #8/#9 reviews as still pending, so no Adam review is claimed here. Ahmad remains the requested independent reviewer for PRs #10 and #11; approval and merge are still outstanding.

## Ibrahim reflection
During Part B of the SMARTFLOW project, my main responsibilities involved vehicle movement, traffic light transitions, simulation testing, and improving the reliability of the adaptive and fixed-cycle controllers.

My contributions included fixing invalid simulation inputs and resolving an animation timing problem that prevented the simulation from running correctly. I also contributed automated tests covering vehicle queues, signal transitions, fixed-cycle rotation, reset behavior, and invalid inputs.

Through this project, I developed a better understanding of software testing, debugging, version control, and collaborative development. I contributed two pull requests: PR #10 was merged, while PR #11 received an independent approval and remains open and mergeable pending the final merge action. I also submitted review feedback on teammate pull requests and received feedback on my own work. Resolving merge conflicts demonstrated the importance of preserving teammates' contributions while integrating my own changes.

One important lesson from this project is that successful software development requires more than implementing features. Testing, documentation, communication, and reviewing code are equally important for producing reliable software.

AI-assisted tools, including ChatGPT and Codex, were used for code suggestions, test design, source inspection, review preparation, and documentation drafting. I reviewed the resulting changes, ran the verification commands, checked the browser evidence, and retained the required AI-use disclosure.

*Assistance disclosure: source changes and draft documentation were prepared with AI assistance. Review and verification by the student and team are still required.*
