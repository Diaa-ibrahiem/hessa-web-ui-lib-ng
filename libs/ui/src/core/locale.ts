import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Lang } from './types';

/**
 * App-wide language + direction. Writing `lang` keeps <html lang/dir> in sync,
 * which also switches the font stack to IBM Plex Sans Arabic.
 */
@Injectable({ providedIn: 'root' })
export class UiLocale {
  private readonly root = inject(DOCUMENT).documentElement;

  readonly lang = signal<Lang>(this.root.lang.startsWith('ar') ? 'ar' : 'en');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  readonly isRtl = computed(() => this.dir() === 'rtl');
  /** Locale for Intl formatting (numbers, dates, currency). */
  readonly intl = computed(() => (this.lang() === 'ar' ? 'ar-EG' : 'en-EG'));

  constructor() {
    effect(() => {
      this.root.lang = this.lang();
      this.root.dir = this.dir();
    });
  }

  toggle(): void {
    this.lang.update((lang) => (lang === 'ar' ? 'en' : 'ar'));
  }
}
