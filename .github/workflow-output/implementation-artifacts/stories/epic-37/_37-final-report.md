DF1 GENERATION REPORT — INPUT FILE: epics-2026-12-20.md (in .github/epic-descriptions/)

## Epics appended: 1

- Epic 37: Edit Fields Retry

## Stories created: 4 (all Status: ready-for-dev)

### Epic 37: Edit Fields Retry
1. Story 37.1: Red-phase tests for the named inline cells and the Epic 36 revert — ready-for-dev
2. Story 37.2: Revert Epic 36 out-of-scope changes and fix the named inline cells — ready-for-dev
3. Story 37.3: E2E typed input commits in the named inline cells — ready-for-dev
4. Story 37.4: Correct inline-editing documentation after the retry — ready-for-dev

Ordering follows the mandated sequence: RED unit tests (37.1) → Implementation (37.2) → E2E, user-visible (37.3) → Docs (37.4). Story count 4 satisfies the validator's multiple-of-2 rule.

## Files written (absolute paths)

/home/dave/code/dms-workspace/.github/workflow-output/planning-artifacts/epics.md
/home/dave/code/dms-workspace/.github/workflow-output/implementation-artifacts/stories/epic-37/37.1-red-phase-tests-for-named-inline-cells-and-epic-36-revert.md
/home/dave/code/dms-workspace/.github/workflow-output/implementation-artifacts/stories/epic-37/37.2-revert-epic-36-out-of-scope-changes-and-fix-inline-cells.md
/home/dave/code/dms-workspace/.github/workflow-output/implementation-artifacts/stories/epic-37/37.3-e2e-typed-input-commits-in-named-inline-cells.md
/home/dave/code/dms-workspace/.github/workflow-output/implementation-artifacts/stories/epic-37/37.4-correct-inline-editing-documentation.md

## Missing context docs

None. All four context documents were present and readable:
- /home/dave/code/dms-workspace/.github/instructions/generate-epics-and-stories.md
- /home/dave/code/dms-workspace/.github/workflow-output/planning-artifacts/epics.md
- /home/dave/code/dms-workspace/.github/workflow-output/planning-artifacts/architecture/architecture-dms-workspace-2026-08-22/ARCHITECTURE-SPINE.md (AD-2, AD-4, AD-9)
- /home/dave/code/dms-workspace/.github/workflow-output/planning-artifacts/prds/prd-dms-workspace-2026-08-20/prd.md (FR-2, FR-4, FR-8)

## Judgment calls

1. REVERT SCOPE — KEPT the Playwright bump. Commit f4ba3281 (Story 36.2) touched 5 files. Only shell.html and theme.spec.ts are reverted (git log confirms no later commits touch them). package.json/pnpm-lock.yaml (@playwright/test 1.65.1 → 1.66.0) are NOT reverted: root playwright is already at 1.66.0 via dependabot b767d77e, and version skew makes dms-material-e2e collect zero tests. The date-cell fix and spec work from 36.2 also stay — they are the foundation this fix builds on, not out-of-scope churn.
2. NEW TESTID FOR Dist/Year. The distributions_per_year editable cell has no testId/testIdFieldName binding, so e2e cannot target it. Story 37.2 adds the minimal binding (mirroring the distribution case); 37.3 depends on it and is forbidden from papering over with column-index locators.
3. SOLD POSITIONS LEFT ALONE. Its five editable:true columns have no #cellTemplate and a no-op onCellEdit — pre-existing, not named by the user, so no story changes behavior there. Story 37.4 only corrects the stale "pending Story 36.2 Task 3" wording in docs/component-inventory.md.
4. NON-CELL EDITING SURFACES UNTOUCHED. Per the user's "other ways of editing ... should remain as they are": div/dep dialog, node-editor rename, and confirm dialogs are explicitly excluded in 37.2 AC #7 and 37.4 AC #4.
5. Sell e2e avoids the close/delete side effect. onSellChange deletes the open position when the trade becomes closed; 37.3 types a value that keeps the trade open and does not assert deletion (FR-3 behavior, out of scope).
6. RED PHASE VIA it.skip, NOT story status. Per the generator rules and the repo sentinel, 37.1's tests are it.skip in code with the file-level eslint-disable vitest/no-disabled-tests marker; story-level Status stays ready-for-dev. 37.2's first code task removes the skips, confirms red, then implements.
7. EPIC 36's EXISTING REAL-DOM TESTS REUSED, not duplicated. 36.1 already landed three unskipped typing tests in editable-cell.component.spec.ts; 37.1 extends with the native-value-setter write-back test (the one confirmed red), Escape/blur paths, container commit tests, and the testid test.