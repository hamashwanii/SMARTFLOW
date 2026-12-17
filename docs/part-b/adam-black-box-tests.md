# Adam Daham — Black-box testing

Project: SMARTFLOW — Adaptive Traffic Management System
Course: CSE301 — Software Engineering and Development

## BB-01 — Adaptive priority selection

| Field | Description |
|---|---|
| Test ID | BB-01 |
| User story | US-12 — Score Approach Demand |
| Criterion | At a decision point, adaptive mode selects an eligible approach based on its priority score; empty approaches are not given green. |
| Technique | Equivalence partitioning of queue demand across approaches |
| Input | North: 10 vehicles; East: 1; South: 2; West: 0. Low traffic level. |
| Steps | 1. Open SMARTFLOW. 2. Select Adaptive mode and Low traffic. 3. Add the listed vehicles to the named approaches. 4. Start the simulation. 5. Observe the first adaptive green and its decision explanation. |
| Expected result | North receives green when its score is highest; West remains ineligible while empty. |
| Actual result | Historical PASS only. At simulation time 00:37, North (A) received green. The decision explanation showed North score 44 and East runner-up score 36. This run predates the density scoring change. A repeat against current PR #13 code has not been run; do not treat those numeric values as current evidence. |
| Pass/Fail | PASS — historical observation; current-code rerun pending |

## BB-02 — Fairness and starvation prevention

| Field | Description |
|---|---|
| Test ID | BB-02 |
| User story | US-13 — Apply Fairness |
| Criterion | A continuously waiting approach must eventually be served; the starvation guard serves an eligible approach whose oldest wait reaches 90 simulated seconds. |
| Technique | Boundary-value and state-transition testing around the 90-second wait threshold |
| Input | North: 60 vehicles; East: 1; South: 60; West: 0. East is the small queue under observation. |
| Steps | 1. Open SMARTFLOW. 2. Select Adaptive mode and stop or disable random arrivals if available. 3. Add the listed vehicles. 4. Start the simulation and observe East's oldest-wait time and decision log. 5. Record whether East's decision reason is “Starvation guard” when served. |
| Expected result | East is served when its oldest vehicle reaches the configured starvation limit, unless it has just been served; decision reason identifies the starvation guard. |
| Actual result | INCONCLUSIVE. East later received green, but the decision log said “Highest score”, not “Starvation guard”. This run does not establish that the 90-second guard caused the selection. |
| Pass/Fail | INCONCLUSIVE — do not count as a manual PASS |

## Separate automated evidence

The automated engine test `serves a starving road next even when its score is lower` in `src/sim/engine.test.ts` passed in the prior targeted run. It verifies the engine's starvation-guard behavior and is separate from BB-02's manual observation.

## BB-03 — Density-aware score after the code change

| Field | Description |
|---|---|
| Test ID | BB-03 |
| User story | US-12 — Score Approach Demand |
| Criterion | Adaptive priority score includes queue, approaching demand, density tier, waiting time and red time; an empty approach scores zero. |
| Technique | Boundary-value analysis at density thresholds, with equivalence partitions for light, moderate, heavy and jammed queues |
| Input | While paused, add North: 3; East: 4; South: 9; West: 16. Use low traffic. |
| Steps | 1. Reset and select Adaptive mode. 2. Select Low traffic and keep the run paused. 3. Add the four specified queues. 4. Record each road's displayed queue, density and score before starting. 5. Compare with the formula shown in “How it works.” 6. Start and observe which approach receives green when the next decision occurs. |
| Expected result | Before movement, expected density/score pairs are North light/19.5, East moderate/27, South heavy/58.5, West jammed/102. West has the highest score. A separate empty approach should remain at score 0 in any follow-up run. Scores may change after the run starts because queue, wait and red-time values change. |
| Actual result | Not run. |
| Pass/Fail | NOT EXECUTED — manual verification required |

## BB-04 — Starvation guard beats lower ordinary score

| Field | Description |
|---|---|
| Test ID | BB-04 |
| User story | US-13 — Apply Fairness |
| Criterion | A continuously waiting road that reaches the 90-second threshold is selected next by the starvation guard, even when another eligible road has a higher ordinary score. |
| Technique | Controlled state-transition and threshold test |
| Input | Low traffic. Add North: 60 and South: 60 first. Allow both to receive service while their queues remain non-empty. Then add East: 1 and leave it unserved. West: 0. |
| Steps | 1. Reset, select Adaptive mode and Low traffic. 2. Add 60 vehicles to North and 60 to South; start the run. 3. Wait until North and South have each received at least one green while queues remain. 4. Add one vehicle to East and note the time it first appears as waiting. 5. Keep the run going until East's oldest wait reaches 90 simulated seconds. 6. At the next decision, capture East's wait, all approach scores, the chosen green and decision reason. If either large road is selected at the threshold instead, continue a fresh reset and rerun with East added at a later point in the same service cycle. |
| Expected result | East receives green with reason “Starvation guard” while at least one competing approach has a higher ordinary score. The captured East wait is at least 90 simulated seconds. |
| Actual result | Not run. |
| Pass/Fail | NOT EXECUTED — manual verification required |

Screenshots are evidence to collect during Adam's manual runs; none are claimed as attached here. Run BB-01/BB-03/BB-04 on the local PR #13 checkout after starting `npm.cmd run dev`, and record the tested commit and browser. Preserve BB-02's inconclusive result when adding later executions. The browser automation host and a Playwright driver were unavailable for this work, so no new browser result or screenshot is attached.
