# SMARTFLOW — P3 Project Planning

Prepared 31 October 2026 for review.

## Basis and status

This plan uses the existing [P2 requirements](../docs/requirements/03-requirements.md) and the supplied photograph of the P3 worksheet. The photograph explicitly shows Task 1 (Scrum) and Task 2 (effort estimation), and asks for Tasks 1–5 in the repository's /plan folder. Detailed instructions for Tasks 3–5 are not visible. The schedule and risk register below support the worksheet's stated overall objectives but must be checked against those unseen instructions.

Estimates are proposed planning judgments, not recorded team estimates. The repository describes a solo contributor; no private estimates, team agreement, interviews or supervisor approval are invented. Existing prototype features are treated as work to inspect, adapt and verify, not automatically as new implementation. Source-code availability is an explicit dependency.

## Task 1 — Scrum justification

Scrum fits SMARTFLOW because requirements for traffic priorities, fairness and the comparison display may change as the prototype receives feedback. Short sprints let the developer demonstrate working increments, review them with the product owner or supervisor, and keep progress visible through the GitHub backlog. For the current solo project, lightweight planning, reviews and retrospectives provide useful discipline, although a single person cannot supply all the independent roles of a full Scrum team. The accepted trade-off is less upfront documentation, covered by concise requirements, acceptance evidence and milestone reports, with a fixed outer schedule for Part A in Week 7 and Part B in Week 13.

## Task 2 — Estimate effort

Unit: one person-day = six productive hours. Best/expected/worst figures are scenario estimates. Expected is the central planning judgment, not a PERT weighted average. These estimates require recalibration after source inspection and actual time recording.

| ID | Work item | P2 coverage | Best days | Expected days | Worst days |
| --- | --- | --- | ---: | ---: | ---: |
| W01 | Review scope, requirements and open decisions | All IDs; NFR-04 | 0.5 | 1 | 2 |
| W02 | Obtain source, establish build and repeatable simulation scenarios | US-01; NFR-03 | 1 | 2 | 3 |
| W03 | Verify or correct four queues and manual traffic controls | US-03; NFR-03 | 2 | 3 | 5 |
| W04 | Verify or correct adaptive priorities and fairness | US-04 | 1 | 2 | 3 |
| W05 | Verify or correct signal phases and clearance | US-05 | 1 | 2 | 3 |
| W06 | Verify or correct fixed-cycle control and duration changes | US-06 | 1 | 2 | 3 |
| W07 | Verify or correct demand, speed, run controls and demo behavior | US-01, US-02 | 1 | 2 | 3 |
| W08 | Verify shared arrivals, metrics, comparison and charts | US-07, US-08 | 2 | 3 | 5 |
| W09 | Test accessibility, response time and reliability; fix findings | NFR-01, NFR-02, NFR-03 | 1 | 2 | 3 |
| W10 | Complete traceability, educational statement, reports and handoff | NFR-04, NFR-05 | 0.5 | 1 | 2 |
| **Total** | | | **11** | **20** | **32** |

Contingency: 40%, within the worksheet's 30–50% range.

| Scenario | Base days | 40% contingency days | Total days | Total hours |
| --- | ---: | ---: | ---: | ---: |
| Best | 11 | 4.4 | 15.4 | 92.4 |
| Expected | 20 | 8 | 28 | 168 |
| Worst | 32 | 12.8 | 44.8 | 268.8 |

Do not add the scenario totals together. Reserve contingency for uncertainty, defects and rework; it is not extra feature capacity.

### Capacity check and scope cuts

Actual start week, available hours and calendar deadlines are not supplied. The following is a conditional example, not a claim about real availability: one developer, starting Week 1, with 14 productive hours each week. Replace this assumption before committing to dates. If work starts later, count only remaining weeks.

Part A allocation is W01–W05 plus 0.5 day of W10: 10.5 expected days. Part B is W06–W09 plus the remaining 0.5 day of W10: 9.5 expected days. W10 is split once, not counted twice.

| Milestone | Capacity formula | Available hours | Expected effort with 40% reserve | Margin |
| --- | --- | ---: | ---: | ---: |
| Part A, end Week 7 | 1 person × 7 weeks × 14 h/week | 98 | 10.5 × 6 × 1.4 = 88.2 h | 9.8 h |
| Part B increment, Weeks 8–13 | 1 person × 6 weeks × 14 h/week | 84 | 9.5 × 6 × 1.4 = 79.8 h | 4.2 h |
| Whole project, end Week 13 | 1 person × 13 weeks × 14 h/week | 182 | 168 h | 14 h |

Under this assumption the expected case fits; the worst case exceeds capacity by 86.8 hours. Required average availability is 12.6 h/week for Part A and 13.3 h/week for the Part B increment. At 10 h/week, total capacity is only 130 hours, a 38-hour shortfall against the expected case with reserve.

If capacity is insufficient, first defer chart polish, additional demo scenarios and optional visual enhancements within US-08/US-02. Do not cut mandatory clearance, fair-input comparison, essential controls or keyboard access to make the estimate appear feasible. Re-estimate the reduced scope and seek supervisor agreement if mandatory work still exceeds capacity. No numerical saving is claimed until the deferred work is estimated.

## Proposed project plan and schedule

The following supports the overall assignment goal; task numbering beyond Task 2 cannot be confirmed from the photograph. Weeks are course-relative, not calendar dates.

| Weeks | Focus | Deliverable / exit condition |
| --- | --- | --- |
| 1–2 | W01–W02; initial W10 documentation | Scope and acceptance criteria reviewed; source obtainable; build and repeatable scenario demonstrated. If source is unavailable, escalate immediately and replan. |
| 3–4 | W03; begin W04 | Four independent queues and manual controls demonstrated with recorded checks. |
| 5–6 | Complete W04–W05 | Priority decisions explained; no conflicting green observed in instrumented transition tests; timing decisions documented. |
| 7 | Part A review, report and reserve | Submit Part A evidence and scope/status report; record unresolved findings and revised estimate. |
| 8–9 | W06–W07 | Fixed-cycle configuration, demand, speed, run/pause/reset and agreed demo behavior checked. |
| 10–11 | W08 | Shared-arrival input evidence, defined metrics and comparison/chart checks recorded. |
| 12 | W09 and final W10 | Accessibility, performance and repeated-run results; fixes and traceability review. |
| 13 | Part B review, final report and reserve | Submission package, known limitations and handoff; supervisor review where required. |

Work through the schedule sequentially for one developer; overlapping week bands indicate focus windows, not extra people. Contingency is distributed within these windows, with Week 7 and Week 13 protecting the fixed milestones.

### Working agreement and definition of done

Use the existing ordered P2 backlog. At each two-week planning review, select achievable work, record estimates and dependencies, and keep GitHub status current. Record a short daily progress note; demonstrate results at sprint review and record one improvement at retrospective. Treat Week 7 as a milestone review even if it falls inside a sprint cadence.

An item is done when its documented acceptance criteria are checked with evidence, relevant defects are resolved or explicitly accepted, traceability is updated, and the change is reviewed. An AI-written plan is not independent peer review. The solo developer owns implementation and reporting; the supervisor provides feedback when available, not assumed approval.

## Proposed risk register

Scales: likelihood and impact are Low, Medium or High; priority is a qualitative planning judgment. All risks are currently open. Owner is the solo developer unless responsibility is reassigned.

| ID | Risk and trigger | Likelihood | Impact | Priority | Mitigation | Contingency / response |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | Deployed prototype source cannot be obtained or built in W02 | High | High | High | Confirm export/repository access before promising implementation; record build steps. | Escalate at Week 2; agree an alternative implementation or documentation scope and re-estimate. |
| R02 | Clearance or priority behavior contradicts requirements | Medium | High | High | Agree timing and fairness rules; use deterministic scenarios and transition logs. | Stop acceptance of affected behavior; spend reserve on correction and retest. |
| R03 | Controllers receive different inputs or metrics mislead | Medium | High | High | Compare arrival IDs/timestamps; define wait, completion and manual-clear accounting. | Withhold improvement claims; correct input/measurement logic before comparison approval. |
| R04 | Weekly availability falls below 13.3 hours in Part B | Medium | High | High | Check actual hours weekly and remaining effort at each review. | Defer optional polish; re-estimate and seek revised scope if mandatory work does not fit. |
| R05 | Interview, peer review or supervisor feedback arrives late | Medium | Medium | Medium | Request sessions early and maintain explicit pending records. | Submit honest status; ask supervisor for an acceptable alternative rather than inventing evidence. |
| R06 | Browser tooling prevents reliable test execution | Medium | Medium | Medium | Prefer reproducible local/source-based tests and save evidence after each scenario. | Record blocked tests; restore access or execute manually with actual results. |
| R07 | Requirements change after a milestone review | Medium | Medium | Medium | Keep IDs, rationale, priorities and acceptance tests under version control. | Reprioritize at the next planning review; escalate changes that threaten mandatory scope. |
| R08 | Remaining worksheet instructions introduce missing deliverables | Medium | High | High | Obtain the remaining pages and compare every output before submission. | Add missing deliverables and re-estimate; do not claim full Tasks 1–5 compliance from this photograph. |

## Submission checklist

- [x] Four-sentence Scrum justification.
- [x] Ten work items linked to P2 requirements.
- [x] Best, expected and worst estimates with 40% contingency and checked totals.
- [x] Explicit conditional capacity calculation for Weeks 7 and 13.
- [x] Proposed schedule, completion criteria and risk register.
- [ ] Replace assumed availability and course weeks with actual remaining capacity.
- [ ] Record real estimate agreement or confirm a solo-work alternative with the supervisor.
- [ ] Check exact Tasks 3–5 instructions from the remaining worksheet pages.
- [ ] Record real acceptance and independent review evidence before final submission.
