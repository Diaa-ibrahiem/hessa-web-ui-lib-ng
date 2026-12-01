import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HsIcon } from '../../atoms/icon';
import { NavItem, uid } from '../../core';

/**
 * Top header for the student shell. Project the end-side actions
 * (wallet, notifications, avatar, language switch) as content.
 */
@Component({
  selector: 'hs-app-header',
  imports: [RouterLink, RouterLinkActive, HsIcon],
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsAppHeader {
  readonly items = input<NavItem[]>([]);
  readonly title = input('');
  readonly mark = input('');
  readonly home = input<string | readonly unknown[]>('/');
  readonly label = input('Main');
  readonly menuLabel = input('Menu');
  readonly open = model(false);

  protected readonly menuId = uid('hs-header');
}
