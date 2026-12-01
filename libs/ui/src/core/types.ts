export type Size = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
export type Lang = 'en' | 'ar';

export interface NavItem {
  label: string;
  /** Anything `routerLink` accepts. */
  link: string | readonly unknown[];
  icon?: string;
  badge?: string | number;
  /** Match the URL exactly (use for the home/overview link). */
  exact?: boolean;
}
