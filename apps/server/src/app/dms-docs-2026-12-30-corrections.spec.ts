/* eslint-disable vitest/no-disabled-tests -- Story 43.1 red phase: these
 * it.skip markers are removed by Story 43.2's first task (AC #4). */
/**
 * Epic 43 / Story 43.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * Executable contract for the 2026-12-30 documentation corrections to
 * `apps/dms-docs/docs/screener.md` and `apps/dms-docs/docs/universe.md`.
 * Story 43.2 must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current (incorrect) docs wording; then
 *   2. Edit the two pages until every assertion passes.
 *
 * Every assertion is marked `it.skip` per Story 43.1 AC #4 so the server
 * Vitest suite stays green while the current wording is in place — red-phase
 * by skip, not by failure (the // @atdd marker exempts this file from the
 * no-skipped-tests gate). Do NOT weaken or delete any assertion; only the
 * skip markers move.
 *
 * Style mirrors `dms-docs-universe.spec.ts` (Story 31.1): plain file-read
 * substring/keyword assertions, no Angular/DOM.
 */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

function readDoc(relPath: string): string {
  return readFileSync(repoRoot(relPath), 'utf-8');
}

/** Text of the section starting at `heading`, up to the next heading line. */
function sectionOf(doc: string, heading: string): string {
  const lines = doc.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start === -1) {
    throw new Error(`heading not found in doc: "${heading}"`);
  }
  const end = lines.findIndex((l, i) => i > start && /^#{1,6}\s/.test(l));
  return lines.slice(start, end === -1 ? lines.length : end).join('\n');
}

/** First-column labels of the `## Columns` table, in document order. */
function columnTableLabels(doc: string): string[] {
  const lines = doc.split('\n');
  const start = lines.findIndex((l) => l.trim() === '## Columns');
  if (start === -1) {
    throw new Error('no "## Columns" heading found in doc');
  }
  const labels: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^#{1,6}\s/.test(line)) {
      break; // next section starts
    }
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      continue;
    }
    if (/^\|[\s:|-]+\|$/.test(trimmed)) {
      continue; // separator row
    }
    const firstCell = trimmed.slice(1).split('|')[0].trim();
    if (firstCell === '' || firstCell === 'Column') {
      continue; // header row
    }
    labels.push(firstCell);
  }
  return labels;
}

/** The fifteen Universe columns in on-screen order (2026-12-30 correction). */
const EXPECTED_COLUMNS = [
  'Vol',
  'SVol',
  'Symbol',
  'Risk Group',
  'Distribution',
  'Dist/Year',
  'Yield %',
  'Avg Purch Yield %',
  'Last Price',
  'Ex-Date',
  'Mst Rcnt Sll Dt',
  'Mst Rcnt Sell $',
  'Position',
  'Expired',
  'Actions',
];

describe('screener.md 2026-12-30 corrections (Story 43.1 red-phase)', () => {
  // Red-phase: Story 43.2 removes this skip.
  it.skip('states the risk-group filter row is ABOVE the column headers', () => {
    const section = sectionOf(
      readDoc('apps/dms-docs/docs/screener.md'),
      '## How to: Filter by risk group',
    );
    expect(section).not.toContain('under the column headers');
    expect(section).toMatch(/above[^.\n]{0,40}header/i);
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('mentions the refresh can take a long time to complete', () => {
    const section = sectionOf(
      readDoc('apps/dms-docs/docs/screener.md'),
      '## How to: Refresh the screener',
    );
    expect(section).toMatch(/long time|may take|can take|time to complete/i);
  });
});

describe('universe.md 2026-12-30 corrections (Story 43.1 red-phase)', () => {
  // Red-phase: Story 43.2 removes this skip.
  it.skip('lists all fifteen columns in on-screen order (incl. Expired and Actions)', () => {
    expect(
      columnTableLabels(readDoc('apps/dms-docs/docs/universe.md')),
    ).toEqual(EXPECTED_COLUMNS);
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('documents the Vol/SVol icons being displayed, not only tooltip labels', () => {
    const section = sectionOf(
      readDoc('apps/dms-docs/docs/universe.md'),
      '### Vol/SVol icon states',
    );
    // The icons themselves must be documented as rendered/displayed — a
    // tooltip-labels-only write-up does not satisfy the correction. Bounded,
    // same-sentence match in both directions (icon → verb, verb → icon);
    // tooltip-labels-only prose matches neither direction.
    expect(section).toMatch(
      /icons?[^.\n]{0,80}\b(display|render|show|appear)/i,
    );
    expect(section).toMatch(
      /\b(display|render|show|appear)[^.\n]{0,80}icons?/i,
    );
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('omits the incomplete "keep your universe fresh" bootstrap sentence', () => {
    const page = readDoc('apps/dms-docs/docs/universe.md');
    expect(page).not.toContain(
      'keep your universe fresh with Update Universe and Update Fields instead',
    );
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('uses the Trader+ Desktop wording in step 1 of Import Fidelity transactions', () => {
    // Strip bold markers so markdown emphasis does not affect the match.
    const page = readDoc('apps/dms-docs/docs/universe.md').replace(/\*\*/g, '');
    expect(page).toContain(
      'Export a transactions CSV from the Fidelity Trader+ Desktop application (not the web application).',
    );
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('states the filters are ABOVE the column headers', () => {
    const section = sectionOf(
      readDoc('apps/dms-docs/docs/universe.md'),
      '## How to: Filter the list',
    );
    expect(section).not.toContain('under the column headers');
    expect(section).toMatch(/above[^.\n]{0,40}header/i);
  });

  // Red-phase: Story 43.2 removes this skip.
  it.skip('mentions holding Shift while clicking a header for multi-column sorting', () => {
    const section = sectionOf(
      readDoc('apps/dms-docs/docs/universe.md'),
      '## How to: Sort the list',
    );
    expect(section).toMatch(/shift/i);
    expect(section).toMatch(/multi[- ]?column|multiple columns/i);
  });
});
