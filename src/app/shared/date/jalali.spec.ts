import { describe, expect, it } from 'vitest';
import {
  d2g,
  formatIsoDate,
  formatJalaliValue,
  g2d,
  isLeapJalaliYear,
  jalaliMonthLength,
  jalaliWeekday,
  localDateTimeToUtcIso,
  parseIsoDate,
  parseJalaliInput,
  toGregorian,
  toJalali
} from './jalali';

describe('jalali calendar conversion', () => {
  it('matches known Nowruz equinoxes and exact dates', () => {
    // 1403-01-01 = 2024-03-20 (1403 is leap year)
    expect(toJalali(2024, 3, 20)).toEqual({ jy: 1403, jm: 1, jd: 1 });
    expect(toGregorian(1403, 1, 1)).toEqual({ gy: 2024, gm: 3, gd: 20 });

    // 1403-12-30 = 2025-03-20 (30th Esfand of leap year 1403!)
    expect(isLeapJalaliYear(1403)).toBe(true);
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(toJalali(2025, 3, 20)).toEqual({ jy: 1403, jm: 12, jd: 30 });
    expect(toGregorian(1403, 12, 30)).toEqual({ gy: 2025, gm: 3, gd: 20 });

    // 1404-01-01 = 2025-03-21 (1404 is NOT leap year)
    expect(isLeapJalaliYear(1404)).toBe(false);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(toJalali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 });
    expect(toGregorian(1404, 1, 1)).toEqual({ gy: 2025, gm: 3, gd: 21 });

    // 1405-10-07 = 2026-12-28
    expect(toJalali(2026, 12, 28)).toEqual({ jy: 1405, jm: 10, jd: 7 });
    expect(toGregorian(1405, 10, 7)).toEqual({ gy: 2026, gm: 12, gd: 28 });

    // Leap year check around 1399 and 1408
    expect(isLeapJalaliYear(1399)).toBe(true);
    expect(isLeapJalaliYear(1408)).toBe(true);
    expect(toGregorian(1408, 12, 30)).toEqual({ gy: 2030, gm: 3, gd: 20 });
  });

  it('round-trips every single day from 2020-01-01 through 2035-12-31 with zero drift', () => {
    const start = g2d(2020, 1, 1);
    const end = g2d(2035, 12, 31);
    for (let jdn = start; jdn <= end; jdn++) {
      const g = d2g(jdn);
      const j = toJalali(g.gy, g.gm, g.gd);
      expect(toGregorian(j.jy, j.jm, j.jd)).toEqual(g);
    }
  });

  it('matches browser Intl fa-IR-u-ca-persian across equinoxes and random dates', () => {
    const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    });
    const dates: [number, number, number][] = [
      [2020, 3, 20], [2021, 3, 20], [2021, 3, 21],
      [2024, 2, 29], [2024, 3, 20], [2025, 3, 20],
      [2025, 3, 21], [2026, 3, 21], [2026, 12, 28],
      [2028, 3, 20], [2030, 3, 20], [2030, 3, 21]
    ];
    for (const [gy, gm, gd] of dates) {
      const parts = fmt.formatToParts(new Date(Date.UTC(gy, gm - 1, gd, 12, 0, 0)));
      const expectedJy = Number(parts.find(p => p.type === 'year')?.value);
      const expectedJm = Number(parts.find(p => p.type === 'month')?.value);
      const expectedJd = Number(parts.find(p => p.type === 'day')?.value);
      expect(toJalali(gy, gm, gd)).toEqual({ jy: expectedJy, jm: expectedJm, jd: expectedJd });
    }
  });

  it('computes Iranian weekday (0 = Saturday) accurately', () => {
    // 2026-12-28 is Monday -> Saturday=0, Sunday=1, Monday=2
    const j = toJalali(2026, 12, 28);
    expect(jalaliWeekday(j.jy, j.jm, j.jd)).toBe(2);
    // 2026-12-26 is Saturday -> 0
    const sat = toJalali(2026, 12, 26);
    expect(jalaliWeekday(sat.jy, sat.jm, sat.jd)).toBe(0);
    // 2026-12-25 is Friday -> 6
    const fri = toJalali(2026, 12, 25);
    expect(jalaliWeekday(fri.jy, fri.jm, fri.jd)).toBe(6);
  });

  it('formats date-only ISO strings without timezone shift', () => {
    // Even in negative UTC offsets (e.g. UTC-8), '2026-12-28' MUST stay 1405/10/07
    expect(formatJalaliValue('2026-12-28')).toBe('۱۴۰۵/۱۰/۰۷');
    expect(formatJalaliValue('2025-03-20')).toBe('۱۴۰۳/۱۲/۳۰');
    expect(formatJalaliValue('2025-03-21')).toBe('۱۴۰۴/۰۱/۰۱');
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(formatIsoDate(2026, 12, 28)).toBe('2026-12-28');
  });

  it('parses Persian and Latin Jalali user input safely', () => {
    expect(parseJalaliInput('۱۴۰۵/۱۰/۰۷')).toEqual({ jy: 1405, jm: 10, jd: 7 });
    expect(parseJalaliInput('1403/12/30')).toEqual({ jy: 1403, jm: 12, jd: 30 });
    expect(parseJalaliInput('1404/12/30')).toBeNull(); // 1404 is not a leap year
    const utc = localDateTimeToUtcIso('2026-12-28T14:30');
    const back = new Date(utc);
    expect(back.getFullYear()).toBe(2026);
    expect(back.getMonth() + 1).toBe(12);
    expect(back.getDate()).toBe(28);
    expect(back.getHours()).toBe(14);
    expect(back.getMinutes()).toBe(30);
  });
});
