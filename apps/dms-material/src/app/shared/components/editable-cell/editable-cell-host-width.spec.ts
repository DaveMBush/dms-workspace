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

// Brace-walking extractor: returns the body of the first top-level `:host`
// rule, or null when absent. Comments, strings, and `@use`/`@import` preludes
// are skipped, and the brace depth tracks nesting so a `:host` nested inside
// another at-rule (e.g. `@media`) is never mistaken for the top-level rule.
function extractTopLevelHostRule(scss: string): string | null {
  // Strip comments and @use/@import statements first: their quotes, braces,
  // and text would otherwise pollute both the string-skip and the selector
  // segmentation (e.g. `@use '../_flat-edit-field';` sits between the file
  // start and the first `:host {`).
  const cleaned = scss
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/@(?:use|import)\s+[^;]+;/g, ' ');
  let depth = 0;
  let hostBrace = -1; // index of the matched rule's '{', -1 until matched
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < cleaned.length && cleaned[i] !== quote) {
        if (cleaned[i] === '\\') {
          i += 1;
        }
        i++;
      }
      continue;
    }
    if (ch === '{') {
      if (depth === 0 && hostBrace === -1) {
        // The selector is the text between the previous top-level '}' (or the
        // file start) and this one; it must be exactly ':host'.
        const selectorStart = cleaned.lastIndexOf('}', i);
        const selector = cleaned.slice(selectorStart + 1, i).trim();
        if (selector === ':host') {
          hostBrace = i;
        }
      }
      depth++;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0 && hostBrace !== -1) {
        // Close of the matched top-level `:host` rule: return only its body
        // (returning the remainder of the file would leak later rules such as
        // `.edit-field { width: 100% }` into the numeric assertion).
        return cleaned.slice(hostBrace + 1, i).trim();
      }
      continue;
    }
  }
  return null;
}

describe('editable cell editor host width contract (SCSS source)', () => {
  // Subtask 1.3 (AC #4) - mutation-style self-check: the extractor must find a
  // declared width when one is present, so a silently broken parser cannot
  // produce a false pass on the real files.
  it('extractor finds width: 100% in a sample with one', () => {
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
  it('numeric editor :host declares width: 100%', () => {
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
  it('date editor :host declares width: 100%', () => {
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