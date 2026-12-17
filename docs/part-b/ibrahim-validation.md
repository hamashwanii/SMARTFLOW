# Ibrahim Farhad — vehicle movement and traffic-controller verification

## Scope
This contribution is limited to the application-developer/simulation-tester responsibilities:
- `src/sim/simulation.ts`: guard against invalid user/programmatic input. Previously, `advance(1, 0)` or a negative step size could stall indefinitely, and non-finite duration could corrupt simulation time. A fractional `addCars` count could create more cars than requested. The fix rejects invalid values before any state change; zero cars or zero simulated time remain valid no-ops.
- `src/sim/ibrahim.test.ts`: new automated Vitest coverage for vehicle arrival and departure, green/yellow/all-red transitions, fixed-cycle rotation, reset, comparison with the adaptive controller, and parameterized invalid inputs. Geometry and controller are teammate/shared modules also covered.

## Test evidence and limitations
**Status: written, not yet executed.** Attempts to clone the repository in the available shell failed because the shell cannot resolve `github.com`; the connected GitHub API does allow reading and editing source. Do not report these new tests, lint, build, or browser checks as passed until they are actually run.

Run on a machine with Node.js and network access:

```bash
npm ci
npm test -- --reporter=verbose
npm run lint
npm run build
```

Record the terminal output and commit SHA for evidence. If a test fails, fix it and rerun the full suite before merging.

## Black-box test procedures (NOT RUN)
| ID | Steps | Expected | Actual | Verdict |
| --- | --- | --- | --- | --- |
| BB-IB-01 Add vehicle | Run `npm run dev`, pause if needed, click **+1** for North, inspect the map/vehicle count, resume simulation. | One new North vehicle is added to both controller simulations and appears/moves on the road. | Not observed | Not run |
| BB-IB-02 Fixed Cycle | Switch to Fixed cycle, set the green interval to 10 seconds, run until at least four cycles have started. | Greens rotate A (North) → B (East) → C (South) → D (West), with yellow then all-red clearance between turns. | Not observed | Not run |

Screenshots/videos of the browser after performing each test are required for the final report. Do not mark Pass/Fail without executing the cases.

## Manual verification of simulation behavior
- Vehicle movement: verify new cars enter the visible road, stop for red, move when green, and eventually exit.
- Traffic transitions: verify only one approach is non-red, including yellow/all-red clearance.
- Adaptive: with traffic only on D and random arrivals paused, green should be awarded to D.
- Fixed: even empty approaches should receive green in A-B-C-D order.

## PR and review evidence
Provide a link to the actual merged pull request and teammate review submission. Two independent PRs and two genuine reviews of teammates' source changes are required separately; creation of this document alone does not satisfy them.

## Reflection draft for Ibrahim to personalize
My responsibilities are vehicle movement, signal transitions, fixed and adaptive controller testing, and regression coverage. In this work, I investigated the simulation API and identified invalid numeric inputs that could cause stalled stepping or unintended vehicle counts. I added guard conditions and parameterized tests, and designed browser acceptance scenarios for adding a vehicle and rotating traffic lights. Before final submission I need to run these tests on my computer, record actual results, check the changes with teammates, and explain any failures and corrections in my own words.

*Assistance disclosure: source changes and draft documentation were prepared with AI assistance. Review and verification by the student and team are still required.*
