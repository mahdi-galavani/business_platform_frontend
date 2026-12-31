import { Component, inject, input, output, signal } from '@angular/core';
import { PlatformApi, errorMessage } from '../../../core/api';
import { Router, RouterLink } from '@angular/router';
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
  readonly auth = inject(AuthSession);
  private readonly api = inject(PlatformApi);
  private readonly router = inject(Router);
  private readonly siteConfig = inject(SiteConfigService);
  readonly busy = signal(false);
  readonly error = signal('');

  ctaQueryParams() {
    const site = this.siteConfig.brand().slug;
    return { site, returnUrl: '/site/' + encodeURIComponent(site) + '/courses?course=' + encodeURIComponent(this.course().id) };
  }

  enroll(): void {
    if (this.busy()) return;
    const course = this.course();
    const action = course.price > 0 ? 'applications' : 'enrollments';
    this.busy.set(true);
    this.error.set('');
    this.api.send('POST', '/portal/academy/classes/' + encodeURIComponent(course.id) + '/' + action).subscribe({
      next: () => void this.router.navigateByUrl('/account'),
      error: err => { this.busy.set(false); this.error.set(errorMessage(err)); }
    });
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
