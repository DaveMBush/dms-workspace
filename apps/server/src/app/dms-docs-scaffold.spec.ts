/**
 * Epic 27 / Story 27.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 27.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (no apps/dms-docs/ scaffold exists yet); then
 *   2. Create the VitePress docs scaffold until every assertion passes:
 *        - apps/dms-docs/vitepress.config.ts with base '/dms-workspace/' and a
 *          sidebar linking every page;
 *        - non-empty page files under apps/dms-docs/docs/ (index plus the
 *          feature pages);
 *
 * Story 33.4 re-scoped this contract from eleven pages to ten: the
 * Profile Settings page was deleted and its sidebar entry removed when the
 * profile panel and user menu were removed from the app (Epic 33), so the
 * page list below no longer includes profile-settings.md. Do NOT re-add it.
 *        - apps/dms-docs/project.json (name 'dms-docs', build target);
 *        - vitepress declared as a root-hoisted devDependency;
 *        - .github/workflows/deploy-docs.yml (push to main, VitePress build,
 *          actions/deploy-pages).
 *
 * Every red-phase assertion below is marked `it.skip` per Story 27.1 AC #6 so
 * the server Vitest suite stays green BEFORE Story 27.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic.
 */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const vitepressConfigPath = repoRoot('apps/dms-docs/vitepress.config.ts');
const projectJsonPath = repoRoot('apps/dms-docs/project.json');
const rootPackageJsonPath = repoRoot('package.json');
const deployWorkflowPath = repoRoot('.github/workflows/deploy-docs.yml');

/** The ten docs pages: index plus the nine feature pages. */
const pageFiles = [
  'index.md',
  'getting-started.md',
  'accounts.md',
  'positions.md',
  'sold-positions.md',
  'deposits.md',
  'universe.md',
  'screener.md',
  'summary.md',
  'import.md',
] as const;

function readVitepressConfig(): string {
  return readFileSync(vitepressConfigPath, 'utf-8');
}

describe('dms-docs VitePress scaffold (Story 27.1 red-phase)', () => {
  it('vitepress.config.ts sets base to /dms-workspace/', () => {
    // GitHub Pages serves this repo at /dms-workspace/ (repo name), so the
    // VitePress base must be exactly that string.
    expect(readVitepressConfig()).toContain("'/dms-workspace/'");
  });

  it('all page files exist and are non-empty', () => {
    for (const file of pageFiles) {
      const content = readFileSync(
        repoRoot('apps/dms-docs/docs', file),
        'utf-8',
      );
      expect(
        content.length,
        `expected ${file} to be non-empty`,
      ).toBeGreaterThan(0);
    }
  });

  it('sidebar links every feature page plus index', () => {
    const config = readVitepressConfig();
    for (const file of pageFiles) {
      // Substring match on each slug — locks in that the sidebar references
      // every page without pinning exact wording.
      expect(config, `expected sidebar to link ${file}`).toContain(file);
    }
  });

  it('root package.json lists vitepress under devDependencies', () => {
    const pkg = JSON.parse(readFileSync(rootPackageJsonPath, 'utf-8')) as {
      devDependencies?: Record<string, string>;
    };
    expect(pkg.devDependencies).toBeDefined();
    expect(Object.keys(pkg.devDependencies ?? {})).toContain('vitepress');
  });

  it('apps/dms-docs/project.json exists with name dms-docs and a build target', () => {
    const project = JSON.parse(readFileSync(projectJsonPath, 'utf-8')) as {
      name?: string;
      targets?: Record<string, unknown>;
    };
    expect(project.name).toBe('dms-docs');
    expect(Object.keys(project.targets ?? {})).toContain('build');
  });

  it('deploy-docs.yml triggers on push to main, builds VitePress, and uses actions/deploy-pages', () => {
    const workflow = readFileSync(deployWorkflowPath, 'utf-8');
    // Push trigger scoped to the main branch.
    expect(workflow).toContain('push:');
    expect(workflow).toMatch(/main/);
    // Runs a VitePress build (e.g. `pnpm docs:build` / `vitepress build`).
    expect(workflow.toLowerCase()).toMatch(/vitepress|docs.*build|build.*docs/);
    // Deploys via the GitHub Pages action.
    expect(workflow).toContain('actions/deploy-pages');
  });
});
