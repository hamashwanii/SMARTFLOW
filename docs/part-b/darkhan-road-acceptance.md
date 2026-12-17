# Part B road-state acceptance test record

The test file `src/sim/roadAcceptance.test.ts` verifies behavior of `Engine` and `Simulation` on the updated model-tests branch based on main.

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
| BB-D01 / Part A US-10 | Open the intersection and observe a full signal change | Four approach views and nonconflicting green signals | Observed in browser; see execution record below | Pass | See evidence links below |
| BB-D02 / Part A US-11 | Add traffic to North and East, clear North, inspect road-condition table | Queue and density update only for affected roads; no negative counts | Observed in browser; see execution record below | Pass | See evidence links below |

## Required verification before merge

1. Merge application integration PR #4 first, then retarget the current PR to `main`.
2. Run `npm ci`, `npm test`, `npm run lint` and `npm run build` on the exact PR head, and record all actual results. Executed successfully; see results below.
3. Run both black-box scenarios in a browser and save screenshots, actual observed values and build SHA.
4. Ask a teammate to review the changed source and test assertions before merging.
5. Record authorship and contribution information according to the course requirements. PR creation and review requests do not substitute for independent team participation.



## Execution record - 17 December 2026

Tested commit `5bfcc99`, Microsoft Edge 159.0.4402.55, local Vite server, browser automation through visible UI controls.

- `npm ci`: dependencies installed; `npm test`: 100/100 passed (12 road acceptance tests); `npm run lint`: zero warnings/errors; `npm run build`: passed.
- BB-D01: four road rows North, East, South, West; fixed cycle at 10x speed, 10-second green. Observed Green North, Amber North, then All red clearing junction; maximum simultaneous green rows sampled was one. [Green](evidence/darkhan-d01-green.png), [Amber](evidence/darkhan-d01-amber.png), [All red](evidence/darkhan-d01-allred.png).
- BB-D02: while paused, queues North/East/South/West were 3/4/0/0, densities light/moderate/empty/empty. After clearing North, queues were 0/4/0/0 and densities empty/moderate/empty/empty. [Before](evidence/darkhan-d02-before.png), [After](evidence/darkhan-d02-after.png).
- DT-08: NaN fixed duration throws RangeError without changing previous duration. DT-09: both controllers receive matching vehicle IDs and turns.