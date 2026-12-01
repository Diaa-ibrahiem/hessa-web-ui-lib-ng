import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  input,
} from '@angular/core';
import { FormFieldControl, uid } from '../../core';

/**
 * Label + control + hint/error, wired for screen readers.
 *
 * <hs-form-field label="Headline" hint="Shown under your name" counter>
 *   <input hsInput formControlName="headline" maxlength="60" />
 * </hs-form-field>
 *
 * Wraps any control that provides `FormFieldControl` (hsInput, hs-dropdown).
 */
@Component({
  selector: 'hs-form-field',
  templateUrl: './form-field.html',
  styleUrl: './form-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsFormField {
  readonly label = input('');
  readonly hint = input('');
  /** Shown while the control is invalid (or always, when no form control is attached). */
  readonly error = input('');
  readonly required = input(false, { transform: booleanAttribute });
  /** Show "12 / 60" using the control's maxlength. */
  readonly counter = input(false, { transform: booleanAttribute });

  protected readonly control = contentChild(FormFieldControl);
  protected readonly messageId = uid('hs-field-msg');

  protected readonly showError = computed(
    () => !!this.error() && (this.control()?.invalid() ?? true),
  );
  protected readonly message = computed(() => (this.showError() ? this.error() : this.hint()));

  constructor() {
    effect(() => this.control()?.describedBy.set(this.message() ? this.messageId : null));
  }
}
