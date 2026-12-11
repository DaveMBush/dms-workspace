/**
 * Epic 32 / Story 32.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 32.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (apps/dms-docs/docs/deposits.md still reads
 *      "— dividends, interest, return of capital, and so on."); then
 *   2. Edit the Dividend Deposits definition until every assertion passes:
 *        - the full sentence "Dividend Deposits records the income you've
 *          actually received in an account — dividends. Or cash you deposit.
 *          It does not track expected or pending deposits. It also does not
 *          differentiate between types of dividends." is present (the docs
 *          bold prefix `**Dividend Deposits**` makes a substring match on
 *          the sentence after the bold prefix sufficient);
 *        - the old phrasing "dividends, interest, return of capital, and so
 *          on" is gone.
 *
 * Every red-phase assertion below is marked `it.skip` per Story 32.1 AC #3 so
 * the server Vitest suite stays green BEFORE Story 32.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic.
 */
/* eslint-disable sonarjs/no-skipped-tests, vitest/no-disabled-tests -- Red-phase TDD scaffold: Story 32.1 AC #3 mandates `it.skip` so the server Vitest suite stays green BEFORE Story 32.2 exists; this file-level marker is the repo's documented deferred-skip convention honored by scripts/check-no-skipped-tests.sh and apps/dms-material/src/no-skipped-tests.spec.ts. Do NOT remove the skips — only Story 32.2 unskips them. */
import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const depositsDocPath = repoRoot('apps/dms-docs/docs/deposits.md');

/** The new definition sentence Story 32.2 must introduce (em dash U+2014).
 *  The doc keeps the leading bold `**Dividend Deposits**`, so the match target
 *  is the sentence AFTER that bold prefix (the "Dividend Deposits" words are
 *  not a contiguous plain-text substring because of the `**` markup). */
const newSentence =
  "records the income you've actually received in an account — dividends. Or cash you deposit. It does not track expected or pending deposits. It also does not differentiate between types of dividends.";

/** The old phrasing listing interest and return of capital that must disappear in Story 32.2. */
const oldPhrasing = 'dividends, interest, return of capital, and so on';

describe('dms-docs Dividend Deposits definition wording (Story 32.1 red-phase)', () => {
  it.skip('deposits.md contains the full new definition sentence', () => {
    const content = readFileSync(depositsDocPath, 'utf-8');
    expect(content).toContain(newSentence);
  });

  it.skip('deposits.md no longer contains the old phrasing', () => {
    const content = readFileSync(depositsDocPath, 'utf-8');
    expect(content).not.toContain(oldPhrasing);
  });
});