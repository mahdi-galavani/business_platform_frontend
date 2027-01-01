import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { moduleLabel } from '../../core/access-labels';
import { AuthSession } from '../../core/auth';
import { ThemeService } from '../../core/theme.service';
import { IconComponent } from '../../shared/ui/icon.component';
import { StatusIndicatorComponent, StatusTone } from '../../shared/ui/status-indicator/status-indicator.component';
import { ThemeStudioComponent } from './theme-studio.component';
import { moduleChangeErrorMessage } from './module-errors';

type SettingsTab = 'appearance' | 'branding' | 'modules';

@Component({
  imports: [GridActionsComponent, FormsModule, RouterLink, IconComponent, StatusIndicatorComponent, ThemeStudioComponent],
  templateUrl: './settings.component.html'
})
export class SettingsComponent {
  private readonly feedback = inject(OperationFeedback);
  readonly tab = input<string>();
  private readonly api = inject(PlatformApi);
  private readonly theme = inject(ThemeService);
  private readonly auth = inject(AuthSession);

  readonly canViewBranding = computed(() =>
    this.auth.hasAnyPermission(['tenant.profile.read', 'tenant.profile.update']));
  readonly canManageModules = computed(() =>
    this.auth.hasAnyPermission(['tenant.module.read', 'tenant.module.manage']));
  readonly canToggleModules = computed(() => this.auth.hasPermission('tenant.module.manage'));

  readonly activeTab = signal<SettingsTab>('branding');
  form: Record<string, string> = {};
  readonly loaded = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly modules = signal<Row[]>([]);
  readonly modulesLoading = signal(false);
  readonly moduleBusyKey = signal('');
  readonly modulesError = signal('');
  readonly modulesMessage = signal('');

  readonly heading = computed(() => {
    switch (this.activeTab()) {
      case 'appearance':
        return {
          icon: 'palette',
          title: 'ظاهر و تم‌ها',
          desc: 'مدیریت تم‌های آماده، توکن‌های رنگی، تایپوگرافی و پیش‌نمایش زنده وب‌سایت و فروشگاه.'
        };
      case 'modules':
        return {
          icon: 'layers',
          title: 'ماژول‌های کسب‌وکار',
          desc: 'فعال یا غیرفعال کردن بخش‌های فروشگاه، آکادمی، مدیریت محتوا و سایر قابلیت‌ها برای سازمان.'
        };
      default:
        return {
          icon: 'briefcase',
          title: 'مشخصات سازمان',
          desc: 'نام نمایشی، زبان، منطقه زمانی و تنظیمات پایه وب‌سایت عمومی سازمان.'
        };
    }
  });

  constructor() {
    effect(() => {
      const t = this.tab();
      // Track capability signals so a direct visit to /settings/modules resolves once `/auth/me` finishes loading.
      const canManageModules = this.canManageModules();
      const canViewBranding = this.canViewBranding();
      untracked(() => {
        let next: SettingsTab = t === 'appearance' ? 'appearance' : t === 'modules' ? 'modules' : 'branding';
        if (next === 'modules' && !canManageModules) next = canViewBranding ? 'branding' : 'modules';
        if (next !== 'modules' && !canViewBranding) next = 'modules';
        this.selectTab(next);
      });
    });
  }

  /** Switching tabs must start the tab's data load even when the route does not change. */
  selectTab(tab: SettingsTab): void {
    if (tab === 'modules' && !this.canManageModules()) return;
    if (tab !== 'modules' && !this.canViewBranding()) return;
    this.activeTab.set(tab);
    if (tab === 'modules') {
      if (this.modules().length === 0) this.loadModules();
    } else if (tab === 'branding' && !this.loaded() && !this.busy()) {
      this.load();
    }
  }

  moduleLabel = moduleLabel;

  /** Distinguishes tenant-disabled modules from platform-suspended or deprecated registry entries. */
  moduleStatus(row: Row): { label: string; tone: StatusTone } {
    if (row['status'] === 'ACTIVE') {
      return row['enabled']
        ? { label: 'فعال', tone: 'success' }
        : { label: 'غیرفعال‌شده', tone: 'warning' };
    }
    if (row['status'] === 'SUSPENDED') return { label: 'معلق در سامانه', tone: 'danger' };
    return { label: 'منسوخ', tone: 'neutral' };
  }

  /** Core modules are exposed by the API as non-removable and match the backend registry. */
  isCoreModule(row: Row): boolean {
    return row['core'] === true;
  }

  moduleActionLabel(row: Row): string {
    const key = String(row['key'] ?? '');
    if (this.moduleBusyKey() === key) return 'در حال اعمال…';
    if (this.isCoreModule(row)) return 'ماژول پایه';
    if (row['status'] !== 'ACTIVE') return 'غیرقابل تغییر';
    if (!this.canToggleModules()) return 'فقط مشاهده';
    return row['enabled'] ? 'غیرفعال‌سازی' : 'فعال‌سازی';
  }

  canToggleModule(row: Row): boolean {
    return this.canToggleModules()
      && row['status'] === 'ACTIVE'
      && !this.isCoreModule(row)
      && this.moduleBusyKey() !== String(row['key'] ?? '');
  }

  loadModules(): void {
    if (this.modulesLoading()) return;
    this.modulesLoading.set(true);
    this.modulesError.set('');
    this.api.get<Row[]>('/modules').subscribe({
      next: rows => {
        this.modules.set(Array.isArray(rows) ? rows : []);
        this.modulesLoading.set(false);
      },
      error: e => {
        this.modulesError.set(errorMessage(e));
        this.modulesLoading.set(false);
      }
    });
  }

  toggleModule(row: Row): void {
    const key = String(row['key'] ?? '');
    if (!key || this.moduleBusyKey() || !this.canToggleModule(row)) return;
    const nextEnabled = !row['enabled'];
    this.moduleBusyKey.set(key);
    this.modulesError.set('');
    this.modulesMessage.set('');
    this.api.send('PUT', '/modules/' + encodeURIComponent(key), { enabled: nextEnabled }).subscribe({
      next: () => {
        this.modules.update(list =>
          list.map(m => (m['key'] === key ? { ...m, enabled: nextEnabled } : m))
        );
        this.modulesMessage.set(
          `ماژول «${moduleLabel(key)}» ${nextEnabled ? 'فعال' : 'غیرفعال'} شد و منوهای داشبورد همگام شدند.`
        );
        this.feedback.show(`وضعیت ماژول «${moduleLabel(key)}» به‌روزرسانی شد.`);
        this.moduleBusyKey.set('');
        // مجوزها و منوهای نشست جاری به ماژول‌های فعال وابسته‌اند؛ بلافاصله بازخوانی می‌کنیم.
        this.auth.loadCurrentUser(true).subscribe({error: () => { /* منوها در درخواست بعدی همگام می‌شوند */ }});
      },
      error: e => {
        const message = moduleChangeErrorMessage(e, key, nextEnabled);
        this.modulesError.set(message);
        this.feedback.show(message, true);
        this.moduleBusyKey.set('');
      }
    });
  }

  syncFormColors(): void {
    const pub = this.theme.published();
    this.form['primaryColor'] = pub.tokens.primary;
    this.form['accentColor'] = pub.tokens.accent;
  }

  load(): void {
    this.busy.set(true);
    this.error.set('');
    this.api.get<Row>('/branding').subscribe({
      next: r => {
        for (const k of ['displayName', 'legalName', 'publicSlug', 'locale', 'timeZone', 'currencyCode', 'primaryColor', 'accentColor']) {
          this.form[k] = String(r[k] ?? '');
        }
        this.theme.syncFromBranding(r);
        this.loaded.set(true);
        this.busy.set(false);
      },
      error: e => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      }
    });
  }

  save(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    const body = { ...this.form };
    for (const k of ['legalName', 'publicSlug', 'primaryColor', 'accentColor']) {
      if (!body[k]) delete body[k];
    }
    this.api.send('PUT', '/branding', body).subscribe({
      next: () => {
        this.feedback.show('مشخصات ذخیره شد.');
        this.load();
      },
      error: e => {
        this.feedback.show(errorMessage(e), true);
        this.busy.set(false);
      }
    });
  }
}
