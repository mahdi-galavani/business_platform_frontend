import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../core/auth';
import { errorMessage } from '../../core/api';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="login-layout" dir="rtl">
      <aside class="login-story" aria-label="دربارهٔ فندق">
        <a class="login-story-brand" routerLink="/"><span class="login-story-mark">ف</span><span>فندق<small>آموزش · تجربه · رشد</small></span></a>
        <div class="login-story-copy"><span class="login-story-kicker">به دنیای فندق خوش آمدی</span><h2>هر قدم،<br><em>یک تجربهٔ تازه.</em></h2><p>برای ادامهٔ یادگیری، خریدها و مسیرت وارد حسابت شو.</p></div>
        <div class="login-story-seal" aria-hidden="true"><span>F</span><i></i><b>FANDOGH</b></div>
        <span class="login-story-foot">یک فضای آرام برای انتخاب و یادگیری</span>
      </aside>
      <section class="login-card" aria-labelledby="login-title">
        <div class="login-card-top"><span class="login-card-mark">ف</span><span class="login-card-caption">ورود امن به حساب</span></div>
        <span class="login-eyebrow">حساب کاربری فندق</span>
        <h1 id="login-title">خوش برگشتی</h1>
        <p class="login-intro">نام کاربری و رمز عبورت را وارد کن.</p>
        <form (ngSubmit)="submit()" #form="ngForm">
          <label class="login-field">نام کاربری<input name="username" [(ngModel)]="username" required autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" placeholder="نام کاربری"></label>
          <label class="login-field">رمز عبور<span class="login-password-wrap"><input name="password" [(ngModel)]="password" required [type]="passwordVisible() ? 'text' : 'password'" autocomplete="current-password" dir="ltr" placeholder="رمز عبور"><button type="button" class="login-password-toggle" (click)="passwordVisible.set(!passwordVisible())" [attr.aria-label]="passwordVisible() ? 'پنهان‌کردن رمز عبور' : 'نمایش رمز عبور'" [attr.aria-pressed]="passwordVisible()">{{ passwordVisible() ? 'پنهان' : 'نمایش' }}</button></span></label>
          @if (error()) { <p class="login-error" role="alert">{{ error() }}</p> }
          <button class="login-submit" type="submit" [disabled]="form.invalid || busy()">{{ busy() ? 'در حال ورود…' : 'ورود به حساب' }}<span aria-hidden="true">←</span></button>
        </form>
        <p class="login-help">برای دریافت یا بازیابی دسترسی، با مدیر سازمانت تماس بگیر.</p>
        <a class="login-home-link" routerLink="/">بازگشت به سایت فندق</a>
      </section>
    </main>
  `
})
export class LoginComponent {
  private readonly auth = inject(AuthSession);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  username = '';
  password = '';
  passwordVisible = signal(false);
  busy = signal(false);
  error = signal('');

  submit(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.auth.login({username: this.username.trim(), password: this.password}).subscribe({
      next: () => {
        const target = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
        void this.router.navigateByUrl(target.startsWith('/') && !target.startsWith('//') ? target : '/');
      },
      error: error => { this.error.set(errorMessage(error)); this.busy.set(false); }
    });
  }
}
