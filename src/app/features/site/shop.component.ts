import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { PlatformApi } from '../../core/api';
import { CartService } from '../../core/cart.service';
import { ThemeService } from '../../core/theme.service';
import { FANDOGH_PRODUCTS, FandoghProduct, PRODUCT_CATEGORIES } from '../../core/fandogh-catalog';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  imports: [PortalHeaderComponent, PortalFooterComponent, IconComponent],
  template: `
    <div class="fd-page" dir="rtl">
      <app-portal-header [slug]="slug()" [brandName]="siteName() || 'فندق'" active="shop"/>

      <main class="fd-container fd-catalog-shell">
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

        <!-- Clean category bar + search/sort toolbar -->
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
                aria-label="جست‌وجو در محصولات"
                placeholder="نام کالا یا کاربرد…"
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
              <label class="sr-only" for="shop-sort">مرتب‌سازی</label>
              <select id="shop-sort" [value]="sort()" (change)="sort.set($any($event.target).value)">
                <option value="featured">پیشنهاد کارگاه</option>
                <option value="low">ارزان‌ترین</option>
                <option value="high">گران‌ترین</option>
                <option value="rating">محبوب‌ترین</option>
              </select>
            </div>

            <button
              type="button"
              class="fd-btn fd-btn-secondary fd-filter-toggle"
              (click)="mobileFilterOpen.set(true)">
              <app-icon name="filter"/>
              <span>فیلتر</span>
              @if (activeFilterCount() > 0) {
                <span class="fd-filter-count tabular">{{ activeFilterCount().toLocaleString('fa-IR') }}</span>
              }
            </button>
          </div>
        </div>

        @if (mobileFilterOpen()) {
          <button
            type="button"
            class="fd-filter-scrim"
            aria-label="بستن پنل فیلتر"
            (click)="mobileFilterOpen.set(false)"></button>
        }

        <div class="fd-catalog-layout">
          <!-- Sidebar filters -->
          <aside class="fd-sidebar-filters" [class.is-open]="mobileFilterOpen()" aria-label="فیلترهای فروشگاه">
            <div class="fd-filter-head">
              <strong>فیلترها</strong>
              @if (hasFilters()) {
                <button type="button" class="fd-filter-reset-link" (click)="resetFilters()">پاک‌کردن همه</button>
              }
              <button type="button" class="fd-icon-action fd-mobile-close-filter" aria-label="بستن فیلتر" (click)="mobileFilterOpen.set(false)">
                <app-icon name="close"/>
              </button>
            </div>

            <div class="fd-filter-group">
              <span class="fd-filter-label">وضعیت و پیشنهاد</span>
              <label class="fd-check-row">
                <input type="checkbox" [checked]="onlyInStock()" (change)="onlyInStock.set(!onlyInStock())">
                <span>فقط کالاهای موجود</span>
              </label>
              <label class="fd-check-row">
                <input type="checkbox" [checked]="onlyDiscounted()" (change)="onlyDiscounted.set(!onlyDiscounted())">
                <span>پیشنهادهای تخفیف‌دار</span>
              </label>
              <label class="fd-check-row">
                <input type="checkbox" [checked]="onlyWishlisted()" (change)="onlyWishlisted.set(!onlyWishlisted())">
                <span>علاقه‌مندی‌های من</span>
                <small class="fd-check-count tabular">{{ cart.wishlist().length.toLocaleString('fa-IR') }}</small>
              </label>
            </div>

            <div class="fd-filter-group fd-filter-group-border">
              <span class="fd-filter-label">دسته‌بندی‌ها</span>
              <button
                type="button"
                class="fd-side-cat"
                [class.is-active]="category() === 'همه'"
                (click)="category.set('همه'); mobileFilterOpen.set(false)">
                <span>همه محصولات</span>
                <small class="tabular">{{ products.length.toLocaleString('fa-IR') }}</small>
              </button>
              @for (cat of categories; track cat) {
                <button
                  type="button"
                  class="fd-side-cat"
                  [class.is-active]="category() === cat"
                  (click)="category.set(cat); mobileFilterOpen.set(false)">
                  <span>{{ cat }}</span>
                  <small class="tabular">{{ countByCategory(cat).toLocaleString('fa-IR') }}</small>
                </button>
              }
            </div>
          </aside>

          <!-- Product Grid -->
          <section class="fd-catalog-grid-wrap" aria-label="فهرست محصولات">
            @if (hasFilters()) {
              <div class="fd-active-filters" aria-live="polite">
                <span class="fd-active-summary tabular">
                  نمایش {{ filtered().length.toLocaleString('fa-IR') }} نتیجه
                </span>
                @if (category() !== 'همه') {
                  <button type="button" class="fd-active-chip" (click)="category.set('همه')">
                    <span>{{ category() }}</span>
                    <app-icon name="close"/>
                  </button>
                }
                @if (query().trim()) {
                  <button type="button" class="fd-active-chip" (click)="query.set('')">
                    <span>«{{ query().trim() }}»</span>
                    <app-icon name="close"/>
                  </button>
                }
                @if (onlyInStock()) {
                  <button type="button" class="fd-active-chip" (click)="onlyInStock.set(false)">
                    <span>موجود</span>
                    <app-icon name="close"/>
                  </button>
                }
                @if (onlyDiscounted()) {
                  <button type="button" class="fd-active-chip" (click)="onlyDiscounted.set(false)">
                    <span>تخفیف‌دار</span>
                    <app-icon name="close"/>
                  </button>
                }
                @if (onlyWishlisted()) {
                  <button type="button" class="fd-active-chip" (click)="onlyWishlisted.set(false)">
                    <span>علاقه‌مندی‌ها</span>
                    <app-icon name="close"/>
                  </button>
                }
              </div>
            }
            <div class="fd-product-grid">
              @for (product of filtered(); track product.id) {
                <article class="fd-product-card">
                  <div class="fd-product-media" (click)="openDetail(product)" role="button" tabindex="0" (keydown.enter)="openDetail(product)">
                    @if (product.image) {
                      <img [src]="product.image" [alt]="product.name" referrerPolicy="no-referrer">
                    } @else {
                      <div class="fd-media-fallback" [attr.data-tone]="product.visualTone">
                        <span class="fd-fallback-cat">{{ product.category }}</span>
                        <strong class="fd-fallback-name">{{ product.name }}</strong>
                      </div>
                    }
                    <button
                      type="button"
                      class="fd-wish-btn"
                      [class.is-active]="cart.isWishlisted(product.id)"
                      [attr.aria-label]="'افزودن یا حذف ' + product.name + ' از علاقه‌مندی‌ها'"
                      (click)="toggleWishlist($event, product)">
                      <app-icon name="heart"/>
                    </button>
                  </div>

                  <div class="fd-product-body">
                    <div class="fd-meta-line">
                      <span>{{ product.category }}</span>
                      @if (product.tag) {
                        <span aria-hidden="true">·</span>
                        <span>{{ product.tag }}</span>
                      }
                      <span aria-hidden="true">·</span>
                      <span class="tabular">امتیاز {{ product.rating }}</span>
                    </div>

                    <button type="button" class="fd-product-title" (click)="openDetail(product)">
                      {{ product.name }}
                    </button>
                    <p class="fd-product-desc">{{ product.subtitle }}</p>

                    <div class="fd-product-foot">
                      <div class="fd-price-stack tabular">
                        @if (product.oldPrice) {
                          <del>{{ money(product.oldPrice) }}</del>
                        }
                        <strong>{{ money(product.price) }} <small>تومان</small></strong>
                      </div>

                      @if (product.inStock) {
                        <button type="button" class="fd-quick-add" (click)="addToCart(product, product.variants[0], 1)">
                          افزودن به سبد
                        </button>
                      } @else {
                        <span class="fd-out-of-stock">ناموجود</span>
                      }
                    </div>
                  </div>
                </article>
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
      </main>

      <!-- Product Detail Modal -->
      @if (selected(); as product) {
        <div class="fd-modal-scrim" (click)="closeDetail()">
          <article class="fd-detail-modal" role="dialog" aria-modal="true" [attr.aria-label]="product.name" (click)="$event.stopPropagation()">
            <button type="button" class="fd-modal-close" aria-label="بستن جزئیات" (click)="closeDetail()">
              <app-icon name="close"/>
            </button>

            <div class="fd-detail-media">
              @if (product.image) {
                <img [src]="product.image" [alt]="product.name" referrerPolicy="no-referrer">
              } @else {
                <div class="fd-media-fallback is-large" [attr.data-tone]="product.visualTone">
                  <span class="fd-fallback-cat">{{ product.category }}</span>
                  <strong class="fd-fallback-name">{{ product.name }}</strong>
                </div>
              }
            </div>

            <div class="fd-detail-content">
              <div class="fd-meta-line">
                <span>{{ product.category }}</span>
                <span aria-hidden="true">·</span>
                <span class="tabular">امتیاز {{ product.rating }} ({{ product.reviews.toLocaleString('fa-IR') }} دیدگاه)</span>
                <span aria-hidden="true">·</span>
                <span>{{ product.inStock ? 'موجود در انبار' : 'ناموجود' }}</span>
              </div>

              <h2>{{ product.name }}</h2>
              <p class="fd-detail-desc">{{ product.description }}</p>

              <div class="fd-detail-price tabular">
                @if (product.oldPrice) {
                  <del>{{ money(product.oldPrice) }} تومان</del>
                }
                <strong>{{ money(product.price) }} <small>تومان</small></strong>
              </div>

              @if (product.variants.length) {
                <div class="fd-variant-block">
                  <span class="fd-filter-label">انتخاب نوع / وزن</span>
                  <div class="fd-variant-options">
                    @for (v of product.variants; track v) {
                      <button
                        type="button"
                        [class.is-active]="selectedVariant() === v"
                        (click)="selectedVariant.set(v)">
                        {{ v }}
                      </button>
                    }
                  </div>
                </div>
              }

              <div class="fd-purchase-row">
                <div class="fd-qty-control is-large">
                  <button type="button" aria-label="کاهش تعداد" (click)="quantity.set(quantity() > 1 ? quantity() - 1 : 1)">
                    <app-icon name="minus"/>
                  </button>
                  <span class="tabular">{{ quantity().toLocaleString('fa-IR') }}</span>
                  <button type="button" aria-label="افزایش تعداد" (click)="quantity.set(quantity() + 1)">
                    <app-icon name="plus"/>
                  </button>
                </div>

                <button
                  type="button"
                  class="fd-btn fd-btn-primary fd-buy-cta"
                  [disabled]="!product.inStock"
                  (click)="addToCart(product, selectedVariant(), quantity()); closeDetail()">
                  {{ product.inStock ? 'افزودن به سبد خرید' : 'موجود شد خبر بده' }}
                </button>
              </div>

              <div class="fd-spec-list">
                <h3>مشخصات فنی</h3>
                <dl>
                  @for (spec of product.specs; track spec.label) {
                    <div>
                      <dt>{{ spec.label }}</dt>
                      <dd class="tabular">{{ spec.value }}</dd>
                    </div>
                  }
                </dl>
              </div>

              <div class="fd-benefits">
                @for (b of product.benefits; track b) {
                  <span><app-icon name="check"/> {{ b }}</span>
                }
              </div>

              @if (relatedProducts(product).length) {
                <div class="fd-related-strip">
                  <h3>محصولات مکمل</h3>
                  <div class="fd-related-grid">
                    @for (rel of relatedProducts(product); track rel.id) {
                      <button type="button" class="fd-related-item" (click)="openDetail(rel)">
                        <strong>{{ rel.name }}</strong>
                        <span class="tabular">{{ money(rel.price) }} تومان</span>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </article>
        </div>
      }

      <app-portal-footer [slug]="slug()" [brandName]="siteName() || 'فندق'"/>
    </div>
  `
})
export class ShopComponent {
  readonly slug = input.required<string>();
  private readonly api = inject(PlatformApi);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly route = inject(ActivatedRoute);
  private readonly theme = inject(ThemeService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly siteName = signal('');
  readonly categories = PRODUCT_CATEGORIES;
  readonly products = FANDOGH_PRODUCTS;

  readonly category = signal('همه');
  readonly query = signal('');
  readonly sort = signal('featured');
  readonly onlyDiscounted = signal(false);
  readonly onlyInStock = signal(false);
  readonly onlyWishlisted = signal(false);
  readonly mobileFilterOpen = signal(false);

  readonly selected = signal<FandoghProduct | null>(null);
  readonly selectedVariant = signal<string>('');
  readonly quantity = signal<number>(1);

  readonly hasFilters = computed(() =>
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
    let rows = this.products.filter(p =>
      (this.category() === 'همه' || p.category === this.category()) &&
      (!this.onlyDiscounted() || !!p.oldPrice) &&
      (!this.onlyInStock() || p.inStock) &&
      (!this.onlyWishlisted() || this.cart.isWishlisted(p.id)) &&
      (!q || `${p.name} ${p.category} ${p.subtitle} ${p.type}`.toLocaleLowerCase('fa').includes(q))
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
        const initialItem = qp.get('item');
        if (initialQ) this.query.set(initialQ);
        if (initialItem) {
          const found = this.products.find(p => p.id === initialItem);
          if (found) this.openDetail(found);
        }

        this.api.publicSite(slug).subscribe({
          next: site => {
            const name = String(site['displayName'] ?? 'فندق');
            this.siteName.set(name);
            this.theme.syncFromBranding(site);
            this.title.setTitle(`${name} | فروشگاه مواد اولیه و ابزار قنادی`);
            this.meta.updateTag({
              name: 'description',
              content: `مواد اولیه قنادی، ابزار و تجهیزات کارگاهی در فروشگاه ${name}.`
            });
          },
          error: () => {
            this.title.setTitle('فندق | فروشگاه مواد اولیه و ابزار قنادی');
          }
        });
      });
    });
  }

  countByCategory(cat: string): number {
    return this.products.filter(p => p.category === cat).length;
  }

  openDetail(product: FandoghProduct): void {
    this.selected.set(product);
    this.selectedVariant.set(product.variants[0] ?? '');
    this.quantity.set(1);
  }

  closeDetail(): void {
    this.selected.set(null);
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

  toggleWishlist(event: Event, product: FandoghProduct): void {
    event.stopPropagation();
    const added = this.cart.toggleWishlist(product.id);
    this.toast.show(
      added ? `${product.name} به علاقه‌مندی‌ها اضافه شد.` : `${product.name} از علاقه‌مندی‌ها حذف شد.`,
      'info'
    );
  }

  relatedProducts(current: FandoghProduct): FandoghProduct[] {
    return this.products.filter(p => p.id !== current.id && p.inStock).slice(0, 3);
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

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  private ratingNum(value: string): number {
    return Number(
      value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace('٫', '.')
    );
  }
}
