/* eslint-disable vitest/no-disabled-tests -- Story 33.1 red-phase scaffold; Story 33.2 removes skips and this directive */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Story 33.1 — red-phase scaffold asserting the Profile panel is GONE.
//
// Red-phase by SKIP, not by failure: every case below is it.skip so the suite
// stays green before Story 33.2 removes the profile panel. Story 33.2's first
// task removes the skips, confirms red, then implements until green.
//
// This file intentionally carries it.skip markers; the
// vitest/no-disabled-tests directive above exempts it from ESLint and from the
// no-skipped-tests sentinel (src/no-skipped-tests.spec.ts), which honors files
// containing "eslint-disable ... vitest/no-disabled-tests".
//
// Standalone: reads the file system with node:fs relative to import.meta.dirname,
// same pattern as apps/dms-material/src/no-skipped-tests.spec.ts. No production
// code changed in this story.

const dirname = import.meta.dirname;
const appDir = dirname; // apps/dms-material/src/app
const appRoutesPath = join(appDir, 'app.routes.ts');
const shellHtmlPath = join(appDir, 'shell', 'shell.html');

// Case (d)/(e) walk: every *.ts / *.html file under src/app, excluding this spec.
function walkSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) {
      continue;
    }
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...walkSourceFiles(full));
    } else if (
      (entry.endsWith('.ts') || entry.endsWith('.html')) &&
      full !== join(appDir, 'profile-removal.spec.ts')
    ) {
      out.push(full);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}

// Allow-list for case (e) per the story Dev Notes: the only files whose
// email/username/password hits are currently tolerated are the Cognito/auth
// plumbing specs. Everything under auth/profile/ and every non-allow-listed
// hit is Story 33.2 removal work. After Story 33.2 the allow-list itself must
// be re-checked: if any hit remains here, Story 33.2 must remove it or the
// test must be re-scoped per Dev Notes.
//   - auth/auth.service.spec.ts: Cognito scopes ['openid', 'email', 'profile']
//     plus credential fixtures (auth plumbing, not the profile panel).
//   - auth/interceptors/performance.interceptor.spec.ts: /api/auth/profile URL
//     and a username fixture (interceptor plumbing).
const loginTermAllowList = new Set<string>([
  join(appDir, 'auth', 'auth.service.spec.ts'),
  join(appDir, 'auth', 'interceptors', 'performance.interceptor.spec.ts'),
]);

describe('profile panel removal (Story 33.1 red-phase scaffold)', () => {
  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it.skip('case (a): auth/profile directory no longer exists on disk', () => {
    expect(existsSync(join(appDir, 'auth', 'profile'))).toBe(false);
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it.skip("case (b): app.routes.ts has no 'profile' route and no auth/profile import", () => {
    const source = readFileSync(appRoutesPath, 'utf-8');
    expect(/path:\s*'profile'/.test(source)).toBe(false);
    expect(source).not.toContain('auth/profile');
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it.skip('case (c): shell.html has no account_circle icon and no Profile menu link', () => {
    const html = readFileSync(shellHtmlPath, 'utf-8');
    expect(html).not.toContain('account_circle');
    expect(html).not.toContain('routerLink="/profile"');
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it.skip('case (d): no source file references ProfileService/MockProfileService/UserProfile', () => {
    const pattern = /ProfileService|MockProfileService|UserProfile/;
    const hits = walkSourceFiles(appDir)
      .filter((file) => pattern.test(readFileSync(file, 'utf-8')))
      .map((file) => file.replace(/\\/g, '/'));
    expect(hits).toEqual([]);
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it.skip('case (e): no source file outside the allow-list references login information (password/email/username)', () => {
    const pattern = /password|email|username/;
    const hits = walkSourceFiles(appDir)
      .filter(
        (file) =>
          !loginTermAllowList.has(file) &&
          pattern.test(readFileSync(file, 'utf-8')),
      )
      .map((file) => file.replace(/\\/g, '/'));
    expect(hits).toEqual([]);
  });
});
