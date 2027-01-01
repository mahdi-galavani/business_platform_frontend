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
  templateUrl: './site.component.html'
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
  readonly pageError = signal('');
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
      if (!this.page()) return;
      const data = this.pageData();
      const heading = data?.['seoTitle'] || data?.['title'] || this.pageError() || 'در حال دریافت صفحه';
      this.title.setTitle(`${heading} | ${this.brandName()}`);
      this.meta.updateTag({name: 'description', content: String(data?.['seoDescription'] || data?.['summary'] || '')});
    });
    effect(() => {
      const slug = this.slug();
      const page = this.page();
      untracked(() => {
        this.theme.setScope(slug);
        const request = ++this.request;
        this.pages.set([]);
        this.pageData.set(null);
        this.pageError.set('');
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
            if (page) return;
            this.title.setTitle(`${name} | آکادمی و فروشگاه شیرینی‌پزی`);
            this.meta.updateTag({
              name: 'description',
              content: `دوره‌های آموزشی و فروشگاه تخصصی مواد اولیه و ابزار قنادی ${name}.`
            });
          },
          error: () => {
            if (request !== this.request || page) return;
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
            },
            error: error => {
              if (request === this.request) this.pageError.set(error.status === 404
                ? 'این صفحه در دسترس نیست.' : 'دریافت صفحه ممکن نشد. دوباره تلاش کنید.');
            }
          });
        }
      });
    });
  }
}
