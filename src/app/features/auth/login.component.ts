import {Component, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthSession} from '../../core/auth';
import {errorMessage} from '../../core/api';

@Component({
    selector: 'app-login', imports: [FormsModule], template: `
        <main class="login-page" dir="rtl">
            <section class="login-card">
                <div class="login-brand"><span class="login-mark">W</span>
                    <div><strong>WEECAN</strong><small>میزکار کسب‌وکار</small></div>
                </div>
                <span class="eyebrow">ورود امن به سامانه</span>
                <h1>خوش آمدید</h1>
                <p class="login-intro">برای ادامه، اطلاعات حساب و سازمان خود را وارد کنید.</p>
                <form (ngSubmit)="submit()" #form="ngForm">
                    <label>شناسه سازمان<input name="tenantId" [(ngModel)]="tenantId" required placeholder="UUID سازمان"
                                              autocomplete="organization" dir="ltr"></label>
                    <label>نام کاربری<input name="username" [(ngModel)]="username" required autocomplete="username"
                                            dir="ltr"></label>
                    <label>گذرواژه<input name="password" [(ngModel)]="password" required type="password"
                                         autocomplete="current-password" dir="ltr"></label>
                    <label>کد تأیید دومرحله‌ای <span class="optional-label">در صورت فعال بودن</span><input
                            name="mfaCode" [(ngModel)]="mfaCode" inputmode="numeric" autocomplete="one-time-code"
                            dir="ltr"></label>
                    @if (error()) {
                        <p class="login-error" role="alert">{{ error() }}</p>
                    }
                    <button class="login-submit" type="submit"
                            [disabled]="form.invalid || busy()">{{ busy() ? 'در حال ورود…' : 'ورود به سامانه' }}
                    </button>
                </form>
                <small class="login-note">دسترسی شما بر اساس عضویت و مجوزهای سازمان بررسی می‌شود.</small>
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
    tenantId = '00000000-0000-0000-0000-000000000001';
    mfaCode = '';
    busy = signal(false);
    error = signal('');

    submit(): void {
        if (this.busy()) return;
        this.busy.set(true);
        this.error.set('');
        this.auth.login({
            username: this.username.trim(), password: this.password, tenantId: this.tenantId.trim(),
            ...(this.mfaCode.trim() ? {mfaCode: this.mfaCode.trim()} : {})
        }).subscribe({
            next: () => {
                const target = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
                void this.router.navigateByUrl(target.startsWith('/') && !target.startsWith('//') ? target : '/');
            },
            error: error => {
                this.error.set(errorMessage(error));
                this.busy.set(false);
            }
        });
    }
}
