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
  templateUrl: './login.component.html'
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
