// Explicit vitest imports are required here: with globals-only access, this
// project's vitest/analogjs setup silently drops `it.skip` tasks during
// collection ("No test found in suite" under direct runs, hidden by nx's
// passWithNoTests). Named imports make skipped tests collect and report.
/* eslint-disable vitest/no-disabled-tests -- Story 38.1 red-phase it.skip tests pin the named-cell editor contract until Story 38.2 lands the fix; each skip carries its own explanatory comment per sonarjs/no-skipped-tests */
/* eslint-disable sonarjs/no-identical-functions -- Story 38.1 Epic 38 block intentionally duplicates the Epic 37 editor helpers (native value setter / typeIntoEditor / openEditor) because that block must not be modified; Story 38.2 deletes the Epic 38 copies once the fix lands */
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
    it.skip('typed text set on rendered input survives fixture.detectChanges()', () => {
      openEditor();
      const input = typeIntoEditor('42');
      fixture.detectChanges();
      expect(input.value).toBe('42');
    });

    // Epic 38 red phase (AC #1b): skipped until Story 38.2 lands the fix; see story file.
    it.skip('Enter after typing emits valueChange with parsed number exactly once', () => {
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
    it.skip('Escape after typing emits nothing and restores display value', () => {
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
    it.skip('blur after typing commits the parsed number', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditor();
      typeIntoEditor('250');
      fixture.nativeElement
        .querySelector('input')!
        .dispatchEvent(new FocusEvent('blur'));
      expect(spy).toHaveBeenCalledWith(250);
    });
  });
});
