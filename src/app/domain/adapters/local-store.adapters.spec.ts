import { firstValueFrom } from 'rxjs';
import {
  LocalCheckoutAdapter,
  LocalOrderAdapter,
  LocalStorefrontAdapter
} from './local-store.adapters';

describe('Local commerce adapters', () => {
  let checkout: LocalCheckoutAdapter;
  let orders: LocalOrderAdapter;
  let storefront: LocalStorefrontAdapter;

  beforeEach(() => {
    localStorage.clear();
    checkout = new LocalCheckoutAdapter();
    orders = new LocalOrderAdapter();
    storefront = new LocalStorefrontAdapter();
  });

  it('validates coupons accurately against subtotal thresholds', async () => {
    const pct = await firstValueFrom(checkout.validateCoupon('fandogh10', 1_000_000));
    expect(pct.valid).toBe(true);
    expect(pct.code).toBe('FANDOGH10');
    expect(pct.discountAmount).toBe(100_000);

    const low = await firstValueFrom(checkout.validateCoupon('WELCOME150', 500_000));
    expect(low.valid).toBe(false);

    const free = await firstValueFrom(checkout.validateCoupon('FREESHIP', 500_000));
    expect(free.valid).toBe(true);
    expect(free.freeShipping).toBe(true);

    const invalid = await firstValueFrom(checkout.validateCoupon('UNKNOWN', 2_000_000));
    expect(invalid.valid).toBe(false);
  });

  it('computes VAT, coupon discount, and free-shipping threshold correctly', async () => {
    const items = [
      {
        productId: 'p-1',
        name: 'شکلات تلخ',
        category: 'مواد اولیه',
        unitPrice: 1_000_000,
        oldPrice: 1_200_000,
        quantity: 2,
        lineTotal: 2_000_000
      }
    ];
    const methods = await firstValueFrom(checkout.getShippingMethods());
    const paidShip = methods.find(m => m.baseFee > 0)!;

    const pricing = await firstValueFrom(checkout.calculatePricing(items, paidShip.id, 'FANDOGH10'));
    expect(pricing.subtotal).toBe(2_000_000);
    expect(pricing.productSavings).toBe(400_000);
    expect(pricing.couponDiscount).toBe(200_000);
    expect(pricing.shippingFee).toBe(0); // subtotal >= freeOver
    expect(pricing.taxAmount).toBe(180_000); // 10% of 1,800,000
    expect(pricing.total).toBe(1_980_000);
  });

  it('runs complete order lifecycle: submit -> verify payment -> cancel', async () => {
    const shipping = (await firstValueFrom(checkout.getShippingMethods()))[0];
    const payment = (await firstValueFrom(checkout.getPaymentMethods())).find(m => m.code === 'shaparak')!;

    const created = await firstValueFrom(
      checkout.submitOrder({
        requestId: 'req-test-1',
        items: [
          {
            productId: 'p-1',
            name: 'پودر کاکائو هلندی',
            category: 'مواد اولیه',
            unitPrice: 500_000,
            quantity: 1,
            lineTotal: 500_000
          }
        ],
        address: {
          id: 'addr-t',
          label: 'خانه',
          recipientName: 'تست کاربر',
          phone: '09120000000',
          province: 'تهران',
          city: 'تهران',
          streetAddress: 'خیابان آزادی، پلاک ۱',
          postalCode: '1234567890'
        },
        shippingMethodId: shipping.id,
        requestedDeliveryDate: '2026-12-29',
        timeSlot: shipping.availableTimeSlots[0],
        paymentMethodId: payment.id
      })
    );

    expect(created.status).toBe('PENDING_PAYMENT');
    expect(created.orderCode).toMatch(/^FDG-1405-/);

    const paid = await firstValueFrom(
      checkout.verifyPayment({ orderCode: created.orderCode, outcome: 'PAID' })
    );
    expect(paid.status).toBe('PAID');
    expect(paid.payment.referenceCode).toContain('SHP-');
    expect(paid.shipping.trackingNumber).toContain('FDG-TRK-');

    const cancelled = await firstValueFrom(orders.cancelOrder(created.orderCode, 'تغییر سفارش'));
    expect(cancelled.status).toBe('CANCELLED');
    expect(cancelled.timeline.length).toBeGreaterThanOrEqual(3);
  });

  it('persists new product reviews and reads them back', async () => {
    const products = await firstValueFrom(storefront.getProducts('fandoq'));
    const product = products[0];

    const created = await firstValueFrom(
      storefront.addProductReview('fandoq', product.id, {
        authorName: 'آرش',
        rating: 5,
        comment: 'کیفیت عالی و ارسال سریع.'
      })
    );
    expect(created.id).toContain('rev-');

    const list = await firstValueFrom(storefront.getProductReviews('fandoq', product.id));
    expect(list.some(r => r.id === created.id)).toBe(true);
  });
});
