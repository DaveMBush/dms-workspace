import { CurrencyPipe, DecimalPipe } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'dms-editable-cell',
  imports: [MatFormFieldModule, MatInputModule, DecimalPipe, CurrencyPipe],
  templateUrl: './editable-cell.component.html',
  styleUrl: './editable-cell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditableCellComponent {
  value = input.required<number>();
  min = input<number>();
  max = input<number>();
  step = input<number>(1);
  format = input<'currency' | 'decimal' | 'number'>('number');
  decimalFormat = input<string>('1.2-2');
  testIdFieldName = input<string>('');
  testId = input<string>('');

  // Computed signals with $ suffix for template use (ESLint rule compliance)
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  testIdFieldName$ = computed(() => this.testIdFieldName());
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  testId$ = computed(() => this.testId());
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  decimalFormat$ = computed(() => this.decimalFormat());

  readonly valueChange = output<number>();

  validationError$ = signal<string>('');

  isEditing$ = signal(false);
  editValue$ = signal<number>(0);
  rawEditValue$ = signal<string>('');
  isCanceling$ = signal(false); // Track if we're canceling to prevent blur from saving

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  displayValue$ = computed(() => this.value());
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  formatType$ = computed(() => this.format());
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  min$ = computed(() => this.min() ?? null);
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  max$ = computed(() => this.max() ?? null);
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  step$ = computed(() => this.step());

  private readonly currencyPipe = new CurrencyPipe('en-US');
  private readonly decimalPipe = new DecimalPipe('en-US');

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  displayText$ = computed(() => {
    const value = this.displayValue$();
    const format = this.formatType$();
    if (format === 'currency') {
      return this.currencyPipe.transform(value) ?? '';
    }
    if (format === 'decimal') {
      return this.decimalPipe.transform(value, this.decimalFormat$()) ?? '';
    }
    return String(value);
  });

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  ariaLabel$ = computed(() => {
    const fieldName = this.testIdFieldName$();
    const text = this.displayText$();
    return fieldName ? `Edit ${fieldName} ${text}` : `Click to edit ${text}`;
  });

  @ViewChild('inputRef') inputRef!: ElementRef<HTMLInputElement>;

  constructor() {
    // Write back to the DOM only when model and DOM disagree (e.g. after
    // startEdit() seeds the initial value). Never clobbers live typing because
    // the (input) handler keeps the model equal to the DOM.
    // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
    afterRenderEffect(() => {
      if (!this.isEditing$()) {
        return;
      }
      const el = this.inputRef?.nativeElement;
      if (!el) {
        return;
      }
      const next = this.rawEditValue$();
      if (el.value !== next) {
        el.value = next;
      }
    });
  }

  startEdit(): void {
    // Clear state from previous edit cycle to ensure clean start
    this.isCanceling$.set(false);
    this.validationError$.set('');

    this.editValue$.set(this.value());
    this.rawEditValue$.set(String(this.value()));
    this.isEditing$.set(true);
    const context = this;
    // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
    setTimeout(() => {
      context.inputRef?.nativeElement?.focus();
    }, 0);
  }

  onValueChange(newValue: number | string): void {
    // Store raw string value while editing to preserve decimal punctuation
    this.rawEditValue$.set(String(newValue));
  }

  onEditorInput(event: Event): void {
    this.rawEditValue$.set((event.target as HTMLInputElement).value);
  }

  saveEdit(): void {
    // Don't save if we're canceling
    if (this.isCanceling$()) {
      return;
    }

    // Parse and validate the raw string value with strict conversion
    const rawValue = this.rawEditValue$().trim();
    const numericValue = Number(rawValue);

    // Clear previous validation errors
    this.validationError$.set('');

    // Validate the input - Number() returns NaN for invalid strings like "123abc"
    if (isNaN(numericValue) || rawValue === '') {
      this.validationError$.set('Please enter a valid number');
      return;
    }

    const minVal = this.min$();
    const maxVal = this.max$();

    if (minVal !== null && numericValue < minVal) {
      this.validationError$.set(`Value must be at least ${minVal}`);
      return;
    }

    if (maxVal !== null && numericValue > maxVal) {
      this.validationError$.set(`Value must be at most ${maxVal}`);
      return;
    }

    // Only save if it's a valid number
    this.editValue$.set(numericValue);
    if (numericValue !== this.value()) {
      this.valueChange.emit(numericValue);
    }

    this.isEditing$.set(false);
  }

  cancelEdit(): void {
    this.isCanceling$.set(true);
    this.validationError$.set('');
    this.isEditing$.set(false);
  }
}
