import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { DOMAIN_CONFIG } from '../../domain/config';
import {
  PaymentMethod,
  PricingBreakdown,
  SavedAddress,
  ShippingMethod
} from '../../domain/models/commerce.models';
import { ADDRESS_REPOSITORY, CHECKOUT_REPOSITORY } from '../../domain/ports/repositories';
import { IconComponent } from '../../shared/ui/icon.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { ToastService } from '../../shared/ui/toast.service';
import { CheckoutAddressComponent } from './components/checkout-address.component';
import { CheckoutPaymentComponent } from './components/checkout-payment.component';
import { CheckoutShippingComponent } from './components/checkout-shipping.component';
import { CheckoutStep, CheckoutStepsComponent } from './components/checkout-steps.component';
import { CheckoutSummaryComponent } from './components/checkout-summary.component';

function tomorrowIsoDate(): string {
  const now = new Date();
  const next = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

@Component({
  selector: 'app-checkout',
  imports: [
    RouterLink,
    PortalHeaderComponent,
    PortalFooterComponent,
    IconComponent,
    CheckoutStepsComponent,
    CheckoutAddressComponent,
    CheckoutShippingComponent,
    CheckoutPaymentComponent,
    CheckoutSummaryComponent
  ],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent {
  readonly slug = input<string>(DOMAIN_CONFIG.defaultSiteSlug);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly addressRepo = inject(ADDRESS_REPOSITORY);
  private readonly checkoutRepo = inject(CHECKOUT_REPOSITORY);
  private readonly toast = inject(ToastService);

  readonly activeSlug = computed(() => this.slug() || DOMAIN_CONFIG.defaultSiteSlug);
  readonly orderItems = computed(() => this.cart.toOrderItems());

  readonly step = signal<CheckoutStep>(1);
  readonly maxStep = signal<CheckoutStep>(1);

  readonly addresses = signal<SavedAddress[]>([]);
  readonly selectedAddress = signal<SavedAddress | null>(null);

  readonly shippingMethods = signal<ShippingMethod[]>([]);
  readonly selectedShippingId = signal<string | null>(null);
  readonly deliveryDate = signal<string>(tomorrowIsoDate());
  readonly timeSlot = signal<string>('');

  readonly paymentMethods = signal<PaymentMethod[]>([]);
  readonly selectedPaymentId = signal<string | null>(null);

  readonly orderNote = signal<string>('');
  readonly acceptedTerms = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly submitError = signal<string>('');

  readonly appliedCoupon = computed(() => this.cart.appliedCoupon());
  readonly couponMessage = signal<string>('');
  readonly couponError = signal<boolean>(false);
  readonly freeShippingByCoupon = signal<boolean>(false);

  readonly pricing = signal<PricingBreakdown>({
    subtotal: 0,
    productSavings: 0,
    couponDiscount: 0,
    shippingFee: 0,
    taxAmount: 0,
    total: 0,
    currency: DOMAIN_CONFIG.currency
  });

  private readonly pendingRequestId = makeRequestId();

  constructor() {
    this.addressRepo.listAddresses().subscribe({
      next: list => {
        this.addresses.set(list);
        const preferred = list.find(a => a.isDefault) ?? list[0] ?? null;
        this.selectedAddress.set(preferred);
      },
      error: err => this.toast.show(err?.message || 'دریافت نشانی‌های ذخیره‌شده انجام نشد.')
    });

    this.checkoutRepo.getShippingMethods().subscribe({
      next: methods => {
        this.shippingMethods.set(methods);
        if (methods.length > 0) {
          this.onSelectShipping(methods[0]);
        }
      },
      error: err => this.toast.show(err?.message || 'دریافت روش‌های ارسال انجام نشد.')
    });

    this.checkoutRepo.getPaymentMethods().subscribe({
      next: methods => {
        this.paymentMethods.set(methods);
        if (methods.length > 0) {
          this.selectedPaymentId.set(methods[0].id);
        }
      },
      error: err => this.toast.show(err?.message || 'دریافت روش‌های پرداخت انجام نشد.')
    });

    effect(onCleanup => {
      const items = this.orderItems();
      const shippingId = this.selectedShippingId() ?? undefined;
      const coupon = this.appliedCoupon() || undefined;
      this.quoteReady.set(false);
      if (items.length === 0 || !shippingId) return;
      this.submitError.set('');
      const quote = this.checkoutRepo.calculatePricing(items, shippingId, coupon).subscribe({
        next: next => {
          this.pricing.set(next);
          this.quoteReady.set(true);
          if (coupon && !next.appliedCoupon) {
            this.freeShippingByCoupon.set(false);
          }
        },
        error: err => {
          this.submitError.set(err?.message || 'محاسبه مبلغ سبد خرید انجام نشد.');
        }
      });
      onCleanup(() => quote.unsubscribe());
    });

    if (this.cart.appliedCoupon()) {
      this.checkoutRepo.validateCoupon(this.cart.appliedCoupon(), this.cart.subtotal()).subscribe({
        next: res => {
          this.freeShippingByCoupon.set(res.valid && res.freeShipping);
          this.couponMessage.set(res.message);
          this.couponError.set(!res.valid);
        },
        error: err => {
          this.freeShippingByCoupon.set(false);
          this.couponMessage.set(err?.message || 'بررسی کد تخفیف انجام نشد.');
          this.couponError.set(true);
        }
      });
    }
  }

  goToStep(next: CheckoutStep): void {
    if (next <= this.maxStep()) {
      this.step.set(next);
    }
  }

  advanceTo(next: CheckoutStep): void {
    this.step.set(next);
    if (next > this.maxStep()) {
      this.maxStep.set(next);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onSelectAddress(addr: SavedAddress): void {
    this.selectedAddress.set(addr);
  }

  onAddressesChanged(list: SavedAddress[]): void {
    this.addresses.set(list);
    const currentId = this.selectedAddress()?.id;
    if (!currentId || !list.some(a => a.id === currentId)) {
      this.selectedAddress.set(list.find(a => a.isDefault) ?? list[0] ?? null);
    }
  }

  onSelectShipping(method: ShippingMethod): void {
    this.selectedShippingId.set(method.id);
    if (method.availableTimeSlots.length > 0) {
      if (!method.availableTimeSlots.includes(this.timeSlot())) {
        this.timeSlot.set(method.availableTimeSlots[0]);
      }
    } else {
      this.timeSlot.set('');
    }
  }

  onApplyCoupon(code: string): void {
    this.checkoutRepo.validateCoupon(code, this.cart.subtotal()).subscribe({
      next: res => {
        this.couponMessage.set(res.message);
        this.couponError.set(!res.valid);
        if (res.valid) {
          this.cart.setCoupon(res.code);
          this.freeShippingByCoupon.set(res.freeShipping);
          this.toast.show('کد تخفیف با موفقیت اعمال شد.');
        } else {
          this.freeShippingByCoupon.set(false);
        }
      },
      error: err => {
        this.freeShippingByCoupon.set(false);
        this.couponError.set(true);
        this.couponMessage.set(err?.message || 'بررسی کد تخفیف انجام نشد.');
      }
    });
  }

  onRemoveCoupon(): void {
    this.cart.setCoupon('');
    this.freeShippingByCoupon.set(false);
    this.couponMessage.set('');
    this.couponError.set(false);
  }

  readonly quoteReady = signal(false);

  submitOrder(): void {
    if (!this.quoteReady()) return;
    const address = this.selectedAddress();
    const shippingMethodId = this.selectedShippingId();
    const paymentMethodId = this.selectedPaymentId();
    if (!address || !shippingMethodId || !paymentMethodId || !this.acceptedTerms() || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.submitError.set('');

    const activeShipping = this.shippingMethods().find(m => m.id === shippingMethodId);

    this.checkoutRepo
      .submitOrder({
        requestId: this.pendingRequestId,
        items: this.orderItems(),
        address,
        shippingMethodId,
        requestedDeliveryDate: activeShipping?.requiresDateSlot ? this.deliveryDate() : undefined,
        timeSlot: activeShipping?.requiresDateSlot ? this.timeSlot() : undefined,
        paymentMethodId,
        couponCode: this.pricing().appliedCoupon,
        note: this.orderNote().trim() || undefined
      })
      .subscribe({
        next: order => {
          this.cart.clear();
          this.submitting.set(false);
          this.toast.show(`سفارش ${order.orderCode} ثبت شد.`);
          this.router.navigate(['/site', this.activeSlug(), 'checkout', 'result'], {
            queryParams: { order: order.orderCode }
          });
        },
        error: err => {
          this.submitting.set(false);
          this.submitError.set(err?.message || 'ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید.');
        }
      });
  }
}
