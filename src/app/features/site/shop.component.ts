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
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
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
    EmptyStateComponent,
    SkeletonComponent,
    ShopFiltersComponent,
    ShopActiveFiltersComponent,
    ShopProductCardComponent,
    ShopProductModalComponent
  ],
  templateUrl: './shop.component.html'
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
  readonly brandLabel = computed(() => this.siteName() || this.siteConfig.brand().name);
  readonly loading = signal(true);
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
        this.loading.set(true);
        this.categories.set([]);
        this.products.set([]);
        this.storefront.getProducts(slug).subscribe({
          next: list => {
          this.categories.set([...new Set(list.map(product => product.category).filter(Boolean))]);
          this.products.set(list);
          this.loading.set(false);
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
          error: () => {
            this.products.set([]);
            this.loading.set(false);
          }
        });

        this.api.publicSite(slug).subscribe({
          next: site => {
            const name = String(site['displayName'] ?? this.siteConfig.brand().name);
            this.siteName.set(name);
            this.siteConfig.applyPublicSite(site);
            this.theme.syncFromBranding(site);
            this.title.setTitle(`${name} | فروشگاه مواد اولیه و ابزار قنادی`);
            this.meta.updateTag({
              name: 'description',
              content: `مواد اولیه قنادی، ابزار و تجهیزات کارگاهی در فروشگاه ${name}.`
            });
          },
          error: () => this.title.setTitle(`${this.siteConfig.brand().name} | فروشگاه مواد اولیه و ابزار قنادی`)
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
