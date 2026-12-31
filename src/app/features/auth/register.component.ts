import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthSession, RegisterRequest, safeReturnTarget } from '../../core/auth';
import { errorMessage } from '../../core/api';
import { HERO_IMAGE } from '../../core/fandogh-catalog';
import { SiteConfigService } from '../../domain/site.config';
import { IconComponent } from '../../shared/ui/icon.component';

const USERNAME_PATTERN = /^[a-zA-Z0-9._@+-]{1,200}$/;

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    <main class="login-page" dir="rtl">
      <div class="login-split is-wide">
        <section class="login-panel is-wide" aria-labelledby="register-heading">
          <div class="login-panel-inner is-wide">
            <a class="login-brand" routerLink="/" [attr.aria-label]="'بازگشت به صفحه اصلی ' + siteConfig.brand().name">
              <span class="login-mark" aria-hidden="true">{{ siteConfig.brand().shortMark }}</span>
              <span>
                <strong>{{ siteConfig.brand().name }}</strong>
                <small>{{ siteConfig.brand().tagline }}</small>
              </span>
            </a>

            <div class="login-head">
              <span class="login-kicker">عضویت مشتری</span>
              <h1 id="register-heading">ساخت حساب کاربری</h1>
              <p class="login-intro">
                با ثبت‌نام می‌توانید سفارش‌های خود را پیگیری کنید، در دوره‌ها شرکت کنید و اطلاعات حسابتان را مدیریت کنید.
              </p>
            </div>

            <form class="login-form" (ngSubmit)="submit()" #form="ngForm" novalidate>
              <div class="register-grid">
                <div class="login-field">
                  <label for="register-first-name">نام</label>
                  <div class="login-input-wrap is-rtl">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="user"/>
                    </span>
                    <input
                      id="register-first-name"
                      name="firstName"
                      [(ngModel)]="firstName"
                      required
                      maxlength="100"
                      autocomplete="given-name"
                      placeholder="نام شما">
                  </div>
                </div>

                <div class="login-field">
                  <label for="register-last-name">نام خانوادگی</label>
                  <div class="login-input-wrap is-rtl">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="user"/>
                    </span>
                    <input
                      id="register-last-name"
                      name="lastName"
                      [(ngModel)]="lastName"
                      required
                      maxlength="100"
                      autocomplete="family-name"
                      placeholder="نام خانوادگی شما">
                  </div>
                </div>

                <div class="login-field full">
                  <label for="register-username">نام کاربری</label>
                  <div class="login-input-wrap" dir="ltr">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="user"/>
                    </span>
                    <input
                      id="register-username"
                      name="username"
                      [(ngModel)]="username"
                      required
                      maxlength="200"
                      autocomplete="username"
                      placeholder="username">
                  </div>
                </div>

                <div class="login-field">
                  <label for="register-national-id">کد ملی (اختیاری)</label>
                  <div class="login-input-wrap" dir="ltr">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="shield"/>
                    </span>
                    <input
                      id="register-national-id"
                      name="nationalId"
                      [(ngModel)]="nationalId"
                      maxlength="10"
                      inputmode="numeric"
                      autocomplete="off"
                      placeholder="۱۰ رقم">
                  </div>
                </div>

                <div class="login-field">
                  <label for="register-phone">شماره تماس (اختیاری)</label>
                  <div class="login-input-wrap" dir="ltr">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="phone"/>
                    </span>
                    <input
                      id="register-phone"
                      name="phoneNumber"
                      [(ngModel)]="phoneNumber"
                      maxlength="32"
                      autocomplete="tel"
                      placeholder="09xxxxxxxxx">
                  </div>
                </div>

                <div class="login-field full">
                  <label for="register-address">نشانی (اختیاری)</label>
                  <div class="login-input-wrap is-rtl">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="mapPin"/>
                    </span>
                    <input
                      id="register-address"
                      name="address"
                      [(ngModel)]="address"
                      maxlength="500"
                      autocomplete="street-address"
                      placeholder="استان، شهر، نشانی">
                  </div>
                </div>

                <div class="login-field">
                  <label for="register-password">گذرواژه</label>
                  <div class="login-input-wrap is-password" dir="ltr">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="lock"/>
                    </span>
                    <input
                      id="register-password"
                      name="password"
                      [(ngModel)]="password"
                      required
                      minlength="12"
                      [type]="showPassword() ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="حداقل ۱۲ نویسه">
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

                <div class="login-field">
                  <label for="register-confirm-password">تکرار گذرواژه</label>
                  <div class="login-input-wrap is-password" dir="ltr">
                    <span class="login-input-icon" aria-hidden="true">
                      <app-icon name="lock"/>
                    </span>
                    <input
                      id="register-confirm-password"
                      name="confirmPassword"
                      [(ngModel)]="confirmPassword"
                      required
                      [type]="showPassword() ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="••••••••">
                  </div>
                </div>
              </div>

              @if (error()) {
                <p class="login-error" role="alert">{{ error() }}</p>
              }

              <button class="login-submit" type="submit" [disabled]="form.invalid || busy()">
                @if (busy()) {
                  <span>در حال ایجاد حساب…</span>
                } @else {
                  <span>ثبت‌نام و ورود</span>
                  <app-icon name="arrowLeft"/>
                }
              </button>
            </form>

            <p class="login-switch">
              قبلاً ثبت‌نام کرده‌اید؟
              <a routerLink="/login" [queryParams]="loginQueryParams()">ورود به حساب</a>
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
            <span class="login-visual-label">عضویت در {{ siteConfig.brand().name }}</span>
            <h2>از سفارش‌های روزانه تا مسیر یادگیری، همه در یک حساب.</h2>
            <p>با ساخت حساب مشتری، سفارش‌ها، دوره‌ها و کارنامه آموزشی خود را در یک نگاه دنبال کنید.</p>
          </div>
        </aside>
      </div>
    </main>
  `
})
export class RegisterComponent {
  private readonly auth = inject(AuthSession);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly siteConfig = inject(SiteConfigService);

  readonly heroImage = HERO_IMAGE;
  firstName = '';
  lastName = '';
  username = '';
  nationalId = '';
  phoneNumber = '';
  address = '';
  password = '';
  confirmPassword = '';
  readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');

  loginQueryParams(): Record<string, string> {
    const params: Record<string, string> = {};
    const site = this.route.snapshot.queryParamMap.get('site');
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (site) params['site'] = site;
    if (returnUrl) params['returnUrl'] = returnUrl;
    return params;
  }

  submit(): void {
    if (this.busy()) return;
    this.error.set('');
    const firstName = this.firstName.trim();
    const lastName = this.lastName.trim();
    const username = this.username.trim();
    const nationalId = this.nationalId.trim();
    const phoneNumber = this.phoneNumber.trim();
    const address = this.address.trim();
    if (!firstName || !lastName) {
      this.error.set('نام و نام خانوادگی الزامی است.');
      return;
    }
    if (!USERNAME_PATTERN.test(username)) {
      this.error.set('نام کاربری نامعتبر است. فقط حروف لاتین، عدد و نویسه‌های . _ @ + - مجاز است.');
      return;
    }
    if (this.password.length < 12) {
      this.error.set('گذرواژه باید حداقل ۱۲ نویسه باشد.');
      return;
    }
    if (new TextEncoder().encode(this.password).length > 72) {
      this.error.set('گذرواژه بیش از حد طولانی است.');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error.set('گذرواژه و تکرار آن یکسان نیستند.');
      return;
    }
    if (nationalId && !/^[0-9]{10}$/.test(nationalId)) {
      this.error.set('کد ملی باید ۱۰ رقم باشد.');
      return;
    }
    if (phoneNumber.length > 32) {
      this.error.set('شماره تماس نمی‌تواند بیشتر از ۳۲ نویسه باشد.');
      return;
    }
    if (address.length > 500) {
      this.error.set('نشانی نمی‌تواند بیشتر از ۵۰۰ نویسه باشد.');
      return;
    }
    const slug = this.route.snapshot.queryParamMap.get('site')?.trim();
    const request: RegisterRequest = {
      username,
      password: this.password,
      firstName,
      lastName,
      ...(phoneNumber ? { phoneNumber } : {}),
      ...(address ? { address } : {}),
      ...(nationalId ? { nationalId } : {}),
      ...(slug ? { slug } : {})
    };
    this.busy.set(true);
    this.auth
      .register(request)
      .pipe(switchMap(() => this.auth.loadCurrentUser()))
      .subscribe({
        next: user => {
          this.busy.set(false);
          const target = safeReturnTarget(this.route.snapshot.queryParamMap.get('returnUrl'), user);
          void this.router.navigateByUrl(target);
        },
        error: error => {
          this.error.set(errorMessage(error));
          this.busy.set(false);
        }
      });
  }
}
