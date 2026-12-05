import { CanActivateFn } from '@angular/router';

/**
 * Authentication guard for local access.
 *
 * DMS supports local access only — there is no login screen to redirect to,
 * so this guard always allows activation and protected routes are reachable
 * without an auth gate.
 */
// eslint-disable-next-line @smarttools/no-anonymous-functions -- Arrow function required for Angular guard definition
export const authGuard: CanActivateFn = () => true;
