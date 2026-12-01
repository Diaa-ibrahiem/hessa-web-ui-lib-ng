import {
  Directive,
  ModelSignal,
  Provider,
  Type,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Shared ControlValueAccessor plumbing for custom form controls.
 *
 * Subclasses declare `value = model(...)` and call `commit()` on user input,
 * so the control works with `[(value)]`, `ngModel` and reactive forms alike.
 */
@Directive()
export abstract class ValueControl<T> implements ControlValueAccessor {
  abstract readonly value: ModelSignal<T>;
  /** Value used when a form resets the control to `null`. */
  protected abstract readonly emptyValue: T;

  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: T) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: T | null): void {
    this.value.set(value ?? this.emptyValue);
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected commit(value: T): void {
    this.value.set(value);
    this.onChange(value);
  }
}

export const provideValueAccessor = (type: () => Type<unknown>): Provider => ({
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(type),
  multi: true,
});
