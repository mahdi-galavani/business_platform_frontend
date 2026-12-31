import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { ThemeService } from '../../core/theme.service';
import { IconComponent } from '../../shared/ui/icon.component';
import { StatusIndicatorComponent } from '../../shared/ui/status-indicator/status-indicator.component';
import { ThemeStudioComponent } from './theme-studio.component';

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

  private readonly moduleLabels: Record<string, string> = {
    academy: 'آکادمی و دوره‌ها',
    commerce: 'فروشگاه و فروش',
    cms: 'مدیریت محتوا',
    crm: 'ارتباط با مشتری',
    finance: 'امور مالی',
    inventory: 'انبار',
    lms: 'یادگیری و ارزیابی',
    purchasing: 'خرید و تأمین',
    notifications: 'اعلان‌ها',
    reporting: 'گزارش‌ها',
    'data-import': 'ورود داده',
    documents: 'اسناد',
    partner: 'شرکا',
    identity: 'هویت و دسترسی',
    tenant: 'سازمان',
    settings: 'تنظیمات',
    audit: 'ممیزی',
    'agent-discovery': 'کشف عامل هوشمند'
  };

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
      untracked(() => {
        let next: SettingsTab = t === 'appearance' ? 'appearance' : t === 'modules' ? 'modules' : 'branding';
        if (next === 'modules' && !this.canManageModules()) next = this.canViewBranding() ? 'branding' : 'modules';
        if (next !== 'modules' && !this.canViewBranding()) next = 'modules';
        this.activeTab.set(next);
        if (next === 'modules' && this.modules().length === 0) {
          this.loadModules();
        }
        if (next !== 'modules' && next !== 'appearance') {
          this.load();
        }
      });
    });
  }

  moduleLabel(key: unknown): string {
    const k = String(key ?? '');
    return this.moduleLabels[k] ?? k;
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
    if (!key || this.moduleBusyKey()) return;
    const nextEnabled = !row['enabled'];
    this.moduleBusyKey.set(key);
    this.modulesError.set('');
    this.modulesMessage.set('');
    this.api.send('PUT', '/modules/' + encodeURIComponent(key), { enabled: nextEnabled }).subscribe({
      next: () => {
        this.modules.update(list =>
          list.map(m => (m['key'] === key ? { ...m, enabled: nextEnabled } : m))
        );
        this.feedback.show(`وضعیت ماژول «${this.moduleLabel(key)}» به‌روزرسانی شد.`);
        this.moduleBusyKey.set('');
        // مجوزها و منوهای نشست جاری به ماژول‌های فعال وابسته‌اند؛ بلافاصله بازخوانی می‌کنیم.
        this.auth.loadCurrentUser(true).subscribe({error: () => { /* منوها در درخواست بعدی همگام می‌شوند */ }});
      },
      error: e => {
        this.feedback.show(errorMessage(e), true);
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
