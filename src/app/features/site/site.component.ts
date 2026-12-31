import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row } from '../../core/api';
import { CartService } from '../../core/cart.service';
import { ThemeService } from '../../core/theme.service';
import { SiteConfigService } from '../../domain/site.config';
import { ACADEMY_WORKSHOP_IMAGE, HERO_IMAGE } from '../../core/fandogh-catalog';
import {
  EditorialArticle,
  FandoghCourse,
  FandoghProduct,
  TestimonialItem
} from '../../domain/models/commerce.models';
import { STOREFRONT_REPOSITORY } from '../../domain/ports/repositories';
import { MarkdownComponent } from '../../shared/ui/markdown.component';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  imports: [RouterLink, MarkdownComponent, PortalHeaderComponent, PortalFooterComponent, IconComponent],
  template: `
    <div class="fd-page" dir="rtl">
      <app-portal-header [slug]="slug()" [brandName]="brandName()" [active]="pageData() ? 'page' : 'home'"/>

      @if (pageData(); as page) {
        <main class="fd-container fd-cms-article">
          <a class="fd-back-link" [routerLink]="['/site', slug()]">
            <app-icon name="arrowRight"/> بازگشت به صفحه اصلی
          </a>
          <span class="fd-kicker">{{ brandName() }}</span>
          <h1 class="fd-page-title">{{ page['title'] }}</h1>
          @if (page['summary']) {
            <p class="fd-lead">{{ page['summary'] }}</p>
          }
          <div class="fd-cms-body">
            <app-markdown [text]="content()"/>
          </div>
        </main>
      } @else {
        <main>
          <!-- Hero Section -->
          <section class="fd-hero">
            <div class="fd-container fd-hero-grid">
              <div class="fd-hero-copy">
                <span class="fd-kicker">آکادمی و فروشگاه {{ brandName() }}</span>
                <h1>هنر پخت معاصر، از مواد اصیل تا میز کار شما.</h1>
                <p class="fd-hero-lead">
                  دوره‌های تخصصی شیرینی‌پزی و نان‌های تخمیری، همراه با مجموعه‌ای دست‌چین‌شده از مواد اولیه و ابزارهای دقیق قنادی.
                </p>
                <div class="fd-hero-actions">
                  @if (siteConfig.isModuleEnabled('academy')) {
                    <a class="fd-btn fd-btn-primary" [routerLink]="['/site', slug(), 'courses']">
                      مرور دوره‌های آکادمی
                      <app-icon name="arrowLeft"/>
                    </a>
                  }
                  @if (siteConfig.isModuleEnabled('commerce')) {
                    <a class="fd-btn fd-btn-ghost" [routerLink]="['/site', slug(), 'shop']">
                      بازدید از فروشگاه
                    </a>
                  }
                </div>
                <div class="fd-hero-facts tabular">
                  <span>۶ دوره تخصصی فعال</span>
                  <span class="fd-sep" aria-hidden="true">·</span>
                  <span>مواد اولیه اروپایی</span>
                  <span class="fd-sep" aria-hidden="true">·</span>
                  <span>ارسال سراسری</span>
                </div>
              </div>

              <div class="fd-hero-media">
                <img
                  [src]="heroImage"
                  width="1376"
                  height="768"
                  alt="کروسان‌های لایه‌ای فرانسوی و آنترمه فندق روی میز سنگ تراورتن در نور صبح"
                  referrerPolicy="no-referrer"
                  (error)="onImgError($event)">
              </div>
            </div>
          </section>

          <!-- Featured Store Products -->
          @if (siteConfig.isModuleEnabled('commerce')) {
          <section class="fd-section">
            <div class="fd-container">
              <div class="fd-section-head">
                <div>
                  <span class="fd-kicker">فروشگاه {{ brandName() }}</span>
                  <h2>انتخاب‌های منتخب فصل</h2>
                </div>
                <a class="fd-text-cta" [routerLink]="['/site', slug(), 'shop']">
                  مشاهده همه محصولات
                  <app-icon name="arrowLeft"/>
                </a>
              </div>

              <div class="fd-home-product-grid">
                @for (product of featuredProducts(); track product.id) {
                  <article class="fd-product-card">
                    <a
                      class="fd-product-media"
                      [routerLink]="['/site', slug(), 'shop']"
                      [queryParams]="{ item: product.id }">
                      @if (product.image) {
                        <img
                          [src]="product.image"
                          [alt]="product.name"
                          referrerPolicy="no-referrer"
                          (error)="onImgError($event)">
                      } @else {
                        <div class="fd-media-fallback" [attr.data-tone]="product.visualTone">
                          <span>{{ product.category }}</span>
                        </div>
                      }
                      <button
                        type="button"
                        class="fd-wish-btn"
                        [class.is-active]="cart.isWishlisted(product.id)"
                        [attr.aria-label]="'علاقه‌مندی ' + product.name"
                        (click)="toggleWishlist($event, product)">
                        <app-icon name="heart"/>
                      </button>
                    </a>
                    <div class="fd-product-body">
                      <div class="fd-meta-line">
                        <span>{{ product.category }}</span>
                        <span aria-hidden="true">·</span>
                        <span class="tabular">امتیاز {{ product.rating }}</span>
                      </div>
                      <a class="fd-product-title" [routerLink]="['/site', slug(), 'shop']" [queryParams]="{ item: product.id }">
                        {{ product.name }}
                      </a>
                      <p class="fd-product-desc">{{ product.subtitle }}</p>
                      <div class="fd-product-foot">
                        <div class="fd-price-stack tabular">
                          @if (product.oldPrice) {
                            <del>{{ money(product.oldPrice) }}</del>
                          }
                          <strong>{{ money(product.price) }} <small>تومان</small></strong>
                        </div>
                        <button type="button" class="fd-quick-add" (click)="addToCart(product)">
                          افزودن به سبد
                        </button>
                      </div>
                    </div>
                  </article>
                }
              </div>
            </div>
          </section>
          }

          <!-- Academy Spotlight -->
          @if (siteConfig.isModuleEnabled('academy')) {
          <section class="fd-section fd-section-alt">
            <div class="fd-container">
              <div class="fd-academy-split">
                <div class="fd-academy-photo">
                  <img
                    [src]="academyImage"
                    alt="استاد شیرینی‌پزی در حال پاشیدن پودر قند روی تارت میوه‌ای در کارگاه آموزشی فندق"
                    referrerPolicy="no-referrer"
                    (error)="onImgError($event)">
                </div>
                <div class="fd-academy-copy">
                  <span class="fd-kicker">آکادمی {{ brandName() }}</span>
                  <h2>یادگیری عمیق، با تکیه بر تکنیک و دلیل علمی هر مرحله</h2>
                  <p>
                    در کلاس‌های آنلاین و حضوری فندق، به جای حفظ کردن یک دستور ساده، منطق بافت، دما و نسبت مواد را در کنار سرآشپزهای باسابقه تمرین می‌کنید.
                  </p>
                  <div class="fd-course-list">
                    @for (course of featuredCourses(); track course.id) {
                      <a class="fd-course-row" [routerLink]="['/site', slug(), 'courses']" [queryParams]="{ course: course.id }">
                        <div class="fd-course-row-main">
                          <span class="fd-course-row-num tabular">{{ course.code }}</span>
                          <div>
                            <strong>{{ course.title }}</strong>
                            <span class="fd-meta-line">
                              <span>{{ course.instructor }}</span>
                              <span aria-hidden="true">·</span>
                              <span>{{ course.format }}</span>
                              <span aria-hidden="true">·</span>
                              <span class="tabular">{{ course.hours.toLocaleString('fa-IR') }} ساعت</span>
                            </span>
                          </div>
                        </div>
                        <span class="fd-course-row-price tabular">{{ money(course.price) }} تومان</span>
                      </a>
                    }
                  </div>
                  <a class="fd-btn fd-btn-primary" [routerLink]="['/site', slug(), 'courses']">
                    مشاهده کامل دوره‌ها و ثبت‌نام
                    <app-icon name="arrowLeft"/>
                  </a>
                </div>
              </div>
            </div>
          </section>
          }

          <!-- Brand Story & Proof -->
          <section id="story" class="fd-section fd-story-band">
            <div class="fd-container">
              <div class="fd-story-grid">
                <div>
                  <span class="fd-kicker">فلسفه ما</span>
                  <h2>دقت کارگاهی در خدمت آرامش و کیفیت پخت خانگی</h2>
                  <p class="fd-story-text">
                    فندق از یک کارگاه کوچک نان و شیرینی آغاز شد؛ جایی که پیدا کردن آرد با پروتئین واقعی، شکلات خالص و آموزش روشن هم‌زمان در یک جا سخت بود. امروز آکادمی و فروشگاه فندق با یک استاندارد واحد کنار هم هستند تا هر نتیجه‌ای روی میز شما قابل تکرار و مطمئن باشد.
                  </p>
                </div>
                <div class="fd-testimonial-stack">
                  @for (t of testimonials(); track t.id) {
                    <blockquote class="fd-testimonial">
                      <p>«{{ t.quote }}»</p>
                      <footer>
                        <strong>{{ t.name }}</strong>
                        <span aria-hidden="true">·</span>
                        <span>{{ t.role }}، {{ t.organization }}</span>
                      </footer>
                    </blockquote>
                  }
                </div>
              </div>
            </div>
          </section>

          <!-- Educational Journal -->
          <section id="journal" class="fd-section">
            <div class="fd-container">
              <div class="fd-section-head">
                <div>
                  <span class="fd-kicker">مجله آموزشی</span>
                  <h2>یادداشت‌های کاربردی قنادی و نان</h2>
                </div>
              </div>
              <div class="fd-journal-grid">
                @for (article of articles(); track article.id) {
                  <article class="fd-journal-card">
                    <div class="fd-meta-line">
                      <span>{{ article.category }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ article.readTime }}</span>
                    </div>
                    <h3>{{ article.title }}</h3>
                    <p>{{ article.excerpt }}</p>
                    <span class="fd-journal-date tabular">{{ article.date }}</span>
                  </article>
                }
              </div>
            </div>
          </section>

          <!-- Contact & Published Pages -->
          <section id="contact" class="fd-section fd-section-alt">
            <div class="fd-container fd-contact-grid">
              <div>
                <span class="fd-kicker">ارتباط با {{ brandName() }}</span>
                <h2>سؤالی درباره انتخاب دوره یا مواد اولیه دارید؟</h2>
                <p class="fd-muted-text">
                  {{ siteConfig.contact().supportNote }}
                </p>
                <div class="fd-contact-meta tabular">
                  <span>تلفن: <a [href]="siteConfig.contact().phoneHref" dir="ltr">{{ siteConfig.contact().phone }}</a></span>
                  <span aria-hidden="true">·</span>
                  <a [href]="'mailto:' + siteConfig.contact().email" dir="ltr">{{ siteConfig.contact().email }}</a>
                </div>
                @if (siteConfig.contact().address) {
                  <p class="fd-contact-address">{{ siteConfig.contact().address }}</p>
                }
                @if (siteConfig.activeSocials().length > 0) {
                  <div class="fd-footer-socials" [attr.aria-label]="siteConfig.footer().socialHeading">
                    @for (social of siteConfig.activeSocials(); track social.id) {
                      <a
                        class="fd-social-link"
                        [href]="social.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        [attr.aria-label]="social.label + ' ' + brandName()"
                        [title]="social.label + (social.handle ? ' · ' + social.handle : '')">
                        <app-icon [name]="social.id"/>
                      </a>
                    }
                  </div>
                }
              </div>
              <div class="fd-contact-pages">
                <span class="fd-kicker">صفحه‌های اطلاع‌رسانی</span>
                @for (p of pages(); track p['slug']) {
                  <a class="fd-page-link-row" [routerLink]="['/site', slug(), p['slug']]">
                    <span>{{ p['title'] }}</span>
                    <app-icon name="arrowLeft"/>
                  </a>
                } @empty {
                  @if (siteConfig.isModuleEnabled('academy')) {
                    <a class="fd-page-link-row" [routerLink]="['/site', slug(), 'courses']">
                      <span>برنامه و تقویم دوره‌های آکادمی</span>
                      <app-icon name="arrowLeft"/>
                    </a>
                  }
                  @if (siteConfig.isModuleEnabled('commerce')) {
                    <a class="fd-page-link-row" [routerLink]="['/site', slug(), 'shop']">
                      <span>راهنمای خرید و ارسال فروشگاه</span>
                      <app-icon name="arrowLeft"/>
                    </a>
                  }
                  <a class="fd-page-link-row" routerLink="/account">
                    <span>ورود به حساب کاربری و پیگیری سفارش</span>
                    <app-icon name="arrowLeft"/>
                  </a>
                }
              </div>
            </div>
          </section>
        </main>
      }

      <app-portal-footer [slug]="slug()" [brandName]="brandName()"/>
    </div>
  `
})
export class SiteComponent {
  readonly slug = input.required<string>();
  readonly page = input<string>();

  private readonly api = inject(PlatformApi);
  private readonly storefront = inject(STOREFRONT_REPOSITORY);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly theme = inject(ThemeService);
  readonly siteConfig = inject(SiteConfigService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly heroImage = HERO_IMAGE;
  readonly academyImage = ACADEMY_WORKSHOP_IMAGE;
  readonly featuredProducts = signal<FandoghProduct[]>([]);
  readonly featuredCourses = signal<FandoghCourse[]>([]);
  readonly articles = signal<EditorialArticle[]>([]);
  readonly testimonials = signal<TestimonialItem[]>([]);

  readonly pages = signal<Row[]>([]);
  readonly site = signal<Row | null>(null);
  readonly pageData = signal<Row | null>(null);
  private request = 0;

  brandName(): string {
    return String(this.site()?.['displayName'] ?? this.siteConfig.brand().name);
  }

  content(): string {
    return String(this.pageData()?.['contentMarkdown'] ?? '');
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  addToCart(product: FandoghProduct): void {
    this.cart.add({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice,
      image: product.image,
      variant: product.variants[0],
      unitLabel: 'عدد'
    });
    this.toast.show(`${product.name} به سبد خرید اضافه شد.`);
  }

  toggleWishlist(event: Event, product: FandoghProduct): void {
    event.preventDefault();
    event.stopPropagation();
    const added = this.cart.toggleWishlist(product.id);
    this.toast.show(
      added ? `${product.name} به علاقه‌مندی‌ها اضافه شد.` : `${product.name} از علاقه‌مندی‌ها حذف شد.`,
      'info'
    );
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.opacity = '0';
  }

  constructor() {
    effect(() => {
      const slug = this.slug();
      const page = this.page();
      untracked(() => {
        this.theme.setScope(slug);
        const request = ++this.request;
        this.pages.set([]);
        this.pageData.set(null);
        this.site.set(null);
        this.featuredProducts.set([]);
        this.featuredCourses.set([]);
        this.articles.set([]);
        this.testimonials.set([]);

        this.storefront.getProducts(slug).subscribe({
          next: list => { if (request === this.request) this.featuredProducts.set(list.slice(0, 4)); },
          error: () => { if (request === this.request) this.featuredProducts.set([]); }
        });
        this.storefront.getCourses(slug).subscribe({
          next: list => { if (request === this.request) this.featuredCourses.set(list.slice(0, 3)); },
          error: () => { if (request === this.request) this.featuredCourses.set([]); }
        });
        this.storefront.getArticles(slug).subscribe({
          next: list => { if (request === this.request) this.articles.set(list); },
          error: () => { if (request === this.request) this.articles.set([]); }
        });
        this.storefront.getTestimonials(slug).subscribe({
          next: list => { if (request === this.request) this.testimonials.set(list); },
          error: () => { if (request === this.request) this.testimonials.set([]); }
        });

        this.api.publicSite(slug).subscribe({
          next: r => {
            if (request !== this.request) return;
            const name = String(r['displayName'] ?? this.siteConfig.brand().name);
            this.site.set(r);
            this.siteConfig.applyPublicSite(r);
            this.theme.syncFromBranding(r);
            this.title.setTitle(`${name} | آکادمی و فروشگاه شیرینی‌پزی`);
            this.meta.updateTag({
              name: 'description',
              content: `دوره‌های آموزشی و فروشگاه تخصصی مواد اولیه و ابزار قنادی ${name}.`
            });
          },
          error: () => {
            if (request !== this.request) return;
            this.title.setTitle(`${this.siteConfig.brand().name} | آکادمی و فروشگاه شیرینی‌پزی`);
          }
        });

        this.api.publicPages(slug).subscribe({
          next: r => {
            if (request === this.request) this.pages.set(r);
          },
          error: () => {}
        });

        if (page) {
          this.api.publicPage(slug, page).subscribe({
            next: r => {
              if (request !== this.request) return;
              this.pageData.set(r);
              this.title.setTitle(`${r['seoTitle'] || r['title']} | ${this.brandName()}`);
              if (r['seoDescription']) {
                this.meta.updateTag({ name: 'description', content: String(r['seoDescription']) });
              }
            },
            error: () => {}
          });
        }
      });
    });
  }
}
