import { describe, expect, it } from 'vitest';
import { display, label } from './labels';

describe('display formatting', () => {
  it('formats empty values and booleans', () => {
    expect(display(null)).toBe('—');
    expect(display(false)).toBe('خیر');
    expect(display(true)).toBe('بله');
  });
  it('keeps identifiers and labels unknown fields without data loss', () => {
    expect(display('abc-123')).toBe('abc-123');
    expect(label('newField')).toBe('newField');
    expect(label('title')).toBe('عنوان');
  });
  it('formats numeric values using Persian digits', () => {
    expect(display(123)).toBe((123).toLocaleString('fa-IR'));
  });
});
