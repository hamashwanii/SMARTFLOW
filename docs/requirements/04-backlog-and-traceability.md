# SMARTFLOW backlog and traceability

This is a **proposed** Product Owner order. The team must challenge the priorities and estimates and record its agreed version. Seven of 13 requirements are Must (54%), below the worksheet's roughly 60% warning. Points are provisional relative effort, not elapsed time. The 13 draft cards are on the [SMARTFLOW Scrumboard](https://github.com/users/hamashwanii/projects/2) in the listed order; the team must update them after agreement.

| Order | ID | Item | Type | MoSCoW | Points | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | US-01 | Run control | Functional | Must | 2 | Student viewpoint; prototype |
| 2 | US-03 | Manual traffic | Functional | Must | 3 | Student viewpoint; prototype |
| 3 | US-04 | Adaptive road selection | Functional | Must | 5 | Observer viewpoint; prototype |
| 4 | US-05 | Safe transition | Functional | Must | 5 | Domain reviewer viewpoint; prototype explanation |
| 5 | US-06 | Fixed-cycle model | Functional | Must | 3 | Student viewpoint; prototype |
| 6 | US-07 | Comparable outcomes | Functional | Must | 5 | Lecturer viewpoint; prototype |
| 7 | NFR-02 | Keyboard access and names | Non-functional, product | Must | 3 | Student and lecturer viewpoints |
| 8 | US-08 | Live measures and explanation | Functional | Should | 5 | Observer viewpoint; prototype |
| 9 | US-02 | Demand and speed | Functional | Should | 2 | Student viewpoint; prototype |
| 10 | NFR-03 | Nonnegative counters | Non-functional, product | Should | 3 | Tester viewpoint |
| 11 | NFR-01 | Control response time | Non-functional, product | Should | 3 | Student viewpoint |
| 12 | NFR-04 | Change traceability | Non-functional, organizational | Should | 2 | Worksheet |
| 13 | NFR-05 | Educational-use statement | Non-functional, external | Should | 1 | Observer viewpoint; prototype |

All 13 requirements are represented. The estimates total **42 points**, but that total is only a planning placeholder until the team applies its Week 2 estimation practice. A backlog item already visible in the prototype still needs validation and may need correction, documentation or tests; the points do not imply that all work remains to be coded.

## Traceability

The needs below are candidate stakeholder needs. Replace or confirm their source after the Task 2 interview and role-play. “Test” refers to acceptance criteria in [03-requirements.md](03-requirements.md), not a completed test run.

| Candidate stakeholder need | Requirement IDs | Acceptance tests or measurement |
| --- | --- | --- |
| Student can repeat a controlled traffic scenario | US-01, US-02, US-03 | US-01 AC1–AC2; US-02 AC1–AC2; US-03 AC1–AC2 |
| Observer can see why a road is chosen and whether the choice is safe | US-04, US-05, US-08 | US-04 AC1–AC2; US-05 AC1–AC2; US-08 AC1–AC2 |
| Lecturer can compare controllers on fair evidence | US-06, US-07, NFR-03 | US-06 AC1–AC2; US-07 AC1–AC2; NFR-03 repeated-run measurement |
| Participants can operate the demo without a mouse | NFR-02 | Keyboard and accessible-name audit |
| Viewers understand the scope of the demonstration | NFR-05 | Released-page statement check |

## Change rule

When new interview evidence changes a need, update its source and rationale in the requirement, revisit its acceptance criteria and priority, revise the backlog order and trace row, then record the change in a pull request. Do not erase the previous decision without a commit history.
