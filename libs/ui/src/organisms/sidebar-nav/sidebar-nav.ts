import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HsIcon } from '../../atoms/icon';
import { NavItem, uid } from '../../core';

/**
 * Side menu for the teacher (`brand` tone) and admin (`dark` tone) shells.
 * Collapses into a top bar with a menu button on small screens.
 */
@Component({
  selector: 'hs-sidebar-nav',
  imports: [RouterLink, RouterLinkActive, HsIcon],
  templateUrl: './sidebar-nav.html',
  styleUrl: './sidebar-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
})
export class HsSidebarNav {
  readonly items = input.required<NavItem[]>();
  readonly title = input('');
  /** Letter shown in the amber brand square. */
  readonly mark = input('');
  readonly home = input<string | readonly unknown[]>('/');
  readonly label = input('Main menu');
  readonly tone = input<'brand' | 'dark'>('brand');
  /** Mobile drawer state. */
  readonly open = model(false);

  protected readonly menuId = uid('hs-sidebar');
}
