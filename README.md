# SMARTFLOW

Educational four-way adaptive traffic simulation built with React, TypeScript and Vite.

## Team

- Mohammed Hiwa
- Darkhan Tahseen
- Adam Daham
- Ibrahim Farhad
- Ahmad Azad

## Install and run

Use a supported Node.js release that satisfies the dependencies' engine requirements.

```bash
npm ci
npm run dev
```

## Verification

```bash
npm test
npm run lint
npm run build
```

Use `npm run test:watch` during development. The test command runs Vitest; the build command checks TypeScript and creates the production bundle.

## Source and requirements

The application source was imported from [smartflow-ukhh](https://github.com/hamashwanii/smartflow-ukhh), source tree bffb9629a01ef9cf2fe2c915ab2ac08ccdd0f908. This imports existing work; it does not represent new implementation of all application features.

- `src/components/`: React interface
- `src/state/`: UI state and animation loop
- `src/sim/`: simulation, controllers and automated tests
- `src/render/`: canvas rendering
- `Simulation` in `src/sim/simulation.ts` coordinates adaptive and fixed `Engine` instances and sends each the same generated vehicle specifications.
- `Engine` in `src/sim/engine.ts` updates movement, approach measurements, priority scores and signal phases. The adaptive score includes queue, approaching vehicles, density tier, oldest wait and red time; the 90-second starvation guard is a separate rule.
- [Existing requirements](docs/requirements/README.md)
- [Coding standard](CODING_STANDARD.md)
- [Part B technical report draft](docs/part-b/SMARTFLOW-PartB-Final-Report.md)
- [Adam's Part B status and handoff](docs/part-b/adam-partb-handoff.md)
- [Adam's black-box cases](docs/part-b/adam-black-box-tests.md)
- [Adam's review reports for PR #8 and #9](docs/part-b/adam-peer-review-reports.md)

The simulator uses generated arrivals and does not operate physical traffic equipment. The older requirements folder has a separate eight-story legacy set. Use the submitted Part A report's 17 stories for final traceability; the detailed status is in the Part B handoff.

Team members must review the changes, run the checks and explain the submitted work.

## Project requirements

- [Project definition and scope](docs/requirements/01-project-definition.md)
- [Elicitation plan and interview record](docs/requirements/02-elicitation.md)
- [User stories and non-functional requirements](docs/requirements/03-requirements.md)
- [Prioritized backlog and traceability](docs/requirements/04-backlog-and-traceability.md)
- [Validation and peer review](docs/requirements/05-validation.md)
- [Acceptance scenarios and open decisions](docs/requirements/06-acceptance-tests.md)
- [P3 project plan](plan/P3-project-planning.md)

## AI-use disclosure

Preparation of this integration and its documentation was assisted by ChatGPT and Claude. Team members reviewed the changes, ran the checks and can explain the submitted work.
