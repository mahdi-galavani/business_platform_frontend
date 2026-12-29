import { Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ShippingMethod } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';
import { JalaliDatePickerComponent } from '../../../shared/ui/jalali-date-picker.component';

@Component({
  selector: 'app-checkout-shipping',
  imports: [FormsModule, IconComponent, JalaliDatePickerComponent],
  template: `
    <section class="ck-card">
      <header class="ck-card-head">
        <div>
          <h2>شیوه و زمان ارسال</h2>
          <p class="fd-muted-text">مناسب‌ترین روش ارسال برای شهر و نوع سفارش خود را انتخاب کنید.</p>
        </div>
      </header>

      <div class="ck-option-list">
        @for (method of methods(); track method.id) {
          <article
            class="ck-option-card"
            [class.is-selected]="selectedId() === method.id"
            role="button"
            tabindex="0"
            (click)="selectMethod.emit(method)"
            (keydown.enter)="selectMethod.emit(method)">
            <div class="ck-option-radio" aria-hidden="true"></div>
            <div class="ck-option-body">
              <div class="ck-option-top">
                <strong>{{ method.title }}</strong>
                <span class="ck-price-label tabular">{{ feeLabel(method) }}</span>
              </div>
              <p>{{ method.description }}</p>
              <small>{{ method.etaLabel }}</small>
            </div>
          </article>
        }
      </div>

      @if (activeMethod()?.requiresDateSlot) {
        <div class="ck-slot-panel">
          <h3>زمان‌بندی دریافت (تقویم شمسی)</h3>
          <div class="form-grid">
            <div class="jdp-field">
              <label for="checkout-delivery-date">تاریخ پیشنهادی تحویل</label>
              <app-jalali-date-picker
                inputId="checkout-delivery-date"
                mode="date"
                [ngModel]="deliveryDate()"
                (ngModelChange)="deliveryDateChange.emit($event)"/>
            </div>

            <div class="form-field">
              <label for="checkout-time-slot">بازه زمانی</label>
              <select
                id="checkout-time-slot"
                [value]="timeSlot()"
                (change)="timeSlotChange.emit($any($event.target).value)">
                @for (slot of activeMethod()?.availableTimeSlots ?? []; track slot) {
                  <option [value]="slot">{{ slot }}</option>
                }
              </select>
            </div>
          </div>
        </div>
      }

      <footer class="ck-card-foot is-split">
        <button type="button" class="fd-btn fd-btn-secondary" (click)="back.emit()">
          <app-icon name="arrowRight"/>
          بازگشت به نشانی
        </button>
        <button type="button" class="fd-btn fd-btn-primary" [disabled]="!selectedId()" (click)="next.emit()">
          ادامه و انتخاب روش پرداخت
          <app-icon name="arrowLeft"/>
        </button>
      </footer>
    </section>
  `
})
export class CheckoutShippingComponent {
  readonly methods = input.required<ShippingMethod[]>();
  readonly subtotal = input.required<number>();
  readonly selectedId = input<string | null>(null);
  readonly deliveryDate = input<string>('');
  readonly timeSlot = input<string>('');
  readonly freeShippingByCoupon = input<boolean>(false);

  readonly selectMethod = output<ShippingMethod>();
  readonly deliveryDateChange = output<string>();
  readonly timeSlotChange = output<string>();
  readonly back = output<void>();
  readonly next = output<void>();

  readonly activeMethod = computed(
    () => this.methods().find(m => m.id === this.selectedId()) ?? null
  );

  feeLabel(method: ShippingMethod): string {
    if (method.baseFee === 0) return 'رایگان';
    if (this.freeShippingByCoupon()) return 'رایگان (کد تخفیف)';
    if (method.freeOver !== undefined && this.subtotal() >= method.freeOver) return 'رایگان';
    return `${method.baseFee.toLocaleString('fa-IR')} تومان`;
  }
}
