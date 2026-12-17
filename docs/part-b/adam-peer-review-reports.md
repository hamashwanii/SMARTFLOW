# Adam's review reports for PR #8 and PR #9

Prepared from the current public PR diffs and review history on 17 December 2026. These are review notes for Adam to check and submit personally. No review was submitted from Adam's account.

## PR #8 — Architecture diagrams and story crosswalk

**Author and head:** `derxaninanc-sketch`, `feature/darkhan-design-review-v2`, head `a88b7c2`. **Base:** `main`. **Changed files:** `docs/part-b/darkhan-design-review.md` and `docs/part-b/darkhan-story-crosswalk.md`. The PR is open, requests Ahmad as reviewer, and has no reported check runs. Mohammed left a `COMMENTED` review on 17 December; the review says approval will follow after the story-numbering heading is updated.

**What changed.** The PR adds class, sequence and signal-state Mermaid diagrams, design notes, SOLID observations, a mapping between the legacy eight-story requirements and the 17-story Part A report, and two browser acceptance records.

**Assessment.** The diagrams represent the actual arrangement of one `Simulation` with two `Engine` instances and are explicitly logical where the nodes are TypeScript interfaces. The crosswalk correctly treats the submitted Part A report as authoritative. Its browser evidence references PR #9 and is tied to Darkhan's checked commit rather than implying Adam ran those cases.

**Problems to resolve.** In the class diagram, `Engine.active` is typed as `Approach`; the runtime value is nullable while the adaptive controller is idle. The diagram also gives `Engine.averageWait` a non-null `number` return, while the implementation returns `number | null` until a trip completes. The design note and PR description still say PR #4 is unmerged or ask to confirm story numbering, although #4 is now merged and the team has confirmed the 17-story Part A numbering. The three SOLID examples in the initial draft were not three distinct principles; Mohammed's review requests distinct OCP and ISP examples. The current PR review asks for these updates before approval.

**Suggested inline comment on `Engine.active`:**

> Could this property be shown as `Approach | null`? `Engine.active` is null while the adaptive controller is idle, so the diagram currently excludes a real state. `averageWait` also returns null before a completed trip; please reflect that nullable result in the diagram.

**Review recommendation.** Request changes until the nullable types and stale PR/numbering statements are corrected, and until the already-requested SOLID clarification is present. The architecture is otherwise source-aligned and the Part A traceability approach is sound.

## PR #9 — Road acceptance and regression tests

**Author and head:** `derxaninanc-sketch`, `feature/darkhan-model-tests-v2`, head `a97c20e`. **Base:** `main`. **Changed files:** one road-acceptance record, five screenshots, and `src/sim/roadAcceptance.test.ts`. The PR is open, requests Ahmad as reviewer, and has no reported check runs. Mohammed left a `CHANGES_REQUESTED` review; Ibrahim left a `COMMENTED` review asking that Darkhan's authorship and exact tested commit remain explicit.

**What changed.** The PR adds nine Vitest declarations that run as 12 cases because one is parameterized over four traffic levels. Coverage includes controller instances, traffic-level inputs, paired vehicle additions and identity, clearing one road, idle all-red behavior, reset, density display, and rejection of a `NaN` fixed-green value. The screenshots show fixed-cycle signal phases and a before/after road-clear scenario.

**Assessment.** The tests target the course requirements and the implementation seams they name. The latest test revision compares vehicle IDs and turns across the paired engines, and checks a supported error case in Ibrahim's `Simulation` module. The acceptance images are actual Darkhan PR assets. Treat the PR and tests as Darkhan's contribution; they are not Adam-authored evidence.

**Problems to resolve.** Mohammed's review records that the PR removes the repository's AI-use disclosure from both `README.md` and `docs/part-b/integration-validation.md`; those statements are absent from the current PR head and should be restored. The README says to reconcile the story numbering although Part A now governs the final crosswalk. The road-acceptance text should retain its exact tested commit and command output. PR #9 currently targets `main`, which is correct because #4 is merged; remove any stale instruction to merge #4 or retarget first. Verify that the latest visual evidence and its recorded test commit match the checked-out head before relying on it.

**Suggested review comment:**

> Please restore the accurate ChatGPT/Codex assistance disclosure in both `README.md` and `docs/part-b/integration-validation.md`, as the current diff removes it. Also update the README's story-numbering note to identify the supplied 17-story Part A report as authoritative. Keep the test output and browser captures tied to the exact tested commit. I confirmed the author identity is Darkhan (`derxaninanc-sketch`); the tests should be credited to that account only.

**Review recommendation.** Request changes until the AI-use disclosure and stale requirements statement are restored and the execution evidence is tied to the final commit. The test coverage itself is useful; the PR already has a team `CHANGES_REQUESTED` review from Mohammed, so Adam should not submit approval while those issues remain.

## Submission note

Adam should open each PR, reread the complete latest diff and the existing reviews, then submit his own independent review from `adamD001-tech`. The comments above are drafts and should be edited to reflect what Adam personally verified. A review on another member's PR does not count as a merged contribution by Adam.
