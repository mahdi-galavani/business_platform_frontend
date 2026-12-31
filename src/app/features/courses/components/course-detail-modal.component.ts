import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthSession } from '../../../core/auth';
import { FandoghCourse } from '../../../domain/models/commerce.models';
import { SiteConfigService } from '../../../domain/site.config';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-course-detail-modal',
  imports: [RouterLink, IconComponent],
  templateUrl: './course-detail-modal.component.html'
})
export class CourseDetailModalComponent {
  readonly course = input.required<FandoghCourse>();
  readonly close = output<void>();
  private readonly auth = inject(AuthSession);
  private readonly siteConfig = inject(SiteConfigService);

  ctaLink(): string {
    if (this.auth.hasPermission('academy.read') || this.auth.hasPermission('academy.manage')) {
      return '/workspace/academy';
    }
    return this.auth.authenticated() ? '/account' : '/register';
  }

  ctaQueryParams(): Record<string, string> {
    if (this.ctaLink() !== '/register') return {};
    return { site: this.siteConfig.brand().slug || 'fandoq', returnUrl: '/account' };
  }

  ctaLabel(): string {
    if (this.ctaLink() === '/workspace/academy') return 'ورود و ثبت‌نام در دوره';
    return this.auth.authenticated() ? 'مشاهده دوره‌های من' : 'ثبت‌نام و ورود به حساب';
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
