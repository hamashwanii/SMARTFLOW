# SMARTFLOW

Educational four-way adaptive traffic simulation built with React, TypeScript and Vite.

## Team

- Muhammad Hiwa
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
- [Existing requirements](docs/requirements/README.md)
- [Coding standard](CODING_STANDARD.md)

The simulator uses generated arrivals and does not operate physical traffic equipment. Existing requirements documents use an older story numbering scheme; reconcile it with the final Part A report before claiming traceability.

Preparation of this integration and its documentation was assisted by ChatGPT. Team members must review the changes, run the checks and explain the submitted work.
