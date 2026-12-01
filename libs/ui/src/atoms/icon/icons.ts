import { InjectionToken, Provider } from '@angular/core';

/** Icon set: name → SVG path data on a 24×24 stroke grid. */
export type IconSet = Readonly<Record<string, string>>;

export const BUILT_IN_ICONS: IconSet = {
  'arrow-down': 'M12 5v14M19 12l-7 7-7-7',
  'arrow-up': 'M12 19V5M5 12l7-7 7 7',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 3v4M8 3v4M3 10h18',
  check: 'M20 6 9 17l-5-5',
  'chevron-down': 'm6 9 6 6 6-6',
  'chevron-end': 'm9 18 6-6-6-6',
  'chevron-start': 'm15 18-6-6 6-6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 7v5l3 2',
  close: 'M18 6 6 18M6 6l12 12',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 16v-4M12 8h.01',
  menu: 'M4 6h16M4 12h16M4 18h16',
  minus: 'M5 12h14',
  play: 'M7 4v16l13-8z',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM21 21l-4.35-4.35',
  sort: 'M8 9l4-4 4 4M16 15l-4 4-4-4',
  star: 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
  user: 'M20 21a8 8 0 0 0-16 0M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8z',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2zM16 14h.01',
};

/** Icons that point "forward" and must mirror in RTL. */
export const DIRECTIONAL_ICONS = new Set(['chevron-end', 'chevron-start']);

export const ICON_SETS = new InjectionToken<IconSet[]>('ICON_SETS');

/** Register extra icons app-wide or per component: `providers: [provideIcons({ ... })]`. */
export const provideIcons = (icons: IconSet): Provider => ({
  provide: ICON_SETS,
  useValue: icons,
  multi: true,
});
