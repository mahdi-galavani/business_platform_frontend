import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  signal
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS_SHORT,
  JalaliDate,
  formatJalaliDateTimeDisplay,
  formatJalaliLong,
  formatJalaliNumeric,
  isoDateToJalali,
  jalaliDateTimeToLocalIso,
  jalaliMonthLength,
  jalaliToIsoDate,
  jalaliWeekday,
  parseDateTimeToLocal,
  parseJalaliInput,
  sameJalaliDate,
  toPersianDigits,
  todayJalali
} from '../date/jalali';
import { IconComponent } from './icon.component';

interface CalendarCell {
  date: JalaliDate;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isFriday: boolean;
  label: string;
}

const YEAR_RANGE_PAST = 20;
const YEAR_RANGE_FUTURE = 10;
const POPOVER_WIDTH = 304;
const POPOVER_EST_HEIGHT_DATE = 368;
const POPOVER_EST_HEIGHT_TIME = 432;

@Component({
  selector: 'app-jalali-date-picker',
  imports: [IconComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JalaliDatePickerComponent),
      multi: true
    }
  ],
  templateUrl: './jalali-date-picker.component.html'
})
export class JalaliDatePickerComponent implements ControlValueAccessor {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly mode = input<'date' | 'datetime'>('date');
  readonly placeholder = input<string>('');
  readonly name = input<string>('');
  readonly inputId = input<string>('');

  readonly months = JALALI_MONTHS;
  readonly weekdays = JALALI_WEEKDAYS_SHORT;
  readonly hours = Array.from({ length: 24 }, (_, i) => i);
  readonly minutes = Array.from({ length: 60 }, (_, i) => i);

  private readonly today = todayJalali();
  readonly open = signal(false);
  readonly disabled = signal(false);

  readonly selectedDate = signal<JalaliDate | null>(null);
  readonly selectedHour = signal<number>(12);
  readonly selectedMinute = signal<number>(0);

  readonly viewYear = signal<number>(this.today.jy);
  readonly viewMonth = signal<number>(this.today.jm);

  private readonly typedDraft = signal<string | null>(null);
  readonly posTop = signal(0);
  readonly posLeft = signal(0);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  readonly effectivePlaceholder = computed(() => {
    const custom = this.placeholder().trim();
    if (custom) return custom;
    return this.mode() === 'datetime' ? 'مثال: ۱۴۰۵/۱۰/۰۷ · ۱۴:۳۰' : 'مثال: ۱۴۰۵/۱۰/۰۷';
  });

  readonly hasValue = computed(() => this.selectedDate() !== null);

  readonly displayText = computed(() => {
    const draft = this.typedDraft();
    if (draft !== null) return draft;
    const sel = this.selectedDate();
    if (!sel) return '';
    if (this.mode() === 'datetime') {
      return formatJalaliDateTimeDisplay({
        ...sel,
        hour: this.selectedHour(),
        minute: this.selectedMinute()
      });
    }
    return formatJalaliNumeric(sel);
  });

  readonly yearOptions = computed(() => {
    const base = this.today.jy;
    const current = this.viewYear();
    const min = Math.min(base - YEAR_RANGE_PAST, current - 2);
    const max = Math.max(base + YEAR_RANGE_FUTURE, current + 2);
    const list: number[] = [];
    for (let y = max; y >= min; y--) {
      list.push(y);
    }
    return list;
  });

  readonly cells = computed<CalendarCell[]>(() => {
    const jy = this.viewYear();
    const jm = this.viewMonth();
    const daysInMonth = jalaliMonthLength(jy, jm);
    const firstWeekday = jalaliWeekday(jy, jm, 1); // 0=Sat .. 6=Fri
    const sel = this.selectedDate();

    const prevYear = jm === 1 ? jy - 1 : jy;
    const prevMonth = jm === 1 ? 12 : jm - 1;
    const prevMonthDays = jalaliMonthLength(prevYear, prevMonth);

    const nextYear = jm === 12 ? jy + 1 : jy;
    const nextMonth = jm === 12 ? 1 : jm + 1;

    const list: CalendarCell[] = [];

    // Leading days from previous month
    for (let i = firstWeekday - 1; i >= 0; i--) {
      const date: JalaliDate = { jy: prevYear, jm: prevMonth, jd: prevMonthDays - i };
      list.push({
        date,
        inCurrentMonth: false,
        isToday: sameJalaliDate(date, this.today),
        isSelected: sameJalaliDate(date, sel),
        isFriday: jalaliWeekday(date.jy, date.jm, date.jd) === 6,
        label: toPersianDigits(date.jd)
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const date: JalaliDate = { jy, jm, jd: d };
      list.push({
        date,
        inCurrentMonth: true,
        isToday: sameJalaliDate(date, this.today),
        isSelected: sameJalaliDate(date, sel),
        isFriday: jalaliWeekday(jy, jm, d) === 6,
        label: toPersianDigits(d)
      });
    }

    // Trailing days to complete 6 rows (42 cells) or clean final week
    const target = list.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (list.length < target) {
      const date: JalaliDate = { jy: nextYear, jm: nextMonth, jd: nextDay++ };
      list.push({
        date,
        inCurrentMonth: false,
        isToday: sameJalaliDate(date, this.today),
        isSelected: sameJalaliDate(date, sel),
        isFriday: jalaliWeekday(date.jy, date.jm, date.jd) === 6,
        label: toPersianDigits(date.jd)
      });
    }

    return list;
  });

  writeValue(value: unknown): void {
    this.typedDraft.set(null);
    if (!value || typeof value !== 'string' || !value.trim()) {
      this.selectedDate.set(null);
      return;
    }

    if (this.mode() === 'datetime') {
      const dt = parseDateTimeToLocal(value);
      if (dt) {
        this.selectedDate.set({ jy: dt.jy, jm: dt.jm, jd: dt.jd });
        this.selectedHour.set(dt.hour);
        this.selectedMinute.set(dt.minute);
        this.viewYear.set(dt.jy);
        this.viewMonth.set(dt.jm);
      } else {
        this.selectedDate.set(null);
      }
      return;
    }

    const j = isoDateToJalali(value);
    if (j) {
      this.selectedDate.set(j);
      this.viewYear.set(j.jy);
      this.viewMonth.set(j.jm);
    } else {
      // Handle rare ISO timestamp passed into date-only picker using local calendar day
      const dt = parseDateTimeToLocal(value);
      if (dt) {
        this.selectedDate.set({ jy: dt.jy, jm: dt.jm, jd: dt.jd });
        this.viewYear.set(dt.jy);
        this.viewMonth.set(dt.jm);
      } else {
        this.selectedDate.set(null);
      }
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    if (isDisabled) this.open.set(false);
  }

  onControlClick(event: MouseEvent): void {
    if (this.disabled()) return;
    event.stopPropagation();
    if (!this.open()) this.openPopover();
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) return;
    if (this.open()) {
      this.close();
    } else {
      this.openPopover();
    }
  }

  openPopover(): void {
    if (this.disabled()) return;
    const sel = this.selectedDate();
    if (sel) {
      this.viewYear.set(sel.jy);
      this.viewMonth.set(sel.jm);
    } else {
      const now = todayJalali();
      this.viewYear.set(now.jy);
      this.viewMonth.set(now.jm);
    }
    this.updatePosition();
    this.open.set(true);
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
  }

  prevMonth(): void {
    if (this.viewMonth() === 1) {
      this.viewMonth.set(12);
      this.viewYear.set(this.viewYear() - 1);
    } else {
      this.viewMonth.set(this.viewMonth() - 1);
    }
  }

  nextMonth(): void {
    if (this.viewMonth() === 12) {
      this.viewMonth.set(1);
      this.viewYear.set(this.viewYear() + 1);
    } else {
      this.viewMonth.set(this.viewMonth() + 1);
    }
  }

  setViewMonth(raw: string): void {
    const m = Number(raw);
    if (m >= 1 && m <= 12) this.viewMonth.set(m);
  }

  setViewYear(raw: string): void {
    const y = Number(raw);
    if (y >= 1200 && y <= 1600) this.viewYear.set(y);
  }

  selectDate(date: JalaliDate): void {
    this.typedDraft.set(null);
    this.selectedDate.set(date);
    this.viewYear.set(date.jy);
    this.viewMonth.set(date.jm);
    this.emitCurrent();
    if (this.mode() === 'date') {
      this.close();
    }
  }

  setHour(raw: string): void {
    const h = Number(raw);
    if (Number.isInteger(h) && h >= 0 && h <= 23) {
      this.selectedHour.set(h);
      if (!this.selectedDate()) {
        this.selectedDate.set(todayJalali());
      }
      this.emitCurrent();
    }
  }

  setMinute(raw: string): void {
    const m = Number(raw);
    if (Number.isInteger(m) && m >= 0 && m <= 59) {
      this.selectedMinute.set(m);
      if (!this.selectedDate()) {
        this.selectedDate.set(todayJalali());
      }
      this.emitCurrent();
    }
  }

  pickToday(): void {
    const now = new Date();
    const t = todayJalali(now);
    this.typedDraft.set(null);
    this.selectedDate.set(t);
    this.viewYear.set(t.jy);
    this.viewMonth.set(t.jm);
    if (this.mode() === 'datetime') {
      this.selectedHour.set(now.getHours());
      this.selectedMinute.set(now.getMinutes());
    }
    this.emitCurrent();
    if (this.mode() === 'date') {
      this.close();
    }
  }

  clear(event?: Event): void {
    event?.stopPropagation();
    this.typedDraft.set(null);
    this.selectedDate.set(null);
    this.onChange('');
    this.onTouched();
  }

  onTextInput(raw: string): void {
    this.typedDraft.set(raw);
    if (!raw.trim()) {
      this.selectedDate.set(null);
      this.onChange('');
    }
  }

  onEnter(event: Event): void {
    event.preventDefault();
    this.commitTypedValue();
    this.close();
  }

  commitTypedValue(): void {
    const draft = this.typedDraft();
    if (draft === null) return;
    const trimmed = draft.trim();
    this.typedDraft.set(null);

    if (!trimmed) {
      this.selectedDate.set(null);
      this.onChange('');
      return;
    }

    // Allow optional time part in datetime mode: e.g. 1405/10/07 14:30 or 1405/10/07 · 14:30
    const parts = trimmed.split(/[·\s]+/).filter(Boolean);
    const parsedDate = parseJalaliInput(parts[0] ?? '');
    if (!parsedDate) return; // Revert to previous valid value instead of emitting corrupted date

    this.selectedDate.set(parsedDate);
    this.viewYear.set(parsedDate.jy);
    this.viewMonth.set(parsedDate.jm);

    if (this.mode() === 'datetime' && parts[1]) {
      const normalizedTime = parts[1].replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
      const tm = /^(\d{1,2}):(\d{1,2})$/.exec(normalizedTime);
      if (tm) {
        const h = Number(tm[1]);
        const m = Number(tm[2]);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
          this.selectedHour.set(h);
          this.selectedMinute.set(m);
        }
      }
    }

    this.emitCurrent();
  }

  fa(n: number): string {
    return toPersianDigits(n);
  }

  faPad(n: number): string {
    return toPersianDigits(String(n).padStart(2, '0'));
  }

  longLabel(date: JalaliDate): string {
    return formatJalaliLong(date, true);
  }

  private emitCurrent(): void {
    const sel = this.selectedDate();
    if (!sel) {
      this.onChange('');
      return;
    }
    if (this.mode() === 'datetime') {
      this.onChange(
        jalaliDateTimeToLocalIso({
          ...sel,
          hour: this.selectedHour(),
          minute: this.selectedMinute()
        })
      );
      return;
    }
    this.onChange(jalaliToIsoDate(sel));
  }

  private updatePosition(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    const estHeight = this.mode() === 'datetime' ? POPOVER_EST_HEIGHT_TIME : POPOVER_EST_HEIGHT_DATE;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;

    // Align right edge with trigger in RTL, clamped inside viewport
    let left = rect.right - POPOVER_WIDTH;
    if (left < margin) left = margin;
    if (left + POPOVER_WIDTH > vw - margin) left = Math.max(margin, vw - POPOVER_WIDTH - margin);

    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const top =
      spaceBelow >= estHeight || spaceBelow >= spaceAbove
        ? Math.min(rect.bottom + 6, Math.max(margin, vh - estHeight - margin))
        : Math.max(margin, rect.top - estHeight - 6);

    this.posLeft.set(Math.round(left));
    this.posTop.set(Math.round(top));
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.close();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.open()) this.updatePosition();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.open()) this.updatePosition();
  }
}
