import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-filters',
  imports: [IconComponent],
  template: `
    @if (mobileOpen()) {
      <button
        type="button"
        class="fd-filter-scrim"
        aria-label="بستن پنل فیلتر"
        (click)="closeMobile.emit()"></button>
    }

    <aside class="fd-sidebar-filters" [class.is-open]="mobileOpen()" aria-label="فیلترهای فروشگاه">
      <div class="fd-filter-head">
        <strong>فیلترها</strong>
        @if (hasFilters()) {
          <button type="button" class="fd-filter-reset-link" (click)="resetAll.emit()">پاک‌کردن همه</button>
        }
        <button
          type="button"
          class="fd-icon-action fd-mobile-close-filter"
          aria-label="بستن فیلتر"
          (click)="closeMobile.emit()">
          <app-icon name="close"/>
        </button>
      </div>

      <div class="fd-filter-group">
        <span class="fd-filter-label">وضعیت و پیشنهاد</span>
        <label class="fd-check-row">
          <input type="checkbox" [checked]="onlyInStock()" (change)="toggleInStock.emit()">
          <span>فقط کالاهای موجود</span>
        </label>
        <label class="fd-check-row">
          <input type="checkbox" [checked]="onlyDiscounted()" (change)="toggleDiscounted.emit()">
          <span>پیشنهادهای تخفیف‌دار</span>
        </label>
        <label class="fd-check-row">
          <input type="checkbox" [checked]="onlyWishlisted()" (change)="toggleWishlisted.emit()">
          <span>علاقه‌مندی‌های من</span>
          <small class="fd-check-count tabular">{{ wishlistCount().toLocaleString('fa-IR') }}</small>
        </label>
      </div>

      <div class="fd-filter-group fd-filter-group-border">
        <span class="fd-filter-label">دسته‌بندی‌ها</span>
        <button
          type="button"
          class="fd-side-cat"
          [class.is-active]="selectedCategory() === 'همه'"
          (click)="selectCategory.emit('همه'); closeMobile.emit()">
          <span>همه محصولات</span>
          <small class="tabular">{{ totalCount().toLocaleString('fa-IR') }}</small>
        </button>
        @for (cat of categories(); track cat.name) {
          <button
            type="button"
            class="fd-side-cat"
            [class.is-active]="selectedCategory() === cat.name"
            (click)="selectCategory.emit(cat.name); closeMobile.emit()">
            <span>{{ cat.name }}</span>
            <small class="tabular">{{ cat.count.toLocaleString('fa-IR') }}</small>
          </button>
        }
      </div>
    </aside>
  `
})
export class ShopFiltersComponent {
  readonly categories = input.required<{ name: string; count: number }[]>();
  readonly totalCount = input.required<number>();
  readonly selectedCategory = input.required<string>();
  readonly onlyInStock = input.required<boolean>();
  readonly onlyDiscounted = input.required<boolean>();
  readonly onlyWishlisted = input.required<boolean>();
  readonly wishlistCount = input.required<number>();
  readonly hasFilters = input.required<boolean>();
  readonly mobileOpen = input.required<boolean>();

  readonly selectCategory = output<string>();
  readonly toggleInStock = output<void>();
  readonly toggleDiscounted = output<void>();
  readonly toggleWishlisted = output<void>();
  readonly resetAll = output<void>();
  readonly closeMobile = output<void>();
}
