import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PlatformApi, PublicCourse, PublicProduct, Row, errorMessage } from '../../core/api';
import { ThemeService } from '../../core/theme';
import { AuthSession } from '../../core/auth';
import { MarkdownComponent } from '../../shared/ui/markdown.component';

@Component({
  imports: [RouterLink, MarkdownComponent],
  template: `
    <main class="public-portal" dir="rtl">
        <header class="portal-nav">
          <a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ site()?.['displayName'] ?? 'WEECAN' }}<small>یادگیری، رشد، تجربه</small></span></a>
          <nav aria-label="منوی سایت">
            <a [routerLink]="['/site', slug()]">خانه</a><a [routerLink]="['/site', slug(), 'courses']">دوره‌ها</a><a [routerLink]="['/site', slug(), 'shop']">فروشگاه</a><a [routerLink]="['/site', slug()]" fragment="about">درباره ما</a><a [routerLink]="['/site', slug()]" fragment="contact">تماس با ما</a>
          </nav>
          <div class="portal-nav-actions"><a class="portal-search-link" [routerLink]="['/site',slug(),'shop']" aria-label="جست‌وجو در فروشگاه">⌕</a><a class="portal-login" [routerLink]="auth.authenticated() ? ['/account'] : ['/login']" [queryParams]="auth.authenticated() ? {} : {returnUrl:'/account'}">{{ auth.authenticated() ? 'حساب من' : 'ورود به حساب' }} <span>↗</span></a><a class="portal-cart" [routerLink]="auth.authenticated() ? ['/site',slug(),'cart'] : ['/login']" [queryParams]="auth.authenticated() ? {} : {returnUrl:'/site/' + slug() + '/cart'}">سبد <b>{{ cartCount().toLocaleString('fa-IR') }}</b></a></div>
        </header>
        @if (error()) { <p class="portal-error">{{ error() }}</p> }
        @if (pageData(); as page) {
          <article class="portal-article"><a class="portal-back" [routerLink]="['/site', slug()]">← بازگشت به خانه</a><span class="portal-kicker">{{ site()?.['displayName'] ?? 'وب‌سایت' }}</span><h1>{{ page['title'] }}</h1><p class="portal-lead">{{ page['summary'] }}</p><app-markdown [text]="content()"/></article>
        } @else {
          <main>
            <section class="portal-hero">
              <div class="portal-hero-copy"><span class="portal-kicker">جایی برای رشد و تجربه‌های تازه</span><h1>یادگیریِ عمیق،<br><em>تجربه‌ای ماندگار.</em></h1><p>مسیرت را با آموزش‌های کاربردی و انتخاب‌های سنجیده بساز. از همین‌جا شروع کن.</p><div class="portal-actions"><a class="portal-primary" [routerLink]="['/site', slug(), 'courses']">کشف دوره‌ها <span>←</span></a><a class="portal-secondary" href="#about">داستان ما</a></div><div class="portal-proof"><span class="proof-stars">✦ ✦ ✦ ✦ ✦</span><span>برای مسیرهای واقعی زندگی و کار</span></div></div>
              <div class="portal-art" aria-hidden="true"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-card"><span>W</span><small>GROW WITH INTENTION</small><b>مسیر تو،<br>از این‌جا.</b><i>01 — 05</i></div><div class="art-stamp">دانش<br>با کیفیت</div></div>
              <div class="portal-hero-caption">{{ site()?.['displayName'] ?? 'WEECAN' }} <span>— آموزش و انتخاب آگاهانه</span></div>
            </section>
            <section class="portal-intro"><span class="portal-kicker">نگاهی تازه به یادگیری</span><h2>هر قدم، فرصتی برای<br><em>ساختن نسخهٔ بهتر تو.</em></h2><p>محتوای باکیفیت، تجربه‌ای روان و فضایی برای رشد؛ همه‌چیز برای اینکه با اطمینان قدم بعدی را برداری.</p></section>
            <section id="courses" class="portal-section"><div class="portal-section-head"><div><span class="portal-kicker">یاد بگیر و پیش برو</span><h2>دوره‌ها</h2></div><a class="portal-section-note portal-view-all" [routerLink]="['/site', slug(), 'courses']">مشاهدهٔ همهٔ دوره‌ها ←</a></div><div class="portal-feature-card course-feature"><div class="feature-no">01</div><div><span class="portal-kicker">آکادمی {{ site()?.['displayName'] ?? 'WEECAN' }}</span><h3>مهارت‌هایی برای<br>قدم بعدی تو</h3><p>دوره‌ها و تجربه‌های آموزشی را ببین و مسیر یادگیری‌ات را در حساب کاربری دنبال کن.</p><a class="portal-text-link" [routerLink]="['/site', slug(), 'courses']">دیدن دوره‌ها <span>←</span></a></div><div class="feature-visual course-visual"><span>LEARN<br>WITH<br>MEANING</span><i>✳</i></div></div></section>
            <section id="shop" class="portal-section shop-section"><div class="portal-section-head"><div><span class="portal-kicker">انتخاب‌های سنجیده</span><h2>فروشگاه</h2></div><a class="portal-section-note portal-view-all" [routerLink]="['/site', slug(), 'shop']">رفتن به فروشگاه ←</a></div><div class="portal-feature-card shop-feature"><div class="feature-visual shop-visual"><div class="shop-sun"></div><span>CURATED<br>FOR YOU</span></div><div><span class="portal-kicker">فروشگاه {{ site()?.['displayName'] ?? 'WEECAN' }}</span><h3>چیزهایی که<br>به کارت می‌آیند</h3><p>ابزارهایی برای یادگیری، خلق‌کردن و ساختن لحظه‌های خوب.</p><a class="portal-text-link" [routerLink]="['/site', slug(), 'shop']">دیدن محصولات <span>←</span></a></div><div class="feature-no">02</div></div></section>
            @if (featuredCourses().length) { <section class="home-live-section"><div class="portal-section-head"><div><span class="portal-kicker">از آکادمی</span><h2>شروع یک مسیر تازه</h2></div><a class="portal-section-note portal-view-all" [routerLink]="['/site', slug(), 'courses']">همهٔ دوره‌ها ←</a></div><div class="home-live-grid">@for (course of featuredCourses(); track course.id) { <article class="home-course-card"><span class="home-live-label">{{ course.level }}</span><h3>{{ course.title }}</h3><p>{{ course.instructorName || 'مدرس آکادمی' }} @if (course.startsOn) { <span>· شروع {{ date(course.startsOn) }}</span> }</p><strong>{{ money(course.tuition) }} {{ currency(course.currency) }}</strong><a [routerLink]="['/site', slug(), 'courses']">مشاهدهٔ دوره ↗</a></article> }</div></section> }
            @if (featuredProducts().length) { <section class="home-live-section"><div class="portal-section-head"><div><span class="portal-kicker">از فروشگاه</span><h2>انتخاب‌های این هفته</h2></div><a class="portal-section-note portal-view-all" [routerLink]="['/site', slug(), 'shop']">همهٔ محصولات ←</a></div><div class="home-live-grid">@for (product of featuredProducts(); track product.id) { <article class="home-product-card"><div class="home-product-art art-{{ productArt(product.id) }}"><span>{{ product.category || 'محصول' }}</span></div><div class="home-product-copy"><h3>{{ product.name }}</h3><p>{{ product.variantLabel || product.unitName }}</p><strong>{{ money(product.price - product.discountAmount) }} {{ currency(product.currency) }}</strong><a [routerLink]="['/site', slug(), 'shop']">مشاهدهٔ محصول ↗</a></div></article> }</div></section> }
            <section id="about" class="portal-about"><div><span class="portal-kicker">با هم، آگاهانه‌تر</span><h2>دربارهٔ ما</h2><p>ما باور داریم یادگیری خوب و انتخاب درست، می‌توانند راه را روشن‌تر کنند. {{ site()?.['displayName'] ?? 'WEECAN' }} فضایی برای همین تجربه است.</p><a class="portal-secondary" href="#contact">بیشتر آشنا شو</a></div><div class="about-quote"><span>“</span><p>کیفیت، در جزئیاتی‌ست که هر روز به آن‌ها پایبند می‌مانیم.</p><small>{{ site()?.['displayName'] ?? 'WEECAN' }} · ارزش‌های ما</small></div></section>
            <section id="contact" class="portal-contact"><div><span class="portal-kicker">در ارتباط بمانیم</span><h2>تماس با ما</h2><p>سؤالی داری یا برای انتخاب مسیرت راهنمایی می‌خواهی؟ پیام بده تا گفت‌وگو را شروع کنیم.</p></div><div class="contact-pages"><span>صفحه‌های منتشرشده</span>@for (p of pages(); track p['slug']) { <a [routerLink]="['/site', slug(), p['slug']]">{{ p['title'] }} <b>↗</b></a> } @empty { <p>صفحهٔ تماس یا اطلاعات تکمیلی هنوز منتشر نشده است.</p> }</div></section>
          </main>
        }
        <footer class="portal-footer"><a class="portal-brand" [routerLink]="['/site', slug()]"><span class="portal-mark">W</span><span>{{ site()?.['displayName'] ?? 'WEECAN' }}<small>یادگیری، رشد، تجربه</small></span></a><span>ساخته‌شده برای مسیرهای معنادار.</span><a routerLink="/login">ورود به حساب ↗</a></footer>
    </main>
  `
})
export class SiteComponent {
  slug = input.required<string>();
  page = input<string>();
  private api = inject(PlatformApi);
  private authSession = inject(AuthSession);
  auth = this.authSession;
  private themes = inject(ThemeService);
  private title = inject(Title);
  private meta = inject(Meta);
  pages = signal<Row[]>([]);
  cartCount = signal(0);
  featuredProducts = signal<PublicProduct[]>([]);
  featuredCourses = signal<PublicCourse[]>([]);
  site = signal<Row | null>(null);
  pageData = signal<Row | null>(null);
  error = signal('');
  private request = 0;
  content() { return String(this.pageData()?.['contentMarkdown'] ?? ''); }
  constructor() {
    effect(() => {
      const slug = this.slug(), page = this.page();
      untracked(() => {
        const request = ++this.request;
        this.pages.set([]); this.pageData.set(null); this.site.set(null); this.error.set('');
        this.api.publicSite(slug).subscribe({ next: r => { if (request === this.request) { this.site.set(r); this.themes.applyPublic(r['themeJson'], r['primaryColor'], r['accentColor']); this.title.setTitle(`${r['displayName'] ?? 'وب‌سایت'} | آموزش و فروشگاه`); this.meta.updateTag({name:'description', content:`دوره‌ها، فروشگاه و تجربهٔ ${r['displayName'] ?? 'ما'} را ببینید.`}); } }, error: e => { if (request === this.request) this.error.set(errorMessage(e)); } });
        if (this.authSession.authenticated()) this.api.customerCart().subscribe({next: rows => this.cartCount.set(rows.reduce((sum,row) => sum + Number(row['quantity'] ?? 0),0)), error: () => {}});
        this.api.publicPages(slug).subscribe({ next: r => { if (request === this.request) this.pages.set(r); }, error: () => {} });
        if (!page) {
          this.api.publicProducts(slug).subscribe({next:r=>{if(request===this.request)this.featuredProducts.set(r.slice(0,3));},error:()=>{}});
          this.api.publicCourses(slug).subscribe({next:r=>{if(request===this.request)this.featuredCourses.set(r.slice(0,3));},error:()=>{}});
        }
        if (page) this.api.publicPage(slug, page).subscribe({ next: r => { if (request === this.request) { this.pageData.set(r); this.title.setTitle(`${r['seoTitle'] || r['title']} | ${this.site()?.['displayName'] ?? 'وب‌سایت'}`); if (r['seoDescription']) this.meta.updateTag({name:'description', content:String(r['seoDescription'])}); } }, error: e => { if (request === this.request) this.error.set(errorMessage(e)); } });
      });
    });
  }
  productArt(id: string) { return [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 8; }
  money(value: number) { return Number(value || 0).toLocaleString('fa-IR'); }
  currency(value: string) { return value === 'IRR' ? 'ریال' : value === 'IRT' ? 'تومان' : value; }
  date(value: string) { return new Date(`${value}T12:00:00`).toLocaleDateString('fa-IR'); }
}
