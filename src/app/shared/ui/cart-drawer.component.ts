import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../../core/cart.service';
import { DOMAIN_CONFIG } from '../../domain/config';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, IconComponent],
  template: `
    @if (cart.drawerOpen()) {
      <div class="fd-drawer-scrim" (click)="close()">
        <aside
          class="fd-cart-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="سبد خرید"
          (click)="$event.stopPropagation()">
          <div class="fd-drawer-head">
            <div>
              <h2>سبد خرید</h2>
              <span class="fd-muted-text tabular">
                {{ cart.itemCount().toLocaleString('fa-IR') }} قلم کالا
              </span>
            </div>
            <button type="button" class="fd-icon-action" aria-label="بستن سبد خرید" (click)="close()">
              <app-icon name="close"/>
            </button>
          </div>

          @if (cart.items().length === 0) {
            <div class="fd-drawer-empty">
              <app-icon name="bag"/>
              <h3>سبد خرید شما خالی است</h3>
              <p>مواد اولیه، ابزارهای قنادی یا فایل‌های آموزشی را به سبد اضافه کنید.</p>
              <a class="fd-btn fd-btn-primary" [routerLink]="['/site', activeSlug(), 'shop']" (click)="close()">
                مرور محصولات
              </a>
              <a class="fd-drawer-account-link" [routerLink]="['/site', activeSlug(), 'orders']" (click)="close()">
                پیگیری سفارش‌های قبلی
              </a>
            </div>
          } @else {
            <div class="fd-shipping-meter">
              @if (cart.remainingForFreeShipping() === 0) {
                <span>ارسال رایگان برای این سفارش فعال شده است.</span>
              } @else {
                <span class="tabular">
                  {{ money(cart.remainingForFreeShipping()) }} تومان تا ارسال رایگان (سفارش بالای {{ money(freeThreshold) }} تومان)
                </span>
              }
              <div class="fd-progress-track">
                <div class="fd-progress-fill" [style.width.%]="cart.freeShippingProgress()"></div>
              </div>
            </div>

            <div class="fd-cart-list">
              @for (item of cart.items(); track item.id + (item.variant || '')) {
                <article class="fd-cart-item">
                  <div class="fd-cart-thumb">
                    @if (item.image) {
                      <img [src]="item.image" [alt]="item.name" referrerpolicy="no-referrer">
                    } @else {
                      <span>{{ item.name.slice(0, 2) }}</span>
                    }
                  </div>
                  <div class="fd-cart-body">
                    <div class="fd-cart-top">
                      <strong>{{ item.name }}</strong>
                      <button
                        type="button"
                        class="fd-cart-remove"
                        [attr.aria-label]="'حذف ' + item.name"
                        (click)="cart.remove(item.id, item.variant)">
                        <app-icon name="trash"/>
                      </button>
                    </div>
                    <span class="fd-muted-text">
                      {{ item.variant || item.category }}
                    </span>
                    <div class="fd-cart-bottom">
                      <div class="fd-qty-control" aria-label="تعداد">
                        <button
                          type="button"
                          aria-label="کاهش تعداد"
                          (click)="cart.setQuantity(item.id, item.variant, item.quantity - 1)">
                          <app-icon name="minus"/>
                        </button>
                        <span class="tabular">{{ item.quantity.toLocaleString('fa-IR') }}</span>
                        <button
                          type="button"
                          aria-label="افزایش تعداد"
                          (click)="cart.setQuantity(item.id, item.variant, item.quantity + 1)">
                          <app-icon name="plus"/>
                        </button>
                      </div>
                      <strong class="fd-cart-price tabular">{{ money(item.price * item.quantity) }} <small>تومان</small></strong>
                    </div>
                  </div>
                </article>
              }
            </div>

            <div class="fd-drawer-foot">
              <div class="fd-summary-row">
                <span>جمع کل کالاها</span>
                <span class="tabular">{{ money(cart.subtotal()) }} تومان</span>
              </div>
              @if (cart.totalSavings() > 0) {
                <div class="fd-summary-row is-saving">
                  <span>سود شما از تخفیف</span>
                  <span class="tabular">{{ money(cart.totalSavings()) }}− تومان</span>
                </div>
              }
              <div class="fd-summary-row">
                <span>هزینه ارسال پایه</span>
                <span class="tabular">{{ cart.shippingFee() === 0 ? 'رایگان' : money(cart.shippingFee()) + ' تومان' }}</span>
              </div>
              <div class="fd-summary-total">
                <span>مبلغ برآوردی</span>
                <strong class="tabular">{{ money(cart.total()) }} <small>تومان</small></strong>
              </div>
              <button type="button" class="fd-btn fd-btn-primary fd-btn-block" (click)="goToCheckout()">
                ادامه و تکمیل خرید
              </button>
              <a class="fd-drawer-account-link" [routerLink]="['/site', activeSlug(), 'orders']" (click)="close()">
                پیگیری سفارش‌های ثبت‌شده
              </a>
            </div>
          }
        </aside>
      </div>
    }
  `
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  readonly freeThreshold = FREE_SHIPPING_THRESHOLD;

  activeSlug(): string {
    const match = /^\/site\/([^/?#]+)/.exec(this.router.url);
    return match ? decodeURIComponent(match[1]) : DOMAIN_CONFIG.defaultSiteSlug;
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  goToCheckout(): void {
    const slug = this.activeSlug();
    this.close();
    this.router.navigate(['/site', slug, 'checkout']);
  }

  close(): void {
    this.cart.closeDrawer();
  }
}
