// Story 26.1 red-phase tests: assert that `.github/instructions/review-story.md`
// carries the integrated review-standards content (reference to code-review.md,
// the Critical/Important severity taxonomy, condensed standards checklists, and
// the epics-2026-11-13 quality aspects). All tests are `it.skip` until Story
// 26.2 performs the documentation edit — red-phase by skip, not by failure.

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to the instruction file under test. */
const reviewStoryPath = resolvePath(
  __dirname,
  '../../../..',
  '.github/instructions/review-story.md',
);

function readReviewStory(): string {
  return readFileSync(reviewStoryPath, 'utf-8');
}

describe('review-story.md standards integration (Story 26.1)', () => {
  it.skip('references code-review.md', () => {
    expect(readReviewStory()).toMatch(/code-review\.md/i);
  });

  it.skip('names both Critical and Important severity levels', () => {
    const content = readReviewStory();
    expect(content).toMatch(/critical/i);
    expect(content).toMatch(/important/i);
  });

  it.skip('covers the security, testing, architecture/design, and documentation checklists', () => {
    const content = readReviewStory().toLowerCase();
    // One keyword per checklist; architecture/design accepts either word.
    expect(content).toContain('security');
    expect(content).toContain('testing');
    expect(
      content.includes('architecture') || content.includes('design'),
    ).toBe(true);
    expect(content).toContain('documentation');
  });

  it.skip('names the epics-2026-11-13 review aspects', () => {
    const content = readReviewStory().toLowerCase();
    // One keyword per aspect; "error" is a deliberate loose match for
    // error-handling uniformity (e.g. "error handling", "error-handling").
    expect(content).toContain('architectural');
    expect(content).toContain('domain modeling');
    expect(content).toMatch(/error[- ]?handl/i);
    expect(content).toContain('data integrity');
    expect(content).toContain('security posture');
    expect(content).toContain('test coverage');
    expect(content).toContain('dependency hygiene');
    expect(content).toContain('documentation freshness');
  });
});
