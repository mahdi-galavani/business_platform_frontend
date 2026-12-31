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
  templateUrl: './register.component.html'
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
