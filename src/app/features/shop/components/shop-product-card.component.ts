import { Component, input, output } from '@angular/core';
import { FandoghProduct } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-product-card',
  imports: [IconComponent],
  templateUrl: './shop-product-card.component.html'
})
export class ShopProductCardComponent {
  readonly product = input.required<FandoghProduct>();
  readonly wishlisted = input<boolean>(false);

  readonly openDetail = output<FandoghProduct>();
  readonly quickAdd = output<FandoghProduct>();
  readonly toggleWishlist = output<FandoghProduct>();

  onWishlist(event: Event): void {
    event.stopPropagation();
    this.toggleWishlist.emit(this.product());
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
