import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl } from '@angular/forms';
import { FormFieldControl, uid } from '../../core';

type NativeControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Styles a native input, textarea or select and exposes its state as signals,
 * so <hs-form-field> can wire the label, hint, error and counter around it.
 * Forms bind to the native element directly — no extra value accessor needed.
 */
@Directive({
  selector: 'input[hsInput], textarea[hsInput], select[hsInput]',
  providers: [{ provide: FormFieldControl, useExisting: HsInput }],
  host: {
    class: 'hs-input',
    '[id]': 'id()',
    '[class.is-invalid]': 'invalid()',
    '[attr.aria-invalid]': 'invalid() || null',
    '[attr.aria-describedby]': 'describedBy()',
    '(input)': 'sync()',
    '(blur)': 'sync()',
  },
})
export class HsInput implements FormFieldControl {
  private readonly el: NativeControl = inject(ElementRef).nativeElement;
  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly id = input(uid('hs-input'));
  /** Force the error look without a form control. */
  readonly error = input(false, { transform: booleanAttribute });

  /** Set by the surrounding form field. */
  readonly describedBy = signal<string | null>(null);
  readonly length = signal(0);
  readonly maxLength = signal(-1);

  private readonly controlInvalid = signal(false);
  readonly invalid = computed(() => this.error() || this.controlInvalid());

  constructor() {
    // Form directives finish wiring their control after the first render pass.
    afterNextRender(() => {
      this.ngControl?.control?.events
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.sync());
      this.sync();
    });
  }

  focus(): void {
    this.el.focus();
  }

  protected sync(): void {
    const control = this.ngControl?.control;
    this.controlInvalid.set(!!control?.invalid && (control.touched || control.dirty));
    this.length.set(this.el.value.length);
    this.maxLength.set('maxLength' in this.el ? this.el.maxLength : -1);
  }
}
