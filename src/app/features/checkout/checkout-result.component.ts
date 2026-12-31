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
  templateUrl: './checkout-result.component.html'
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
