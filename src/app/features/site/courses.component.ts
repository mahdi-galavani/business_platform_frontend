import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlatformApi } from '../../core/api';
import { ThemeService } from '../../core/theme.service';
import { COURSE_CATEGORIES, FANDOGH_COURSES, FandoghCourse } from '../../core/fandogh-catalog';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { IconComponent } from '../../shared/ui/icon.component';

@Component({
  imports: [RouterLink, PortalHeaderComponent, PortalFooterComponent, IconComponent],
  template: `
    <div class="fd-page fd-academy-page" dir="rtl">
      <app-portal-header [slug]="slug()" [brandName]="siteName() || 'فندق'" active="courses"/>

      <main class="fd-container fd-catalog-shell">
        <header class="fd-catalog-head fd-academy-head">
          <div>
            <span class="fd-kicker">آکادمی {{ siteName() || 'فندق' }}</span>
            <h1>دوره‌های تخصصی شیرینی‌پزی و نان‌های تخمیری</h1>
            <p class="fd-muted-text">
              آموزش ساختاریافته و تمرین‌محور در کارگاه‌های حضوری، دوره‌های آنلاین و مسیرهای ترکیبی.
            </p>
          </div>
          <div class="fd-catalog-meta-stats tabular">
            <span>{{ filtered().length.toLocaleString('fa-IR') }} دوره</span>
            <span aria-hidden="true">·</span>
            <span>پشتیبانی مستقیم مدرس</span>
          </div>
        </header>

        <div class="fd-toolbar">
          <div class="fd-category-tabs" role="tablist" aria-label="رشته‌های آموزشی">
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="category() === 'همه'"
              [class.is-active]="category() === 'همه'"
              (click)="category.set('همه')">
              همه رشته‌ها
            </button>
            @for (cat of categories; track cat) {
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
                <button
                  type="button"
                  class="fd-search-clear"
                  aria-label="پاک کردن جست‌وجو"
                  (click)="query.set('')">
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

        <!-- Secondary filter bar for level & format -->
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
          @for (course of filtered(); track course.id) {
            <article class="fd-course-card">
              <div
                class="fd-course-cover"
                [attr.data-tone]="course.coverTone"
                role="button"
                tabindex="0"
                (click)="selected.set(course)"
                (keydown.enter)="selected.set(course)">
                @if (course.image) {
                  <img [src]="course.image" [alt]="course.title" referrerPolicy="no-referrer">
                  <div class="fd-cover-scrim"></div>
                }
                <div class="fd-cover-overlay">
                  <span class="fd-cover-code tabular">{{ course.code }} · {{ course.format }}</span>
                  <h3>{{ course.title }}</h3>
                </div>
              </div>

              <div class="fd-course-body">
                <div class="fd-meta-line">
                  <span>{{ course.category }}</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ course.level }}</span>
                  <span aria-hidden="true">·</span>
                  <span class="tabular">امتیاز {{ course.rating }}</span>
                </div>

                <p class="fd-course-instructor">مدرس: <strong>{{ course.instructor }}</strong></p>
                <p class="fd-course-summary">{{ course.summary }}</p>

                <div class="fd-course-facts tabular">
                  <span><app-icon name="clock"/> {{ course.hours.toLocaleString('fa-IR') }} ساعت</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ course.lessons.toLocaleString('fa-IR') }} جلسه</span>
                  <span aria-hidden="true">·</span>
                  <span>شروع: {{ course.nextCohort }}</span>
                </div>

                <div class="fd-product-foot">
                  <div class="fd-price-stack tabular">
                    @if (course.oldPrice) {
                      <del>{{ money(course.oldPrice) }}</del>
                    }
                    <strong>{{ money(course.price) }} <small>تومان</small></strong>
                  </div>
                  <button type="button" class="fd-quick-add" (click)="selected.set(course)">
                    سرفصل و ثبت‌نام
                  </button>
                </div>
              </div>
            </article>
          } @empty {
            <div class="fd-empty-box">
              <app-icon name="book"/>
              <h3>دوره‌ای با این شرایط پیدا نشد</h3>
              <p>فیلتر سطح، شیوه برگزاری یا عبارت جست‌وجو را تغییر دهید.</p>
              <button type="button" class="fd-btn fd-btn-secondary" (click)="reset()">
                نمایش همه دوره‌ها
              </button>
            </div>
          }
        </section>

        <!-- Student portal note -->
        <section class="fd-student-band">
          <div>
            <span class="fd-kicker">پنل یادگیری هنرجویان</span>
            <h2>پیشرفت و تکلیف‌های خود را در اتاق درس دنبال کنید</h2>
            <p class="fd-muted-text">
              پس از ثبت‌نام، تمامی ویدئوها، جزوه‌های درصدبندی و ارتباط مستقیم با مدرس در حساب کاربری در دسترس است.
            </p>
          </div>
          <a class="fd-btn fd-btn-primary" routerLink="/login" [queryParams]="{ returnUrl: '/workspace/academy' }">
            ورود به آکادمی من
            <app-icon name="arrowLeft"/>
          </a>
        </section>
      </main>

      <!-- Course Detail Modal -->
      @if (selected(); as course) {
        <div class="fd-modal-scrim" (click)="selected.set(null)">
          <article class="fd-detail-modal" role="dialog" aria-modal="true" [attr.aria-label]="course.title" (click)="$event.stopPropagation()">
            <button type="button" class="fd-modal-close" aria-label="بستن جزئیات دوره" (click)="selected.set(null)">
              <app-icon name="close"/>
            </button>

            <div class="fd-detail-media fd-course-modal-cover" [attr.data-tone]="course.coverTone">
              @if (course.image) {
                <img [src]="course.image" [alt]="course.title" referrerPolicy="no-referrer">
                <div class="fd-cover-scrim"></div>
              }
              <div class="fd-cover-overlay">
                <span class="fd-cover-code tabular">{{ course.code }} · {{ course.format }}</span>
                <h3>{{ course.title }}</h3>
              </div>
            </div>

            <div class="fd-detail-content">
              <div class="fd-meta-line">
                <span>{{ course.category }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ course.level }}</span>
                <span aria-hidden="true">·</span>
                <span class="tabular">{{ course.students.toLocaleString('fa-IR') }} هنرجو</span>
              </div>

              <h2>{{ course.title }}</h2>
              <p class="fd-detail-desc">{{ course.summary }}</p>

              <div class="fd-instructor-box">
                <strong>{{ course.instructor }}</strong>
                <span>{{ course.instructorRole }}</span>
              </div>

              <div class="fd-spec-list">
                <h3>سرفصل‌های کلیدی دوره</h3>
                <ul class="fd-syllabus-list">
                  @for (topic of course.syllabus; track topic; let i = $index) {
                    <li>
                      <span class="tabular">۰{{ (i + 1).toLocaleString('fa-IR') }}</span>
                      <span>{{ topic }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="fd-detail-price tabular">
                @if (course.oldPrice) {
                  <del>{{ money(course.oldPrice) }} تومان</del>
                }
                <strong>{{ money(course.price) }} <small>تومان</small></strong>
              </div>

              <div class="fd-purchase-row">
                <a class="fd-btn fd-btn-primary fd-buy-cta" routerLink="/login" [queryParams]="{ returnUrl: '/workspace/academy' }">
                  ورود و ثبت‌نام در دوره
                  <app-icon name="arrowLeft"/>
                </a>
              </div>
            </div>
          </article>
        </div>
      }

      <app-portal-footer [slug]="slug()" [brandName]="siteName() || 'فندق'"/>
    </div>
  `
})
export class CoursesComponent {
  readonly slug = input.required<string>();
  private readonly api = inject(PlatformApi);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly route = inject(ActivatedRoute);
  private readonly theme = inject(ThemeService);

  readonly siteName = signal('');
  readonly categories = COURSE_CATEGORIES;
  readonly levels = ['مقدماتی', 'متوسط', 'پیشرفته'] as const;
  readonly formats = ['آنلاین', 'حضوری', 'ترکیبی'] as const;
  readonly courses = FANDOGH_COURSES;

  readonly category = signal('همه');
  readonly level = signal('همه');
  readonly format = signal('همه');
  readonly query = signal('');
  readonly sort = signal('featured');
  readonly selected = signal<FandoghCourse | null>(null);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLocaleLowerCase('fa');
    let rows = this.courses.filter(c =>
      (this.category() === 'همه' || c.category === this.category()) &&
      (this.level() === 'همه' || c.level === this.level()) &&
      (this.format() === 'همه' || c.format === this.format()) &&
      (!q || `${c.title} ${c.category} ${c.instructor} ${c.summary}`.toLocaleLowerCase('fa').includes(q))
    );
    if (this.sort() === 'low') rows = [...rows].sort((a, b) => a.price - b.price);
    if (this.sort() === 'high') rows = [...rows].sort((a, b) => b.price - a.price);
    if (this.sort() === 'rating') rows = [...rows].sort((a, b) => this.ratingNum(b.rating) - this.ratingNum(a.rating));
    return rows;
  });

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => {
        this.theme.setScope(slug);
        const qp = this.route.snapshot.queryParamMap;
        const initialQ = qp.get('q');
        const initialCourse = qp.get('course');
        if (initialQ) this.query.set(initialQ);
        if (initialCourse) {
          const found = this.courses.find(c => c.id === initialCourse);
          if (found) this.selected.set(found);
        }

        this.api.publicSite(slug).subscribe({
          next: site => {
            const name = String(site['displayName'] ?? 'فندق');
            this.siteName.set(name);
            this.theme.syncFromBranding(site);
            this.title.setTitle(`${name} | آکادمی و دوره‌ها`);
            this.meta.updateTag({
              name: 'description',
              content: `دوره‌های تخصصی آموزش شیرینی‌پزی و نان‌های تخمیری در آکادمی ${name}.`
            });
          },
          error: () => {
            this.title.setTitle('فندق | آکادمی و دوره‌ها');
          }
        });
      });
    });
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  reset(): void {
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
