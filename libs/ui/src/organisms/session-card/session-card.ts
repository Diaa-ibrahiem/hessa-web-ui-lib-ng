import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { HsBadge } from '../../atoms/badge';
import { HsIcon } from '../../atoms/icon';
import { Tone } from '../../core';

export type SessionStatus = 'live' | 'upcoming' | 'completed' | 'cancelled';

export interface Session {
  title: string;
  teacher?: string;
  /** Display string, e.g. "Sat · 7:00 pm" */
  startsAt: string;
  duration?: string;
  seats?: string;
  status: SessionStatus;
}

const STATUS_TONE: Record<SessionStatus, Tone> = {
  live: 'danger',
  upcoming: 'info',
  completed: 'success',
  cancelled: 'neutral',
};

const STATUS_LABEL: Record<SessionStatus, string> = {
  live: 'Live now',
  upcoming: 'Upcoming',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/**
 * A class session. `featured` gives the dark teal banner used for live / tonight.
 * Project buttons as content: <hs-session-card [session]="s"><button hs-button>Join</button></hs-session-card>
 */
@Component({
  selector: 'hs-session-card',
  imports: [HsBadge, HsIcon],
  template: `
    @let s = session();
    <div class="body">
      <hs-badge [tone]="tone()" [dot]="s.status === 'live'">{{ statusText() }}</hs-badge>
      <h3>{{ s.title }}</h3>
      @if (s.teacher) {
        <p class="teacher">{{ s.teacher }}</p>
      }
      <p class="meta">
        <span><hs-icon name="calendar" [size]="16" />{{ s.startsAt }}</span>
        @if (s.duration) {
          <span><hs-icon name="clock" [size]="16" />{{ s.duration }}</span>
        }
        @if (s.seats) {
          <span><hs-icon name="user" [size]="16" />{{ s.seats }}</span>
        }
      </p>
    </div>
    <div class="actions"><ng-content /></div>
  `,
  styleUrl: './session-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-featured]': 'featured()',
    '[attr.data-status]': 'session().status',
  },
})
export class HsSessionCard {
  readonly session = input.required<Session>();
  readonly featured = input(false, { transform: booleanAttribute });
  /** Override status wording, e.g. for Arabic. */
  readonly statusLabels = input<Partial<Record<SessionStatus, string>>>({});

  protected readonly tone = computed(() => STATUS_TONE[this.session().status]);
  protected readonly statusText = computed(() => {
    const status = this.session().status;
    return this.statusLabels()[status] ?? STATUS_LABEL[status];
  });
}
