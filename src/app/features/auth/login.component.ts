import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../core/auth';
import { errorMessage } from '../../core/api';
import { HERO_IMAGE } from '../../core/fandogh-catalog';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="login-page" dir="rtl">
      <div class="login-split">
        <section class="login-card">
          <a class="login-brand" routerLink="/">
            <span class="login-mark" aria-hidden="true">ف</span>
            <div>
              <strong>فندق</strong>
              <small>آکادمی، فروشگاه و میزکار</small>
            </div>
          </a>

          <span class="eyebrow">ورود به حساب</span>
          <h1>خوش آمدید</h1>
          <p class="login-intro">برای دسترسی به حساب کاربری، دوره‌ها یا میزکار مدیریت وارد شوید.</p>

          <form (ngSubmit)="submit()" #form="ngForm">
            <label>
              شناسه سازمان
              <input name="tenantId" [(ngModel)]="tenantId" required placeholder="UUID سازمان" autocomplete="organization" dir="ltr">
            </label>
            <label>
              نام کاربری
              <input name="username" [(ngModel)]="username" required autocomplete="username" dir="ltr">
            </label>
            <label>
              گذرواژه
              <input name="password" [(ngModel)]="password" required type="password" autocomplete="current-password" dir="ltr">
            </label>
            <label>
              کد تأیید دومرحله‌ای <span class="optional-label">(اختیاری)</span>
              <input name="mfaCode" [(ngModel)]="mfaCode" inputmode="numeric" autocomplete="one-time-code" dir="ltr">
            </label>

            @if (error()) {
              <p class="login-error" role="alert">{{ error() }}</p>
            }

            <button class="login-submit" type="submit" [disabled]="form.invalid || busy()">
              {{ busy() ? 'در حال ورود…' : 'ورود به سامانه' }}
            </button>
          </form>

          <div class="login-foot-links">
            <a routerLink="/">← بازگشت به وب‌سایت فندق</a>
          </div>
        </section>

        <aside class="login-visual" aria-hidden="true">
          <img [src]="heroImage" alt="" referrerpolicy="no-referrer">
          <div class="login-visual-scrim"></div>
          <div class="login-visual-copy">
            <span>آکادمی و فروشگاه فندق</span>
            <h2>دقت کارگاهی در یک فضای آرام و یکپارچه.</h2>
          </div>
        </aside>
      </div>
    </main>
  `
})
export class LoginComponent {
  private readonly auth = inject(AuthSession);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly heroImage = HERO_IMAGE;
  username = '';
  password = '';
  tenantId = '00000000-0000-0000-0000-000000000001';
  mfaCode = '';
  readonly busy = signal(false);
  readonly error = signal('');

  submit(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.auth
      .login({
        username: this.username.trim(),
        password: this.password,
        tenantId: this.tenantId.trim(),
        ...(this.mfaCode.trim() ? { mfaCode: this.mfaCode.trim() } : {})
      })
      .subscribe({
        next: () => {
          const target = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/admin';
          void this.router.navigateByUrl(target.startsWith('/') && !target.startsWith('//') ? target : '/admin');
        },
        error: error => {
          this.error.set(errorMessage(error));
          this.busy.set(false);
        }
      });
  }
}
