/* eslint-disable vitest/no-disabled-tests -- red-phase Story 36.1 contract tests; Story 36.2 removes the .skip() markers. Also exempts this file from the no-skipped-tests sentinel (src/no-skipped-tests.spec.ts), per the repo's documented red-phase exemption convention. */
import { ComponentFixture, TestBed } from '@angular/core/testing';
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

  // red-phase: Story 36.2 removes this .skip()
  describe('typing into the editor (real DOM events)', () => {
    // red-phase: Story 36.2 removes this .skip()
    it.skip('click-to-edit opens the editor', () => {
      fixture.detectChanges();
      component.startEdit();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
    });

    // red-phase: Story 36.2 removes this .skip()
    it.skip('typed text stays in the editor input after a real input event', () => {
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

    // red-phase: Story 36.2 removes this .skip()
    it.skip('typing then pressing Enter emits valueChange with the parsed number', () => {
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
});
