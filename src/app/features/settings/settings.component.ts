import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    <div class="page-heading"><span class="large-icon"><app-icon name="briefcase"/></span>
      <div><span class="eyebrow">تنظیمات سازمان</span><h1>مشخصات سازمان</h1><p>نام، زبان و رنگ‌های وب‌سایت عمومی سازمان.</p></div>
    </div>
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
            <label>رنگ اصلی<input name="primaryColor" [(ngModel)]="form['primaryColor']" placeholder="#256b55" dir="ltr"></label>
            <label>رنگ دوم<input name="accentColor" [(ngModel)]="form['accentColor']" placeholder="#b6e3bd" dir="ltr"></label>
          </div>
          <div class="dialog-actions">
            <button class="primary-btn" [disabled]="busy()">ذخیره</button>
            @if (form['publicSlug']) { <a class="quiet-btn" [routerLink]="['/site.component', form['publicSlug']]">مشاهده وب‌سایت</a> }
          </div>
        </form>
      } @else { <p class="muted">{{ busy() ? 'در حال دریافت…' : 'مشخصات دریافت نشد.' }}</p>
        <button class="quiet-btn" (click)="load()">تلاش مجدد</button> }
    </section>
  `
})
export class SettingsComponent {
  private api = inject(PlatformApi);
  form: Record<string, string> = {};
  loaded = signal(false);
  busy = signal(false);
  error = signal('');
  message = signal('');
  constructor() { this.load(); }
  load() {
    this.busy.set(true); this.error.set('');
    this.api.get<Row>('/branding').subscribe({
      next: r => {
        for (const k of ['displayName', 'legalName', 'publicSlug', 'locale', 'timeZone', 'currencyCode', 'primaryColor', 'accentColor'])
          this.form[k] = String(r[k] ?? '');
        this.loaded.set(true); this.busy.set(false);
      },
      error: e => { this.error.set(errorMessage(e)); this.busy.set(false); }
    });
  }
  save() {
    if (this.busy()) return;
    this.busy.set(true); this.error.set(''); this.message.set('');
    const body = { ...this.form };
    for (const k of ['legalName', 'publicSlug', 'primaryColor', 'accentColor']) if (!body[k]) delete body[k];
    this.api.send('PUT', '/branding', body).subscribe({
      next: () => { this.message.set('مشخصات ذخیره شد.'); this.load(); },
      error: e => { this.error.set(errorMessage(e)); this.busy.set(false); }
    });
  }
}
