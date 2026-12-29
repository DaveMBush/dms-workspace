import { readFileSync } from 'node:fs';
import path from 'node:path';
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

  describe('typing into the editor (real DOM events)', () => {
    it('entering edit mode renders the editor input holding the current date text', () => {
      const input = openEditorViaRealClick();
      // The date cell commits via MatDatepicker, so the editor is the
      // datepicker input. The display span must be gone.
      expect(fixture.nativeElement.querySelector('.display-value')).toBeNull();
      expect(input).toBeTruthy();
      // Two-way [(ngModel)] must write the current editValue back to the DOM
      // element; in the OnPush/zoneless setup this binding is the prime suspect.
      expect(input.value).toBe('01/15/2024');
    });

    it('a real input event on the editor input updates editValue with the typed date', () => {
      const input = openEditorViaRealClick();
      input.value = '02/20/2024';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      // Red today: the [(ngModel)] binding never writes the typed text through
      // to editValue in the OnPush/zoneless setup. The contract: a
      // typed/selected date ends up in editValue through real event dispatch,
      // and the editor input holds the typed text.
      expect(input.value).toBe('02/20/2024');
      expect(component.editValue()).toEqual(new Date(2024, 1, 20));
    });

    it('a datepicker selection commits and emits the selected Date via valueChange', () => {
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
      expect(component.editing()).toBe(false);
    });
  });

  // Story 40.1 width contract (AC #2, #3, #4, #5): the date editor field must
  // fill the full width of its cell. Measurement approach: same established
  // proxy as the numeric editor's width-contract block (editable-cell.
  // component.spec.ts, Story 40.1 Task 1). This environment (vitest + jsdom)
  // does NOT perform layout — offsetWidth and getBoundingClientRect() always
  // return 0 (verified empirically for Task 1) — and the analogjs vite plugin
  // does NOT inject component SCSS into the jsdom DOM, so a live-geometry
  // assertion would be vacuous (0 vs 0). The width declaration is therefore
  // asserted against the component's shipped SCSS source, while the DOM side
  // of the contract (editor opens, field exists inside its container) is
  // asserted on the live fixture. The real-layout geometry proof is tracked
  // as e2e Story 40.3.
  //
  // Difference from the numeric editor: there is no .edit-container wrapper —
  // the template renders <mat-form-field class="edit-field"> directly at the
  // component root when editing — so the containing cell box IS the component
  // host element and the field must be its direct child. And the editor only
  // opens via a real click on .display-value (zoneless CD quirk documented at
  // the openEditorViaRealClick helper), so startEdit() + detectChanges() is
  // not sufficient here.
  describe('editor field fills 100% of its cell (Story 40.1 width contract)', () => {
    const scssPath = path.join(__dirname, 'editable-date-cell.component.scss');

    // Extract the body of the top-level `.edit-field { ... }` rule by walking
    // braces. Only the block that styles the editor field itself is
    // considered; nested selectors such as `.edit-field ::ng-deep ...` are
    // separate rules and must not be mistaken for the field's own width.
    function editFieldRuleBody(source: string): string {
      const lines = source.split('\n');
      let start = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i] === '.edit-field {') {
          start = i;
          break;
        }
      }
      expect(
        start,
        'expected a .edit-field rule in the shipped SCSS',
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
    function resolveFieldWidthPercent(source: string): number | null {
      const declarations = editFieldRuleBody(source)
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

    // DOM side of the contract: open the editor via a real click, then verify
    // the field rendered and fills its containing cell box. For this
    // component the "cell box" is the host element itself (the field renders
    // at the component root while editing), so the check is that the field
    // exists and is a direct child of the root.
    function fieldFillsCell(): void {
      openEditorViaRealClick();
      const field = fixture.nativeElement.querySelector(
        '.edit-field',
      ) as HTMLElement;
      expect(field, 'editor field must render when editing').toBeTruthy();
      expect(
        field.parentElement,
        'editor field must live inside a containing cell box',
      ).toBe(fixture.nativeElement);
    }

    it('declares width: 100% on the editor field (fills its container)', () => {
      fieldFillsCell();

      // Width contract side: the field's shipped stylesheet declares a
      // percentage width that resolves to filling the container — no
      // hard-coded pixels, no class-name or SCSS-internals assertions beyond
      // the width value itself, which IS the contract. The rule also sets
      // min-width: 130px, which only floors tiny cells; it does not violate
      // the 100% fill claim (100% of a normal cell >= 130px).
      const scss = readFileSync(scssPath, 'utf-8');
      const percent = resolveFieldWidthPercent(scss);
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
      const scss = readFileSync(scssPath, 'utf-8');
      const stripped = scss.replace(/(width:\s*\d+(?:\.\d+)?%\s*;?)/g, '');
      const lastWidth = editFieldRuleBody(stripped)
        .split(';')
        .map((d) => d.trim())
        .filter((d) => d.startsWith('width:'))
        .pop();
      // With the declaration stripped, no percentage width resolves, so the
      // field would render at its natural (content) width and NO LONGER fill
      // the container — the fill ratio drops below 1.
      const fillRatio = lastWidth
        ? Number(lastWidth.replace('width:', '').replace('%', '')) / 100
        : 0;
      expect(fillRatio).toBeLessThan(1);
      // Sanity: the real stylesheet still declares 100%, so the strip above
      // is what broke the contract, not a pre-existing condition.
      expect(resolveFieldWidthPercent(scss)).toBe(100);
    });

    it('holds in the dark theme context (AC #5)', () => {
      // Themes only change colors via CSS variables; no `.edit-field` width
      // rule is theme-scoped (the shipped SCSS has a single top-level
      // `.edit-field` rule, asserted by the resolver above). Re-running the
      // full contract with the dark-theme class applied (the same mechanism
      // theme.service.spec.ts uses: a class on document.body) must yield
      // identical DOM and width-resolution results.
      document.body.classList.add('dark-theme');
      try {
        fieldFillsCell();
        const scss = readFileSync(scssPath, 'utf-8');
        expect(resolveFieldWidthPercent(scss)).toBe(100);
      } finally {
        document.body.classList.remove('dark-theme');
      }
    });
  });
});
