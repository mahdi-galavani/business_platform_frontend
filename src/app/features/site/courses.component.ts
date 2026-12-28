import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlatformApi, PublicCourse } from '../../core/api';
import { ThemeService } from '../../core/theme';
import { AuthSession } from '../../core/auth';

type CourseCard = PublicCourse & { art: string };

@Component({
  imports: [RouterLink],
  template: `
    <main class="public-portal catalog-page courses-page" dir="rtl">
      <header class="portal-nav">
        <a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}<small>آکادمی یادگیری</small></span></a>
        <nav aria-label="منوی سایت"><a [routerLink]="['/site', slug()]">خانه</a><a class="nav-current" [routerLink]="['/site', slug(), 'courses']">دوره‌ها</a><a [routerLink]="['/site', slug(), 'shop']">فروشگاه</a><a [routerLink]="['/site', slug()]" fragment="about">درباره ما</a><a [routerLink]="['/site', slug()]" fragment="contact">تماس با ما</a></nav>
        <a class="portal-login" routerLink="/login" [queryParams]="{returnUrl:'/account'}">حساب من <span>↗</span></a>
      </header>
      <section class="catalog-hero courses-catalog-hero"><div class="catalog-hero-text"><span class="portal-kicker">آکادمی {{ siteName() || 'فندق' }}</span><h1>یادگیری با معنا،<br><em>پیشرفت با اطمینان.</em></h1><p>برای مهارت‌هایی که در کار و زندگی به آن‌ها تکیه می‌کنی.</p><div class="catalog-breadcrumb"><a [routerLink]="['/site', slug()]">خانه</a><span>›</span> دوره‌ها</div></div><div class="courses-hero-art" aria-hidden="true"><div class="course-book book-a"></div><div class="course-book book-b"></div><div class="course-note"><span>FIELD NOTES</span><b>Learn<br>with care.</b><i>ACADEMY</i></div><span class="course-orbit">✳</span></div></section>
      <section class="catalog-layout course-layout">
        <aside class="catalog-sidebar"><div class="sidebar-title"><span>سطح دوره</span><span>{{ courses().length.toLocaleString('fa-IR') }}</span></div>
          <button class="category-option" [class.active]="level() === 'همه'" (click)="level.set('همه')"><span>همهٔ دوره‌ها</span><small>{{ courses().length.toLocaleString('fa-IR') }}</small></button>
          @for (item of levels(); track item.name) { <button class="category-option" [class.active]="level() === item.name" (click)="level.set(item.name)"><span>{{ item.name }}</span><small>{{ item.count.toLocaleString('fa-IR') }}</small></button> }
        </aside>
        <div class="catalog-results"><div class="catalog-toolbar"><div><span class="portal-kicker">مسیر رشد تو</span><h2>{{ level() === 'همه' ? 'دوره‌های آکادمی' : level() }}</h2></div><div class="catalog-tools"><label class="catalog-search"><span>⌕</span><input aria-label="جست‌وجوی دوره‌ها" placeholder="نام دوره یا مدرس" [value]="query()" (input)="query.set($any($event.target).value)"></label><label class="sort-select"><span>مرتب‌سازی</span><select [value]="sort()" (change)="sort.set($any($event.target).value)"><option value="title">عنوان دوره</option><option value="low">کمترین شهریه</option><option value="high">بیشترین شهریه</option></select></label></div></div>
          <div class="catalog-count">{{ filtered().length.toLocaleString('fa-IR') }} دوره <span>·</span> اطلاعات از آکادمی</div>
          @if (error()) { <div class="catalog-alert" role="alert">{{ error() }}</div> }
          @if (loading()) { <div class="catalog-loading" role="status">در حال دریافت دوره‌ها…</div> }
          @if (message()) { <div class="catalog-success" role="status">{{ message() }}</div> }
          <div class="course-grid">@for (course of filtered(); track course.id) { <article class="course-card">
            <button class="course-card-art {{ course.art }}" (click)="selected.set(course)" [attr.aria-label]="'جزئیات ' + course.title"><span class="course-card-index">{{ course.id.slice(0, 6) }}</span><span class="course-card-stamp">{{ course.level }}</span><span class="course-cover-title">{{ course.title }}</span><span class="course-cover-foot">{{ siteName() || 'FANDOQ' }} ACADEMY <b>✳</b></span></button>
            <div class="course-card-body"><div class="course-meta"><span>{{ course.level }}</span><span>{{ course.classId ? 'ثبت‌نام کلاس باز است' : 'کلاس فعالی ندارد' }}</span></div><button class="course-title" (click)="selected.set(course)">{{ course.title }}</button><p class="course-instructor">{{ course.instructorName ? 'مدرس: ' + course.instructorName : 'مدرس در حال معرفی' }}</p><p class="course-summary">{{ summary(course.syllabus) }}</p><div class="course-facts">@if (course.startsOn) { <span>شروع {{ date(course.startsOn) }}</span> } @if (course.availableSeats !== null) { <span>{{ course.availableSeats.toLocaleString('fa-IR') }} ظرفیت باقی‌مانده</span> }</div><div class="course-card-bottom"><strong>{{ money(course.tuition) }} <small>{{ currency(course.currency) }}</small></strong><button class="course-enroll" (click)="selected.set(course)">جزئیات دوره <span>←</span></button></div></div>
          </article> } @empty { @if (!loading()) { <div class="catalog-empty"><span>⌕</span><h3>{{ courses().length ? 'دوره‌ای پیدا نشد' : 'دوره‌ای برای نمایش منتشر نشده' }}</h3><p>{{ courses().length ? 'عبارت جست‌وجو یا سطح دوره را تغییر بده.' : 'وقتی دوره‌ای به آکادمی اضافه شود، اینجا می‌بینی.' }}</p>@if (courses().length) { <button class="catalog-reset" (click)="query.set('');level.set('همه')">پاک‌کردن فیلترها</button> }</div> } }</div>
          <section class="academy-note"><span class="academy-note-icon">✳</span><div><span class="portal-kicker">یادگیری، یک مسیر شخصی</span><h3>مسیر یادگیری‌ات را ادامه بده</h3><p>برای دیدن کلاس‌ها و پیشرفت آموزشی وارد حساب کاربری شو.</p></div><a class="portal-primary" routerLink="/login" [queryParams]="{returnUrl:'/workspace/academy'}">ورود به آکادمی <span>←</span></a></section>
        </div>
      </section>
      <footer class="portal-footer"><a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}<small>آکادمی یادگیری</small></span></a><span>یادگیریِ خوب، یک قدم در هر روز.</span><a [routerLink]="['/site', slug()]">بازگشت به خانه ↗</a></footer>
      @if (selected(); as course) { <div class="product-modal-back" (click)="selected.set(null)"><section class="product-modal course-modal" role="dialog" aria-modal="true" [attr.aria-label]="course.title" (click)="$event.stopPropagation()"><button class="product-modal-close" aria-label="بستن" (click)="selected.set(null)">×</button><div class="course-modal-cover course-card-art {{ course.art }}"><span class="course-cover-title">{{ course.title }}</span></div><div class="product-modal-info"><span class="portal-kicker">{{ course.level }}</span><h2>{{ course.title }}</h2><p>{{ course.syllabus || 'توضیحات تکمیلی این دوره هنوز ثبت نشده است.' }}</p><div class="course-modal-facts"><span>{{ course.instructorName || 'مدرس در حال معرفی' }}</span>@if (course.startsOn) { <span>شروع دوره: {{ date(course.startsOn) }}</span> }@if (course.availableSeats !== null) { <span>{{ course.availableSeats.toLocaleString('fa-IR') }} ظرفیت باقی‌مانده</span> }<span>{{ course.classId ? 'کلاس در حال ثبت‌نام' : 'هنوز کلاس فعالی تعریف نشده' }}</span></div><strong class="modal-price">{{ money(course.tuition) }} <small>{{ currency(course.currency) }}</small></strong><button class="portal-primary" [disabled]="!course.classId || course.tuition > 0 || busyClass() === course.classId" (click)="enroll(course)">{{ enrollLabel(course) }} <span>←</span></button></div></section></div> }
    </main>
  `
})
export class CoursesComponent {
  slug = input.required<string>();
  private api = inject(PlatformApi);
  private title = inject(Title);
  private meta = inject(Meta);
  private themes = inject(ThemeService);
  private auth = inject(AuthSession);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  siteName = signal('');
  level = signal('همه');
  query = signal('');
  sort = signal('title');
  selected = signal<CourseCard | null>(null);
  courses = signal<CourseCard[]>([]);
  loading = signal(false);
  error = signal('');
  message = signal('');
  busyClass = signal('');
  private pendingClassId = signal('');
  levels = computed(() => {
    const counts = new Map<string, number>();
    for (const course of this.courses()) counts.set(course.level || 'سطح تعیین نشده', (counts.get(course.level || 'سطح تعیین نشده') ?? 0) + 1);
    return [...counts].sort(([a],[b]) => a.localeCompare(b, 'fa')).map(([name,count]) => ({name,count}));
  });
  filtered = computed(() => {
    const text = this.query().trim().toLocaleLowerCase('fa');
    let rows = this.courses().filter(course => (this.level() === 'همه' || course.level === this.level()) && (!text || `${course.title} ${course.level} ${course.instructorName ?? ''} ${course.syllabus}`.toLocaleLowerCase('fa').includes(text)));
    if (this.sort() === 'low') rows = [...rows].sort((a,b) => a.tuition-b.tuition);
    if (this.sort() === 'high') rows = [...rows].sort((a,b) => b.tuition-a.tuition);
    if (this.sort() === 'title') rows = [...rows].sort((a,b) => a.title.localeCompare(b.title, 'fa'));
    return rows;
  });
  constructor() {
    this.route.queryParamMap.subscribe(params => this.pendingClassId.set(params.get('enrollClassId') ?? ''));
    effect(() => {
      const classId = this.pendingClassId();
      const course = this.courses().find(item => item.classId === classId);
      if (classId && course && this.courses().length) untracked(() => this.enroll(course));
    });
    effect(() => {
      const slug = this.slug();
      untracked(() => {
        this.loading.set(true);
        this.error.set('');
        this.api.publicSite(slug).subscribe({next: site => {
          const name = String(site['displayName'] ?? 'فندق');
          this.siteName.set(name);
          this.themes.applyPublic(site['themeJson'], site['primaryColor'], site['accentColor']);
          this.title.setTitle(`${name} | دوره‌ها`);
          this.meta.updateTag({name:'description', content:`دوره‌های آموزشی آکادمی ${name} را ببینید و مسیر یادگیری خود را انتخاب کنید.`});
        }});
        this.api.publicCourses(slug).subscribe({
          next: rows => { this.courses.set(rows.map((course,index) => ({...course, art:['cover-product','cover-ux','cover-content','cover-thinking','cover-data','cover-brand','cover-lead','cover-focus','cover-ai'][index % 9]}))); this.loading.set(false); },
          error: () => { this.courses.set([]); this.error.set('فهرست دوره‌ها در دسترس نیست. لطفاً کمی بعد دوباره تلاش کنید.'); this.loading.set(false); }
        });
      });
    });
  }
  money(value: number) { return Number(value || 0).toLocaleString('fa-IR'); }
  currency(value: string) { return value === 'IRR' ? 'ریال' : value === 'IRT' ? 'تومان' : value; }
  summary(value: string) { return String(value || 'توضیحات این دوره هنوز ثبت نشده است.').slice(0, 145); }
  date(value: string) { return new Date(`${value}T12:00:00`).toLocaleDateString('fa-IR'); }
  enrollLabel(course: CourseCard) {
    if (!course.classId) return 'کلاس فعالی برای ثبت‌نام نیست';
    if (course.tuition > 0) return 'ثبت‌نام آنلاین فعال نیست';
    return this.busyClass() === course.classId ? 'در حال ثبت‌نام…' : 'ثبت‌نام رایگان';
  }
  enroll(course: CourseCard) {
    if (!course.classId || course.tuition > 0 || this.busyClass()) return;
    this.message.set('');
    if (!this.auth.authenticated()) {
      void this.router.navigate(['/login'], {queryParams:{returnUrl:`/site/${this.slug()}/courses?enrollClassId=${course.classId}`}});
      return;
    }
    this.pendingClassId.set('');
    this.busyClass.set(course.classId);
    this.api.customerEnroll(course.classId).subscribe({
      next: result => { this.busyClass.set(''); this.selected.set(null); this.message.set('ثبت‌نام انجام شد. از حساب کاربری وارد کلاس شو.'); void this.router.navigate(['/account'], {queryParams:{enrollment:result.id}}); },
      error: error => { this.busyClass.set(''); this.error.set(String(error?.error?.detail ?? error?.error?.message ?? 'ثبت‌نام انجام نشد. وضعیت کلاس را دوباره بررسی کن.')); }
    });
  }
}
