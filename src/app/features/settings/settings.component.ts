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
  imports: [FormsModule, RouterLink, IconComponent, StatusIndicatorComponent, ThemeStudioComponent],
  template: `
    <header class="ui-page-header">
      <div class="ui-page-header-copy">
        <span class="ui-page-kicker">تنظیمات سازمان</span>
        <div class="ui-page-title-row">
          <span class="ui-page-icon" aria-hidden="true"><app-icon [name]="heading().icon"/></span>
          <h1 class="ui-page-title">{{ heading().title }}</h1>
        </div>
        <p class="ui-page-desc">{{ heading().desc }}</p>
      </div>
    </header>

    <div class="tabs" role="tablist" aria-label="بخش‌های تنظیمات">
      @if (canViewBranding()) {
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'appearance'"
          [class.selected]="activeTab() === 'appearance'"
          (click)="activeTab.set('appearance')">
          ظاهر و تم‌ها
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'branding'"
          [class.selected]="activeTab() === 'branding'"
          (click)="activeTab.set('branding')">
          مشخصات سازمان
        </button>
      }
      @if (canManageModules()) {
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'modules'"
          [class.selected]="activeTab() === 'modules'"
          (click)="activeTab.set('modules')">
          ماژول‌های کسب‌وکار
        </button>
      }
    </div>

    @if (activeTab() === 'appearance') {
      <app-theme-studio (publishedChange)="syncFormColors()"/>
    } @else if (activeTab() === 'modules') {
      <section class="panel">
        @if (modulesError()) { <div class="notice" role="alert">{{ modulesError() }}</div> }
        @if (modulesMessage()) { <div class="success" role="status">{{ modulesMessage() }}</div> }
        <p class="muted">
          هر کسب‌وکار می‌تواند فقط بخش‌های موردنیاز خود مانند فروشگاه، آکادمی یا مدیریت محتوا را فعال نگه دارد.
          غیرفعال‌سازی ماژول‌های اصلی محدود است و منوها و دسترسی‌های کاربران بلافاصله با وضعیت ماژول‌ها همگام می‌شوند.
        </p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>ماژول</th><th>کلید</th><th>نسخه قرارداد</th><th>وضعیت</th><th>تغییر وضعیت</th></tr>
            </thead>
            <tbody>
              @for (m of modules(); track m['key']) {
                <tr>
                  <td>
                    {{ moduleLabel(m['key']) }}
                    @if (m['description']) { <small class="muted" dir="ltr">{{ m['description'] }}</small> }
                  </td>
                  <td class="id-cell" dir="ltr">{{ m['key'] }}</td>
                  <td dir="ltr">{{ m['contractVersion'] }}</td>
                  <td>
                    <app-status-indicator
                      [label]="m['status'] === 'ACTIVE' ? (m['enabled'] ? 'فعال' : 'غیرفعال‌شده') : 'غیرفعال'"
                      [tone]="m['status'] === 'ACTIVE' ? (m['enabled'] ? 'success' : 'warning') : 'danger'"/>
                  </td>
                  <td>
                    <button
                      type="button"
                      class="quiet-btn"
                      [disabled]="moduleBusyKey() === m['key'] || m['status'] !== 'ACTIVE'"
                      (click)="toggleModule(m)">
                      {{ moduleBusyKey() === m['key'] ? 'در حال اعمال…' : (m['enabled'] ? 'غیرفعال‌سازی' : 'فعال‌سازی') }}
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty-state">
                    {{ modulesLoading() ? 'در حال دریافت فهرست ماژول‌ها…' : 'ماژولی برای نمایش وجود ندارد.' }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="button-row">
          <button type="button" class="quiet-btn" (click)="loadModules()" [disabled]="modulesLoading()">
            <app-icon name="refresh"/> به‌روزرسانی
          </button>
        </div>
      </section>
    } @else {
      <section class="panel">
        @if (error()) { <div class="notice" role="alert">{{ error() }}</div> }
        @if (message()) { <div class="success" role="status">{{ message() }}</div> }
        @if (loaded()) {
          <form (ngSubmit)="save()">
            <div class="form-grid">
              <label>نام نمایشی<input name="displayName" required [(ngModel)]="form['displayName']"></label>
              <label>نام حقوقی<input name="legalName" [(ngModel)]="form['legalName']"></label>
              <label>نشانی عمومی<input name="publicSlug" [(ngModel)]="form['publicSlug']" dir="ltr"></label>
              <label>زبان<input name="locale" required [(ngModel)]="form['locale']" dir="ltr"></label>
              <label>منطقه زمانی<input name="timeZone" required [(ngModel)]="form['timeZone']" dir="ltr"></label>
              <label>ارز<input name="currencyCode" required [(ngModel)]="form['currencyCode']" dir="ltr"></label>
              <label>رنگ اصلی<input name="primaryColor" [(ngModel)]="form['primaryColor']" placeholder="#2F3A32" dir="ltr"></label>
              <label>رنگ دوم<input name="accentColor" [(ngModel)]="form['accentColor']" placeholder="#A88952" dir="ltr"></label>
            </div>
            <div class="dialog-actions">
              <button class="primary-btn" [disabled]="busy()">ذخیره</button>
              @if (form['publicSlug']) {
                <a class="quiet-btn" [routerLink]="['/site', form['publicSlug']]">مشاهده وب‌سایت</a>
              }
            </div>
          </form>
        } @else {
          <p class="muted">{{ busy() ? 'در حال دریافت…' : 'مشخصات سازمان از سرور دریافت نشد.' }}</p>
          <button type="button" class="quiet-btn" (click)="load()">تلاش مجدد</button>
        }
      </section>
    }
  `
})
export class SettingsComponent {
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
        this.modulesMessage.set(`وضعیت ماژول «${this.moduleLabel(key)}» به‌روزرسانی شد.`);
        this.moduleBusyKey.set('');
        // مجوزها و منوهای نشست جاری به ماژول‌های فعال وابسته‌اند؛ بلافاصله بازخوانی می‌کنیم.
        this.auth.loadCurrentUser(true).subscribe({error: () => { /* منوها در درخواست بعدی همگام می‌شوند */ }});
      },
      error: e => {
        this.modulesError.set(errorMessage(e));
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
        this.message.set('مشخصات ذخیره شد.');
        this.load();
      },
      error: e => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      }
    });
  }
}
