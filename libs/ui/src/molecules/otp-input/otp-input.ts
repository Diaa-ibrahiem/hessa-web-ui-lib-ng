import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  input,
  linkedSignal,
  model,
  output,
  viewChildren,
} from '@angular/core';
import { ValueControl, provideValueAccessor } from '../../core';

const toCells = (code: string, length: number) =>
  Array.from({ length }, (_, i) => code[i] ?? '');

/**
 * One-time code boxes. Handles typing, backspace, arrows and pasting a full code.
 * Use `Validators.minLength(length)` to require a complete code.
 */
@Component({
  selector: 'hs-otp-input',
  template: `
    @for (cell of cells(); track $index) {
      <input
        #box
        [value]="cell"
        [type]="masked() ? 'password' : 'text'"
        [disabled]="isDisabled()"
        [attr.aria-label]="label() + ' ' + ($index + 1)"
        [class.is-filled]="cell"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="1"
        (input)="onInput($index, box)"
        (keydown)="onKeydown($index, $event)"
        (paste)="onPaste($index, $event)"
        (focus)="box.select()"
        (blur)="onTouched()"
      />
    }
  `,
  styleUrl: './otp-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => HsOtpInput)],
  host: {
    role: 'group',
    dir: 'ltr',
    '[attr.aria-label]': 'label()',
    '[class.is-invalid]': 'error()',
  },
})
export class HsOtpInput extends ValueControl<string> {
  readonly value = model('');
  readonly length = input(6);
  readonly masked = input(false, { transform: booleanAttribute });
  readonly error = input(false, { transform: booleanAttribute });
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** Accessible name; each box is announced as "<label> <n>". */
  readonly label = input('Digit');
  readonly completed = output<string>();

  protected readonly emptyValue = '';
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  /**
   * Per-box state. Re-derived when the value changes from outside,
   * but kept as-is when it matches, so a gap in the middle survives.
   */
  protected readonly cells = linkedSignal<{ code: string; length: number }, string[]>({
    source: () => ({ code: this.value(), length: this.length() }),
    computation: ({ code, length }, previous) =>
      previous?.value.length === length && previous.value.join('') === code
        ? previous.value
        : toCells(code, length),
  });

  constructor() {
    super();
    afterNextRender(() => this.autofocus() && this.focus(0));
  }

  protected onInput(index: number, box: HTMLInputElement): void {
    const digit = box.value.replace(/\D/g, '').slice(-1);
    box.value = digit;
    this.write(index, [digit]);
    if (digit) this.focus(index + 1);
  }

  protected onKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.cells()[index] && index > 0) {
      event.preventDefault();
      this.write(index - 1, ['']);
      this.focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focus(index + 1);
    }
  }

  protected onPaste(index: number, event: ClipboardEvent): void {
    event.preventDefault();
    const digits = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
    if (!digits) return;
    this.write(index, [...digits]);
    this.focus(Math.min(index + digits.length, this.length() - 1));
  }

  focus(index: number): void {
    this.boxes()[index]?.nativeElement.focus();
  }

  private write(from: number, digits: string[]): void {
    const cells = [...this.cells()];
    cells.splice(from, digits.length, ...digits);
    cells.length = this.length();

    this.cells.set(cells);
    this.commit(cells.join(''));
    if (cells.every(Boolean)) this.completed.emit(cells.join(''));
  }
}
