# Part B road-state acceptance test record

The test file `src/sim/roadAcceptance.test.ts` verifies behavior of `Engine` and `Simulation` on the application-integration branch.

## Automated tests prepared

| ID | Behavior | Expected |
|---|---|---|
| DT-01 | Controller selection | The requested mode resolves to the corresponding engine |
| DT-02 | Demand selection | Low, Medium, High and Extreme update configuration without running the model (parameterized) |
| DT-03 | Manual vehicle addition | Both engines receive exactly three cars on the selected approach |
| DT-04 | Clear approach | Only the selected road's waiting queue is cleared |
| DT-05 | Empty adaptive junction | All lights stay red; there is no completed-trip average |
| DT-06 | Reset | Time, queues, generated counters and history return to initial state |
| DT-07 | Density classification | Queue on West produces its own density category without changing empty roads |

## Browser black-box execution form

| Case | Procedure | Expected | Actual | Result | Screenshot / build |
|---|---|---|---|---|---|
| BB-D01 / Part A US-10 | Open the intersection and observe a full signal change | Four approach views and nonconflicting green signals | Pending | Not run | Pending |
| BB-D02 / Part A US-11 | Add traffic to North and East, clear North, inspect road-condition table | Queue and density update only for affected roads; no negative counts | Pending | Not run | Pending |

## Required verification before merge

1. Merge application integration PR #4 first, then retarget the current PR to `main`.
2. Run `npm ci`, `npm test`, `npm run lint` and `npm run build` on the exact PR head, and record all actual results. This test file has not been executed in the connected environment.
3. Run both black-box scenarios in a browser and save screenshots, actual observed values and build SHA.
4. Ask a teammate to review the changed source and test assertions before merging.
5. Record authorship and contribution information according to the course requirements. PR creation and review requests do not substitute for independent team participation.

The existing integration branch reports previous automated test results, but those results do **not** verify this new test file.
