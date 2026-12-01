import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HsAppHeader, HsAvatar, NavItem, UiLocale } from '@hessa/ui';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HsAppHeader, HsAvatar],
  template: `
    <hs-app-header title="Hessa" mark="H" [items]="nav">
      <button type="button" class="lang" (click)="locale.toggle()">
        {{ locale.lang() === 'ar' ? 'English' : 'العربية' }}
      </button>
      <hs-avatar name="Ahmed Mostafa" size="md" />
    </hs-app-header>
    <router-outlet />
  `,
  styles: `
    .lang {
      padding: 8px 16px;
      font: inherit;
      font-weight: 600;
      color: var(--hs-color-on-primary);
      background: none;
      border: 1px solid #2e5a57;
      border-radius: var(--hs-radius-pill);
      cursor: pointer;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly locale = inject(UiLocale);
  protected readonly nav: NavItem[] = [
    { label: 'Find teachers', link: '/', exact: true },
    { label: 'My lessons', link: '/lessons' },
    { label: 'Wallet', link: '/wallet', badge: 2 },
  ];
}
