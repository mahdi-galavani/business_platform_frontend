import { errorMessage } from '../../core/api';
import { moduleLabel } from '../../core/access-labels';

type ModuleErrorBody = { code?: unknown; modules?: unknown; detail?: unknown } | null | undefined;

/** Builds an actionable, user-facing reason for rejected module enable/disable operations. */
export function moduleChangeErrorMessage(error: unknown, moduleKey: string, enabling: boolean): string {
  const body = (error as { error?: ModuleErrorBody } | null | undefined)?.error;
  const code = typeof body?.code === 'string' ? body.code : '';
  const modules = Array.isArray(body?.modules) ? body.modules.map(String) : [];
  const names = modules.map(key => `«${moduleLabel(key)}» (${key})`).join('، ');
  const target = `«${moduleLabel(moduleKey)}»`;

  switch (code) {
    case 'module_dependencies_missing':
      return names
        ? `برای فعال‌سازی ${target} ابتدا ماژول‌های وابسته ${names} را فعال کنید؛ سپس دوباره «فعال‌سازی» را بزنید.`
        : `برای فعال‌سازی ${target} ابتدا ماژول‌های وابسته آن را فعال کنید؛ سپس دوباره تلاش کنید.`;
    case 'module_dependents_enabled':
      return names
        ? `تا زمانی که ${names} فعال است، ${target} قابل غیرفعال‌سازی نیست؛ ابتدا آن ماژول‌ها را غیرفعال کنید و سپس دوباره تلاش کنید.`
        : `تا زمانی که ماژول‌های وابسته فعال‌اند، ${target} قابل غیرفعال‌سازی نیست؛ ابتدا آن‌ها را غیرفعال کنید.`;
    case 'module_core_protected':
      return `${target} از ماژول‌های پایه است و غیرفعال‌سازی آن مجاز نیست.`;
    case 'module_unavailable':
      return `${target} در سامانه معلق یا منسوخ است و قابل تغییر نیست.`;
    case 'module_unknown':
      return `ماژول ${target} در سامانه ثبت نشده است.`;
    default:
      return enabling
        ? `فعال‌سازی ${target} انجام نشد: ${errorMessage(error)}`
        : `غیرفعال‌سازی ${target} انجام نشد: ${errorMessage(error)}`;
  }
}
