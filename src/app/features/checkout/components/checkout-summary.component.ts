import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderItem, PricingBreakdown } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-summary',
  imports: [FormsModule, IconComponent],
  template: `
    <aside class="ck-summary" aria-label="خلاصه سفارش">
      <div class="ck-summary-head">
        <h2>خلاصه سفارش</h2>
        <span class="tabular fd-muted-text">{{ items().length.toLocaleString('fa-IR') }} قلم</span>
      </div>

      <ul class="ck-summary-items">
        @for (item of items(); track item.productId + (item.variant || '')) {
          <li>
            <div class="ck-summary-item-copy">
              <strong>{{ item.name }}</strong>
              <small class="tabular">
                {{ item.variant || item.category }} · {{ item.quantity.toLocaleString('fa-IR') }} عدد
              </small>
            </div>
            <span class="tabular">{{ money(item.unitPrice * item.quantity) }}</span>
          </li>
        }
      </ul>

      <div class="ck-coupon-box">
        @if (appliedCoupon()) {
          <div class="ck-coupon-applied">
            <span>
              <app-icon name="check"/>
              کد <strong dir="ltr">{{ appliedCoupon() }}</strong> اعمال شد
            </span>
            <button type="button" class="fd-filter-reset-link" (click)="removeCoupon.emit()">حذف</button>
          </div>
        } @else {
          <form class="ck-coupon-form" (ngSubmit)="onApply()">
            <input
              name="coupon"
              dir="ltr"
              placeholder="کد تخفیف (مثلاً FANDOGH10)"
              [value]="couponDraft"
              (input)="couponDraft = $any($event.target).value">
            <button type="submit" class="fd-btn fd-btn-secondary" [disabled]="!couponDraft.trim()">اعمال</button>
          </form>
        }
        @if (couponMessage()) {
          <small class="ck-coupon-msg" [class.is-error]="couponError()">{{ couponMessage() }}</small>
        }
      </div>

      <div class="ck-breakdown tabular">
        <div class="ck-row">
          <span>جمع کالاها</span>
          <span>{{ money(pricing().subtotal) }} تومان</span>
        </div>
        @if (pricing().productSavings > 0) {
          <div class="ck-row is-saving">
            <span>تخفیف محصولات</span>
            <span>{{ money(pricing().productSavings) }}− تومان</span>
          </div>
        }
        @if (pricing().couponDiscount > 0) {
          <div class="ck-row is-saving">
            <span>تخفیف کد</span>
            <span>{{ money(pricing().couponDiscount) }}− تومان</span>
          </div>
        }
        <div class="ck-row">
          <span>هزینه ارسال</span>
          <span>{{ pricing().shippingFee === 0 ? 'رایگان' : money(pricing().shippingFee) + ' تومان' }}</span>
        </div>
        <div class="ck-row">
          <span>مالیات بر ارزش افزوده (۱۰٪)</span>
          <span>{{ money(pricing().taxAmount) }} تومان</span>
        </div>
        <div class="ck-total">
          <span>مبلغ قابل پرداخت</span>
          <strong>{{ money(pricing().total) }} <small>تومان</small></strong>
        </div>
      </div>
    </aside>
  `
})
export class CheckoutSummaryComponent {
  readonly items = input.required<OrderItem[]>();
  readonly pricing = input.required<PricingBreakdown>();
  readonly appliedCoupon = input<string>('');
  readonly couponMessage = input<string>('');
  readonly couponError = input<boolean>(false);

  readonly applyCoupon = output<string>();
  readonly removeCoupon = output<void>();

  couponDraft = '';

  onApply(): void {
    const code = this.couponDraft.trim();
    if (!code) return;
    this.applyCoupon.emit(code);
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
