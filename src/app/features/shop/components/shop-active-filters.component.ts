import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-active-filters',
  imports: [IconComponent],
  template: `
    <div class="fd-active-filters" aria-live="polite">
      <span class="fd-active-summary tabular">
        نمایش {{ resultCount().toLocaleString('fa-IR') }} نتیجه
      </span>
      @if (category() !== 'همه') {
        <button type="button" class="fd-active-chip" (click)="clearCategory.emit()">
          <span>{{ category() }}</span>
          <app-icon name="close"/>
        </button>
      }
      @if (query().trim()) {
        <button type="button" class="fd-active-chip" (click)="clearQuery.emit()">
          <span>«{{ query().trim() }}»</span>
          <app-icon name="close"/>
        </button>
      }
      @if (onlyInStock()) {
        <button type="button" class="fd-active-chip" (click)="clearInStock.emit()">
          <span>موجود</span>
          <app-icon name="close"/>
        </button>
      }
      @if (onlyDiscounted()) {
        <button type="button" class="fd-active-chip" (click)="clearDiscounted.emit()">
          <span>تخفیف‌دار</span>
          <app-icon name="close"/>
        </button>
      }
      @if (onlyWishlisted()) {
        <button type="button" class="fd-active-chip" (click)="clearWishlisted.emit()">
          <span>علاقه‌مندی‌ها</span>
          <app-icon name="close"/>
        </button>
      }
    </div>
  `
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
