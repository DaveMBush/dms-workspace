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

// Allow-list for case (e), re-scoped by Story 33.2 per its Dev Notes: these
// are the ONLY files whose email/username/password hits survive. Every hit is
// Cognito/OIDC auth-protocol plumbing preserved by AD-5 (auth.service, guards,
// interceptors, session-* services, secure-cookie.service must stay): token
// payload fields, credential shapes, JWT claims, Cognito error codes, session
// field names, or interceptor URL matching. The user-facing profile panel and
// login surface are gone; these identifiers are protocol-level and cannot be
// renamed without breaking Amplify integration or exact-string test assertions.
//   - auth/auth.service.spec.ts: Cognito scopes ['openid', 'email', 'profile']
//     plus credential fixtures (auth plumbing, not the profile panel).
//   - auth/interceptors/performance.interceptor.spec.ts: /api/auth/profile URL
//     and a username fixture (interceptor plumbing).
//   - auth/auth.service.ts: signIn/performAuthentication credential params and
//     the Cognito OIDC claim mapping (username/email) from amplify user.
//   - auth/auth.types.ts: AuthUser/SignInRequest/JWT-payload shapes carrying
//     Cognito's username/email claims, plus Cognito error-code names.
//   - auth/base-auth-service.abstract.ts: signIn/signUp credential signatures
//     and extractCredentials returning Cognito's username/password shape.
//   - auth/base-auth.interface.ts: signIn(email, password)/signUp contract
//     signatures (auth boundary preserved by AD-5).
//   - auth/interceptors/auth.interceptor.ts: /forgot-password and
//     /reset-password URL matching (Cognito endpoint allow-list, protocol).
//   - auth/mock-auth.service.ts: local-dev mock credentials and mock JWT
//     payload claims (email/username) mirroring the Cognito payload shape.
//   - auth/services/session-manager.service.ts: session event data field
//     named after the profile username (session plumbing).
//   - auth/services/session-manager.service.spec.ts: startSession fixtures
//     carrying the Cognito username/email fields (session plumbing test).
//   - auth/services/user-state.service.ts: SessionProfile.username/.email
//     fields parsed from Cognito session storage (session state plumbing).
//   - auth/services/user-state.service.spec.ts: SessionProfile fixtures with
//     Cognito username/email fields (session state plumbing test).
//   - auth/utils/amplify-user-mapper.function.ts: maps Amplify/Cognito user
//     loginId/username to the AuthUser shape (pure Cognito protocol mapping).
//   - auth/utils/auth-error-handler.function.ts: Cognito error-code to message
//     mapping; the exact strings are asserted by auth.service.spec.ts and are
//     user-facing Cognito responses, not the profile panel.
const loginTermAllowList = new Set<string>([
  join(appDir, 'auth', 'auth.service.spec.ts'),
  join(appDir, 'auth', 'interceptors', 'performance.interceptor.spec.ts'),
  join(appDir, 'auth', 'auth.service.ts'),
  join(appDir, 'auth', 'auth.types.ts'),
  join(appDir, 'auth', 'base-auth-service.abstract.ts'),
  join(appDir, 'auth', 'base-auth.interface.ts'),
  join(appDir, 'auth', 'interceptors', 'auth.interceptor.ts'),
  join(appDir, 'auth', 'mock-auth.service.ts'),
  join(appDir, 'auth', 'services', 'session-manager.service.ts'),
  join(appDir, 'auth', 'services', 'session-manager.service.spec.ts'),
  join(appDir, 'auth', 'services', 'user-state.service.ts'),
  join(appDir, 'auth', 'services', 'user-state.service.spec.ts'),
  join(appDir, 'auth', 'utils', 'amplify-user-mapper.function.ts'),
  join(appDir, 'auth', 'utils', 'auth-error-handler.function.ts'),
]);

describe('profile panel removal (Story 33.1 red-phase scaffold)', () => {
  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it('case (a): auth/profile directory no longer exists on disk', () => {
    expect(existsSync(join(appDir, 'auth', 'profile'))).toBe(false);
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it("case (b): app.routes.ts has no 'profile' route and no auth/profile import", () => {
    const source = readFileSync(appRoutesPath, 'utf-8');
    expect(/path:\s*'profile'/.test(source)).toBe(false);
    expect(source).not.toContain('auth/profile');
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it('case (c): shell.html has no account_circle icon and no Profile menu link', () => {
    const html = readFileSync(shellHtmlPath, 'utf-8');
    expect(html).not.toContain('account_circle');
    expect(html).not.toContain('routerLink="/profile"');
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it('case (d): no source file references ProfileService/MockProfileService/UserProfile', () => {
    const pattern = /ProfileService|MockProfileService|UserProfile/;
    const hits = walkSourceFiles(appDir)
      .filter((file) => pattern.test(readFileSync(file, 'utf-8')))
      .map((file) => file.replace(/\\/g, '/'));
    expect(hits).toEqual([]);
  });

  // Red-phase scaffold (Story 33.1) — Story 33.2 removes the skips.
  it('case (e): no source file outside the allow-list references login information (password/email/username)', () => {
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
