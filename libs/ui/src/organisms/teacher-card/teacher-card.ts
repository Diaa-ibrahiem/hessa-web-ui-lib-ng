import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { HsAvatar } from '../../atoms/avatar';
import { HsBadge } from '../../atoms/badge';
import { HsButton } from '../../atoms/button';
import { HsIcon } from '../../atoms/icon';
import { HsPriceTag } from '../../molecules/price-tag';

export interface Teacher {
  id: string | number;
  name: string;
  photo?: string;
  /** e.g. "12 yrs experience · 1,284 reviews" */
  summary?: string;
  rating?: number;
  tags?: string[];
  price: number;
  currency?: string;
  duration?: string;
  nextSession?: string;
  seats?: string;
}

export interface TeacherCardLabels {
  price: string;
  duration: string;
  nextSession: string;
  seats: string;
  action: string;
}

const LABELS: TeacherCardLabels = {
  price: 'Per session',
  duration: 'Length',
  nextSession: 'Next session',
  seats: 'Seats left',
  action: 'View profile & book',
};

@Component({
  selector: 'hs-teacher-card',
  imports: [HsAvatar, HsBadge, HsButton, HsIcon, HsPriceTag],
  templateUrl: './teacher-card.html',
  styleUrl: './teacher-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsTeacherCard {
  readonly teacher = input.required<Teacher>();
  /** Override any text, e.g. for Arabic. */
  readonly labels = input<Partial<TeacherCardLabels>>({});
  readonly book = output<Teacher>();

  protected readonly text = computed(() => ({ ...LABELS, ...this.labels() }));
}
