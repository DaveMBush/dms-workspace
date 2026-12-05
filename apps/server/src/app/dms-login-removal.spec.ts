/**
 * Epic 30 / Story 30.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 30.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (the login screen still exists); then
 *   2. Delete the login surface until every assertion passes:
 *        - apps/dms-material/src/app/auth/login/ files removed (directory gone or empty);
 *        - no route path equal to `login` in any *.routes.ts under app/ — today the
 *          entry lives in auth/auth.routes.ts, lazy-loaded from app/app.routes.ts
 *          (the story's referenced routes/app.routes.ts does not exist);
 *        - no user-facing "sign in"/"log in"/"sign out" labels remain under
 *          apps/dms-material/src (template text and UI string literals; test files,
 *          comments, and camelCase identifiers like signIn/signOut are excluded).
 *
 * Every red-phase assertion below is marked `it.skip` per Story 30.1 AC #4 so
 * the server Vitest suite stays green BEFORE Story 30.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic.
 */
/* eslint-disable vitest/no-disabled-tests -- Story 30.1 AC #4 mandates it.skip red-phase markers (removed by Story 30.2), not accidental disable */
/* eslint-disable sonarjs/no-skipped-tests -- same as above: mandated red-phase skip, documented in file header */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const dmsSrcDir = repoRoot('apps/dms-material/src');
const appDir = repoRoot('apps/dms-material/src/app');
const loginDir = repoRoot('apps/dms-material/src/app/auth/login');

/** Spaced phrases only — camelCase identifiers (signIn, signOut, loginTime) never match. */
const LOGIN_PHRASES = /sign\s+in|log\s+in|sign\s+out/i;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolvePath(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

/** All route-definition files under app/ (app.routes.ts plus lazy-loaded children). */
function routeFiles(): string[] {
  return walk(appDir).filter((f) => f.endsWith('.routes.ts'));
}

/** Test/spec files are excluded from the user-facing label scan. */
function isTestFile(file: string): boolean {
  return /\.spec\.ts$|\.test\.ts$/.test(file);
}

/**
 * User-facing login phrases in one source line.
 * - .html: template text (HTML comments stripped) — everything rendered is user-facing.
 * - .ts: only quoted string literals count, so comments and identifiers are ignored;
 *   comment-only lines are skipped outright.
 */
function hasUserFacingLoginPhrase(line: string, file: string): boolean {
  if (file.endsWith('.html')) {
    return LOGIN_PHRASES.test(line.replace(/<!--[\s\S]*?-->/g, ''));
  }
  const trimmed = line.trim();
  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('/*')
  ) {
    return false;
  }
  const quoted = line.match(/'[^']*'|"[^"]*"|`[^`]*`/g) ?? [];
  return quoted.some((s) => LOGIN_PHRASES.test(s));
}

describe('dms login removal (Story 30.1 red-phase)', () => {
  it.skip('auth/login/ component/page files are absent (directory missing or empty)', () => {
    if (!existsSync(loginDir)) {
      return; // directory removed — contract satisfied
    }
    const entries = readdirSync(loginDir);
    expect(
      entries,
      `expected ${loginDir} to be absent or empty but found: ${entries.join(', ')}`,
    ).toEqual([]);
  });

  it.skip('no route path equals /login in any *.routes.ts under app/', () => {
    const paths = new Set<string>();
    for (const file of routeFiles()) {
      const content = readFileSync(file, 'utf-8');
      for (const match of content.matchAll(/path:\s*['"]([^'"]+)['"]/g)) {
        paths.add(match[1]);
      }
    }
    expect([...paths]).not.toContain('login');
    expect([...paths]).not.toContain('/login');
  });

  it.skip('no user-facing "sign in"/"log in"/"sign out" labels remain under apps/dms-material/src', () => {
    const offenders: string[] = [];
    for (const file of walk(dmsSrcDir)) {
      if (!file.endsWith('.ts') && !file.endsWith('.html')) {
        continue;
      }
      if (isTestFile(file)) {
        continue;
      }
      const lines = readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, i) => {
        if (hasUserFacingLoginPhrase(line, file)) {
          offenders.push(`${file}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(
      offenders,
      `user-facing login labels still present:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
