import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ORDER_STATUS_META, Order } from '../../../domain/models/commerce.models';
import { formatJalaliValue } from '../../../shared/date/jalali';
import { IconComponent } from '../../../shared/ui/icon.component';
import { OrderTimelineComponent } from './order-timeline.component';

@Component({
  selector: 'app-order-detail-card',
  imports: [FormsModule, IconComponent, OrderTimelineComponent],
  template: `
    <article class="ord-detail">
      <header class="ord-detail-head">
        <div>
          <span class="ord-code-label">کد سفارش</span>
          <h2 class="tabular" dir="ltr">{{ order().orderCode }}</h2>
          <small class="tabular">ثبت‌شده در {{ formatDateTime(order().createdAt) }}</small>
        </div>
        <div class="ord-detail-actions">
          <span class="ord-status-tag" [attr.data-tone]="statusMeta().tone">
            {{ statusMeta().label }}
          </span>
          <button type="button" class="fd-btn fd-btn-secondary ord-no-print" (click)="printInvoice()">
            چاپ فاکتور
          </button>
        </div>
      </header>

      <div class="ord-info-grid">
        <section class="ord-info-box">
          <h3>گیرنده و ارسال</h3>
          <p><strong>{{ order().address.recipientName }}</strong> · <span class="tabular" dir="ltr">{{ order().address.phone }}</span></p>
          <p>{{ order().address.province }}، {{ order().address.city }} — {{ order().address.streetAddress }}</p>
          <p class="fd-muted-text tabular">کد پستی: {{ order().address.postalCode }}</p>
          <div class="ord-meta-kv">
            <div><span>روش ارسال</span><strong>{{ order().shipping.methodTitle }}</strong></div>
            @if (order().shipping.requestedDate; as reqDate) {
              <div>
                <span>تاریخ پیشنهادی</span>
                <strong class="tabular">{{ formatDate(reqDate) }}</strong>
              </div>
            }
            @if (order().shipping.timeSlot; as slot) {
              <div><span>بازه زمانی</span><strong>{{ slot }}</strong></div>
            }
            @if (order().shipping.trackingNumber; as trk) {
              <div>
                <span>کد رهگیری مرسوله</span>
                <strong class="tabular" dir="ltr">{{ trk }}</strong>
              </div>
            }
          </div>
        </section>

        <section class="ord-info-box">
          <h3>وضعیت پرداخت</h3>
          <div class="ord-meta-kv">
            <div><span>روش پرداخت</span><strong>{{ order().payment.methodTitle }}</strong></div>
            <div><span>وضعیت تراکنش</span><strong>{{ paymentStatusLabel() }}</strong></div>
            @if (order().payment.referenceCode; as ref) {
              <div>
                <span>شماره ارجاع درگاه</span>
                <strong class="tabular" dir="ltr">{{ ref }}</strong>
              </div>
            }
            @if (order().payment.bankTrackingCode; as bankCode) {
              <div>
                <span>کد پیگیری کارت‌به‌کارت</span>
                <strong class="tabular" dir="ltr">{{ bankCode }}</strong>
              </div>
            }
            @if (order().payment.paidAt; as paidAt) {
              <div>
                <span>زمان پرداخت</span>
                <strong class="tabular">{{ formatDateTime(paidAt) }}</strong>
              </div>
            }
          </div>
        </section>
      </div>

      <section class="ord-items-section">
        <h3>اقلام سفارش</h3>
        <div class="ord-items-list">
          @for (item of order().items; track item.productId + (item.variant || '')) {
            <div class="ord-item-row">
              <div>
                <strong>{{ item.name }}</strong>
                <small>{{ item.variant || item.category }}</small>
              </div>
              <span class="tabular">{{ item.quantity.toLocaleString('fa-IR') }} × {{ money(item.unitPrice) }}</span>
              <strong class="tabular">{{ money(item.lineTotal) }} تومان</strong>
            </div>
          }
        </div>

        <div class="ck-breakdown ord-totals tabular">
          <div class="ck-row">
            <span>جمع کالاها</span>
            <span>{{ money(order().pricing.subtotal) }} تومان</span>
          </div>
          @if (order().pricing.couponDiscount > 0) {
            <div class="ck-row is-saving">
              <span>تخفیف ({{ order().pricing.appliedCoupon }})</span>
              <span>{{ money(order().pricing.couponDiscount) }}− تومان</span>
            </div>
          }
          <div class="ck-row">
            <span>هزینه ارسال</span>
            <span>{{ order().pricing.shippingFee === 0 ? 'رایگان' : money(order().pricing.shippingFee) + ' تومان' }}</span>
          </div>
          <div class="ck-row">
            <span>مالیات بر ارزش افزوده (۱۰٪)</span>
            <span>{{ money(order().pricing.taxAmount) }} تومان</span>
          </div>
          <div class="ck-total">
            <span>مبلغ نهایی فاکتور</span>
            <strong>{{ money(order().pricing.total) }} <small>تومان</small></strong>
          </div>
        </div>
      </section>

      @if (order().note) {
        <p class="ord-note"><strong>یادداشت سفارش:</strong> {{ order().note }}</p>
      }

      @if (order().returnRequest; as ret) {
        <div class="ord-return-summary">
          <strong>درخواست مرجوعی ثبت‌شده</strong>
          <p>دلیل: {{ ret.reason }}</p>
          @if (ret.description) {
            <p>{{ ret.description }}</p>
          }
          <small class="tabular">تاریخ ثبت: {{ formatDateTime(ret.createdAt) }}</small>
        </div>
      }

      <app-order-timeline [events]="order().timeline"/>

      @if (canCancel() || canReturn()) {
        <div class="ord-manage-bar ord-no-print">
          @if (canCancel()) {
            <button
              type="button"
              class="fd-btn fd-btn-secondary"
              (click)="toggleAction('cancel')">
              {{ activeAction() === 'cancel' ? 'بستن فرم لغو' : 'درخواست لغو سفارش' }}
            </button>
          }
          @if (canReturn()) {
            <button
              type="button"
              class="fd-btn fd-btn-secondary"
              (click)="toggleAction('return')">
              {{ activeAction() === 'return' ? 'بستن فرم مرجوعی' : 'ثبت درخواست مرجوعی' }}
            </button>
          }
        </div>
      }

      @if (activeAction() === 'cancel') {
        <form class="ord-inline-form ord-no-print" (ngSubmit)="submitCancel()">
          <h3>لغو سفارش</h3>
          <label>
            علت لغو
            <select name="cancelReason" [(ngModel)]="cancelReason">
              <option value="تغییر در انتخاب کالاها">تغییر در انتخاب کالاها</option>
              <option value="ویرایش نشانی یا زمان ارسال">ویرایش نشانی یا زمان ارسال</option>
              <option value="عدم نیاز به سفارش">عدم نیاز به سفارش</option>
              <option value="ثبت سفارش تکراری">ثبت سفارش تکراری</option>
            </select>
          </label>
          <div class="ord-inline-actions">
            <button type="submit" class="fd-btn fd-btn-primary" [disabled]="busy()">
              {{ busy() ? 'در حال لغو…' : 'تأیید لغو سفارش' }}
            </button>
          </div>
        </form>
      }

      @if (activeAction() === 'return') {
        <form class="ord-inline-form ord-no-print" (ngSubmit)="submitReturn()">
          <h3>ثبت درخواست مرجوعی (ضمانت ۷ روزه)</h3>
          <label>
            علت مرجوعی
            <select name="returnReason" [(ngModel)]="returnReason">
              <option value="آسیب‌دیدگی در ارسال">آسیب‌دیدگی در ارسال</option>
              <option value="مغایرت کالا با سفارش">مغایرت کالا با سفارش</option>
              <option value="نقص در بسته‌بندی یا تاریخ تولید">نقص در بسته‌بندی یا تاریخ تولید</option>
              <option value="سایر موارد">سایر موارد</option>
            </select>
          </label>
          <label>
            توضیحات تکمیلی
            <textarea name="returnDesc" rows="3" required [(ngModel)]="returnDescription" placeholder="وضعیت کالا و توضیح مورد را بنویسید…"></textarea>
          </label>
          <div class="ord-inline-actions">
            <button type="submit" class="fd-btn fd-btn-primary" [disabled]="busy() || !returnDescription.trim()">
              <app-icon name="check"/>
              {{ busy() ? 'در حال ثبت…' : 'ارسال درخواست مرجوعی' }}
            </button>
          </div>
        </form>
      }
    </article>
  `
})
export class OrderDetailCardComponent {
  readonly order = input.required<Order>();
  readonly busy = input<boolean>(false);

  readonly cancel = output<{ orderCode: string; reason: string }>();
  readonly returnSubmit = output<{ orderCode: string; reason: string; description: string }>();

  readonly activeAction = signal<'none' | 'cancel' | 'return'>('none');
  cancelReason = 'تغییر در انتخاب کالاها';
  returnReason = 'آسیب‌دیدگی در ارسال';
  returnDescription = '';

  readonly statusMeta = computed(() => ORDER_STATUS_META[this.order().status]);

  readonly canCancel = computed(() =>
    ['PENDING_PAYMENT', 'AWAITING_VERIFICATION', 'PAID', 'PREPARING'].includes(this.order().status)
  );

  readonly canReturn = computed(
    () => this.order().status === 'DELIVERED' && !this.order().returnRequest
  );

  paymentStatusLabel(): string {
    const map: Record<Order['payment']['status'], string> = {
      PENDING: 'در انتظار پرداخت',
      PAID: 'پرداخت‌شده',
      FAILED: 'ناموفق',
      AWAITING_VERIFICATION: 'در انتظار تأیید حسابداری'
    };
    return map[this.order().payment.status];
  }

  toggleAction(kind: 'cancel' | 'return'): void {
    this.activeAction.set(this.activeAction() === kind ? 'none' : kind);
  }

  submitCancel(): void {
    this.cancel.emit({ orderCode: this.order().orderCode, reason: this.cancelReason });
    this.activeAction.set('none');
  }

  submitReturn(): void {
    if (!this.returnDescription.trim()) return;
    this.returnSubmit.emit({
      orderCode: this.order().orderCode,
      reason: this.returnReason,
      description: this.returnDescription.trim()
    });
    this.returnDescription = '';
    this.activeAction.set('none');
  }

  printInvoice(): void {
    if (typeof window !== 'undefined') window.print();
  }

  formatDate(value: string): string {
    return formatJalaliValue(value, 'date');
  }

  formatDateTime(value: string): string {
    return formatJalaliValue(value, 'datetime');
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
