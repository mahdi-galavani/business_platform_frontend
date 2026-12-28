import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { ThemeService } from '../../core/theme.service';
import { IconComponent } from '../../shared/ui/icon.component';
import { ThemeStudioComponent } from './theme-studio.component';

@Component({
  imports: [FormsModule, RouterLink, IconComponent, ThemeStudioComponent],
  template: `
    <div class="page-heading">
      <span class="large-icon"><app-icon [name]="activeTab() === 'appearance' ? 'palette' : 'briefcase'"/></span>
      <div>
        <span class="eyebrow">تنظیمات سازمان</span>
        <h1>{{ activeTab() === 'appearance' ? 'ظاهر و تم‌ها' : 'مشخصات سازمان' }}</h1>
        <p>
          {{ activeTab() === 'appearance'
            ? 'مدیریت تم‌های آماده، توکن‌های رنگی، تایپوگرافی و پیش‌نمایش زنده وب‌سایت و فروشگاه.'
            : 'نام نمایشی، زبان، منطقه زمانی و تنظیمات پایه وب‌سایت عمومی سازمان.' }}
        </p>
      </div>
    </div>

    <div class="tabs" role="tablist" aria-label="بخش‌های تنظیمات">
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
    </div>

    @if (activeTab() === 'appearance') {
      <app-theme-studio (publishedChange)="syncFormColors()"/>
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

  readonly activeTab = signal<'appearance' | 'branding'>('appearance');
  form: Record<string, string> = {};
  readonly loaded = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    effect(() => {
      const t = this.tab();
      untracked(() => {
        if (t === 'branding' || t === 'appearance') {
          this.activeTab.set(t);
        }
      });
    });
    this.load();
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
