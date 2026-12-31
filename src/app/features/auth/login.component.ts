import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthSession, landingRouteFor, safeReturnTarget } from '../../core/auth';
import { errorMessage } from '../../core/api';
import { HERO_IMAGE } from '../../core/fandogh-catalog';
import { SiteConfigService } from '../../domain/site.config';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    <main class="login-page" dir="rtl">
      <div class="login-split">
        <section class="login-panel" aria-labelledby="login-heading">
          <div class="login-panel-inner">
            <a class="login-brand" routerLink="/" [attr.aria-label]="'بازگشت به صفحه اصلی ' + siteConfig.brand().name">
              <span class="login-mark" aria-hidden="true">{{ siteConfig.brand().shortMark }}</span>
              <span>
                <strong>{{ siteConfig.brand().name }}</strong>
                <small>{{ siteConfig.brand().tagline }}</small>
              </span>
            </a>

            <div class="login-head">
              <span class="login-kicker">حساب کاربری</span>
              <h1 id="login-heading">ورود به {{ siteConfig.brand().name }}</h1>
              <p class="login-intro">
                برای مشاهده سفارش‌ها، دوره‌های آموزشی یا ورود به میزکار مدیریت، اطلاعات حساب خود را وارد کنید.
              </p>
            </div>

            <form class="login-form" (ngSubmit)="submit()" #form="ngForm" novalidate>
              <div class="login-field">
                <label for="login-username">نام کاربری</label>
                <div class="login-input-wrap" dir="ltr">
                  <span class="login-input-icon" aria-hidden="true">
                    <app-icon name="user"/>
                  </span>
                  <input
                    id="login-username"
                    name="username"
                    [(ngModel)]="username"
                    required
                    autocomplete="username"
                    placeholder="username">
                </div>
              </div>

              <div class="login-field">
                <label for="login-password">گذرواژه</label>
                <div class="login-input-wrap is-password" dir="ltr">
                  <span class="login-input-icon" aria-hidden="true">
                    <app-icon name="lock"/>
                  </span>
                  <input
                    id="login-password"
                    name="password"
                    [(ngModel)]="password"
                    required
                    [type]="showPassword() ? 'text' : 'password'"
                    autocomplete="current-password"
                    placeholder="••••••••">
                  <button
                    type="button"
                    class="login-eye-btn"
                    [attr.aria-label]="showPassword() ? 'مخفی کردن گذرواژه' : 'نمایش گذرواژه'"
                    [attr.aria-pressed]="showPassword()"
                    (click)="showPassword.set(!showPassword())">
                    <app-icon [name]="showPassword() ? 'eyeOff' : 'eye'"/>
                  </button>
                </div>
              </div>

              @if (error()) {
                <p class="login-error" role="alert">{{ error() }}</p>
              }

              <button class="login-submit" type="submit" [disabled]="form.invalid || busy()">
                @if (busy()) {
                  <span>در حال ورود…</span>
                } @else {
                  <span>ورود به حساب</span>
                  <app-icon name="arrowLeft"/>
                }
              </button>
            </form>

            <p class="login-switch">
              حساب کاربری ندارید؟
              <a routerLink="/register" [queryParams]="registerQueryParams()">ثبت‌نام مشتری</a>
            </p>

            <footer class="login-foot">
              <a class="login-back-link" routerLink="/">
                <app-icon name="arrowRight"/>
                <span>بازگشت به وب‌سایت</span>
              </a>
              <nav class="login-quick-links" aria-label="دسترسی سریع">
                <a routerLink="/site/fandoq/courses">آکادمی</a>
                <span aria-hidden="true">·</span>
                <a routerLink="/site/fandoq/shop">فروشگاه</a>
              </nav>
            </footer>
          </div>
        </section>

        <aside class="login-visual" aria-hidden="true">
          <img [src]="heroImage" alt="" referrerpolicy="no-referrer">
          <div class="login-visual-scrim"></div>
          <div class="login-visual-copy">
            <span class="login-visual-label">{{ siteConfig.brand().name }}</span>
            <h2>هنر پخت معاصر، از مواد اصیل تا میز کار شما.</h2>
            <p>آموزش‌های تخصصی، ابزارهای دقیق و سفارش‌هایتان در یک فضای آرام و یکپارچه.</p>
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
  readonly siteConfig = inject(SiteConfigService);

  readonly heroImage = HERO_IMAGE;
  username = '';
  password = '';
  readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');

  registerQueryParams(): Record<string, string> {
    const params: Record<string, string> = {};
    const site = this.route.snapshot.queryParamMap.get('site');
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (site) params['site'] = site;
    if (returnUrl) params['returnUrl'] = returnUrl;
    return params;
  }

  submit(): void {
    if (this.busy() || !this.username.trim() || !this.password) return;
    this.busy.set(true);
    this.error.set('');
    this.auth
      .login({
        username: this.username.trim(),
        password: this.password
      })
      .pipe(switchMap(() => this.auth.loadCurrentUser()))
      .subscribe({
        next: user => {
          this.busy.set(false);
          const target = safeReturnTarget(this.route.snapshot.queryParamMap.get('returnUrl'), user);
          void this.router.navigateByUrl(target || landingRouteFor(user));
        },
        error: error => {
          this.error.set(errorMessage(error));
          this.busy.set(false);
        }
      });
  }
}
