# SMARTFLOW coding standard

## TypeScript and React

Follow the existing TypeScript style: two-space indentation, single quotes and no semicolons. Use PascalCase for classes, types and React components; camelCase for functions, variables and methods. Use explicit domain types and avoid unnecessary any types. Keep simulation rules separate from React presentation. Store shared timing and physical constants in src/sim/config.ts. Comments should explain assumptions and non-obvious behaviour.

## Git workflow

Keep feature work on feature/<short-name> branches. Use clear commit messages beginning with Add, Fix, Update or Remove. Merge through a pull request reviewed by another team member. Reviews must discuss the actual changes; record actual test results.

## Verification

Run npm test, npm run lint and npm run build before merging. If a check cannot run, state the blocker rather than marking it passed. Never commit node_modules, credentials or generated build output.

## Simulation tests

Add focused tests with each simulation rule change. Use parameterized cases for boundary values and equivalence classes, and include invalid-input tests where the public API rejects invalid values. Preserve coverage for empty demand, fixed-cycle timing, reset behavior and non-conflicting signal phases when changing controller code. Test expected state changes and error behavior rather than implementation-only details.
