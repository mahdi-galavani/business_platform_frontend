import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../../core/cart.service';
import { IconComponent } from './icon.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, FormsModule, IconComponent],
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

          @if (orderNumber(); as code) {
            <div class="fd-checkout-success">
              <div class="fd-success-icon">
                <app-icon name="check"/>
              </div>
              <h3>سفارش شما ثبت شد</h3>
              <p class="fd-muted-text">
                کد پیگیری سفارش: <strong class="tabular" dir="ltr">#{{ code }}</strong>
              </p>
              <p class="fd-muted-text">
                جزئیات فاکتور و وضعیت ارسال از طریق حساب کاربری قابل پیگیری است.
              </p>
              <div class="fd-checkout-actions">
                <a class="fd-btn fd-btn-primary fd-btn-block" routerLink="/login" [queryParams]="{ returnUrl: '/account' }" (click)="close()">
                  پیگیری در حساب کاربری
                </a>
                <button type="button" class="fd-btn fd-btn-secondary fd-btn-block" (click)="resetOrder()">
                  ادامه خرید
                </button>
              </div>
            </div>
          } @else if (checkoutStep()) {
            <form class="fd-checkout-form" (ngSubmit)="confirmOrder()">
              <div class="fd-checkout-banner">
                <strong>تکمیل اطلاعات ارسال</strong>
                <span class="tabular">مبلغ قابل پرداخت: {{ money(cart.total()) }} تومان</span>
              </div>
              <label>
                نام و نام خانوادگی
                <input name="fullName" required [(ngModel)]="customerName" placeholder="مثلاً سارا مرادی">
              </label>
              <label>
                شماره تماس
                <input name="phone" required dir="ltr" [(ngModel)]="customerPhone" placeholder="09120000000">
              </label>
              <label>
                نشانی ارسال
                <textarea name="address" rows="3" required [(ngModel)]="customerAddress" placeholder="شهر، خیابان، پلاک، واحد"></textarea>
              </label>
              <label>
                کد پستی
                <input name="postal" dir="ltr" [(ngModel)]="customerPostal" placeholder="1234567890">
              </label>
              <div class="fd-drawer-actions">
                <button type="submit" class="fd-btn fd-btn-primary fd-btn-block">
                  ثبت نهایی سفارش
                </button>
                <button type="button" class="fd-btn fd-btn-secondary fd-btn-block" (click)="checkoutStep.set(false)">
                  بازگشت به سبد
                </button>
              </div>
            </form>
          } @else if (cart.items().length === 0) {
            <div class="fd-drawer-empty">
              <app-icon name="bag"/>
              <h3>سبد خرید شما خالی است</h3>
              <p>مواد اولیه، ابزارهای قنادی یا فایل‌های آموزشی را به سبد اضافه کنید.</p>
              <button type="button" class="fd-btn fd-btn-primary" (click)="close()">
                مرور محصولات
              </button>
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
                <span>هزینه ارسال</span>
                <span class="tabular">{{ cart.shippingFee() === 0 ? 'رایگان' : money(cart.shippingFee()) + ' تومان' }}</span>
              </div>
              <div class="fd-summary-total">
                <span>مبلغ نهایی</span>
                <strong class="tabular">{{ money(cart.total()) }} <small>تومان</small></strong>
              </div>
              <button type="button" class="fd-btn fd-btn-primary fd-btn-block" (click)="checkoutStep.set(true)">
                ادامه و تکمیل خرید
              </button>
              <a class="fd-drawer-account-link" routerLink="/login" [queryParams]="{ returnUrl: '/account' }" (click)="close()">
                ورود برای ثبت با حساب کاربری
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
  private readonly toast = inject(ToastService);
  readonly freeThreshold = FREE_SHIPPING_THRESHOLD;

  readonly checkoutStep = signal(false);
  readonly orderNumber = signal<string | null>(null);

  customerName = '';
  customerPhone = '';
  customerAddress = '';
  customerPostal = '';

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  confirmOrder(): void {
    if (!this.customerName.trim() || !this.customerPhone.trim() || !this.customerAddress.trim()) return;
    const num = 'FDG-' + Math.floor(1000 + Math.random() * 9000);
    this.orderNumber.set(num);
    this.checkoutStep.set(false);
    this.cart.clear();
    this.toast.show('سفارش شما با موفقیت ثبت شد.');
  }

  resetOrder(): void {
    this.orderNumber.set(null);
    this.close();
  }

  close(): void {
    this.checkoutStep.set(false);
    this.cart.closeDrawer();
  }
}
