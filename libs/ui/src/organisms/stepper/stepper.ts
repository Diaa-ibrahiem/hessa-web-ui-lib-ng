import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  model,
} from '@angular/core';
import { HsIcon } from '../../atoms/icon';

export interface Step {
  label: string;
  description?: string;
}

export type StepState = 'done' | 'current' | 'upcoming';

/**
 * Progress through a multi-step flow. In `linear` mode only finished steps can be revisited.
 * <hs-stepper [steps]="steps" [(current)]="step" orientation="vertical" />
 */
@Component({
  selector: 'hs-stepper',
  imports: [HsIcon],
  template: `
    <ol>
      @for (step of view(); track step.label; let i = $index) {
        <li [attr.data-state]="step.state">
          <button
            type="button"
            [disabled]="!step.reachable"
            [attr.aria-current]="step.state === 'current' ? 'step' : null"
            (click)="current.set(i)"
          >
            <span class="marker" aria-hidden="true">
              @if (step.state === 'done') {
                <hs-icon name="check" [size]="14" />
              } @else {
                {{ i + 1 }}
              }
            </span>
            <span class="text">
              <span class="label">{{ step.label }}</span>
              @if (step.description) {
                <span class="description">{{ step.description }}</span>
              }
            </span>
          </button>
        </li>
      }
    </ol>
  `,
  styleUrl: './stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-orientation]': 'orientation()' },
})
export class HsStepper {
  readonly steps = input.required<Step[]>();
  readonly current = model(0);
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly linear = input(true, { transform: booleanAttribute });

  protected readonly view = computed(() => {
    const current = this.current();
    const linear = this.linear();
    return this.steps().map((step, i) => ({
      ...step,
      state: (i < current ? 'done' : i === current ? 'current' : 'upcoming') as StepState,
      reachable: !linear || i <= current,
    }));
  });
}
