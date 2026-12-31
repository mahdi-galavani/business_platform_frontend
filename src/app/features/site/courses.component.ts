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
  template: `
    <div class="fd-page" dir="rtl">
      <app-portal-header [slug]="slug()" [brandName]="brandLabel()" active="courses"/>

      <main class="fd-container fd-catalog-shell">
        @if (academyEnabled()) {
        <header class="fd-catalog-head">
          <div>
            <span class="fd-kicker">آکادمی {{ brandLabel() }}</span>
            <h1>دوره‌های تخصصی شیرینی‌پزی و نانوایی</h1>
            <p class="fd-muted-text">
              مسیر یادگیری ساختارمند با تمرکز بر تکنیک، علم مواد و تجربه کارگاهی واقعی.
            </p>
          </div>
          <div class="fd-catalog-meta-stats tabular">
            <span>{{ filtered().length.toLocaleString('fa-IR') }} دوره</span>
            <span aria-hidden="true">·</span>
            <span>گواهی پایان دوره معتبر</span>
          </div>
        </header>

        <div class="fd-toolbar">
          <div class="fd-category-tabs" role="tablist" aria-label="دسته‌بندی دوره‌ها">
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="category() === 'همه'"
              [class.is-active]="category() === 'همه'"
              (click)="category.set('همه')">
              همه دوره‌ها
            </button>
            @for (cat of categories(); track cat) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="category() === cat"
                [class.is-active]="category() === cat"
                (click)="category.set(cat)">
                {{ cat }}
              </button>
            }
          </div>

          <div class="fd-toolbar-controls">
            <div class="fd-search-field" role="search">
              <app-icon class="fd-search-icon" name="search"/>
              <input
                type="search"
                aria-label="جست‌وجو در دوره‌ها"
                placeholder="عنوان دوره یا مدرس…"
                [value]="query()"
                (input)="query.set($any($event.target).value)">
              @if (query().trim()) {
                <button type="button" class="fd-search-clear" aria-label="پاک کردن جست‌وجو" (click)="query.set('')">
                  <app-icon name="close"/>
                </button>
              }
            </div>

            <div class="fd-select-field">
              <label class="sr-only" for="courses-sort">مرتب‌سازی</label>
              <select id="courses-sort" [value]="sort()" (change)="sort.set($any($event.target).value)">
                <option value="featured">پیشنهاد آکادمی</option>
                <option value="low">کمترین شهریه</option>
                <option value="high">بیشترین شهریه</option>
                <option value="rating">بالاترین امتیاز</option>
              </select>
            </div>
          </div>
        </div>

        <div class="fd-secondary-filters">
          <div class="fd-filter-inline">
            <span class="fd-filter-inline-label">سطح:</span>
            <button type="button" [class.is-active]="level() === 'همه'" (click)="level.set('همه')">همه</button>
            @for (lv of levels; track lv) {
              <button type="button" [class.is-active]="level() === lv" (click)="level.set(lv)">{{ lv }}</button>
            }
          </div>

          <div class="fd-filter-inline">
            <span class="fd-filter-inline-label">شیوه برگزاری:</span>
            <button type="button" [class.is-active]="format() === 'همه'" (click)="format.set('همه')">همه</button>
            @for (fmt of formats; track fmt) {
              <button type="button" [class.is-active]="format() === fmt" (click)="format.set(fmt)">{{ fmt }}</button>
            }
          </div>
        </div>

        <section class="fd-course-grid" aria-label="فهرست دوره‌ها">
          @if (loading()) {
            @for (n of [1, 2, 3, 4]; track n) {
              <app-skeleton variant="card" height="310px"/>
            }
          } @else {
            @for (course of filtered(); track course.id) {
              <app-course-card [course]="course" (open)="selected.set($event)"/>
            } @empty {
              <div class="full-field">
                <app-empty-state
                  icon="book"
                  title="دوره‌ای با این فیلتر یافت نشد"
                  description="سطح یا دسته‌بندی دیگری را انتخاب کنید.">
                  <button type="button" class="fd-btn fd-btn-secondary" (click)="resetFilters()">
                    نمایش همه دوره‌ها
                  </button>
                </app-empty-state>
              </div>
            }
          }
        </section>

        <section class="fd-student-band">
          <div>
            <span class="fd-kicker">پنل یادگیری هنرجویان</span>
            <h2>پیشرفت و تکلیف‌های خود را در اتاق درس دنبال کنید</h2>
            <p class="fd-muted-text">
              پس از ثبت‌نام، تمامی ویدئوها، جزوه‌های درصدبندی و ارتباط مستقیم با مدرس در حساب کاربری در دسترس است.
            </p>
          </div>
          <a class="fd-btn fd-btn-primary" [routerLink]="academyCta().link" [queryParams]="academyCta().queryParams">
            {{ academyCta().label }}
            <app-icon name="arrowLeft"/>
          </a>
        </section>
        } @else {
          <app-empty-state
            icon="book"
            title="آکادمی برای این کسب‌وکار فعال نیست"
            description="این بخش به‌صورت ماژولار قابل فعال‌سازی است. برای مشاهده سایر بخش‌ها به صفحه اصلی برگردید.">
            <a class="fd-btn fd-btn-primary" [routerLink]="['/site', slug()]">بازگشت به صفحه اصلی</a>
          </app-empty-state>
        }
      </main>

      @if (selected(); as course) {
        <app-course-detail-modal [course]="course" (close)="selected.set(null)"/>
      }

      <app-portal-footer [slug]="slug()" [brandName]="brandLabel()"/>
    </div>
  `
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
        this.storefront.getCourseCategories(slug).subscribe(cats => this.categories.set(cats));
        this.storefront.getCourses(slug).subscribe({
          next: list => {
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
