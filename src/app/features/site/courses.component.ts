import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PlatformApi } from '../../core/api';

type Course = { id: string; title: string; category: string; level: string; format: string; hours: number; lessons: number; price: number; rating: string; students: number; instructor: string; badge?: string; art: string; summary: string };

@Component({
  imports: [RouterLink],
  template: `
    <main class="public-portal catalog-page courses-page" dir="rtl">
      <header class="portal-nav"><a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}<small>آکادمی یادگیری</small></span></a><nav aria-label="منوی سایت"><a [routerLink]="['/site', slug()]">خانه</a><a class="nav-current" [routerLink]="['/site', slug(), 'courses']">دوره‌ها</a><a [routerLink]="['/site', slug(), 'shop']">فروشگاه</a><a [routerLink]="['/site', slug()]" fragment="about">درباره ما</a><a [routerLink]="['/site', slug()]" fragment="contact">تماس با ما</a></nav><a class="portal-login" routerLink="/login" [queryParams]="{returnUrl:'/account'}">حساب من <span>↗</span></a></header>
      <section class="catalog-hero courses-catalog-hero"><div class="catalog-hero-text"><span class="portal-kicker">آکادمی فندق</span><h1>یادگیری با معنا،<br><em>پیشرفت با اطمینان.</em></h1><p>برای مهارت‌هایی که در کار و زندگی به آن‌ها تکیه می‌کنی.</p><div class="catalog-breadcrumb"><a [routerLink]="['/site', slug()]">خانه</a><span>›</span> دوره‌ها</div></div><div class="courses-hero-art" aria-hidden="true"><div class="course-book book-a"></div><div class="course-book book-b"></div><div class="course-note"><span>FIELD NOTES</span><b>Learn<br>with care.</b><i>FANDOQ ACADEMY</i></div><span class="course-orbit">✳</span></div></section>
      <section class="catalog-layout course-layout"><aside class="catalog-sidebar"><div class="sidebar-title"><span>حوزهٔ یادگیری</span><span>۰{{ categories.length }}</span></div><button class="category-option" [class.active]="category() === 'همه'" (click)="category.set('همه')"><span>همهٔ دوره‌ها</span><small>{{ courses.length.toLocaleString('fa-IR') }}</small></button>@for (item of categories; track item.name) { <button class="category-option" [class.active]="category() === item.name" (click)="category.set(item.name)"><span>{{ item.name }}</span><small>{{ item.count.toLocaleString('fa-IR') }}</small></button> }<div class="sidebar-divider"></div><span class="sidebar-caption">سطح دوره</span>@for (level of levels; track level) { <label class="check-option"><input type="checkbox" [checked]="selectedLevels().includes(level)" (change)="toggleLevel(level)">{{ level }}</label> }<div class="sidebar-divider"></div><span class="sidebar-caption">شیوهٔ برگزاری</span>@for (format of formats; track format) { <button class="format-filter" [class.active]="selectedFormat() === format" (click)="selectedFormat.set(selectedFormat() === format ? 'همه' : format)"><span>{{ format }}</span>@if (selectedFormat() === format) { <b>✓</b> }</button> }</aside>
        <div class="catalog-results"><div class="catalog-toolbar"><div><span class="portal-kicker">مسیر رشد تو</span><h2>{{ category() === 'همه' ? 'دوره‌های منتخب' : category() }}</h2></div><div class="catalog-tools"><label class="catalog-search"><span>⌕</span><input aria-label="جست‌وجوی دوره‌ها" placeholder="نام دوره یا مدرس" [value]="query()" (input)="query.set($any($event.target).value)"></label><label class="sort-select"><span>مرتب‌سازی</span><select [value]="sort()" (change)="sort.set($any($event.target).value)"><option value="featured">پیشنهاد ما</option><option value="low">کمترین شهریه</option><option value="high">بیشترین شهریه</option><option value="rating">بالاترین امتیاز</option></select></label></div></div><div class="catalog-count">{{ filtered().length.toLocaleString('fa-IR') }} دوره <span>·</span> یادگیری به شیوهٔ تو</div>
          <div class="course-grid">@for (course of filtered(); track course.id) { <article class="course-card"><button class="course-card-art {{ course.art }}" (click)="selected.set(course)" [attr.aria-label]="'جزئیات ' + course.title"><span class="course-card-index">{{ course.id }}</span><span class="course-card-stamp">{{ course.badge || course.level }}</span><span class="course-cover-title">{{ course.title }}</span><span class="course-cover-foot">FANDOQ ACADEMY <b>✳</b></span></button><div class="course-card-body"><div class="course-meta"><span>{{ course.category }}</span><span>★ {{ course.rating }}</span></div><button class="course-title" (click)="selected.set(course)">{{ course.title }}</button><p class="course-instructor">با {{ course.instructor }}</p><p class="course-summary">{{ course.summary }}</p><div class="course-facts"><span>◷ {{ course.hours.toLocaleString('fa-IR') }} ساعت</span><span>▤ {{ course.lessons.toLocaleString('fa-IR') }} درس</span><span>{{ course.format }}</span></div><div class="course-card-bottom"><strong>{{ course.price.toLocaleString('fa-IR') }} <small>تومان</small></strong><a class="course-enroll" routerLink="/login" [queryParams]="{returnUrl:'/workspace/academy'}">جزئیات و ثبت‌نام <span>←</span></a></div></div></article> } @empty { <div class="catalog-empty"><span>⌕</span><h3>دوره‌ای پیدا نشد</h3><p>فیلترها یا عبارت جست‌وجو را تغییر بده.</p><button class="catalog-reset" (click)="reset()">پاک‌کردن فیلترها</button></div> }</div>
          <section class="academy-note"><span class="academy-note-icon">✳</span><div><span class="portal-kicker">یادگیری، یک مسیر شخصی</span><h3>برای شروع آماده‌ای؟</h3><p>دوره‌ها و پیشرفت آموزشی‌ات را در حساب کاربری یک‌جا دنبال کن.</p></div><a class="portal-primary" routerLink="/login" [queryParams]="{returnUrl:'/workspace/academy'}">ورود به آکادمی <span>←</span></a></section>
        </div></section>
      <footer class="portal-footer"><a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}<small>آکادمی یادگیری</small></span></a><span>یادگیریِ خوب، یک قدم در هر روز.</span><a [routerLink]="['/site', slug()]">بازگشت به خانه ↗</a></footer>
      @if (selected(); as course) { <div class="product-modal-back" (click)="selected.set(null)"><section class="product-modal course-modal" role="dialog" aria-modal="true" [attr.aria-label]="course.title" (click)="$event.stopPropagation()"><button class="product-modal-close" aria-label="بستن" (click)="selected.set(null)">×</button><div class="course-modal-cover course-card-art {{ course.art }}"><span class="course-cover-title">{{ course.title }}</span></div><div class="product-modal-info"><span class="portal-kicker">{{ course.category }} · {{ course.level }}</span><h2>{{ course.title }}</h2><p>{{ course.summary }} در این دوره با تمرین‌های مرحله‌ای و همراهی مدرس، آموخته‌ها را به تجربهٔ قابل استفاده تبدیل می‌کنی.</p><div class="course-modal-facts"><span>{{ course.instructor }}</span><span>{{ course.hours.toLocaleString('fa-IR') }} ساعت آموزش</span><span>{{ course.lessons.toLocaleString('fa-IR') }} درس</span><span>{{ course.format }}</span></div><strong class="modal-price">{{ course.price.toLocaleString('fa-IR') }} <small>تومان</small></strong><a class="portal-primary" routerLink="/login" [queryParams]="{returnUrl:'/workspace/academy'}">ورود و ثبت‌نام <span>←</span></a></div></section></div> }
    </main>
  `
})
export class CoursesComponent {
  slug = input.required<string>();
  private api = inject(PlatformApi);
  private title = inject(Title);
  private meta = inject(Meta);
  siteName = signal('');
  category = signal('همه');
  query = signal('');
  selectedLevels = signal<string[]>([]);
  selectedFormat = signal('همه');
  sort = signal('featured');
  selected = signal<Course | null>(null);
  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.api.publicSite(slug).subscribe({next: site => {
        const name = String(site['displayName'] ?? 'فندق');
        this.siteName.set(name);
        this.title.setTitle(`${name} | دوره‌ها`);
        this.meta.updateTag({name:'description', content:`دوره‌های آموزشی آکادمی ${name} را ببینید و مسیر یادگیری خود را انتخاب کنید.`});
      }}));
    });
  }
  categories = [{name:'کسب‌وکار و مدیریت',count:3},{name:'خلاقیت و طراحی',count:2},{name:'مهارت‌های فردی',count:2},{name:'فناوری و دیجیتال',count:2}];
  levels = ['مقدماتی','متوسط','پیشرفته'];
  formats = ['آنلاین','حضوری','ترکیبی'];
  courses: Course[] = [
    {id:'01',title:'مدیریت محصول از ایده تا اجرا',category:'کسب‌وکار و مدیریت',level:'متوسط',format:'آنلاین',hours:18,lessons:24,price:3850000,rating:'۴٫۹',students:286,instructor:'سارا نیک‌روش',badge:'محبوب',art:'cover-product',summary:'از شناخت مسئله تا تعریف نقشهٔ راه و همراه‌کردن تیم.'},
    {id:'02',title:'طراحی تجربهٔ کاربر',category:'خلاقیت و طراحی',level:'مقدماتی',format:'ترکیبی',hours:22,lessons:31,price:4290000,rating:'۴٫۸',students:194,instructor:'آرمان دادگر',art:'cover-ux',summary:'پژوهش کاربر، معماری اطلاعات و طراحی تجربه‌ای روشن.'},
    {id:'03',title:'بازاریابی محتوایی هوشمند',category:'کسب‌وکار و مدیریت',level:'متوسط',format:'آنلاین',hours:14,lessons:19,price:2950000,rating:'۴٫۹',students:347,instructor:'مهتاب زمانی',badge:'پرفروش',art:'cover-content',summary:'ساخت یک سیستم محتوایی منسجم، قابل سنجش و ماندگار.'},
    {id:'04',title:'تفکر خلاق و حل مسئله',category:'مهارت‌های فردی',level:'مقدماتی',format:'حضوری',hours:10,lessons:12,price:2150000,rating:'۵٫۰',students:126,instructor:'نیما بهرامی',art:'cover-thinking',summary:'تمرین روش‌های خلاقانه برای مسئله‌های واقعی روزمره.'},
    {id:'05',title:'تحلیل داده برای تصمیم‌گیری',category:'فناوری و دیجیتال',level:'پیشرفته',format:'آنلاین',hours:26,lessons:35,price:4950000,rating:'۴٫۷',students:158,instructor:'پویان رستگار',art:'cover-data',summary:'از پرسش درست تا تحلیل، روایت داده و تصمیم بهتر.'},
    {id:'06',title:'هویت بصری و سیستم طراحی',category:'خلاقیت و طراحی',level:'متوسط',format:'ترکیبی',hours:20,lessons:28,price:3980000,rating:'۴٫۸',students:173,instructor:'غزل ساعی',art:'cover-brand',summary:'ساخت زبان بصری منسجم برای محصول‌ها و برندهای دیجیتال.'},
    {id:'07',title:'رهبری تیم‌های کوچک',category:'کسب‌وکار و مدیریت',level:'پیشرفته',format:'حضوری',hours:12,lessons:16,price:3290000,rating:'۴٫۹',students:91,instructor:'کاوه نادری',art:'cover-lead',summary:'گفت‌وگو، بازخورد و ساختن تیمی که مسئولانه پیش می‌رود.'},
    {id:'08',title:'تمرکز و مدیریت زمان',category:'مهارت‌های فردی',level:'مقدماتی',format:'آنلاین',hours:8,lessons:11,price:1590000,rating:'۴٫۶',students:402,instructor:'لیلا فرهمند',art:'cover-focus',summary:'طراحی ریتم کاری واقع‌بینانه و تمرکز روی کارهای مهم.'},
    {id:'09',title:'ساخت محصول دیجیتال با هوش مصنوعی',category:'فناوری و دیجیتال',level:'متوسط',format:'آنلاین',hours:16,lessons:21,price:4490000,rating:'۴٫۸',students:212,instructor:'اشکان رفیعی',badge:'تازه',art:'cover-ai',summary:'استفادهٔ سنجیده از ابزارهای هوش مصنوعی در چرخهٔ محصول.'}
  ];
  filtered = computed(() => {
    const text = this.query().trim().toLocaleLowerCase('fa');
    let rows = this.courses.filter(c => (this.category() === 'همه' || c.category === this.category()) && (!this.selectedLevels().length || this.selectedLevels().includes(c.level)) && (this.selectedFormat() === 'همه' || c.format === this.selectedFormat()) && (!text || `${c.title} ${c.category} ${c.instructor}`.toLocaleLowerCase('fa').includes(text)));
    if (this.sort() === 'low') rows = [...rows].sort((a,b) => a.price-b.price);
    if (this.sort() === 'high') rows = [...rows].sort((a,b) => b.price-a.price);
    if (this.sort() === 'rating') rows = [...rows].sort((a,b) => this.ratingValue(b.rating)-this.ratingValue(a.rating));
    return rows;
  });
  toggleLevel(level: string) { this.selectedLevels.update(rows => rows.includes(level) ? rows.filter(x => x !== level) : [...rows, level]); }
  reset() { this.category.set('همه'); this.query.set(''); this.selectedLevels.set([]); this.selectedFormat.set('همه'); }
  private ratingValue(value: string) { return Number(value.replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace('٫','.')); }
}
