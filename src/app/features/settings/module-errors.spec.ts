import { describe, expect, it } from 'vitest';
import { moduleChangeErrorMessage } from './module-errors';

describe('module change error messages', () => {
  it('explains missing dependencies before enabling a module', () => {
    const message = moduleChangeErrorMessage(
      { status: 400, error: { code: 'module_dependencies_missing', modules: ['academy'], detail: 'Missing hard module dependencies: academy' } },
      'lms',
      true
    );
    expect(message).toContain('یادگیری و ارزیابی');
    expect(message).toContain('آکادمی');
    expect(message).toContain('فعال کنید');
  });

  it('explains which enabled dependents block disabling a module', () => {
    const message = moduleChangeErrorMessage(
      { status: 400, error: { code: 'module_dependents_enabled', modules: ['lms'], detail: 'Enabled modules depend on this module: lms' } },
      'academy',
      false
    );
    expect(message).toContain('آکادمی');
    expect(message).toContain('یادگیری و ارزیابی');
    expect(message).toContain('غیرفعال کنید');
  });

  it('falls back to the generic error message for unknown responses', () => {
    const message = moduleChangeErrorMessage({ status: 500, error: {} }, 'commerce', false);
    expect(message).toContain('فروشگاه و فروش');
    expect(message).toContain('انجام نشد');
  });
});
