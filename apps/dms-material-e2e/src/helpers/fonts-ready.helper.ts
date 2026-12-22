import { type Page } from 'playwright/test';

/**
 * Waits until all web fonts referenced by the page have finished loading.
 *
 * The app loads Material Icons (and Roboto) from the remote Google Fonts
 * stylesheet. Until the icon font is applied, an <mat-icon> ligature such as
 * "dark_mode" is not rendered as a glyph. axe-core's
 * `label-content-name-mismatch` rule uses a canvas-based ligature detector
 * (`_isIconLigature`) to decide whether a text node is an icon ligature that
 * should be ignored; before the font loads the detector cannot recognise the
 * ligature, so the raw ligature text counts as visible content and the rule
 * reports a false violation against the button's aria-label.
 *
 * Awaiting `document.fonts.ready` before running axe eliminates this load
 * race without weakening any assertion.
 *
 * `fonts.ready` alone is not sufficient: it also resolves when a font load
 * *fails*, and a failed load leaves axe's canvas detector falling back to a
 * generic font, which re-introduces the false violation. So explicitly load
 * the Material Icons family and throw if it did not resolve, failing the test
 * loudly on network problems instead of producing a flaky a11y verdict.
 */
export async function waitForFontsReady(page: Page): Promise<void> {
  await page.evaluate(async function waitForAllFonts(): Promise<void> {
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (!fonts) {
      return;
    }
    await fonts.ready;
    await fonts.load('30px "Material Icons"', 'dark_mode');
    if (!fonts.check('30px "Material Icons"')) {
      throw new Error(
        'Material Icons font did not load; axe ligature detection would be unreliable',
      );
    }
  });
}
