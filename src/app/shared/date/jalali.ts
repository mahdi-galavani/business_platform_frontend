export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

export interface GregorianDate {
  gy: number;
  gm: number;
  gd: number;
}

export interface JalaliDateTime extends JalaliDate {
  hour: number;
  minute: number;
}

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند'
] as const;

export const JALALI_WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const;

export const JALALI_WEEKDAYS_FULL = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه'
] as const;

// Astronomical break points for exact Jalali leap year calculation (Borkowski algorithm).
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635,
  2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

function pad2(n: number): string {
  return String(Math.trunc(n)).padStart(2, '0');
}

function pad4(n: number): string {
  return String(Math.trunc(n)).padStart(4, '0');
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

function jalCal(jy: number, withoutLeap = false): { leap: number; gy: number; march: number } {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;

  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new RangeError(`Invalid Jalaali year: ${jy}`);
  }

  for (let i = 1; i < bl; i++) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (withoutLeap) return { leap: 0, gy, march };

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

export function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

export function d2g(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

export function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy, true);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

export function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy, false);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }

  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export function toJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy: number, jm: number, jd: number): GregorianDate {
  return d2g(j2d(jy, jm, jd));
}

export function isLeapJalaliYear(jy: number): boolean {
  return jalCal(jy, false).leap === 0;
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaliYear(jy) ? 30 : 29;
}

export function isValidJalaliDate(jy: number, jm: number, jd: number): boolean {
  return (
    Number.isInteger(jy) &&
    Number.isInteger(jm) &&
    Number.isInteger(jd) &&
    jy >= 1200 &&
    jy <= 1600 &&
    jm >= 1 &&
    jm <= 12 &&
    jd >= 1 &&
    jd <= jalaliMonthLength(jy, jm)
  );
}

/** 0 = Saturday (شنبه) ... 6 = Friday (جمعه) */
export function jalaliWeekday(jy: number, jm: number, jd: number): number {
  const w = (j2d(jy, jm, jd) + 2) % 7;
  return w < 0 ? w + 7 : w;
}

export function sameJalaliDate(a: JalaliDate | null, b: JalaliDate | null): boolean {
  return !!a && !!b && a.jy === b.jy && a.jm === b.jm && a.jd === b.jd;
}

export function formatIsoDate(gy: number, gm: number, gd: number): string {
  return `${pad4(gy)}-${pad2(gm)}-${pad2(gd)}`;
}

/**
 * Pure string/integer parser for ISO date-only strings (`YYYY-MM-DD`).
 * Never uses `new Date(iso)` so it cannot shift by timezone offset.
 */
export function parseIsoDate(value: string | null | undefined): GregorianDate | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const gy = Number(match[1]);
  const gm = Number(match[2]);
  const gd = Number(match[3]);
  if (gm < 1 || gm > 12 || gd < 1 || gd > 31) return null;
  // Validate calendar rollover (e.g. reject 2026-02-30)
  const check = d2g(g2d(gy, gm, gd));
  if (check.gy !== gy || check.gm !== gm || check.gd !== gd) return null;
  return { gy, gm, gd };
}

/**
 * Parses either a local wall-clock string `YYYY-MM-DDTHH:mm` (no TZ suffix)
 * or a full ISO instant with timezone (`Z` or `±HH:mm`) into local date/time parts.
 */
export function parseDateTimeToLocal(value: string | null | undefined): JalaliDateTime | null {
  if (!value) return null;
  const trimmed = value.trim();

  // Local wall-clock format emitted by picker / datetime-local inputs (no timezone shift)
  const localMatch = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (localMatch) {
    const gy = Number(localMatch[1]);
    const gm = Number(localMatch[2]);
    const gd = Number(localMatch[3]);
    const hour = Number(localMatch[4]);
    const minute = Number(localMatch[5]);
    if (hour > 23 || minute > 59) return null;
    const j = toJalali(gy, gm, gd);
    return { ...j, hour, minute };
  }

  // Date-only string treated purely as calendar date at 00:00
  const dateOnly = parseIsoDate(trimmed);
  if (dateOnly) {
    const j = toJalali(dateOnly.gy, dateOnly.gm, dateOnly.gd);
    return { ...j, hour: 0, minute: 0 };
  }

  // Full ISO instant with timezone offset or Z
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  const j = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return { ...j, hour: d.getHours(), minute: d.getMinutes() };
}

/**
 * Formats local Jalali date & time into `YYYY-MM-DDTHH:mm` (no TZ suffix),
 * preserving exact user-selected local wall-clock time.
 */
export function jalaliDateTimeToLocalIso(dt: JalaliDateTime): string {
  const g = toGregorian(dt.jy, dt.jm, dt.jd);
  return `${formatIsoDate(g.gy, g.gm, g.gd)}T${pad2(dt.hour)}:${pad2(dt.minute)}`;
}

/**
 * Converts a local `YYYY-MM-DDTHH:mm` string or ISO string into a UTC ISO instant
 * for backend submission without off-by-one timezone hacks.
 */
export function localDateTimeToUtcIso(value: string): string {
  const localMatch = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (localMatch) {
    const d = new Date(
      Number(localMatch[1]),
      Number(localMatch[2]) - 1,
      Number(localMatch[3]),
      Number(localMatch[4]),
      Number(localMatch[5]),
      Number(localMatch[6] ?? 0)
    );
    return d.toISOString();
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

export function jalaliToIsoDate(j: JalaliDate): string {
  const g = toGregorian(j.jy, j.jm, j.jd);
  return formatIsoDate(g.gy, g.gm, g.gd);
}

export function isoDateToJalali(value: string | null | undefined): JalaliDate | null {
  const g = parseIsoDate(value);
  if (!g) return null;
  return toJalali(g.gy, g.gm, g.gd);
}

export function todayJalali(now: Date = new Date()): JalaliDate {
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function parseJalaliInput(input: string): JalaliDate | null {
  const cleaned = toLatinDigits(input).trim().replace(/[.\-]/g, '/');
  const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(cleaned);
  if (!match) return null;
  const jy = Number(match[1]);
  const jm = Number(match[2]);
  const jd = Number(match[3]);
  return isValidJalaliDate(jy, jm, jd) ? { jy, jm, jd } : null;
}

export function formatJalaliNumeric(j: JalaliDate, persianDigits = true): string {
  const raw = `${pad4(j.jy)}/${pad2(j.jm)}/${pad2(j.jd)}`;
  return persianDigits ? toPersianDigits(raw) : raw;
}

export function formatJalaliLong(j: JalaliDate, includeWeekday = false): string {
  const base = `${toPersianDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${toPersianDigits(j.jy)}`;
  if (!includeWeekday) return base;
  return `${JALALI_WEEKDAYS_FULL[jalaliWeekday(j.jy, j.jm, j.jd)]}، ${base}`;
}

export function formatJalaliDateTimeDisplay(dt: JalaliDateTime, persianDigits = true): string {
  const raw = `${pad4(dt.jy)}/${pad2(dt.jm)}/${pad2(dt.jd)} · ${pad2(dt.hour)}:${pad2(dt.minute)}`;
  return persianDigits ? toPersianDigits(raw) : raw;
}

/**
 * Formats an API date string (`YYYY-MM-DD`) or timestamp (`YYYY-MM-DDTHH:mm...`)
 * accurately in the Jalali (Shamsi) calendar without timezone day-shift bugs.
 */
export function formatJalaliValue(value: unknown, mode: 'auto' | 'date' | 'datetime' = 'auto'): string {
  if (value === null || value === undefined || value === '') return '—';
  const str = String(value).trim();

  // Pure calendar date: YYYY-MM-DD (never pass through new Date())
  const dateOnly = parseIsoDate(str);
  if (dateOnly) {
    return formatJalaliNumeric(toJalali(dateOnly.gy, dateOnly.gm, dateOnly.gd), true);
  }

  // ISO timestamp: convert instant to local calendar date & time
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const dt = parseDateTimeToLocal(str);
    if (!dt) return str;
    if (mode === 'date') {
      return formatJalaliNumeric(dt, true);
    }
    return `${formatJalaliLong(dt)}، ${toPersianDigits(pad2(dt.hour))}:${toPersianDigits(pad2(dt.minute))}`;
  }

  return str;
}
