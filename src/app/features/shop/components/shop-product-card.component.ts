import { Component, input, output } from '@angular/core';
import { FandoghProduct } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-product-card',
  imports: [IconComponent],
  template: `
    <article class="fd-product-card">
      <div
        class="fd-product-media"
        role="button"
        tabindex="0"
        (click)="openDetail.emit(product())"
        (keydown.enter)="openDetail.emit(product())">
        @if (product().image) {
          <img [src]="product().image" [alt]="product().name" referrerpolicy="no-referrer">
        } @else {
          <div class="fd-media-fallback" [attr.data-tone]="product().visualTone">
            <span class="fd-fallback-cat">{{ product().category }}</span>
            <strong class="fd-fallback-name">{{ product().name }}</strong>
          </div>
        }
        <button
          type="button"
          class="fd-wish-btn"
          [class.is-active]="wishlisted()"
          [attr.aria-label]="'افزودن یا حذف ' + product().name + ' از علاقه‌مندی‌ها'"
          (click)="onWishlist($event)">
          <app-icon name="heart"/>
        </button>
      </div>

      <div class="fd-product-body">
        <div class="fd-meta-line">
          <span>{{ product().category }}</span>
          @if (product().tag) {
            <span aria-hidden="true">·</span>
            <span>{{ product().tag }}</span>
          }
          <span aria-hidden="true">·</span>
          <span class="tabular">امتیاز {{ product().rating }}</span>
        </div>

        <button type="button" class="fd-product-title" (click)="openDetail.emit(product())">
          {{ product().name }}
        </button>
        <p class="fd-product-desc">{{ product().subtitle }}</p>

        <div class="fd-product-foot">
          <div class="fd-price-stack tabular">
            @if (product().oldPrice; as old) {
              <del>{{ money(old) }}</del>
            }
            <strong>{{ money(product().price) }} <small>تومان</small></strong>
          </div>

          @if (product().inStock) {
            <button type="button" class="fd-quick-add" (click)="quickAdd.emit(product())">
              افزودن به سبد
            </button>
          } @else {
            <span class="fd-out-of-stock">ناموجود</span>
          }
        </div>
      </div>
    </article>
  `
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
