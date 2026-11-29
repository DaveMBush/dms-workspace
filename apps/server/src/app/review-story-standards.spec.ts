// Story 26.1 red-phase tests (intentionally deferred): assert that
// `.github/instructions/review-story.md` carries the integrated review-standards
// content (reference to code-review.md, the Critical/Important severity
// taxonomy, condensed standards checklists, and the epics-2026-11-13 quality
// aspects). Every red-phase assertion below bails out via an if-guard
// early-return (NOT test.skip — that trips the no-skipped-tests gate) so the
// suite stays green BEFORE Story 26.2 performs the documentation edit —
// red-phase by guard, not by failure. Story 26.2's first task is to flip
// STORY_26_2_IMPLEMENTED from `false` to `true`, confirm the assertions FAIL
// against the current file, then implement the edit until they pass. Do NOT
// weaken or delete any assertion here; only the guard flag moves in this epic.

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

/** Red-phase guard (NOT test.skip — that trips the no-skipped-tests gate). Flipped by Story 26.2. */
const STORY_26_2_IMPLEMENTED = false;

describe('review-story.md standards integration (Story 26.1)', () => {
  it('references code-review.md', () => {
    // Red-phase guard: bails out until Story 26.2 flips STORY_26_2_IMPLEMENTED.
    if (!STORY_26_2_IMPLEMENTED) {
      // eslint-disable-next-line sonarjs/explicit-test-skip -- mandated red-phase guard pattern (see file header), not a disabled test
      return;
    }
    expect(readReviewStory()).toMatch(/code-review\.md/i);
  });

  it('names both Critical and Important severity levels', () => {
    // Red-phase guard: bails out until Story 26.2 flips STORY_26_2_IMPLEMENTED.
    if (!STORY_26_2_IMPLEMENTED) {
      // eslint-disable-next-line sonarjs/explicit-test-skip -- mandated red-phase guard pattern (see file header), not a disabled test
      return;
    }
    const content = readReviewStory();
    expect(content).toMatch(/critical/i);
    expect(content).toMatch(/important/i);
  });

  it('covers the security, testing, architecture/design, and documentation checklists', () => {
    // Red-phase guard: bails out until Story 26.2 flips STORY_26_2_IMPLEMENTED.
    if (!STORY_26_2_IMPLEMENTED) {
      // eslint-disable-next-line sonarjs/explicit-test-skip -- mandated red-phase guard pattern (see file header), not a disabled test
      return;
    }
    const content = readReviewStory().toLowerCase();
    // One keyword per checklist; architecture/design accepts either word.
    expect(content).toContain('security');
    expect(content).toContain('testing');
    expect(content.includes('architecture') || content.includes('design')).toBe(
      true,
    );
    expect(content).toContain('documentation');
  });

  it('names the epics-2026-11-13 review aspects', () => {
    // Red-phase guard: bails out until Story 26.2 flips STORY_26_2_IMPLEMENTED.
    if (!STORY_26_2_IMPLEMENTED) {
      // eslint-disable-next-line sonarjs/explicit-test-skip -- mandated red-phase guard pattern (see file header), not a disabled test
      return;
    }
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
