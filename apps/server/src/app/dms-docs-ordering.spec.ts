/**
 * Epic 28 / Story 28.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 28.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (the docs sidebar and Home quick links are ordered
 *      incorrectly on purpose — Screener/Universe appear after Accounts); then
 *   2. Reorder `apps/dms-docs/vitepress.config.ts` (`themeConfig.sidebar`) and
 *      the Quick-links table in `apps/dms-docs/docs/index.md` until every
 *      assertion passes, locking the feature-required section order against
 *      future drift.
 *
 * Every red-phase assertion below is marked `it.skip` per Story 28.1 AC #4 so
 * the server Vitest suite stays green BEFORE Story 28.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic. No production code or docs files are
 * touched in Story 28.1 — test scaffold only.
 */

/* eslint-disable vitest/no-disabled-tests -- red-phase scaffold (Story 28.1): every assertion is intentionally `it.skip` until Story 28.2 reorders the docs; mandated by AC #4, not an accidental skip. */
/* eslint-disable sonarjs/no-skipped-tests -- same as above: mandated it.skip for red-phase TDD, exempted from the no-skipped-tests gate via the // @atdd marker in the header. */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const vitepressConfigPath = repoRoot('apps/dms-docs/vitepress.config.ts');
const indexMdPath = repoRoot('apps/dms-docs/docs/index.md');

/**
 * The eleven docs sections as stable slugs (link identifiers), in the
 * feature-required order. `home` is the landing page; it appears only in the
 * sidebar, never as a quick link on itself.
 */
const elevenSections = [
  'home',
  'getting-started',
  'screener',
  'universe',
  'accounts',
  'positions', // Open Positions
  'sold-positions',
  'deposits', // Dividend Deposits
  'summary', // Dashboard & Summary
  'profile-settings',
  'import',
] as const;

/**
 * AC #1: the non-Home sidebar tail, in feature-required order. Home is first
 * and excluded from this compared tail (per Story 28.1 AC #1). The tail
 * includes Getting Started — the story's eleven-section list, target-order
 * note, and Story 28.2's acceptance criteria all place it second overall;
 * AC #1's abbreviated list omitted it in error.
 */
const expectedSidebarTail = [
  'getting-started',
  'screener',
  'universe',
  'accounts',
  'positions',
  'sold-positions',
  'deposits',
  'summary',
  'profile-settings',
  'import',
] as const;

/** AC #2: the Home Quick-links order (all ten non-Home sections). */
const expectedQuickLinks = [
  'getting-started',
  'screener',
  'universe',
  'accounts',
  'positions',
  'sold-positions',
  'deposits',
  'summary',
  'profile-settings',
  'import',
] as const;

/** Normalize a VitePress sidebar link (`/screener/`, `/`) to its slug. */
function normalizeSidebarLink(link: string): string {
  if (link === '/') {
    return 'home';
  }
  return link.replace(/^\//, '').replace(/\/$/, '');
}

/** Extract the ordered sidebar slugs from the config source (in file order). */
function extractSidebarSlugs(configSource: string): string[] {
  const slugs: string[] = [];
  const re = /link:\s*'([^']+)'/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(configSource)) !== null) {
    slugs.push(normalizeSidebarLink(match[1]));
  }
  return slugs;
}

/** Extract the ordered Quick-links slugs from index.md (in table order). */
function extractQuickLinkSlugs(markdown: string): string[] {
  const start = markdown.indexOf('## Quick links');
  if (start === -1) {
    return [];
  }
  const rest = markdown.slice(start);
  // Stop at the next top-level section heading after the Quick-links block.
  const nextHeading = rest.indexOf('\n## ', 1);
  const block = nextHeading === -1 ? rest : rest.slice(0, nextHeading);

  const slugs: string[] = [];
  // Match `](target)` — only markdown links contain that sequence in this block.
  const re = /\]\(([^)]*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(block)) !== null) {
    // Normalize `./screener.md` -> `screener`, `/screener/` -> `screener`.
    slugs.push(
      match[1]
        .trim()
        .replace(/^\.\//, '')
        .replace(/\.md$/, '')
        .replace(/^\//, '')
        .replace(/\/$/, ''),
    );
  }
  return slugs;
}

describe('dms-docs sidebar + Home quick-link ordering (Story 28.1 red-phase)', () => {
  it.skip('sidebar lists Home first, then the feature-required tail in exact order', () => {
    const config = readFileSync(vitepressConfigPath, 'utf-8');
    const links = extractSidebarSlugs(config);

    // Home is the first sidebar entry.
    expect(links[0]).toBe('home');
    // The remaining tail equals the feature-required order exactly (AC #1).
    expect(links.slice(1)).toEqual([...expectedSidebarTail]);
  });

  it.skip('Home Quick links list the ten sections in exact feature-required order', () => {
    const markdown = readFileSync(indexMdPath, 'utf-8');
    // The ordered quick-link slugs equal the target order exactly (AC #2).
    expect(extractQuickLinkSlugs(markdown)).toEqual([...expectedQuickLinks]);
  });

  it.skip('both files cover all eleven sections with no missing or duplicated entries', () => {
    const config = readFileSync(vitepressConfigPath, 'utf-8');
    const markdown = readFileSync(indexMdPath, 'utf-8');
    const sidebarLinks = extractSidebarSlugs(config);
    const quickLinks = extractQuickLinkSlugs(markdown);

    // No duplicated entries within each file's own link list.
    expect(new Set(sidebarLinks).size).toBe(sidebarLinks.length);
    expect(new Set(quickLinks).size).toBe(quickLinks.length);

    // Across both files, all eleven sections are present with none missing and
    // no extra (Home lives only in the sidebar; Getting Started appears via the
    // quick links; the other nine appear in both — so we compare the union as a
    // set against the full eleven-section list).
    const union = new Set([...sidebarLinks, ...quickLinks]);
    expect(union.size).toBe(elevenSections.length);
    for (const section of elevenSections) {
      expect(union.has(section)).toBe(true);
    }
  });
});
