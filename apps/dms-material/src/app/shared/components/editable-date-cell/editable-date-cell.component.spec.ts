/* eslint-disable vitest/no-disabled-tests -- red-phase Story 36.1 contract tests; Story 36.2 removes the .skip() markers. Also exempts this file from the no-skipped-tests sentinel (src/no-skipped-tests.spec.ts), per the repo's documented red-phase exemption convention. */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatNativeDateModule } from '@angular/material/core';
import { EditableDateCellComponent } from './editable-date-cell.component';

describe('EditableDateCellComponent', () => {
  let component: EditableDateCellComponent;
  let fixture: ComponentFixture<EditableDateCellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditableDateCellComponent, MatNativeDateModule],
    }).compileComponents();

    fixture = TestBed.createComponent(EditableDateCellComponent);
    component = fixture.componentInstance;
    // use timezone-agnostic constructor to avoid UTC/local date shifts in CI
    fixture.componentRef.setInput('value', new Date(2024, 0, 15));
  });

  // `component.startEdit()` sets `editing` but the template's `@if (isEditing)`
  // branch never re-renders under zoneless change detection, because the
  // template reads the plain field rather than a signal — so a test that drives
  // it finds no editor at all. Only a real click opens the editor here.
  const openEditorViaRealClick = (): HTMLInputElement => {
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector('.display-value') as HTMLElement
    ).click();
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('input') as HTMLInputElement;
  };

  it('should display formatted date', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('01/15/2024');
  });

  it('should enter edit mode on click', () => {
    fixture.detectChanges();
    component.startEdit();
    expect(component.isEditing()).toBe(true);
  });

  it('should emit new date on change', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    const newDate = new Date(2024, 1, 20);
    component.startEdit();
    component.onDateChange(newDate);
    component.onPickerClosed();
    expect(spy).toHaveBeenCalledWith(newDate);
  });

  it('should not emit if date unchanged', () => {
    const spy = vi.spyOn(component.valueChange, 'emit');
    component.startEdit();
    component.onPickerClosed();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should use custom date format', () => {
    fixture.componentRef.setInput('dateFormat', 'yyyy-MM-dd');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('2024-01-15');
  });

  // red-phase: Story 36.2 removes this .skip()
  describe('typing into the editor (real DOM events)', () => {
    // red-phase: Story 36.2 removes this .skip()
    it.skip('entering edit mode renders the editor input holding the current date text', () => {
      const input = openEditorViaRealClick();
      // The date cell commits via MatDatepicker, so the editor is the
      // datepicker input. The display span must be gone.
      expect(fixture.nativeElement.querySelector('.display-value')).toBeNull();
      expect(input).toBeTruthy();
      // Two-way [(ngModel)] must write the current editValue back to the DOM
      // element; in the OnPush/zoneless setup this binding is the prime suspect.
      expect(input.value).toBe('01/15/2024');
    });

    // red-phase: Story 36.2 removes this .skip()
    it.skip('a real input event on the editor input updates editValue with the typed date', () => {
      const input = openEditorViaRealClick();
      input.value = '02/20/2024';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      // Red today: the [(ngModel)] binding never writes the typed text through
      // to editValue in the OnPush/zoneless setup. The contract: a
      // typed/selected date ends up in editValue through real event dispatch,
      // and the editor input holds the typed text.
      expect(input.value).toBe('02/20/2024');
      expect(component.editValue).toEqual(new Date(2024, 1, 20));
    });

    // red-phase: Story 36.2 removes this .skip()
    it.skip('a datepicker selection commits and emits the selected Date via valueChange', () => {
      const spy = vi.spyOn(component.valueChange, 'emit');
      openEditorViaRealClick();
      // The MatDatepicker selection has no raw DOM event to dispatch — its
      // dateChange output is bound in the template to onDateSelected. Drive
      // the real selection handler, then the picker-close commit flow.
      const selected = new Date(2024, 2, 1);
      component.onDateSelected({ value: selected });
      component.onPickerClosed();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledWith(selected);
      expect(component.editing).toBe(false);
    });
  });
});
