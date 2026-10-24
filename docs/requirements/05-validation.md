# SMARTFLOW validation and peer review

## Draft self-check

These are five **author self-check comments**, not the independent peer review required by Task 6. Each comment identifies a question for the team and a proposed correction. The team should resolve them using interview and source-code evidence.

| Check | Author finding | Action before final approval |
| --- | --- | --- |
| Validity | The student, lecturer and domain-reviewer needs are plausible, but none is backed by a recorded interview. | Conduct Task 2 interviews and record which needs each participant confirms or rejects. |
| Consistency | US-04 asks for demand-based selection, while US-05 requires clearance before switching; “immediate” service would be unsafe. | Keep the mandatory clearance rule and choose a road only at the next decision point. |
| Completeness | The current stories do not specify a maximum queue size or behavior if the simulation cannot add another car. | Inspect implementation limits and ask stakeholders whether an overflow criterion is needed. |
| Realism | NFR-03's 100-cycle test and US-05's safety behavior require enough team time and source access. | Confirm source access and course deadline; reduce or schedule validation work if necessary. |
| Verifiability | US-07 says the controllers use the same arrivals, but that cannot be proved from labels alone. | Inspect the generation logic or add a reproducible arrival log, then write a comparison test. |

## Independent peer review record

Swap this requirements folder with another team. Ask them to write at least five comments using the worksheet's five checks. Do not enter invented names, findings or approvals.

| Check | Reviewing team and date | Peer comment and evidence | Requirement ID | Resolution and commit |
| --- | --- | --- | --- | --- |
| Validity | Pending |  |  |  |
| Consistency | Pending |  |  |  |
| Completeness | Pending |  |  |  |
| Realism | Pending |  |  |  |
| Verifiability | Pending |  |  |  |

## Completion record

- [ ] Record a real interview and another-team role-play in `02-elicitation.md`.
- [ ] Confirm or revise stakeholder needs, priorities and points with the Product Owner and team.
- [x] Put the proposed ordered backlog on the [SMARTFLOW Scrumboard](https://github.com/users/hamashwanii/projects/2); revise it after team agreement.
- [ ] Collect at least five independent peer comments above.
- [ ] Resolve findings, update traceability, commit and push the revision.
