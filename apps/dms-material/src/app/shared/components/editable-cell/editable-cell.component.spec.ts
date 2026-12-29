// Explicit vitest imports are required here: with globals-only access, this
// project's vitest/analogjs setup silently drops `it.skip` tasks during
// collection ("No test found in suite" under direct runs, hidden by nx's
// passWithNoTests). Named imports make skipped tests collect and report.
/* eslint-disable sonarjs/no-identical-functions -- Story 38.1 Epic 38 block intentionally duplicates the Epic 37 editor helpers (native value setter / typeIntoEditor / openEditor) because that block must not be modified; Story 38.2 deletes the Epic 38 copies once the fix lands */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditableCellComponent } from './editable-cell.component';

describe('EditableCellComponent', () => {
  let component: EditableCellComponent;
  let fixture: ComponentFixture<EditableCellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditableCellComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditableCellComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('value', 100);
  });

  it('should display value in non-edit mode', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.display-value')).toBeTruthy();
  });

  it('should enter edit mode on click', () => {
    fixture.detectChanges();
    component.startEdit();
    expect(component.isEditing$()).toBe(true);
    fixture.detectChanges();
  });

  it('should show input in edit mode', () => {
    component.startEdit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
  });

  it('should save value on saveEdit', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange(200);
    component.saveEdit();
    expect(spy).toHaveBeenCalledWith(200);
  });

  it('should not emit if value unchanged', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.saveEdit();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should cancel edit without emitting', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange(200);
    component.cancelEdit();
    expect(spy).not.toHaveBeenCalled();
    expect(component.isEditing$()).toBe(false);
  });

  it('should format as currency when format is currency', () => {
    fixture.componentRef.setInput('format', 'currency');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('$');
  });

  it('should allow save after cancel without losing data', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');

    // First edit cycle - cancel
    component.startEdit();
    component.onValueChange(200);
    component.cancelEdit();
    expect(spy).not.toHaveBeenCalled();

    // Second edit cycle - save should work
    component.startEdit();
    component.onValueChange(300);
    component.saveEdit();
    expect(spy).toHaveBeenCalledWith(300);
    expect(component.isEditing$()).toBe(false);
  });

  it('should reject numeric string with trailing non-numeric characters', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('123abc');
    component.saveEdit();
    expect(spy).not.toHaveBeenCalled();
    expect(component.validationError$()).toBe('Please enter a valid number');
    expect(component.isEditing$()).toBe(true);
  });

  it('should reject numeric string with leading non-numeric characters', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('abc123');
    component.saveEdit();
    expect(spy).not.toHaveBeenCalled();
    expect(component.validationError$()).toBe('Please enter a valid number');
  });

  it('should reject empty or whitespace-only strings', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('   ');
    component.saveEdit();
    expect(spy).not.toHaveBeenCalled();
    expect(component.validationError$()).toBe('Please enter a valid number');
  });

  it('should accept valid numeric string with surrounding whitespace', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('  250  ');
    component.saveEdit();
    expect(spy).toHaveBeenCalledWith(250);
    expect(component.validationError$()).toBe('');
  });

  it('should accept valid negative numbers', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('-50');
    component.saveEdit();
    expect(spy).toHaveBeenCalledWith(-50);
  });

  it('should accept valid decimal numbers', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onValueChange('123.456');
    component.saveEdit();
    expect(spy).toHaveBeenCalledWith(123.456);
  });

  describe('aria-label includes visible text (axe label-content-name-mismatch)', () => {
    it('includes formatted decimal text when testIdFieldName is set', () => {
      fixture.componentRef.setInput('testIdFieldName', 'distribution');
      fixture.componentRef.setInput('format', 'decimal');
      fixture.componentRef.setInput('decimalFormat', '1.4-4');
      fixture.componentRef.setInput('value', 2.5);
      fixture.detectChanges();
      expect(component.ariaLabel$()).toBe('Edit distribution 2.5000');
    });

    it('includes raw number text when no testIdFieldName', () => {
      fixture.componentRef.setInput('format', 'number');
      fixture.componentRef.setInput('value', 12);
      fixture.detectChanges();
      expect(component.ariaLabel$()).toBe('Click to edit 12');
    });

    it('includes currency formatted text when format is currency', () => {
      fixture.componentRef.setInput('testIdFieldName', 'last price');
      fixture.componentRef.setInput('format', 'currency');
      fixture.componentRef.setInput('value', 1234.5);
      fixture.detectChanges();
      expect(component.ariaLabel$()).toContain('$1,234.50');
    });

    it('renders aria-label containing the visible text on the display span', () => {
      fixture.componentRef.setInput('testIdFieldName', 'distribution');
      fixture.componentRef.setInput('format', 'decimal');
      fixture.componentRef.setInput('decimalFormat', '1.4-4');
      fixture.componentRef.setInput('value', 2.5);
      fixture.detectChanges();
      const span = fixture.nativeElement.querySelector('.display-value');
      const visibleText = span.textContent.trim();
      const accText = span.getAttribute('aria-label');
      expect(accText).toContain(visibleText);
    });
  });

  describe('max validation for distributions_per_year (Story 78.2)', () => {
    it('should accept 52 when max is 52 (weekly frequency)', () => {
      fixture.componentRef.setInput('max', 52);
      const spy = vi.spyOn(component.valueChange, 'emit');
      component.startEdit();
      component.onValueChange('52');
      component.saveEdit();
      expect(component.validationError$()).toBe('');
      expect(spy).toHaveBeenCalledWith(52);
    });

    it('should reject 53 when max is 52 (weekly frequency)', () => {
      fixture.componentRef.setInput('max', 52);
      const spy = vi.spyOn(component.valueChange, 'emit');
      component.startEdit();
      component.onValueChange('53');
      component.saveEdit();
      expect(component.validationError$()).toBe('Value must be at most 52');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should accept 12 when max is 12 (monthly frequency)', () => {
      fixture.componentRef.setInput('max', 12);
      const spy = vi.spyOn(component.valueChange, 'emit');
      component.startEdit();
      component.onValueChange('12');
      component.saveEdit();
      expect(component.validationError$()).toBe('');
      expect(spy).toHaveBeenCalledWith(12);
    });

    it('should reject 13 when max is 12 (monthly frequency)', () => {
      fixture.componentRef.setInput('max', 12);
      const spy = vi.spyOn(component.valueChange, 'emit');
      component.startEdit();
      component.onValueChange('13');
      component.saveEdit();
      expect(component.validationError$()).toBe('Value must be at most 12');
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('typing into the editor (real DOM events)', () => {
    it('click-to-edit opens the editor', () => {
      fixture.detectChanges();
      component.startEdit();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
    });

    it('typed text stays in the editor input after a real input event', () => {
      component.startEdit();
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;
      input.focus();
      input.value = '42';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      // Red today: [ngModel] binds one-way and never writes back to the DOM
      // element in the OnPush/zoneless setup.
      expect(input.value).toBe('42');
    });

    it('typing then pressing Enter emits valueChange with the parsed number', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      component.startEdit();
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;
      input.value = '250';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      expect(spy).toHaveBeenCalledWith(250);
    });
  });

  // Epic 37 red-phase contract tests (Story 37.1). These pin the "typed text
  // stays in the editor and commits on Enter / blur" behavior through real DOM
  // events. They are intentionally `it.skip` in the red phase; Story 37.2
  // un-skips them once the `[ngModel]` one-way write-back is replaced by the
  // `afterRenderEffect` + `(input)` pattern from editable-date-cell.
  describe('typed input survives change detection and commits (Epic 37 red phase)', () => {
    // Native value setter bypasses any Angular/Material write-back so the DOM
    // element actually holds the typed text before change detection runs.
    const nativeValueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;

    function typeIntoEditor(text: string): HTMLInputElement {
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;
      nativeValueSetter.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return input;
    }

    function openEditor(): HTMLInputElement {
      fixture.detectChanges();
      component.startEdit();
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('input') as HTMLInputElement;
    }

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('typed text survives change detection (native value setter)', () => {
      openEditor();
      const input = typeIntoEditor('42');
      fixture.detectChanges();
      expect(input.value).toBe('42');
    });

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('Enter after typing emits valueChange with the parsed number once', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      const input = typeIntoEditor('250');
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(250);
    });

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('Escape after typing emits nothing and restores the display value', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      const input = typeIntoEditor('250');
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
      const span = fixture.nativeElement.querySelector(
        '.display-value',
      ) as HTMLElement;
      expect(span.textContent?.trim()).toBe('100');
    });

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('blur after typing commits the parsed number', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      const input = typeIntoEditor('250');
      input.dispatchEvent(new FocusEvent('blur'));
      expect(spy).toHaveBeenCalledWith(250);
    });
  });

  // Epic 38 red-phase contract tests (Story 38.1). These pin the real-event
  // contract the five named cells (Global Universe distribution/
  // distributions_per_year, Open Positions buy/quantity/sell) rely on: typed
  // text survives change detection and commits on Enter/blur, Escape restores
  // the display value. They duplicate the Epic 37 helper pattern below (that
  // block's helpers are scoped to its describe and must not be touched) and
  // are intentionally `it.skip`; Story 38.2 un-skips them while implementing
  // the fix for the fields the user reports still broken in the running app.
  describe('Epic 38 red phase: named-cell editor contract', () => {
    // Local copies of the Epic 37 red-phase helpers (the Epic 37 block is
    // off-limits, so its scoped helpers cannot be shared).
    const nativeValueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;

    function typeIntoEditor(text: string): HTMLInputElement {
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;
      nativeValueSetter.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return input;
    }

    function openEditor(): HTMLInputElement {
      fixture.detectChanges();
      component.startEdit();
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('input') as HTMLInputElement;
    }

    // Epic 38 red phase (AC #1a): skipped until Story 38.2 lands the fix; see story file.
    it('typed text set on rendered input survives fixture.detectChanges()', () => {
      openEditor();
      const input = typeIntoEditor('42');
      fixture.detectChanges();
      expect(input.value).toBe('42');
    });

    // Epic 38 red phase (AC #1b): skipped until Story 38.2 lands the fix; see story file.
    it('Enter after typing emits valueChange with parsed number exactly once', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      typeIntoEditor('250');
      fixture.nativeElement
        .querySelector('input')!
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
        );
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(250);
    });

    // Epic 38 red phase (AC #1c): skipped until Story 38.2 lands the fix; see story file.
    it('Escape after typing emits nothing and restores display value', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      typeIntoEditor('250');
      fixture.nativeElement
        .querySelector('input')!
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
      const span = fixture.nativeElement.querySelector(
        '.display-value',
      ) as HTMLElement;
      expect(span.textContent?.trim()).toBe('100');
    });

    // Epic 38 red phase (AC #1d): skipped until Story 38.2 lands the fix; see story file.
    it('blur after typing commits the parsed number', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      typeIntoEditor('250');
      fixture.nativeElement
        .querySelector('input')!
        .dispatchEvent(new FocusEvent('blur'));
      expect(spy).toHaveBeenCalledWith(250);
    });
  });

  // Story 40.1 width contract (AC #1, #3, #4): the editor field must fill the
  // full width of its containing cell. Measurement approach: this test
  // environment (vitest + jsdom) does NOT perform layout — offsetWidth and
  // getBoundingClientRect() always return 0 (verified empirically before
  // writing this test) — and the analogjs vite plugin does NOT inject component
  // SCSS into the jsdom DOM (verified: document.styleSheets contains only
  // global/CDK sheets; no .edit-field rules; computed width resolves to
  // 'auto'). A live-geometry assertion would therefore be vacuous (0 vs 0).
  // Following the established convention in this repo
  // (base-table-column-spread.spec.ts, base-table-numeric-alignment.spec.ts),
  // the width declaration is asserted against the component's shipped SCSS
  // source, while the DOM side of the contract (editor opens, field exists
  // inside its container) is asserted on the live fixture. The geometry proof
  // in a real-layout environment is tracked as e2e Story 40.3.
  describe('editor field fills 100% of its cell (Story 40.1 width contract)', () => {
    const scssPath = path.join(__dirname, 'editable-cell.component.scss');
    const scss = readFileSync(scssPath, 'utf-8');

    // Extract the body of the top-level `.edit-field { ... }` rule by walking
    // braces, mirroring the rule-body extraction used in
    // base-table-column-spread.spec.ts. Only the block that actually styles
    // the editor field is considered; nested selectors such as
    // `.edit-field ::ng-deep ...` are separate rules and must not be
    // mistaken for the field's own width declaration.
    function editFieldRuleBody(): string {
      const lines = scss.split('\n');
      let start = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i] === '.edit-field {') {
          start = i;
          break;
        }
      }
      expect(
        start,
        'expected a .edit-field rule in editable-cell.component.scss',
      ).toBeGreaterThan(-1);
      let depth = 1;
      for (let i = start + 1; i < lines.length; i++) {
        if (lines[i].includes('{')) {
          depth++;
        }
        if (lines[i].includes('}')) {
          depth--;
        }
        if (depth === 0) {
          return lines.slice(start + 1, i).join('\n');
        }
      }
      throw new Error('.edit-field block not closed in SCSS');
    }

    // Resolve the effective `width` declaration for the field: the last
    // matching declaration in the rule body wins (CSS cascade, source order).
    // Returns the percentage value (e.g. 100) or null when no width is set.
    function resolveFieldWidthPercent(): number | null {
      const body = editFieldRuleBody();
      const declarations = body
        .split(';')
        .map((d) => d.trim())
        .filter((d) => d.startsWith('width:'));
      if (declarations.length === 0) {
        return null;
      }
      const last = declarations[declarations.length - 1];
      const match = /^width:\s*(\d+(?:\.\d+)?)%$/.exec(last);
      if (!match) {
        return null;
      }
      return Number(match[1]);
    }

    it('declares width: 100% on the editor field (fills its container)', () => {
      // DOM side: mount, open the editor, confirm the field renders inside
      // its containing cell box (the .edit-container wrapper the field must
      // fill). This is what jsdom CAN verify without layout.
      component.startEdit();
      fixture.detectChanges();
      const field = fixture.nativeElement.querySelector(
        '.edit-field',
      ) as HTMLElement;
      const container = field.parentElement!;
      expect(field, 'editor field must render when editing').toBeTruthy();
      expect(
        container,
        'editor field must live inside a containing cell box',
      ).toBeTruthy();

      // Width contract side: the field's shipped stylesheet declares a
      // percentage width that resolves to filling the container. 100% of the
      // parent content-box width === the parent width (no hard-coded pixels,
      // no class-name or SCSS-internals assertions beyond the width value
      // itself, which IS the contract).
      const percent = resolveFieldWidthPercent();
      expect(
        percent,
        '.edit-field must declare a percentage width so it fills its cell',
      ).not.toBeNull();
      expect(percent).toBe(100);
    });

    it('mutation check: removing the width declaration breaks the fill contract', () => {
      // Red-phase proof (AC #4): if the width declaration is absent or not
      // 100%, the contract test above would fail — i.e. the assertion
      // genuinely measures the width declaration, not a tautology. Simulate
      // the broken implementation by evaluating the same resolver against a
      // stylesheet whose width declaration has been stripped.
      const stripped = scss.replace(/(width:\s*\d+(?:\.\d+)?%\s*;?)/g, '');
      // Same brace-walk + last-declaration-wins resolution, but on the
      // stripped source.
      const lines = stripped.split('\n');
      let start = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i] === '.edit-field {') {
          start = i;
          break;
        }
      }
      expect(
        start,
        '.edit-field rule must exist in stripped SCSS',
      ).toBeGreaterThan(-1);
      let depth = 1;
      let body = '';
      for (let i = start + 1; i < lines.length; i++) {
        if (lines[i].includes('{')) {
          depth++;
        }
        if (lines[i].includes('}')) {
          depth--;
        }
        if (depth === 0) {
          body = lines.slice(start + 1, i).join('\n');
          break;
        }
      }
      const widthDecls = body
        .split(';')
        .map((d) => d.trim())
        .filter((d) => d.startsWith('width:'));
      // With the declaration stripped, no percentage width resolves, so the
      // field would render at its natural (content) width and NO LONGER fill
      // the container — the fill ratio drops below 1.
      const lastWidth =
        widthDecls.length === 0 ? '' : widthDecls[widthDecls.length - 1];
      const fillRatio = lastWidth
        ? Number(lastWidth.replace('width:', '').replace('%', '')) / 100
        : 0;
      expect(fillRatio).toBeLessThan(1);

      // Sanity: the real stylesheet still declares 100%, so the strip above
      // is what broke the contract, not a pre-existing condition.
      expect(resolveFieldWidthPercent()).toBe(100);
    });
  });
});
