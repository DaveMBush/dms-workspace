import { CommonModule, DatePipe } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  OnDestroy,
  EventEmitter,
  input,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'dms-editable-date-cell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  templateUrl: './editable-date-cell.component.html',
  styleUrls: ['./editable-date-cell.component.scss'],
})
export class EditableDateCellComponent implements OnDestroy {
  private readonly datePipe = new DatePipe('en-US');

  readonly value = input<Date | string | null | undefined>(null);
  readonly dateFormat = input('MM/dd/yyyy');
  readonly testIdFieldName = input('');
  readonly testId = input('');

  @Output() readonly valueChange = new EventEmitter<Date | null>();

  @ViewChild('picker') picker!: MatDatepicker<Date>;
  @ViewChild('editorInput') editorInput!: ElementRef<HTMLInputElement>;

  readonly editing = signal(false);

  readonly editValue = signal<Date | null>(null);

  // Pre-formatted strings for template rendering: template signal calls
  // (e.g. `value() | date`) trip @angular-eslint/template/no-call-expression.
  // The $ suffix is the rule's allowSuffix escape hatch.
  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  readonly editing$ = computed(() => this.editing());

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  readonly displayText$ = computed(() => {
    const resolved = this.resolvedValue();
    return resolved ? this.formatDate(resolved) : '';
  });

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  readonly ariaLabel$ = computed(() => {
    const resolved = this.resolvedValue();
    return resolved ? this.formatDate(resolved) : 'Click to set date';
  });

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  readonly pickerTestId$ = computed(() => {
    const name = this.testIdFieldName();
    return name ? `${name}-picker` : null;
  });

  // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
  readonly testId$ = computed(() => this.testId());

  private openPickerTimer: ReturnType<typeof setTimeout> | null = null;
  private isCancelling = false;

  constructor() {
    // Sync the editor input's DOM text with editValue after each render:
    // NgModel's async initial write and its viewModel re-write would
    // otherwise clobber typed text (zoneless + OnPush).
    // eslint-disable-next-line @smarttools/no-anonymous-functions -- needed to capture this
    afterRenderEffect(() => {
      if (!this.editing()) {
        return;
      }
      const el = this.editorInput?.nativeElement;
      if (!el) {
        return;
      }
      const next = this.formatForEditor(this.editValue());
      if (el.value !== next) {
        el.value = next;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.openPickerTimer !== null) {
      clearTimeout(this.openPickerTimer);
      this.openPickerTimer = null;
    }
  }

  startEdit(): void {
    this.isCancelling = false;
    const current = this.resolvedValue();
    this.editValue.set(current ? new Date(current) : null);
    this.editing.set(true);
    // open picker shortly after entering edit mode (use named method reference)
    this.openPickerTimer = setTimeout(this.openPicker.bind(this), 0);
  }

  isEditing(): boolean {
    return this.editing();
  }

  onEditorInput(event: Event): void {
    const typed = event.target as HTMLInputElement;
    this.editValue.set(this.parseEditorText(typed.value));
  }

  onDateSelected(event: unknown): void {
    // When a date is selected from the picker, close it immediately
    const dateEvent = event as { value: Date | null };
    this.editValue.set(dateEvent.value);
    this.picker?.close();
  }

  onDateChange(date: Date | null): void {
    this.editValue.set(date);
  }

  onPickerClosed(): void {
    if (this.isCancelling) {
      this.isCancelling = false;
      return;
    }
    this.commitEdit();
  }

  onBlur(): void {
    // close edit mode when focus leaves input (no selection)
    this.editing.set(false);
  }

  cancelEdit(): void {
    this.isCancelling = true;
    if (this.openPickerTimer !== null) {
      clearTimeout(this.openPickerTimer);
      this.openPickerTimer = null;
    }
    this.editing.set(false);
    // Close picker if open
    this.picker?.close();
  }

  saveEdit(): void {
    this.commitEdit();
  }

  private commitEdit(): void {
    const current = this.resolvedValue();
    const edit = this.editValue();
    if (edit) {
      const originalTime = current instanceof Date ? current.getTime() : 0;
      const newTime = edit.getTime();

      // Only emit if the date has actually changed
      if (newTime !== originalTime) {
        this.valueChange.emit(edit);
      }
    } else if (current !== null) {
      // User cleared the date — emit null so the parent can persist the clear
      this.valueChange.emit(null);
    }
    this.editing.set(false);
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, this.dateFormat()) ?? '';
  }

  private formatForEditor(date: Date | null): string {
    return date ? this.formatDate(date) : '';
  }

  private openPicker(): void {
    if (!this.isCancelling) {
      this.picker?.open();
    }
    this.openPickerTimer = null;
  }

  private parseEditorText(text: string): Date | null {
    if (text.trim() === '') {
      return null;
    }
    return this.parseStringToDate(text.trim());
  }

  private resolvedValue(): Date | null {
    return this.computeInternalValue(this.value());
  }

  private computeInternalValue(
    val: Date | string | null | undefined,
  ): Date | null {
    if (val === null || val === undefined) {
      return null;
    }
    if (typeof val === 'string') {
      return this.parseStringToDate(val.trim());
    }
    if (isNaN(val.getTime())) {
      return null;
    }
    return this.normalizeDateToLocalMidnight(val);
  }

  private parseStringToDate(trimmed: string): Date | null {
    if (trimmed === '') {
      return null;
    }
    return this.parseIsoString(trimmed) ?? this.parseFallbackString(trimmed);
  }

  private parseIsoString(trimmed: string): Date | null {
    if (!trimmed.includes('-') && !trimmed.includes('T')) {
      return null;
    }
    const datePart = trimmed.split('T')[0];
    const parts = datePart.split('-');
    if (parts.length !== 3) {
      return null;
    }
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return null;
    }
    const date = new Date(year, month, day);
    return isNaN(date.getTime()) ? null : date;
  }

  private parseFallbackString(trimmed: string): Date | null {
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime())
      ? null
      : this.normalizeDateToLocalMidnight(parsed);
  }

  private normalizeDateToLocalMidnight(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
}
