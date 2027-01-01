/* eslint-disable vitest/no-disabled-tests -- Story 42.1 red phase: these
 * it.skip markers are removed by Story 42.2's first task (AC #4). This
 * directive also exempts the file from the no-skipped-tests scanner
 * (src/no-skipped-tests.spec.ts), mirroring editable-cell-host-width.spec.ts
 * from Story 41.1. */
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Story 42.1 - numeric editor right-alignment contract, locked at the SCSS
// source level. The test environment (jsdom) has no layout engine, so rendered
// alignment cannot be measured in unit tests; source parsing is the established
// workaround (see editable-cell-host-width.spec.ts from Story 41.1 and
// base-table-numeric-alignment.spec.ts, which read SCSS source the same way).
//
// Today's source has NO `text-align` declaration in either SCSS file, so the
// numeric-editor alignment assertion below fails red by design. Story 42.2's
// implementation turns it green. Per AC #5, no assertion here touches rendered
// geometry or caret position (those proofs belong to Story 42.3's e2e).

const numericScss = readFileSync(
  path.join(__dirname, 'editable-cell.component.scss'),
  'utf-8',
);

const dateScss = readFileSync(
  path.join(
    __dirname,
    '..',
    'editable-date-cell',
    'editable-date-cell.component.scss',
  ),
  'utf-8',
);

// Strip comments and @use/@import statements first: their quotes, braces,
// and text would otherwise pollute both the string-skip and the rule
// segmentation (e.g. `@use '../_flat-edit-field';` sits between the file
// start and the first rule). Uses linear indexOf scanning: sonarjs rejects
// backtracking-prone regexes here, so no regex is used for comment or
// at-statement removal.

// Index of the next `/*` at or after `from`, or -1.
function indexOfBlockCommentStart(scss: string, from: number): number {
  for (let i = from; i < scss.length - 1; i++) {
    if (scss[i] === '/' && scss[i + 1] === '*') {
      return i;
    }
  }
  return -1;
}

function stripBlockComments(scss: string): string {
  let out = '';
  let i = 0;
  for (;;) {
    const start = indexOfBlockCommentStart(scss, i);
    if (start === -1) {
      return out + scss.slice(i);
    }
    const end = scss.indexOf('*/', start + 2);
    out += scss.slice(i, start);
    i = end === -1 ? scss.length : end + 2;
  }
}

// True when the identifier word starting right after `start` is `use` or
// `import` (an `@use`/`@import` prelude rather than another at-rule).
function isAtUseOrImport(src: string, start: number): boolean {
  const word = /^(?:use|import)/.exec(src.slice(start));
  if (word === null) {
    return false;
  }
  const next = src[start + word[0].length];
  return next === undefined || !/[A-Za-z-]/.test(next);
}

// Index just past the ';' ending an `@use`/`@import` statement at or after
// `from`, or -1 when the remainder has no such statement. Other at-rules
// (e.g. `@media`) are deliberately ignored: they keep their braces.
function indexAtStatementEnd(src: string, from: number): number {
  for (let i = from; i < src.length; i++) {
    if (src[i] !== '@' || !isAtUseOrImport(src, i + 1)) {
      continue;
    }
    const semicolon = src.indexOf(';', i);
    return semicolon === -1 ? src.length : semicolon + 1;
  }
  return -1;
}

// Index just past a `//` line comment at or after `from`, or -1.
function indexPastLineComment(src: string, from: number): number {
  for (let i = from; i < src.length - 1; i++) {
    if (src[i] !== '/' || src[i + 1] !== '/') {
      continue;
    }
    const newline = src.indexOf('\n', i + 2);
    return newline === -1 ? src.length : newline;
  }
  return -1;
}

function stripNonStructural(scss: string): string {
  let out = '';
  let i = 0;
  const src = stripBlockComments(scss);
  while (i < src.length) {
    const ch = src[i];
    const lineCommentEnd =
      ch === '/' && src[i + 1] === '/' ? indexPastLineComment(src, i) : -1;
    const atEnd = ch === '@' ? indexAtStatementEnd(src, i) : -1;
    if (lineCommentEnd !== -1) {
      out += ' ';
      i = lineCommentEnd;
    } else if (atEnd !== -1) {
      out += ' ';
      i = atEnd;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

// Index just past a string literal starting at `start` (a quote character);
// handles backslash escapes, and treats an unterminated string as running to
// the end of the input.
function indexPastString(text: string, start: number): number {
  const quote = text[start];
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
    } else if (text[i] === quote) {
      return i + 1;
    }
  }
  return text.length;
}

// Index of the brace matching the '{' at `open`, or -1 when unbalanced.
function indexMatchingBrace(text: string, open: number): number {
  let depth = 0;
  let i = open;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      i = indexPastString(text, i);
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}' && --depth === 0) {
      return i;
    }
    i++;
  }
  return -1;
}

// One selector -> rule body pair. Nested rules inside a block keep their own
// braces, but the walker below consumes them into the parent's body, so their
// declarations remain searchable in the parent's body text.
interface ScssRule {
  selector: string;
  body: string;
}

// Brace-walking extractor: returns every rule in the file as
// { selector, body } pairs. Each '{' is stepped over as a unit via
// indexMatchingBrace, so only top-level positions become rule starts;
// comments, strings, and `@use`/`@import` preludes are stripped first.
function extractScssRules(scss: string): ScssRule[] {
  const cleaned = stripNonStructural(scss);
  const rules: ScssRule[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const brace = cleaned.indexOf('{', i);
    if (brace === -1) {
      break;
    }
    const closeBrace = indexMatchingBrace(cleaned, brace);
    if (closeBrace === -1) {
      break;
    }
    const selector = cleaned
      .slice(cleaned.lastIndexOf('}', brace - 1) + 1, brace)
      .trim();
    rules.push({
      selector,
      body: cleaned.slice(brace + 1, closeBrace).trim(),
    });
    i = closeBrace + 1;
  }
  return rules;
}

// True when a rule's selector is part of the numeric editor's edit-input
// chain: the host, the form field wrapper, the container, or a ::ng-deep
// input rule aimed at the edit input.
function isEditInputChainRule(selector: string): boolean {
  return /(?:^|,)\s*(?::host|\.edit-field|\.edit-container)(?:\s+::ng-deep\b[^,]*)?(?:,|$)/.test(
    selector,
  );
}

// True when the rule body declares `text-align: right` (linear scan, no
// backtracking-prone regex on untrusted text). `\b` also accepts trailing
// `!important` and a semicolon-less final declaration.
function declaresTextAlignRight(body: string): boolean {
  return /text-align\s*:\s*right\b/.test(body);
}

// Reports whether any edit-input-chain rule in the file right-aligns.
function editChainRightAligns(scss: string): boolean {
  return extractScssRules(scss)
    .filter((rule) => isEditInputChainRule(rule.selector))
    .some((rule) => declaresTextAlignRight(rule.body));
}

// All tests below are marked it.skip() per the red-phase TDD convention
// (Story 42.1 AC #4) so CI stays green; the numeric-editor alignment test
// fails red by design until the fix lands. Story 42.2 removes these skips
// as its first task, then implements until green.
describe('numeric editor right-alignment contract (SCSS source)', () => {
  // Subtask 1.3 (AC #3) - mutation-style self-check: the extractor must find
  // a `text-align: right` declaration when one is present, so a silently
  // broken parser cannot produce a false pass on the real files.
  // Skipped per Story 42.1 AC #4; Story 42.2 removes the skips (first task).
  it.skip('extractor finds text-align: right in a sample that has one', () => {
    const sample = [
      '@use "../_flat-edit-field";',
      '',
      ':host {',
      '  min-width: 0;',
      '}',
      '',
      '.edit-field {',
      '  width: 100%;',
      '  text-align: right;',
      '}',
      '',
      '.edit-field ::ng-deep .mat-mdc-form-field-infix {',
      '  text-align: right;',
      '}',
      '',
      '.other { color: red; }',
    ].join('\n');
    expect(editChainRightAligns(sample)).toBe(true);
    // Guard the negative direction too: a sample WITHOUT the declaration
    // must not be reported as right-aligned.
    const withoutAlign = sample.split('  text-align: right;\n').join('');
    expect(editChainRightAligns(withoutAlign)).toBe(false);
  });

  // AC #1 - the numeric editor's edit-input chain must resolve to right
  // alignment. Currently FALSE (no text-align declaration anywhere in the
  // file): this red failure is the expected state for Story 42.1.
  // Skipped per Story 42.1 AC #4; Story 42.2 removes the skips (first task).
  it.skip('numeric editor edit-input chain declares text-align: right', () => {
    const chainRules = extractScssRules(numericScss).filter((rule) =>
      isEditInputChainRule(rule.selector),
    );
    expect(
      chainRules.length,
      'expected :host/.edit-field/.edit-container rules in editable-cell.component.scss',
    ).toBeGreaterThan(0);
    expect(
      editChainRightAligns(numericScss),
      'numeric editor edit-input chain must declare text-align: right',
    ).toBe(true);
  });

  // AC #2 - regression lock: the date editor's edit input must NOT be
  // right-aligned (dates stay left-aligned per Epic 40's shipped
  // appearance). Currently true.
  // Skipped per Story 42.1 AC #4; Story 42.2 removes the skips (first task).
  it.skip('date editor edit-input chain does not declare text-align: right', () => {
    const chainRules = extractScssRules(dateScss).filter((rule) =>
      isEditInputChainRule(rule.selector),
    );
    expect(
      chainRules.length,
      'expected :host/.edit-field rules in editable-date-cell.component.scss',
    ).toBeGreaterThan(0);
    expect(
      editChainRightAligns(dateScss),
      'date editor edit input must keep left alignment (no text-align: right)',
    ).toBe(false);
  });
});
