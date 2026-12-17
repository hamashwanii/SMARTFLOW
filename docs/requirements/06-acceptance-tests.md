# SMARTFLOW acceptance and requirements review

Status: proposed validation plan, prepared 31 October 2026. No test below is recorded as passed. This extends the existing requirements without claiming stakeholder approval.

## Basis and scope

The [live prototype](https://smartflow-7mheiotu.manus.space/) exposes four approaches (A North, B East, C South, D West), adaptive and fixed-cycle modes, manual queue controls, speed and demand settings, statistics, comparison panels and charts. Its explanation describes one green approach at a time, yellow and all-red clearance, and adaptive green up to 90 simulated seconds.

Interface labels establish intended features; they do not prove algorithm correctness. The repository currently contains requirements documents rather than the simulation source code. Obtain the source or instrumented evidence before claiming controller correctness or identical arrival streams.

## Acceptance scenarios

Run isolated scenarios from Reset. Record browser/version, settings, simulation time, steps, expected and actual result, and evidence. Generated arrivals can interfere with queue assertions: use a deterministic test harness or pause and account for every manual change. Do not infer exact counts from a running uncontrolled scenario.

| Test | Requirement | Procedure and expected result |
| --- | --- | --- |
| AT-01 | US-01 (legacy reset reference) | Start a reset run: status becomes running and simulation time advances. Pause: simulation time and vehicle movement stop. Resume: the existing run continues without clearing queues or counters. |
| AT-02 | US-06 (Part A) | Reset a paused run containing traffic: time, queues, processed counts, wait measures and chart history return to initial state. Check both comparison models. |
| AT-03 | US-02 | Select each displayed speed (0.5×, 1×, 2×, 5×, 10×) and demand level (Low, Medium, High, Extreme). Verify the selected setting and measure progression/arrival behavior. Changing settings before Start must not process vehicles. |
| AT-04 | US-03 | For A, B, C and D separately, add one car, add heavy traffic and clear the approach. Verify only the intended queue is manually changed and clearing an empty queue never makes it negative. Record the observed heavy-traffic increment rather than assuming its value. |
| AT-05 | US-04 | At a decision point, give only one approach a queue. It must be selected after any required clearance. Repeat for all four approaches. With all queues empty, expect no active approach and all-red idle. |
| AT-06 | US-04, US-08 | Give one road sustained demand and another an old waiting car. Capture priorities, oldest waits and selection reasons over multiple decisions. Verify the documented fairness rule once its formula and bound are agreed; visual preference alone is not proof of starvation prevention. |
| AT-07 | US-05 | Capture every transition between distinct approaches. Verify outgoing green, outgoing yellow, all-red clearance, then incoming green. Assert at most one green at every captured state. Timing and sampling frequency must be agreed before declaring this passed. |
| AT-08 | US-06 | In fixed-cycle mode with 30-second green, measure a full service period in simulated time. Change the duration mid-period and check the next period against the selected setting. Confirm empty-road scheduling and cycle order against source before final approval. |
| AT-09 | US-07 | Feed a known arrival sequence into both models. Compare vehicle IDs, approach and arrival timestamp at input, including manual traffic and clears according to an agreed rule. Different departure times are expected; different generated inputs invalidate the comparison. |
| AT-10 | US-07, US-08 | Before any completed trip, average completed wait must be unavailable rather than presented as measured zero. After known completed trips, independently calculate the mean using the agreed wait definition and compare both panels and chart. |
| AT-11 | US-08 | Reconcile per-road queues with Waiting now. Check generated and processed totals, maximum wait and light changes against an event log. Define how manually cleared cars affect conservation before using generated minus processed as an assertion. |
| AT-12 | NFR-01 | At 1×, time 20 control actions as specified in the requirements. Record each elapsed time and count responses within one second; target at least 19/20. |
| AT-13 | NFR-02 | Use keyboard only to reach and activate every visible operator control, including speed, demand, mode, slider and all per-road actions. Inspect accessible names and visible focus. Record any unreachable or unnamed control. |
| AT-14 | NFR-03 | With source/test harness access, run 100 reset-and-run cycles of 10 simulated minutes. Inspect counters after each step and report any negative count. This is planned work, not a completed reliability result. |
| AT-15 | NFR-04, NFR-05 | Review each changed requirement for ID, rationale, source, priority and test. Check the released page states browser-only educational use with no physical hardware. |

## Decisions needed before final acceptance

| Decision | Related IDs | Evidence or agreement needed |
| --- | --- | --- |
| Priority and fairness | US-04 | Scoring formula, tie-break order, decision frequency, starvation bound and behavior when queues change during service. |
| Signal timing | US-04, US-05 | Minimum/maximum adaptive green, extension policy, yellow/all-red durations and mode-switch behavior. The page's 90-second maximum is an interface claim requiring implementation verification. |
| Fixed cycle | US-06 | Approach order, handling of empty roads, slider range and effective time of duration changes. |
| Metrics and comparison | US-03, US-07, US-08 | Definition of wait and completion, handling of manually cleared cars, shared-input policy, chart sampling and reset semantics. |
| Capacity and input limits | US-03, NFR-03 | Maximum queue, overflow feedback and behavior under repeated rapid input. |
| Demo behavior | US-01, US-02 | Whether Demo mode changes queues, settings or run state, and how to leave the demo. It is visible in the prototype but not yet specified in a dedicated story. |

Keep these as open decisions; do not silently choose algorithm constants or invent stakeholder answers.

## Evidence record

| Test ID | Date / tester | Browser and scenario | Actual result | Evidence link | Status |
| --- | --- | --- | --- | --- | --- |
| AT-01–AT-15 | Pending | Pending | Not executed | Pending | Planned |

Record tests separately so that a failure in one scenario is not hidden by a group result. Update [05-validation.md](05-validation.md) only after real tests, interviews or independent reviews occur.

## Review and completion

1. Confirm the open decisions with the project owner and relevant course reviewer.
2. Obtain source access and execute scenarios, recording actual evidence.
3. Record real elicitation and independent peer review in the existing worksheets.
4. Revise requirements, backlog and traceability together when decisions change.
5. Approve and merge the reviewed requirements revision.
