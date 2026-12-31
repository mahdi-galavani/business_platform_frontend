import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthSession } from '../../../core/auth';
import { FandoghCourse } from '../../../domain/models/commerce.models';
import { SiteConfigService } from '../../../domain/site.config';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-course-detail-modal',
  imports: [RouterLink, IconComponent],
  template: `
    <div class="fd-modal-scrim" (click)="close.emit()">
      <article
        class="fd-detail-modal"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="course().title"
        (click)="$event.stopPropagation()">
        <button type="button" class="fd-modal-close" aria-label="بستن جزئیات دوره" (click)="close.emit()">
          <app-icon name="close"/>
        </button>

        <div class="fd-detail-media fd-course-modal-cover" [attr.data-tone]="course().coverTone">
          @if (course().image) {
            <img [src]="course().image" [alt]="course().title" referrerpolicy="no-referrer">
            <div class="fd-cover-scrim"></div>
          }
          <div class="fd-cover-overlay">
            <span class="fd-cover-code tabular">{{ course().code }} · {{ course().format }}</span>
            <h3>{{ course().title }}</h3>
          </div>
        </div>

        <div class="fd-detail-content">
          <div class="fd-meta-line">
            <span>{{ course().category }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ course().level }}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">{{ course().students.toLocaleString('fa-IR') }} هنرجو</span>
          </div>

          <h2>{{ course().title }}</h2>
          <p class="fd-detail-desc">{{ course().summary }}</p>

          <div class="fd-instructor-box">
            <strong>{{ course().instructor }}</strong>
            <span>{{ course().instructorRole }}</span>
          </div>

          <div class="fd-spec-list">
            <h3>سرفصل‌های کلیدی دوره</h3>
            <ul class="fd-syllabus-list">
              @for (topic of course().syllabus; track topic; let i = $index) {
                <li>
                  <span class="tabular">۰{{ (i + 1).toLocaleString('fa-IR') }}</span>
                  <span>{{ topic }}</span>
                </li>
              }
            </ul>
          </div>

          <div class="fd-detail-price tabular">
            @if (course().oldPrice; as old) {
              <del>{{ money(old) }} تومان</del>
            }
            <strong>{{ money(course().price) }} <small>تومان</small></strong>
          </div>

          <div class="fd-purchase-row">
            <a class="fd-btn fd-btn-primary fd-buy-cta" [routerLink]="ctaLink()" [queryParams]="ctaQueryParams()">
              {{ ctaLabel() }}
              <app-icon name="arrowLeft"/>
            </a>
          </div>
        </div>
      </article>
    </div>
  `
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
