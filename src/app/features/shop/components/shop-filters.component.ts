import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-filters',
  imports: [IconComponent],
  templateUrl: './shop-filters.component.html'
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
