# @hessa/ui

The Hessa design system for Angular 21: one set of design tokens and the components built from
them, organised as atoms, molecules and organisms. It covers the building blocks of the Hessa
apps, from buttons, badges and form controls to dropdowns, a calendar and datepicker, tabs, a
stepper, a sortable data table and app navigation.

Every component is standalone, `OnPush` and built on signal inputs and models, so it works in
zoneless apps. Form controls plug into `[(value)]`, `ngModel` and reactive forms. Components
follow ARIA patterns with full keyboard support. Switching to Arabic flips the layout to RTL and
changes the font to IBM Plex Sans Arabic, and dates and numbers use the Egyptian Arabic locale.
Theming is done by overriding the `--hs-*` CSS variables.

```
libs/ui/
  tokens/        colors, typography, spacing, radius, shadows → CSS variables (--hs-*)
  styles/        global entry: tokens + base + native control styles
  src/core/      UiLocale (lang/dir), ValueControl (forms), shared types
  src/atoms/     button, input, badge, avatar, icon, chip, checkbox, radio, toggle, progress
  src/molecules/ form-field, dropdown, calendar, datepicker, otp-input, search-bar, stat-card,
                 price-tag, tabs
  src/organisms/ teacher-card, session-card, data-table, stepper, sidebar-nav, app-header
```

## Setup

```scss
// styles.scss — once per app
@use '@hessa/ui/styles';
```

```html
<!-- index.html -->
<link
  href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

Components read tokens through CSS variables only, so theming is a matter of overriding
`--hs-color-*` on `:root` (or any subtree). The Sass maps are available with
`@use '@hessa/ui/tokens' as t;` for build-time use.

## Language and direction

```ts
locale = inject(UiLocale);
locale.lang.set('ar'); // sets <html lang="ar" dir="rtl"> and switches the font
locale.toggle();
```

## Forms

Native fields use the `hsInput` directive, so forms bind to the real element:

```html
<hs-form-field label="Headline" hint="Shown under your name" error="Add a headline" counter>
  <input hsInput formControlName="headline" maxlength="60" />
</hs-form-field>
```

Custom controls (`hs-checkbox`, `hs-toggle`, `hs-radio-group`, `hs-otp-input`) extend `ValueControl`:
they expose `value` as a `model()` signal and implement `ControlValueAccessor`, so
`[(value)]`, `ngModel` and reactive forms all work.

```html
<hs-checkbox [(value)]="remember">Keep me logged in</hs-checkbox>
<hs-otp-input formControlName="code" (completed)="verify($event)" />
```

## Dates

`hs-calendar` is an inline month grid; `hs-datepicker` is a form field that opens one in a popup.
Both take `Date` values (or `DateRange` with `mode="range"`), accept `min`/`max`/`startAt` as a
`Date` or `YYYY-MM-DD` string, and follow `UiLocale` for names, digits, week start and RTL.

```html
<hs-form-field label="Session date" error="Pick a date">
  <hs-datepicker formControlName="date" min="2026-12-01" [dateFilter]="noFridays" clearable />
</hs-form-field>

<hs-datepicker mode="range" [(value)]="trip" [format]="{ day: 'numeric', month: 'short' }" />
<hs-calendar [(value)]="day" [marked]="sessionDays" startView="year" />
```

Keyboard: arrows move by day (mirrored in RTL), Home/End to the week's ends, PageUp/PageDown by
month (Shift: by year), Enter/Space picks, Escape closes the popup. The month/year button in the
header switches to the year and month views.

## Data table

```html
<hs-data-table [columns]="columns" [rows]="users()" [(sort)]="sort">
  <ng-template hsCell="status" let-row>
    <hs-badge [tone]="row.tone">{{ row.status }}</hs-badge>
  </ng-template>
</hs-data-table>
```

Use `externalSort` to sort on the server: the table only emits `sortChange`.

## Scripts

```bash
npx ng build ui        # → dist/ui
npx ng test ui         # vitest
npx ng serve           # showcase app in src/
```
