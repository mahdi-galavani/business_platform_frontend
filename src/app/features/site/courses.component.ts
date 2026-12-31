import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlatformApi } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { ThemeService } from '../../core/theme.service';
import { FandoghCourse } from '../../domain/models/commerce.models';
import { STOREFRONT_REPOSITORY } from '../../domain/ports/repositories';
import { SiteConfigService } from '../../domain/site.config';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { CourseCardComponent } from '../courses/components/course-card.component';
import { CourseDetailModalComponent } from '../courses/components/course-detail-modal.component';

@Component({
  imports: [
    RouterLink,
    PortalHeaderComponent,
    PortalFooterComponent,
    IconComponent,
    EmptyStateComponent,
    SkeletonComponent,
    CourseCardComponent,
    CourseDetailModalComponent
  ],
  templateUrl: './courses.component.html'
})
export class CoursesComponent {
  readonly slug = input.required<string>();
  private readonly storefront = inject(STOREFRONT_REPOSITORY);
  private readonly api = inject(PlatformApi);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly route = inject(ActivatedRoute);
  private readonly theme = inject(ThemeService);
  private readonly auth = inject(AuthSession);
  readonly siteConfig = inject(SiteConfigService);

  readonly academyEnabled = computed(() => this.siteConfig.isModuleEnabled('academy'));
  readonly academyCta = computed(() => {
    if (this.auth.hasPermission('academy.read') || this.auth.hasPermission('academy.manage')) {
      return { link: '/workspace/academy', queryParams: {}, label: 'ورود به آکادمی من' };
    }
    if (this.auth.authenticated()) {
      return { link: '/account', queryParams: {}, label: 'حساب کاربری من' };
    }
    return {
      link: '/login',
      queryParams: { site: this.slug(), returnUrl: '/account' },
      label: 'ورود به حساب'
    };
  });
  readonly siteName = signal('');
  readonly brandLabel = computed(() => this.siteName() || this.siteConfig.brand().name);
  readonly loading = signal(true);
  readonly categories = signal<readonly string[]>([]);
  readonly courses = signal<FandoghCourse[]>([]);
  readonly levels = ['مقدماتی', 'متوسط', 'پیشرفته'] as const;
  readonly formats = ['آنلاین', 'حضوری', 'ترکیبی'] as const;

  readonly category = signal('همه');
  readonly level = signal('همه');
  readonly format = signal('همه');
  readonly query = signal('');
  readonly sort = signal('featured');
  readonly selected = signal<FandoghCourse | null>(null);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLocaleLowerCase('fa');
    let rows = this.courses().filter(
      c =>
        (this.category() === 'همه' || c.category === this.category()) &&
        (this.level() === 'همه' || c.level === this.level()) &&
        (this.format() === 'همه' || c.format === this.format()) &&
        (!q || `${c.title} ${c.instructor} ${c.category} ${c.summary}`.toLocaleLowerCase('fa').includes(q))
    );
    if (this.sort() === 'low') rows = [...rows].sort((a, b) => a.price - b.price);
    if (this.sort() === 'high') rows = [...rows].sort((a, b) => b.price - a.price);
    if (this.sort() === 'rating') {
      rows = [...rows].sort((a, b) => this.ratingNum(b.rating) - this.ratingNum(a.rating));
    }
    return rows;
  });

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => {
        this.theme.setScope(slug);
        this.loading.set(true);
        this.categories.set([]);
        this.courses.set([]);
        this.storefront.getCourses(slug).subscribe({
          next: list => {
            this.categories.set([...new Set(list.map(course => course.category).filter(Boolean))]);
            this.courses.set(list);
            this.loading.set(false);
            const qp = this.route.snapshot.queryParamMap;
            const initialQ = qp.get('q');
            const initialCourse = qp.get('course');
            if (initialQ) this.query.set(initialQ);
            if (initialCourse) {
              const found = list.find(c => c.id === initialCourse);
              if (found) this.selected.set(found);
            }
          },
          error: () => {
            this.courses.set([]);
            this.loading.set(false);
          }
        });

        this.api.publicSite(slug).subscribe({
          next: site => {
            const name = String(site['displayName'] ?? this.siteConfig.brand().name);
            this.siteName.set(name);
            this.siteConfig.applyPublicSite(site);
            this.theme.syncFromBranding(site);
            this.title.setTitle(`${name} | آکادمی و دوره‌های آموزشی`);
            this.meta.updateTag({
              name: 'description',
              content: `دوره‌های آنلاین و حضوری شیرینی‌پزی و نانوایی در آکادمی ${name}.`
            });
          },
          error: () => this.title.setTitle(`${this.siteConfig.brand().name} | آکادمی و دوره‌های آموزشی`)
        });
      });
    });
  }

  resetFilters(): void {
    this.category.set('همه');
    this.level.set('همه');
    this.format.set('همه');
    this.query.set('');
    this.sort.set('featured');
  }

  private ratingNum(value: string): number {
    return Number(
      value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace('٫', '.')
    );
  }
}
