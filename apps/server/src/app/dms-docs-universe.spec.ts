/**
 * Epic 31 / Story 31.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 31.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current `apps/dms-docs/docs/universe.md` page; then
 *   2. Author the docs page until every assertion passes:
 *        - explain the Vol (volatility) and SVol (short-term volatility)
 *          columns;
 *        - document the eight per-row Vol/SVol volatility icon states rendered
 *          inline in
 *          `apps/dms-material/src/app/global/global-universe/global-universe.component.html`
 *          (steady, increasing, decreasing, flat, volatile, up-then-down,
 *          down-then-up, insufficient-history);
 *        - state that the Import Fidelity CSV export comes from Fidelity's
 *          Trader+ desktop application, not the web version;
 *        - note that import is a bootstrap / to get started (not for
 *          day-to-day updates) and requires matching account names between
 *          the app and the CSV;
 *        - document sorting of the universe list in addition to filtering.
 *
 * Every red-phase assertion below is marked `it.skip` per Story 31.1 AC #6 so
 * the server Vitest suite stays green BEFORE Story 31.2 authors the page —
 * red-phase by skip, not by failure (the file carries the // @atdd marker that
 * exempts it from the no-skipped-tests gate). Do NOT weaken or delete any
 * assertion here; only the skip markers move in this epic.
 *
 * Style mirrors `dms-docs-scaffold.spec.ts` (Story 27.1): plain file-read
 * substring/keyword assertions, no Angular/DOM.
 */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const universeDocPath = repoRoot('apps/dms-docs/docs/universe.md');

function readUniverseDoc(): string {
  return readFileSync(universeDocPath, 'utf-8');
}

describe('universe.md docs coverage (Story 31.1 red-phase)', () => {
  it('mentions the Vol and SVol columns with an explanation of each', () => {
    const page = readUniverseDoc();
    // Lock in presence of both column names plus an explanatory context for
    // each — keyword matches, not exact wording.
    expect(page).toContain('Vol');
    expect(page).toContain('SVol');
    expect(page.toLowerCase()).toMatch(/volatility/);
    expect(page.toLowerCase()).toMatch(/short-term|short term/);
  });

  it('documents the eight per-row Vol/SVol volatility icon states', () => {
    const page = readUniverseDoc().toLowerCase();
    // The eight states rendered inline via the @switch/@if chain on
    // row.volatilityLong / row.volatilityShort in
    // global-universe.component.html. Match on state names only (no
    // pixel-screenshot check — that is the e2e story's job).
    const iconStates = [
      'steady',
      'increasing',
      'decreasing',
      'flat',
      'volatile',
      'up-then-down',
      'down-then-up',
      'insufficient-history',
    ];
    for (const state of iconStates) {
      expect(
        page,
        `expected universe.md to document the "${state}" icon state`,
      ).toContain(state);
    }
  });

  it("states the Fidelity CSV comes from Fidelity's Trader+ desktop application, not the web version", () => {
    const page = readUniverseDoc();
    expect(page).toMatch(/trader\+/i);
    // Negation of the web version, robust to wording ("not the web version",
    // "the web version is not supported", "different from the web", ...).
    expect(page).toMatch(
      /(not|isn't|is not|different from|instead of|no)[^.\n]*\bweb\b/i,
    );
  });

  it('notes import is a bootstrap / not for day-to-day updates and requires matching account names', () => {
    const page = readUniverseDoc().toLowerCase();
    expect(page).toMatch(
      /bootstrap|get started|get you started|getting started/,
    );
    expect(page).toMatch(
      /not[^.\n]*day-to-day|day-to-day[^.\n]*(reli|depend|count)/,
    );
    expect(page).toMatch(/account name/);
  });

  it('documents sorting of the universe list in addition to filtering', () => {
    const page = readUniverseDoc().toLowerCase();
    // Filtering is already documented; sorting must be covered too.
    expect(page).toMatch(/filter/);
    expect(page).toMatch(/sort/);
  });
});
