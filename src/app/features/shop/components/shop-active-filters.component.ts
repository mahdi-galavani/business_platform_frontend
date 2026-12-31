import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-active-filters',
  imports: [IconComponent],
  templateUrl: './shop-active-filters.component.html'
})
export class ShopActiveFiltersComponent {
  readonly resultCount = input.required<number>();
  readonly category = input.required<string>();
  readonly query = input.required<string>();
  readonly onlyInStock = input.required<boolean>();
  readonly onlyDiscounted = input.required<boolean>();
  readonly onlyWishlisted = input.required<boolean>();

  readonly clearCategory = output<void>();
  readonly clearQuery = output<void>();
  readonly clearInStock = output<void>();
  readonly clearDiscounted = output<void>();
  readonly clearWishlisted = output<void>();
}
