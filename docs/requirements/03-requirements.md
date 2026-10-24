# SMARTFLOW user stories and system requirements

All items below are **drafts** based on the worksheet and the inspected prototype. “Source: prototype” identifies an observed feature, not a stakeholder interview. Acceptance criteria describe desired behavior to validate with the team; passing tests have not been claimed. The normal and exception paths are numbered for traceability.

## Functional user stories

### US-01 Run control — Must

**Story:** As a student operator, I want to start, pause and reset a simulation, so that I can inspect a run and repeat an exercise.

**AC1 normal:** Given a reset simulation, when I start it, then its status becomes running and simulation time advances. **AC2 exception:** Given a paused run with queued cars, when I reset it, then simulation time, queues and displayed counters return to their initial values.

**Rationale and source:** Repeatable classroom demonstrations; student operator viewpoint and observed Start, Pause and Reset controls. **Type:** Functional.

### US-02 Demand and speed — Should

**Story:** As a student operator, I want to choose traffic level and simulation speed, so that I can explore light and heavy demand within class time.

**AC1 normal:** Given a running simulation, when I select a different traffic level or speed, then the selected setting is displayed and subsequent simulation progression uses it. **AC2 exception:** Given a reset simulation, when I change a setting, then no vehicle is processed until the run starts.

**Rationale and source:** Scenario exploration; observed Low, Medium, High and Extreme demand and 0.5× to 10× speed controls. **Type:** Functional.

### US-03 Manual traffic — Must

**Story:** As a student operator, I want to add cars to or clear any one approach, so that I can test the controller's reaction to a specific queue.

**AC1 normal:** Given a running run, when I add cars to A, then A's displayed queue increases and other approaches are not manually changed. **AC2 exception:** Given cars waiting on A, when I clear A, then A's queue becomes zero and no queue count is negative.

**Rationale and source:** Controlled scenario setup; student viewpoint and observed per-road Add car, Add heavy traffic and Clear controls. **Type:** Functional.

### US-04 Adaptive road selection — Must

**Story:** As an observer, I want the adaptive controller to reconsider each approach using demand and waiting, so that an empty road does not receive green while a road is waiting.

**AC1 normal:** Given A has waiting cars and B, C and D are empty at a decision point, when the adaptive controller selects a road, then A is the active green approach. **AC2 exception:** Given all four queues are empty at a decision point, when the controller evaluates them, then no approach is active and all signals remain red.

**Rationale and source:** Demonstrates demand-based control; observed explanation says queue size, wait age, density and fairness affect priority, and empty roads score zero. **Type:** Functional.

### US-05 Safe transition — Must

**Story:** As a domain reviewer, I want one approach served at a time with changeover clearance, so that the simulation does not show conflicting green approaches.

**AC1 normal:** Given A is green and B becomes next, when the controller changes service, then A shows yellow and an all-red interval occurs before B shows green. **AC2 exception:** Given any run state, when signals are inspected at each transition, then no two approaches are green simultaneously.

**Rationale and source:** Safety concept for the educational model; prototype's “Serve safely” explanation. Exact clearance timing needs team/domain agreement. **Type:** Functional.

### US-06 Fixed-cycle model — Must

**Story:** As a student operator, I want a fixed-cycle controller with a configurable green duration, so that I can compare a schedule-based baseline with adaptive control.

**AC1 normal:** Given fixed-cycle mode and a selected green duration of 30 seconds, when a nonempty approach is served, then its scheduled green duration is 30 simulated seconds before changeover. **AC2 exception:** Given a fixed-cycle duration change during a run, when a new service period begins, then the displayed selected duration governs that new period and does not retroactively alter completed periods.

**Rationale and source:** Baseline comparison; observed fixed-cycle selector and 30-second slider default. The mode's detailed scheduling behavior still needs a test against the source implementation. **Type:** Functional.

### US-07 Comparable outcomes — Must

**Story:** As a lecturer, I want both controller outcomes based on the same vehicle arrivals, so that the comparison is meaningful.

**AC1 normal:** Given a run with generated arrivals, when the comparison is displayed, then fixed and adaptive results refer to that run's shared arrivals. **AC2 exception:** Given no completed trips, when average completed wait is displayed, then it shows no value rather than a fabricated zero-second result.

**Rationale and source:** Fair teaching comparison; observed “Same arrivals · two controllers” and empty-state text. **Type:** Functional.

### US-08 Live measures and explanation — Should

**Story:** As an observer, I want live per-road conditions, totals, charts and the controller's reason, so that I can explain a decision and its outcome.

**AC1 normal:** Given a running simulation with traffic, when a vehicle arrives or departs, then the relevant queue, waiting total and charts update from the run's data. **AC2 exception:** Given no completed trip, when I view average completed wait, then the display says data is unavailable and the chart does not imply a measured result.

**Rationale and source:** Interpretability; observed road cards, controller reason, statistics and charts. **Type:** Functional.

## Non-functional requirements

The numeric targets below are proposed for stakeholder agreement and test planning; they are not measured results.

| ID | Requirement | Type | Measurement | Source and rationale | Priority |
| --- | --- | --- | --- | --- | --- |
| NFR-01 | At 1× speed on a current desktop browser, the system **should** reflect an operator control action in the visible status or queue within 1 second for at least 19 of 20 actions. | Non-functional, product performance | Time 20 start, pause, add and clear actions using browser automation; count responses within 1 second. | Student operator viewpoint; immediate feedback supports demonstration. | Should |
| NFR-02 | The system **shall** make 100% of visible operator controls reachable by keyboard and expose a discernible accessible name for each control. | Non-functional, product usability/accessibility | Keyboard audit of every visible control and inspection of accessible names. | Student and lecturer access needs; observed interface exposes labeled controls, but full audit pending. | Must |
| NFR-03 | Across 100 reset-and-run cycles of 10 simulated minutes each, the system **should** display zero negative queue or processed counts. | Non-functional, product reliability | Automated repeated scenarios; inspect all counters after each step. | Tester viewpoint; impossible counts undermine trust in comparisons. | Should |
| NFR-04 | Before a requirement change is merged, the team **should** record an ID, rationale, source, priority and related acceptance test for 100% of changed requirement items. | Non-functional, organizational process | Review changed rows and pull requests against required fields. | Worksheet traceability and change-management instructions. | Should |
| NFR-05 | The demo **should** state on its main page that it is a browser-only educational simulation with no physical hardware, in 100% of released versions for this assignment. | Non-functional, external ethical communication | Inspect the published page for the statement at each release. | Observer viewpoint and prototype footer; prevents confusing the demo with a deployed traffic controller. | Should |

## Classification and conflict

US-01 through US-08 are functional services. NFR-01 through NFR-03 constrain the product, NFR-04 constrains team process, and NFR-05 is an external communication constraint. US-04 and US-05 can conflict: the busiest road may appear to deserve immediate green while safe clearance delays it. Resolve this by making clearance mandatory, then choosing the highest-priority eligible road at the next decision point. Confirm the exact timing with a domain reviewer before treating it as a safety claim.
