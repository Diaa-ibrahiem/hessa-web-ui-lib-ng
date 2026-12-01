import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  HsAvatar,
  HsBadge,
  HsButton,
  HsCalendar,
  HsCell,
  HsCheckbox,
  HsChip,
  HsDataTable,
  HsDatepicker,
  HsDropdown,
  HsFormField,
  HsIcon,
  HsInput,
  HsOtpInput,
  HsPriceTag,
  HsProgress,
  HsRadio,
  HsRadioGroup,
  HsSearchBar,
  HsSessionCard,
  HsSidebarNav,
  HsStatCard,
  HsStepper,
  HsTabs,
  HsTeacherCard,
  HsToggle,
  HsTypography,
  CalendarValue,
  DateRange,
  DropdownOption,
  NavItem,
  Session,
  TableColumn,
  TabItem,
  Teacher,
  Tone,
} from '@hessa/ui';

interface Account {
  id: number;
  name: string;
  role: string;
  city: string;
  wallet: number;
  status: { label: string; tone: Tone };
}

@Component({
  selector: 'app-showcase',
  imports: [
    ReactiveFormsModule,
    HsAvatar,
    HsBadge,
    HsButton,
    HsCalendar,
    HsCell,
    HsCheckbox,
    HsChip,
    HsDataTable,
    HsDatepicker,
    HsDropdown,
    HsFormField,
    HsIcon,
    HsInput,
    HsOtpInput,
    HsPriceTag,
    HsProgress,
    HsRadio,
    HsRadioGroup,
    HsSearchBar,
    HsSessionCard,
    HsSidebarNav,
    HsStatCard,
    HsStepper,
    HsTabs,
    HsTeacherCard,
    HsToggle,
    HsTypography,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Showcase {
  protected readonly subjects = ['Mathematics', 'Arabic', 'English', 'Physics', 'Chemistry'];
  protected readonly subject = signal('Mathematics');
  protected readonly query = signal('');
  protected readonly lastSearch = signal('');
  protected readonly remember = signal(true);
  protected readonly reminders = signal(false);
  protected readonly classSize = signal<'large' | 'small'>('large');
  protected readonly otpDone = signal('');
  protected readonly step = signal(1);
  protected readonly tab = signal('upcoming');

  protected readonly form = new FormGroup({
    name: new FormControl('Mr. Tarek Abdelaziz', { nonNullable: true, validators: Validators.required }),
    headline: new FormControl('', { nonNullable: true, validators: Validators.required }),
    city: new FormControl('Cairo', { nonNullable: true }),
    code: new FormControl('', { nonNullable: true, validators: Validators.minLength(6) }),
    grade: new FormControl<string | null>(null, Validators.required),
    days: new FormControl<string[]>([], { nonNullable: true, validators: Validators.required }),
    startDate: new FormControl<Date | null>(null, Validators.required),
  });

  protected readonly today = new Date();
  private readonly inDays = (days: number) =>
    new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate() + days);

  protected readonly sessionDate = signal<CalendarValue>(this.inDays(2));
  protected readonly period = signal<CalendarValue>({ start: this.inDays(3), end: this.inDays(9) });
  protected readonly trip = signal<CalendarValue>(null);
  protected readonly maxDate = this.inDays(90);
  protected readonly sessionDays = [1, 4, 8, 11, 15].map(this.inDays);
  /** No sessions on Fridays. */
  protected readonly noFridays = (date: Date) => date.getDay() !== 5;

  protected describe(value: CalendarValue): string {
    const day = (date: Date | null) => date?.toDateString() ?? '…';
    if (value instanceof Date) return day(value);
    if (value) return `${day((value as DateRange).start)} → ${day((value as DateRange).end)}`;
    return '—';
  }

  protected readonly grades: DropdownOption[] = [
    { value: 'sec1', label: 'Secondary 1' },
    { value: 'sec2', label: 'Secondary 2' },
    { value: 'sec3', label: 'Secondary 3' },
    { value: 'prep3', label: 'Preparatory 3', disabled: true },
  ];

  protected readonly days: DropdownOption[] = [
    { value: 'sat', label: 'Saturday' },
    { value: 'sun', label: 'Sunday' },
    { value: 'mon', label: 'Monday' },
    { value: 'tue', label: 'Tuesday' },
    { value: 'wed', label: 'Wednesday' },
    { value: 'thu', label: 'Thursday' },
    { value: 'fri', label: 'Friday', disabled: true },
  ];

  protected readonly subjectOptions: DropdownOption[] = [
    { value: 'math', label: 'Mathematics', description: 'Algebra, calculus, geometry', icon: 'star' },
    { value: 'arabic', label: 'Arabic', description: 'Grammar and literature', icon: 'info' },
    { value: 'english', label: 'English', description: 'Reading and writing', icon: 'user' },
    { value: 'physics', label: 'Physics', description: 'Mechanics and electricity', icon: 'play' },
    { value: 'chemistry', label: 'Chemistry', description: 'Organic and inorganic', icon: 'eye' },
    { value: 'biology', label: 'Biology', icon: 'bell' },
    { value: 'history', label: 'History', icon: 'clock' },
    { value: 'geography', label: 'Geography', icon: 'calendar' },
  ];
  protected readonly pickedSubject = signal<string | null>('math');
  protected readonly pickedSubjects = signal<string[]>(['math', 'physics']);

  protected readonly steps = [
    { label: 'Account' },
    { label: 'Profile & photo' },
    { label: 'Subjects' },
    { label: 'Documents' },
    { label: 'Review' },
  ];

  protected readonly tabs: TabItem[] = [
    { id: 'upcoming', label: 'Upcoming', count: 3 },
    { id: 'past', label: 'Past' },
    { id: 'drafts', label: 'Drafts', disabled: true },
  ];

  protected readonly teacher: Teacher = {
    id: 1,
    name: 'Mr. Tarek Abdelaziz',
    summary: '12 yrs experience · 1,284 reviews',
    rating: 4.9,
    tags: ['Large live class', 'Cairo'],
    price: 180,
    duration: '90 min',
    nextSession: 'Sat · 7:00 pm',
    seats: '42 of 500',
  };

  protected readonly live: Session = {
    title: 'Calculus · Limits',
    teacher: 'Mr. Tarek Abdelaziz',
    startsAt: 'Today · 7:00 pm',
    duration: '90 min',
    seats: '458 of 470 joined',
    status: 'live',
  };

  protected readonly upcoming: Session = {
    title: 'Calculus · Derivatives',
    startsAt: 'Tue · 7:00 pm',
    duration: '90 min',
    seats: '212 of 500',
    status: 'upcoming',
  };

  protected readonly adminMenu: NavItem[] = [
    { label: 'Overview', link: '/', exact: true },
    { label: 'Teachers', link: '/admin/teachers', badge: 2 },
    { label: 'Payments', link: '/admin/payments' },
    { label: 'Disputes', link: '/admin/disputes', badge: 3 },
  ];

  protected readonly columns: TableColumn<Account>[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'city', label: 'Governorate', sortable: true },
    { key: 'wallet', label: 'Wallet', sortable: true, align: 'end', format: (a) => `${a.wallet.toLocaleString()} EGP` },
    { key: 'status', label: 'Status' },
  ];

  protected readonly accounts: Account[] = [
    { id: 1, name: 'Ahmed Mostafa', role: 'Student · Sec 3', city: 'Cairo', wallet: 1250, status: { label: 'Active', tone: 'success' } },
    { id: 2, name: 'Mona Ibrahim', role: 'Parent', city: 'Cairo', wallet: 2400, status: { label: 'Active', tone: 'success' } },
    { id: 3, name: 'Omar Khaled', role: 'Student · Sec 3', city: 'Alexandria', wallet: 0, status: { label: 'Flagged', tone: 'warning' } },
    { id: 4, name: 'Salma Adel', role: 'Student · Sec 2', city: 'Giza', wallet: 85, status: { label: 'Suspended', tone: 'danger' } },
  ];
}
