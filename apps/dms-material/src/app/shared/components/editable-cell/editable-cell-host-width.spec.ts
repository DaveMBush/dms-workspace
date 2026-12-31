/* eslint-disable vitest/no-disabled-tests -- Story 41.1 red phase: these
 * it.skip markers are removed by Story 41.2's first task (AC #5). This
 * directive also exempts the file from the no-skipped-tests scanner
 * (src/no-skipped-tests.spec.ts), mirroring profile-removal.spec.ts. */
import { readFileSync } from 'node:fs';
import path from 'node:path';

// TDD RED Phase: Story 41.1 - editor host width contract, locked at the SCSS
// source level. The test environment (jsdom) has no layout engine, so rendered
// widths cannot be measured in unit tests; source parsing is the established
// workaround (see base-table-numeric-alignment.spec.ts, which reads
// base-table.component.scss the same way).
//
// The numeric editor's `:host` currently declares only `min-width: 0`, so the
// width assertion below fails red today. Story 41.2 removes the `it.skip`
// markers added in Task 2, confirms this red, then Story 41.3/implementation
// adds `width: 100%` to the numeric editor's `:host` to turn it green.
// Per AC #6, no assertion here touches pixel widths or rendered geometry.
//
// Red-phase TDD convention: every test in this file is marked `it.skip` so CI
// stays green. Story 41.2's FIRST task removes all skips, confirms the red,
// then implements the fix.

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
// and text would otherwise pollute both the string-skip and the selector
// segmentation (e.g. `@use '../_flat-edit-field';` sits between the file
// start and the first `:host {`). Stripping uses linear indexOf scanning:
// sonarjs/super-linear-regex rejects backtracking-prone regexes here, so no
// regex is used for comment or at-statement removal.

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

// True when the text between the last '}' before `brace` (or the input start)
// and `brace` is exactly ':host'.
function isHostSelector(text: string, brace: number): boolean {
  const selectorStart = text.lastIndexOf('}', brace) + 1;
  return text.slice(selectorStart, brace).trim() === ':host';
}

// Index of the '{' of the first top-level `:host` rule, or -1 when absent.
// Each '{' encountered (nested selectors, at-rule blocks included) is stepped
// over as a unit via indexMatchingBrace, so only top-level positions are
// considered as candidates.
function indexFirstHostBrace(text: string): number {
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      i = indexPastString(text, i);
    } else if (ch === '{' && isHostSelector(text, i)) {
      return i;
    } else if (ch === '{') {
      i = indexMatchingBrace(text, i) + 1;
    } else {
      i++;
    }
  }
  return -1;
}

// Brace-walking extractor: returns the body of the first top-level `:host`
// rule, or null when absent. Comments, strings, and `@use`/`@import` preludes
// are skipped, and the brace depth tracks nesting so a `:host` nested inside
// another at-rule (e.g. `@media`) is never mistaken for the top-level rule.
function extractTopLevelHostRule(scss: string): string | null {
  const cleaned = stripNonStructural(scss);
  const hostBrace = indexFirstHostBrace(cleaned);
  if (hostBrace === -1) {
    return null;
  }
  // Return only the matched rule's body: the remainder of the file would leak
  // later rules such as `.edit-field { width: 100% }` into the assertion.
  const closeBrace = indexMatchingBrace(cleaned, hostBrace);
  return closeBrace === -1
    ? null
    : cleaned.slice(hostBrace + 1, closeBrace).trim();
}

describe('editable cell editor host width contract (SCSS source)', () => {
  // Subtask 1.3 (AC #4) - mutation-style self-check: the extractor must find a
  // declared width when one is present, so a silently broken parser cannot
  // produce a false pass on the real files.
  it.skip('extractor finds width: 100% in a sample with one', () => {
    const sample = [
      ':host {',
      '  min-width: 0;',
      '  width: 100%;',
      '}',
      '',
      '.other { width: 50%; }',
    ].join('\n');
    const body = extractTopLevelHostRule(sample);
    expect(body).not.toBeNull();
    expect(/width\s*:\s*100%/.test(body!)).toBe(true);
  });

  // AC #2 - the numeric editor's `:host` must declare `width: 100%`.
  // Currently FALSE (`:host` has only `min-width: 0`): this red failure is the
  // expected state for Story 41.1.
  it.skip('numeric editor :host declares width: 100%', () => {
    const body = extractTopLevelHostRule(numericScss);
    expect(
      body,
      'expected a top-level :host rule in editable-cell.component.scss',
    ).not.toBeNull();
    expect(
      body,
      'numeric editor :host must declare width: 100%',
    ).toMatch(/width\s*:\s*100%/);
  });

  // AC #3 - regression lock: the date editor's `:host` already declares
  // `width: 100%` and must keep doing so.
  it.skip('date editor :host declares width: 100%', () => {
    const body = extractTopLevelHostRule(dateScss);
    expect(
      body,
      'expected a top-level :host rule in editable-date-cell.component.scss',
    ).not.toBeNull();
    expect(
      body,
      'date editor :host must keep declaring width: 100%',
    ).toMatch(/width\s*:\s*100%/);
  });
});