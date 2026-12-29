import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlatformApi } from '../../core/api';
import { CartService } from '../../core/cart.service';
import { ThemeService } from '../../core/theme.service';
import { FandoghProduct } from '../../domain/models/commerce.models';
import { STOREFRONT_REPOSITORY } from '../../domain/ports/repositories';
import { SiteConfigService } from '../../domain/site.config';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';
import { ShopFiltersComponent } from '../shop/components/shop-filters.component';
import { ShopActiveFiltersComponent } from '../shop/components/shop-active-filters.component';
import { ShopProductCardComponent } from '../shop/components/shop-product-card.component';
import { ShopProductModalComponent } from '../shop/components/shop-product-modal.component';

@Component({
  imports: [
    RouterLink,
    PortalHeaderComponent,
    PortalFooterComponent,
    IconComponent,
    ShopFiltersComponent,
    ShopActiveFiltersComponent,
    ShopProductCardComponent,
    ShopProductModalComponent
  ],
  template: `
    <div class="fd-page" dir="rtl">
      <app-portal-header [slug]="slug()" [brandName]="siteName() || 'فندق'" active="shop"/>

      <main class="fd-container fd-catalog-shell">
        @if (commerceEnabled()) {
        <header class="fd-catalog-head">
          <div>
            <span class="fd-kicker">فروشگاه {{ siteName() || 'فندق' }}</span>
            <h1>مواد اولیه، ابزار و تجهیزات قنادی</h1>
            <p class="fd-muted-text">
              محصولات تست‌شده در کارگاه آموزشی فندق برای کیفیت پایدار در هر پخت.
            </p>
          </div>
          <div class="fd-catalog-meta-stats tabular">
            <span>{{ filtered().length.toLocaleString('fa-IR') }} محصول</span>
            <span aria-hidden="true">·</span>
            <span>ارسال رایگان بالای ۱٬۸۰۰٬۰۰۰ تومان</span>
          </div>
        </header>

        <div class="fd-toolbar">
          <div class="fd-category-tabs" role="tablist" aria-label="دسته‌بندی محصولات">
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="category() === 'همه'"
              [class.is-active]="category() === 'همه'"
              (click)="category.set('همه')">
              همه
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
                aria-label="جست‌وجو در محصولات"
                placeholder="نام کالا یا کاربرد…"
                [value]="query()"
                (input)="query.set($any($event.target).value)">
              @if (query().trim()) {
                <button type="button" class="fd-search-clear" aria-label="پاک کردن جست‌وجو" (click)="query.set('')">
                  <app-icon name="close"/>
                </button>
              }
            </div>

            <div class="fd-select-field">
              <label class="sr-only" for="shop-sort">مرتب‌سازی</label>
              <select id="shop-sort" [value]="sort()" (change)="sort.set($any($event.target).value)">
                <option value="featured">پیشنهاد کارگاه</option>
                <option value="low">ارزان‌ترین</option>
                <option value="high">گران‌ترین</option>
                <option value="rating">محبوب‌ترین</option>
              </select>
            </div>

            <button type="button" class="fd-btn fd-btn-secondary fd-filter-toggle" (click)="mobileFilterOpen.set(true)">
              <app-icon name="filter"/>
              <span>فیلتر</span>
              @if (activeFilterCount() > 0) {
                <span class="fd-filter-count tabular">{{ activeFilterCount().toLocaleString('fa-IR') }}</span>
              }
            </button>
          </div>
        </div>

        <div class="fd-catalog-layout">
          <app-shop-filters
            [categories]="categoryCounts()"
            [totalCount]="products().length"
            [selectedCategory]="category()"
            [onlyInStock]="onlyInStock()"
            [onlyDiscounted]="onlyDiscounted()"
            [onlyWishlisted]="onlyWishlisted()"
            [wishlistCount]="cart.wishlist().length"
            [hasFilters]="hasFilters()"
            [mobileOpen]="mobileFilterOpen()"
            (selectCategory)="category.set($event)"
            (toggleInStock)="onlyInStock.set(!onlyInStock())"
            (toggleDiscounted)="onlyDiscounted.set(!onlyDiscounted())"
            (toggleWishlisted)="onlyWishlisted.set(!onlyWishlisted())"
            (resetAll)="resetFilters()"
            (closeMobile)="mobileFilterOpen.set(false)"/>

          <section class="fd-catalog-grid-wrap" aria-label="فهرست محصولات">
            @if (hasFilters()) {
              <app-shop-active-filters
                [resultCount]="filtered().length"
                [category]="category()"
                [query]="query()"
                [onlyInStock]="onlyInStock()"
                [onlyDiscounted]="onlyDiscounted()"
                [onlyWishlisted]="onlyWishlisted()"
                (clearCategory)="category.set('همه')"
                (clearQuery)="query.set('')"
                (clearInStock)="onlyInStock.set(false)"
                (clearDiscounted)="onlyDiscounted.set(false)"
                (clearWishlisted)="onlyWishlisted.set(false)"/>
            }

            <div class="fd-product-grid">
              @for (product of filtered(); track product.id) {
                <app-shop-product-card
                  [product]="product"
                  [wishlisted]="cart.isWishlisted(product.id)"
                  (openDetail)="selected.set($event)"
                  (quickAdd)="addToCart($event, $event.variants[0] ?? '', 1)"
                  (toggleWishlist)="toggleWishlist($event)"/>
              } @empty {
                <div class="fd-empty-box">
                  <app-icon name="search"/>
                  <h3>محصولی با این فیلتر پیدا نشد</h3>
                  <p>عبارت جست‌وجو یا فیلترهای کناری را تغییر دهید.</p>
                  <button type="button" class="fd-btn fd-btn-secondary" (click)="resetFilters()">
                    نمایش همه محصولات
                  </button>
                </div>
              }
            </div>
          </section>
        </div>
        } @else {
          <section class="ck-empty-state">
            <app-icon name="box"/>
            <h2>فروشگاه برای این کسب‌وکار فعال نیست</h2>
            <p class="fd-muted-text">این بخش به‌صورت ماژولار قابل فعال‌سازی است. برای مشاهده سایر بخش‌ها به صفحه اصلی برگردید.</p>
            <a class="fd-btn fd-btn-primary" [routerLink]="['/site', slug()]">بازگشت به صفحه اصلی</a>
          </section>
        }
      </main>

      @if (selected(); as product) {
        <app-shop-product-modal
          [slug]="slug()"
          [product]="product"
          [related]="relatedProducts(product)"
          (close)="selected.set(null)"
          (addToCart)="addToCart($event.product, $event.variant, $event.quantity)"
          (selectRelated)="selected.set($event)"/>
      }

      <app-portal-footer [slug]="slug()" [brandName]="siteName() || 'فندق'"/>
    </div>
  `
})
export class ShopComponent {
  readonly slug = input.required<string>();
  private readonly storefront = inject(STOREFRONT_REPOSITORY);
  private readonly api = inject(PlatformApi);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly route = inject(ActivatedRoute);
  private readonly theme = inject(ThemeService);
  readonly siteConfig = inject(SiteConfigService);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);

  readonly commerceEnabled = computed(() => this.siteConfig.isModuleEnabled('commerce'));
  readonly siteName = signal('');
  readonly categories = signal<readonly string[]>([]);
  readonly products = signal<FandoghProduct[]>([]);

  readonly category = signal('همه');
  readonly query = signal('');
  readonly sort = signal('featured');
  readonly onlyDiscounted = signal(false);
  readonly onlyInStock = signal(false);
  readonly onlyWishlisted = signal(false);
  readonly mobileFilterOpen = signal(false);
  readonly selected = signal<FandoghProduct | null>(null);

  readonly categoryCounts = computed(() =>
    this.categories().map(name => ({
      name,
      count: this.products().filter(p => p.category === name).length
    }))
  );

  readonly hasFilters = computed(
    () =>
      this.category() !== 'همه' ||
      !!this.query().trim() ||
      this.onlyDiscounted() ||
      this.onlyInStock() ||
      this.onlyWishlisted()
  );

  readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.category() !== 'همه') count++;
    if (this.query().trim()) count++;
    if (this.onlyDiscounted()) count++;
    if (this.onlyInStock()) count++;
    if (this.onlyWishlisted()) count++;
    return count;
  });

  readonly filtered = computed(() => {
    const q = this.query().trim().toLocaleLowerCase('fa');
    let rows = this.products().filter(
      p =>
        (this.category() === 'همه' || p.category === this.category()) &&
        (!this.onlyDiscounted() || !!p.oldPrice) &&
        (!this.onlyInStock() || p.inStock) &&
        (!this.onlyWishlisted() || this.cart.isWishlisted(p.id)) &&
        (!q || `${p.name} ${p.category} ${p.subtitle} ${p.type}`.toLocaleLowerCase('fa').includes(q))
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
        this.categories.set([]);
        this.products.set([]);
        this.storefront.getProductCategories(slug).subscribe(cats => this.categories.set(cats));
        this.storefront.getProducts(slug).subscribe({
          next: list => {
          this.products.set(list);
          const qp = this.route.snapshot.queryParamMap;
          const initialQ = qp.get('q');
          const initialItem = qp.get('item');
          const initialCat = qp.get('category');
          if (initialQ) this.query.set(initialQ);
          if (initialCat) this.category.set(initialCat);
          if (initialItem) {
            const found = list.find(p => p.id === initialItem);
            if (found) this.selected.set(found);
          }
          },
          error: () => this.products.set([])
        });

        this.api.publicSite(slug).subscribe({
          next: site => {
            const name = String(site['displayName'] ?? 'فندق');
            this.siteName.set(name);
            this.siteConfig.applyPublicSite(site);
            this.theme.syncFromBranding(site);
            this.title.setTitle(`${name} | فروشگاه مواد اولیه و ابزار قنادی`);
            this.meta.updateTag({
              name: 'description',
              content: `مواد اولیه قنادی، ابزار و تجهیزات کارگاهی در فروشگاه ${name}.`
            });
          },
          error: () => this.title.setTitle('فندق | فروشگاه مواد اولیه و ابزار قنادی')
        });
      });
    });
  }

  addToCart(product: FandoghProduct, variant: string, qty: number): void {
    if (!product.inStock) return;
    this.cart.add(
      {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.image,
        variant,
        unitLabel: 'عدد'
      },
      qty
    );
    this.toast.show(`${product.name} به سبد خرید اضافه شد.`);
  }

  toggleWishlist(product: FandoghProduct): void {
    const added = this.cart.toggleWishlist(product.id);
    this.toast.show(
      added ? `${product.name} به علاقه‌مندی‌ها اضافه شد.` : `${product.name} از علاقه‌مندی‌ها حذف شد.`,
      'info'
    );
  }

  relatedProducts(current: FandoghProduct): FandoghProduct[] {
    return this.products().filter(p => p.id !== current.id && p.inStock).slice(0, 3);
  }

  resetFilters(): void {
    this.category.set('همه');
    this.query.set('');
    this.onlyDiscounted.set(false);
    this.onlyInStock.set(false);
    this.onlyWishlisted.set(false);
    this.sort.set('featured');
    this.mobileFilterOpen.set(false);
  }

  private ratingNum(value: string): number {
    return Number(
      value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace('٫', '.')
    );
  }
}
