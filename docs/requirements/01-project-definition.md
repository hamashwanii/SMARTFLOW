# SMARTFLOW project definition

## Problem

At a four-way junction, demand can differ across approaches and change over time. A fixed sequence can leave vehicles waiting while another approach has little or no traffic. Students and reviewers need a concrete way to examine how those choices affect queues, wait times and safe signal changes.

## Objectives

1. Represent four independent approaches, A North, B East, C South and D West, and show the current queue and signal state for each during a run.
2. Let an operator run and reset a simulation, select traffic demand and speed, and add or clear traffic on any of the four approaches.
3. Compare fixed-cycle and adaptive controllers against the same generated arrivals, showing processed vehicles, vehicles waiting and average completed wait for each model.
4. For every signal change, show a single green approach at a time and a yellow and all-red clearance before the next approach receives green.

These objectives are testable targets for the educational prototype. They do not claim a measured reduction in real-world traffic delay.

## Scope

**In scope:** one simulated four-way junction; generated and manually added vehicles; four independent queues and signal states; adaptive selection based on queue size, wait age, density and fairness; configurable fixed-cycle comparison; operator start, pause, reset, speed and traffic controls; live statistics and charts; explanation of controller decisions.

**Out of scope:** physical signal hardware or roadside sensors; real traffic feeds and mapping; vehicle routing between intersections; emergency vehicle priority; user accounts or collection of driver information; claims of deployment readiness or real-world safety certification.

## Stakeholders and needs

| Stakeholder | Need to validate with them |
| --- | --- |
| Student operator | Understand controls and see how changing traffic affects the four queues. |
| Lecturer or assessor | See testable requirements, traceability, evidence and balanced team contributions. |
| Product Owner or team representative | Agree on scope, order and feasible sprint work. |
| Developers and testers | Have precise behavior and measurable acceptance tests. |
| Road-operations domain reviewer | Check whether the simplified clearance and fairness explanation is understandable and appropriately qualified. |
| Other students observing the demo | Compare controllers without mistaking simulation outcomes for field evidence. |

These are candidate viewpoints, not evidence that any person has been interviewed.

## Feasibility

- **Usefulness:** A browser simulation can make queue, waiting and fairness trade-offs visible for teaching, subject to confirmation with students and lecturer.
- **Schedule and technology:** The current site already demonstrates the central controls and displays, but the team must confirm access to its source, remaining work and course deadline before committing to implementation estimates.
- **Integration:** The stated scope needs a browser and no physical systems; the GitHub repository and draft Scrumboard exist, while teammate access still needs setup.

## Evidence

The [SMARTFLOW prototype](https://smartflow-7mheiotu.manus.space/) was inspected on 24 October 2026. It showed four approaches, live statistics, manual traffic controls, adaptive and fixed-cycle modes, a fixed-green slider, comparison panels and charts. Starting the simulation and adding heavy traffic to A produced a queue and an adaptive green for A; resetting returned the simulation to zero. This is a limited interface check, not a safety or performance test.
