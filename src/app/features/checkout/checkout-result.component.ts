import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { DOMAIN_CONFIG } from '../../domain/config';
import { ORDER_STATUS_META, Order, PaymentMethod } from '../../domain/models/commerce.models';
import { CHECKOUT_REPOSITORY, ORDER_REPOSITORY } from '../../domain/ports/repositories';
import { formatJalaliValue } from '../../shared/date/jalali';
import { IconComponent } from '../../shared/ui/icon.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { ToastService } from '../../shared/ui/toast.service';
import { OrderTimelineComponent } from '../orders/components/order-timeline.component';

@Component({
  selector: 'app-checkout-result',
  imports: [
    FormsModule,
    RouterLink,
    PortalHeaderComponent,
    PortalFooterComponent,
    IconComponent,
    OrderTimelineComponent
  ],
  template: `
    <div class="fd-page">
      <app-portal-header [slug]="activeSlug()"/>

      <main class="ck-main">
        <div class="fd-container">
          @if (loading()) {
            <section class="ck-empty-state">
              <p class="fd-muted-text">در حال بارگذاری اطلاعات سفارش…</p>
            </section>
          } @else if (!order()) {
            <section class="ck-empty-state">
              <h2>سفارشی با این کد پیدا نشد</h2>
              <p class="fd-muted-text">لطفاً کد پیگیری را بررسی کنید یا از بخش پیگیری سفارش‌ها جستجو کنید.</p>
              <a class="fd-btn fd-btn-primary" [routerLink]="['/site', activeSlug(), 'orders']">
                رفتن به پیگیری سفارش‌ها
              </a>
            </section>
          } @else {
            @let ord = order()!;
            <section class="ck-result-shell">
              <header class="ck-result-hero" [attr.data-tone]="heroTone(ord)">
                <div class="ck-result-icon">
                  <app-icon [name]="ord.payment.status === 'PAID' || ord.status === 'PREPARING' ? 'check' : 'clock'"/>
                </div>
                <div>
                  <span class="ord-status-tag" [attr.data-tone]="statusMeta(ord).tone">
                    {{ statusMeta(ord).label }}
                  </span>
                  <h1>{{ heroTitle(ord) }}</h1>
                  <p class="tabular">
                    کد سفارش: <strong dir="ltr">{{ ord.orderCode }}</strong> ·
                    مبلغ: <strong>{{ money(ord.pricing.total) }} تومان</strong>
                  </p>
                </div>
                <div class="ck-result-hero-actions ord-no-print">
                  <button type="button" class="fd-btn fd-btn-secondary" (click)="printReceipt()">
                    چاپ رسید
                  </button>
                  <a class="fd-btn fd-btn-primary" [routerLink]="['/site', activeSlug(), 'orders']" [queryParams]="{ code: ord.orderCode }">
                    مشاهده در سوابق سفارش
                  </a>
                </div>
              </header>

              @if (ord.payment.methodCode === 'shaparak' && ord.payment.status !== 'PAID') {
                <section class="ck-gateway-box ord-no-print">
                  <div class="ck-gateway-head">
                    <div>
                      <span class="ck-mini-tag">شبیه‌ساز درگاه شاپرک</span>
                      <h2>تکمیل پرداخت اینترنتی</h2>
                      <p class="fd-muted-text">
                        در محیط واقعی، کاربر به درگاه بانکی هدایت می‌شود. برای آزمایش کامل سناریوی فروشگاه می‌توانید نتیجه تراکنش را شبیه‌سازی کنید.
                      </p>
                    </div>
                    <strong class="ck-gateway-amount tabular">{{ money(ord.pricing.total) }} <small>تومان</small></strong>
                  </div>
                  @if (ord.payment.status === 'FAILED') {
                    <div class="notice">تراکنش قبلی ناموفق بود. می‌توانید دوباره اقدام به پرداخت کنید.</div>
                  }
                  <div class="ck-gateway-actions">
                    <button
                      type="button"
                      class="fd-btn fd-btn-primary"
                      [disabled]="verifying()"
                      (click)="verify('PAID')">
                      {{ verifying() ? 'در حال تأیید…' : 'شبیه‌سازی پرداخت موفق' }}
                    </button>
                    <button
                      type="button"
                      class="fd-btn fd-btn-secondary"
                      [disabled]="verifying()"
                      (click)="verify('FAILED')">
                      شبیه‌سازی تراکنش ناموفق
                    </button>
                  </div>
                </section>
              }

              @if (ord.payment.methodCode === 'card_to_card' && ord.payment.status === 'PENDING') {
                <section class="ck-gateway-box ord-no-print">
                  <h2>ثبت کد پیگیری واریز کارت‌به‌کارت</h2>
                  @if (cardMethod()?.bankDetails; as bank) {
                    <div class="ck-bank-box">
                      <dl>
                        <div><dt>بانک</dt><dd>{{ bank.bankName }}</dd></div>
                        <div><dt>به‌نام</dt><dd>{{ bank.accountHolder }}</dd></div>
                        <div><dt>شماره کارت</dt><dd class="tabular" dir="ltr">{{ bank.cardNumber }}</dd></div>
                        <div><dt>شماره شبا</dt><dd class="tabular" dir="ltr">{{ bank.iban }}</dd></div>
                      </dl>
                    </div>
                  }
                  <form class="ck-proof-form" (ngSubmit)="submitBankProof()">
                    <label>
                      کد پیگیری یا چهار رقم آخر کارت واریزکننده
                      <input
                        name="trackingCode"
                        dir="ltr"
                        required
                        [(ngModel)]="bankTrackingCode"
                        placeholder="مثلاً 98451236">
                    </label>
                    <button type="submit" class="fd-btn fd-btn-primary" [disabled]="verifying() || !bankTrackingCode.trim()">
                      {{ verifying() ? 'در حال ارسال…' : 'ثبت فیش برای بررسی' }}
                    </button>
                  </form>
                </section>
              }

              <section class="ck-receipt-card">
                <div class="ord-info-grid">
                  <div class="ord-info-box">
                    <h3>اطلاعات ارسال</h3>
                    <p><strong>{{ ord.address.recipientName }}</strong> · <span class="tabular" dir="ltr">{{ ord.address.phone }}</span></p>
                    <p>{{ ord.address.province }}، {{ ord.address.city }} — {{ ord.address.streetAddress }}</p>
                    <p class="fd-muted-text tabular">روش ارسال: {{ ord.shipping.methodTitle }}</p>
                    @if (ord.shipping.requestedDate; as reqDate) {
                      <p class="fd-muted-text tabular">
                        زمان پیشنهادی: {{ formatDate(reqDate) }} {{ ord.shipping.timeSlot ? '· ' + ord.shipping.timeSlot : '' }}
                      </p>
                    }
                    @if (ord.shipping.trackingNumber; as trk) {
                      <p class="tabular">کد رهگیری مرسوله: <strong dir="ltr">{{ trk }}</strong></p>
                    }
                  </div>
                  <div class="ord-info-box">
                    <h3>رسید پرداخت</h3>
                    <div class="ord-meta-kv">
                      <div><span>روش پرداخت</span><strong>{{ ord.payment.methodTitle }}</strong></div>
                      @if (ord.payment.referenceCode; as ref) {
                        <div><span>شماره ارجاع</span><strong class="tabular" dir="ltr">{{ ref }}</strong></div>
                      }
                      @if (ord.payment.bankTrackingCode; as bc) {
                        <div><span>کد پیگیری واریز</span><strong class="tabular" dir="ltr">{{ bc }}</strong></div>
                      }
                      @if (ord.payment.paidAt; as paidAt) {
                        <div><span>تاریخ پرداخت</span><strong class="tabular">{{ formatDateTime(paidAt) }}</strong></div>
                      }
                    </div>
                  </div>
                </div>

                <div class="ord-items-list">
                  @for (item of ord.items; track item.productId + (item.variant || '')) {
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
                  <div class="ck-row"><span>جمع کالاها</span><span>{{ money(ord.pricing.subtotal) }} تومان</span></div>
                  @if (ord.pricing.couponDiscount > 0) {
                    <div class="ck-row is-saving"><span>کد تخفیف ({{ ord.pricing.appliedCoupon }})</span><span>{{ money(ord.pricing.couponDiscount) }}− تومان</span></div>
                  }
                  <div class="ck-row"><span>هزینه ارسال</span><span>{{ ord.pricing.shippingFee === 0 ? 'رایگان' : money(ord.pricing.shippingFee) + ' تومان' }}</span></div>
                  <div class="ck-row"><span>مالیات بر ارزش افزوده (۱۰٪)</span><span>{{ money(ord.pricing.taxAmount) }} تومان</span></div>
                  <div class="ck-total"><span>مبلغ کل فاکتور</span><strong>{{ money(ord.pricing.total) }} <small>تومان</small></strong></div>
                </div>

                <app-order-timeline [events]="ord.timeline"/>

                <div class="ck-result-footer ord-no-print">
                  <a class="fd-btn fd-btn-secondary" [routerLink]="['/site', activeSlug(), 'shop']">
                    ادامه خرید از فروشگاه
                  </a>
                </div>
              </section>
            </section>
          }
        </div>
      </main>

      <app-portal-footer [slug]="activeSlug()"/>
    </div>
  `
})
export class CheckoutResultComponent {
  readonly slug = input<string>(DOMAIN_CONFIG.defaultSiteSlug);
  private readonly route = inject(ActivatedRoute);
  private readonly orderRepo = inject(ORDER_REPOSITORY);
  private readonly checkoutRepo = inject(CHECKOUT_REPOSITORY);
  private readonly toast = inject(ToastService);

  readonly activeSlug = computed(() => this.slug() || DOMAIN_CONFIG.defaultSiteSlug);
  readonly loading = signal(true);
  readonly verifying = signal(false);
  readonly order = signal<Order | null>(null);
  readonly cardMethod = signal<PaymentMethod | null>(null);

  bankTrackingCode = '';

  constructor() {
    this.checkoutRepo.getPaymentMethods().subscribe(methods => {
      this.cardMethod.set(methods.find(m => m.code === 'card_to_card') ?? null);
    });

    this.route.queryParamMap.subscribe(params => {
      const code = params.get('order') ?? '';
      if (!code) {
        this.order.set(null);
        this.loading.set(false);
        return;
      }
      this.loading.set(true);
      this.orderRepo.getOrderByCode(code).subscribe({
        next: found => {
          this.order.set(found);
          this.loading.set(false);
        },
        error: err => {
          this.order.set(null);
          this.loading.set(false);
          this.toast.show(err?.message || 'دریافت اطلاعات سفارش انجام نشد.');
        }
      });
    });
  }

  verify(outcome: 'PAID' | 'FAILED'): void {
    const ord = this.order();
    if (!ord || this.verifying()) return;
    this.verifying.set(true);

    // Online payments must be initiated first so the gateway (or simulator) creates a PENDING transaction.
    const verify$ = this.checkoutRepo.verifyPayment({ orderCode: ord.orderCode, outcome });
    const flow$: Observable<Order> =
      outcome === 'PAID'
        ? this.checkoutRepo.initiatePayment(ord.orderCode).pipe(switchMap(() => verify$))
        : verify$;

    flow$.subscribe({
      next: updated => {
        this.order.set(updated);
        this.verifying.set(false);
        this.toast.show(
          outcome === 'PAID'
            ? 'پرداخت با موفقیت تأیید شد و رسید صادر گردید.'
            : 'تراکنش ناموفق ثبت شد؛ امکان پرداخت مجدد فراهم است.'
        );
      },
      error: err => {
        this.verifying.set(false);
        this.toast.show(err?.message || 'پردازش پرداخت انجام نشد.');
      }
    });
  }

  submitBankProof(): void {
    const ord = this.order();
    const code = this.bankTrackingCode.trim();
    if (!ord || !code || this.verifying()) return;
    this.verifying.set(true);
    this.checkoutRepo
      .verifyPayment({
        orderCode: ord.orderCode,
        outcome: 'AWAITING_VERIFICATION',
        bankTrackingCode: code
      })
      .subscribe({
        next: updated => {
          this.order.set(updated);
          this.bankTrackingCode = '';
          this.verifying.set(false);
          this.toast.show('کد پیگیری واریز ثبت شد و در صف بررسی حسابداری قرار گرفت.');
        },
        error: err => {
          this.verifying.set(false);
          this.toast.show(err?.message || 'ثبت کد پیگیری واریز انجام نشد.');
        }
      });
  }

  statusMeta(ord: Order) {
    return ORDER_STATUS_META[ord.status];
  }

  heroTone(ord: Order): 'success' | 'warning' | 'danger' {
    if (ord.payment.status === 'PAID' || ord.status === 'PREPARING' || ord.status === 'DELIVERED') {
      return 'success';
    }
    if (ord.payment.status === 'FAILED' || ord.status === 'CANCELLED') {
      return 'danger';
    }
    return 'warning';
  }

  heroTitle(ord: Order): string {
    if (ord.payment.status === 'PAID') return 'پرداخت با موفقیت انجام شد';
    if (ord.status === 'PREPARING') return 'سفارش شما ثبت و در صف آماده‌سازی قرار گرفت';
    if (ord.status === 'AWAITING_VERIFICATION') return 'کد پیگیری واریز دریافت شد';
    if (ord.payment.status === 'FAILED') return 'تراکنش پرداخت تکمیل نشد';
    return 'سفارش ثبت شد و منتظر پرداخت است';
  }

  printReceipt(): void {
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
