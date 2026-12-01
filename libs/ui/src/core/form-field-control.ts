import { Signal, WritableSignal } from '@angular/core';

/**
 * What <hs-form-field> needs from the control it wraps. Controls provide themselves
 * under this token: `providers: [{ provide: FormFieldControl, useExisting: MyControl }]`.
 */
export abstract class FormFieldControl {
  /** id of the focusable element, used by the field's `<label for>`. */
  abstract readonly id: Signal<string>;
  abstract readonly invalid: Signal<boolean>;
  /** Set by the surrounding form field to link the hint/error message. */
  abstract readonly describedBy: WritableSignal<string | null>;
  /** Current text length, for the optional counter. */
  readonly length?: Signal<number>;
  /** Max text length, for the optional counter; -1 when unbounded. */
  readonly maxLength?: Signal<number>;
}
