import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { DOMAIN_CONFIG } from '../config';
import {
  CheckoutSubmission,
  CouponValidationResult,
  EditorialArticle,
  FandoghCourse,
  FandoghProduct,
  Order,
  OrderItem,
  PaymentInitiation,
  PaymentMethod,
  PaymentVerificationInput,
  PricingBreakdown,
  ProductReview,
  ReturnRequest,
  SavedAddress,
  ShippingMethod,
  TestimonialItem
} from '../models/commerce.models';
import {
  AddressRepository,
  CheckoutRepository,
  OrderRepository,
  StorefrontRepository
} from '../ports/repositories';
import {
  COURSE_CATEGORIES,
  PRODUCT_CATEGORIES,
  SEED_ADDRESSES,
  SEED_ARTICLES,
  SEED_COUPONS,
  SEED_COURSES,
  SEED_ORDERS,
  SEED_PAYMENT_METHODS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SHIPPING_METHODS,
  SEED_TESTIMONIALS
} from '../seed/fandogh.seed';

const STORAGE_KEYS = {
  addresses: 'fandogh.local.addresses.v1',
  orders: 'fandogh.local.orders.v1',
  reviews: 'fandogh.local.reviews.v1'
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore storage quota errors
  }
}

function evaluateCoupon(codeRaw: string | undefined, subtotal: number): CouponValidationResult {
  const code = (codeRaw ?? '').trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discountAmount: 0, freeShipping: false, message: 'کد تخفیفی وارد نشده است.' };
  }
  const coupon = SEED_COUPONS.find(c => c.code === code);
  if (!coupon) {
    return { valid: false, code, discountAmount: 0, freeShipping: false, message: 'کد تخفیف معتبر نیست یا منقضی شده است.' };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      freeShipping: false,
      message: `حداقل مبلغ خرید برای این کد ${coupon.minSubtotal.toLocaleString('fa-IR')} تومان است.`
    };
  }
  if (coupon.type === 'free_shipping') {
    return { valid: true, code, discountAmount: 0, freeShipping: true, message: coupon.title };
  }
  if (coupon.type === 'fixed') {
    return {
      valid: true,
      code,
      discountAmount: Math.min(coupon.value, subtotal),
      freeShipping: false,
      message: coupon.title
    };
  }
  const computed = Math.round((subtotal * coupon.value) / 100);
  const capped = coupon.maxDiscount ? Math.min(computed, coupon.maxDiscount) : computed;
  return { valid: true, code, discountAmount: capped, freeShipping: false, message: coupon.title };
}

function computePricing(
  items: OrderItem[],
  shippingMethod?: ShippingMethod,
  couponCode?: string
): PricingBreakdown {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const productSavings = items.reduce((sum, item) => {
    if (!item.oldPrice || item.oldPrice <= item.unitPrice) return sum;
    return sum + (item.oldPrice - item.unitPrice) * item.quantity;
  }, 0);

  const coupon = couponCode ? evaluateCoupon(couponCode, subtotal) : null;
  const couponDiscount = coupon?.valid ? coupon.discountAmount : 0;

  let shippingFee = 0;
  if (items.length > 0 && shippingMethod) {
    const waivedByThreshold =
      shippingMethod.freeOver !== undefined && subtotal >= shippingMethod.freeOver;
    shippingFee = waivedByThreshold || coupon?.freeShipping ? 0 : shippingMethod.baseFee;
  }

  const taxableBase = Math.max(0, subtotal - couponDiscount);
  const taxAmount = Math.round(taxableBase * DOMAIN_CONFIG.vatRate);
  const total = Math.max(0, taxableBase + shippingFee + taxAmount);

  return {
    subtotal,
    productSavings,
    couponDiscount,
    shippingFee,
    taxAmount,
    total,
    currency: DOMAIN_CONFIG.currency,
    appliedCoupon: coupon?.valid ? coupon.code : undefined
  };
}

function generateOrderCode(): string {
  const seq = Math.floor(1000 + Math.random() * 8999);
  return `FDG-1405-${seq}`;
}

@Injectable({ providedIn: 'root' })
export class LocalStorefrontAdapter implements StorefrontRepository {
  getProducts(_slug: string): Observable<FandoghProduct[]> {
    return of(SEED_PRODUCTS);
  }

  getProductCategories(_slug: string): Observable<readonly string[]> {
    return of(PRODUCT_CATEGORIES);
  }

  getProductReviews(_slug: string, productId: string): Observable<ProductReview[]> {
    const all = readStorage<ProductReview[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    return of(all.filter(r => r.productId === productId));
  }

  addProductReview(
    _slug: string,
    productId: string,
    review: Omit<ProductReview, 'id' | 'productId' | 'createdAt' | 'verifiedPurchase'>
  ): Observable<ProductReview> {
    const all = readStorage<ProductReview[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const created: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      authorName: review.authorName.trim(),
      rating: review.rating,
      comment: review.comment.trim(),
      createdAt: new Date().toISOString(),
      verifiedPurchase: false
    };
    writeStorage(STORAGE_KEYS.reviews, [created, ...all]);
    return of(created).pipe(delay(120));
  }

  getCourses(_slug: string): Observable<FandoghCourse[]> {
    return of(SEED_COURSES);
  }

  getCourseCategories(_slug: string): Observable<readonly string[]> {
    return of(COURSE_CATEGORIES);
  }

  getArticles(_slug: string): Observable<EditorialArticle[]> {
    return of(SEED_ARTICLES);
  }

  getTestimonials(_slug: string): Observable<TestimonialItem[]> {
    return of(SEED_TESTIMONIALS);
  }
}

@Injectable({ providedIn: 'root' })
export class LocalAddressAdapter implements AddressRepository {
  listAddresses(): Observable<SavedAddress[]> {
    return of(readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, SEED_ADDRESSES));
  }

  saveAddress(address: Omit<SavedAddress, 'id'> & { id?: string }): Observable<SavedAddress> {
    const current = readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, SEED_ADDRESSES);
    const saved: SavedAddress = {
      ...address,
      id: address.id ?? `addr-${Date.now()}`
    };
    let next = address.id
      ? current.map(a => (a.id === address.id ? saved : a))
      : [saved, ...current];
    if (saved.isDefault) {
      next = next.map(a => ({ ...a, isDefault: a.id === saved.id }));
    }
    writeStorage(STORAGE_KEYS.addresses, next);
    return of(saved).pipe(delay(100));
  }

  deleteAddress(id: string): Observable<void> {
    const current = readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, SEED_ADDRESSES);
    writeStorage(STORAGE_KEYS.addresses, current.filter(a => a.id !== id));
    return of(undefined);
  }
}

@Injectable({ providedIn: 'root' })
export class LocalCheckoutAdapter implements CheckoutRepository {
  getShippingMethods(): Observable<ShippingMethod[]> {
    return of(SEED_SHIPPING_METHODS);
  }

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return of(SEED_PAYMENT_METHODS);
  }

  validateCoupon(code: string, subtotal: number): Observable<CouponValidationResult> {
    return of(evaluateCoupon(code, subtotal)).pipe(delay(150));
  }

  calculatePricing(
    items: OrderItem[],
    shippingMethodId?: string,
    couponCode?: string
  ): Observable<PricingBreakdown> {
    const shipping = SEED_SHIPPING_METHODS.find(s => s.id === shippingMethodId);
    return of(computePricing(items, shipping, couponCode));
  }

  submitOrder(payload: CheckoutSubmission): Observable<Order> {
    const shippingMethod = SEED_SHIPPING_METHODS.find(s => s.id === payload.shippingMethodId);
    const paymentMethod = SEED_PAYMENT_METHODS.find(p => p.id === payload.paymentMethodId);
    if (!shippingMethod || !paymentMethod) {
      return throwError(() => new Error('روش ارسال یا پرداخت معتبر نیست.'));
    }

    const pricing = computePricing(payload.items, shippingMethod, payload.couponCode);
    const now = new Date().toISOString();
    const orderCode = generateOrderCode();
    const isCod = paymentMethod.code === 'cod';

    const order: Order = {
      id: payload.requestId || `ord-${Date.now()}`,
      orderCode,
      status: isCod ? 'PREPARING' : 'PENDING_PAYMENT',
      createdAt: now,
      updatedAt: now,
      items: payload.items,
      address: payload.address,
      shipping: {
        methodId: shippingMethod.id,
        methodCode: shippingMethod.code,
        methodTitle: shippingMethod.title,
        fee: pricing.shippingFee,
        requestedDate: payload.requestedDeliveryDate,
        timeSlot: payload.timeSlot,
        carrierName: shippingMethod.title
      },
      payment: {
        methodCode: paymentMethod.code,
        methodTitle: paymentMethod.title,
        status: isCod ? 'PENDING' : 'PENDING',
        amount: pricing.total
      },
      pricing,
      note: payload.note,
      timeline: [
        {
          id: `ev-${Date.now()}`,
          status: isCod ? 'PREPARING' : 'PENDING_PAYMENT',
          title: 'ثبت سفارش',
          description: isCod
            ? 'سفارش با روش پرداخت در محل ثبت و برای آماده‌سازی ارسال شد.'
            : 'سفارش ثبت شد و منتظر تکمیل فرایند پرداخت است.',
          occurredAt: now
        }
      ]
    };

    const existing = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    writeStorage(STORAGE_KEYS.orders, [order, ...existing]);
    return of(order).pipe(delay(220));
  }

  initiatePayment(orderCode: string): Observable<PaymentInitiation> {
    const existing = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const order = existing.find(o => o.orderCode === orderCode);
    if (!order) {
      return throwError(() => new Error('سفارش مورد نظر پیدا نشد.'));
    }
    if (order.status !== 'PENDING_PAYMENT') {
      return throwError(() => new Error('این سفارش در وضعیت فعلی قابل پرداخت نیست.'));
    }
    const initiation: PaymentInitiation = {
      orderCode,
      authority: `SIM-${Date.now()}`,
      paymentUrl: '',
      amount: order.pricing.total,
      currency: order.pricing.currency,
      simulated: true
    };
    return of(initiation).pipe(delay(80));
  }

  verifyPayment(input: PaymentVerificationInput): Observable<Order> {
    const existing = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const idx = existing.findIndex(o => o.orderCode === input.orderCode);
    if (idx < 0) {
      return throwError(() => new Error('سفارش مورد نظر پیدا نشد.'));
    }

    const order = existing[idx];
    const now = new Date().toISOString();
    let updated: Order;

    if (input.outcome === 'PAID') {
      const ref = `SHP-${Math.floor(10000000 + Math.random() * 89999999)}`;
      updated = {
        ...order,
        status: 'PAID',
        updatedAt: now,
        payment: {
          ...order.payment,
          status: 'PAID',
          referenceCode: ref,
          paidAt: now
        },
        shipping: {
          ...order.shipping,
          trackingNumber: `FDG-TRK-${Math.floor(100000 + Math.random() * 899999)}`
        },
        timeline: [
          ...order.timeline,
          {
            id: `ev-${Date.now()}`,
            status: 'PAID',
            title: 'پرداخت موفق',
            description: `پرداخت اینترنتی با کد پیگیری ${ref} تأیید شد.`,
            occurredAt: now
          }
        ]
      };
    } else if (input.outcome === 'AWAITING_VERIFICATION') {
      updated = {
        ...order,
        status: 'AWAITING_VERIFICATION',
        updatedAt: now,
        payment: {
          ...order.payment,
          status: 'AWAITING_VERIFICATION',
          bankTrackingCode: input.bankTrackingCode?.trim()
        },
        timeline: [
          ...order.timeline,
          {
            id: `ev-${Date.now()}`,
            status: 'AWAITING_VERIFICATION',
            title: 'ثبت کد پیگیری کارت‌به‌کارت',
            description: `کد پیگیری ${input.bankTrackingCode || '—'} ثبت شد و در صف بررسی حسابداری است.`,
            occurredAt: now
          }
        ]
      };
    } else {
      updated = {
        ...order,
        status: 'PENDING_PAYMENT',
        updatedAt: now,
        payment: {
          ...order.payment,
          status: 'FAILED'
        },
        timeline: [
          ...order.timeline,
          {
            id: `ev-${Date.now()}`,
            status: 'PENDING_PAYMENT',
            title: 'تراکنش ناموفق',
            description: 'پرداخت تکمیل نشد؛ می‌توانید دوباره برای پرداخت اقدام کنید.',
            occurredAt: now
          }
        ]
      };
    }

    const next = [...existing];
    next[idx] = updated;
    writeStorage(STORAGE_KEYS.orders, next);
    return of(updated).pipe(delay(200));
  }
}

@Injectable({ providedIn: 'root' })
export class LocalOrderAdapter implements OrderRepository {
  listOrders(): Observable<Order[]> {
    return of(readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS));
  }

  getOrderByCode(orderCode: string): Observable<Order | null> {
    const normalized = orderCode.trim().toUpperCase();
    const list = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    return of(list.find(o => o.orderCode.toUpperCase() === normalized) ?? null);
  }

  cancelOrder(orderCode: string, reason: string): Observable<Order> {
    const list = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const idx = list.findIndex(o => o.orderCode === orderCode);
    if (idx < 0) return throwError(() => new Error('سفارش پیدا نشد.'));

    const order = list[idx];
    if (!['PENDING_PAYMENT', 'AWAITING_VERIFICATION', 'PAID', 'PREPARING'].includes(order.status)) {
      return throwError(() => new Error('این سفارش در مرحله‌ای است که امکان لغو ندارد.'));
    }

    const now = new Date().toISOString();
    const updated: Order = {
      ...order,
      status: 'CANCELLED',
      updatedAt: now,
      timeline: [
        ...order.timeline,
        {
          id: `ev-${Date.now()}`,
          status: 'CANCELLED',
          title: 'لغو سفارش توسط مشتری',
          description: reason.trim() || 'درخواست لغو ثبت شد.',
          occurredAt: now
        }
      ]
    };

    const next = [...list];
    next[idx] = updated;
    writeStorage(STORAGE_KEYS.orders, next);
    return of(updated).pipe(delay(160));
  }

  submitReturnRequest(
    orderCode: string,
    reason: string,
    description: string
  ): Observable<{ order: Order; returnRequest: ReturnRequest }> {
    const list = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const idx = list.findIndex(o => o.orderCode === orderCode);
    if (idx < 0) return throwError(() => new Error('سفارش پیدا نشد.'));

    const order = list[idx];
    if (order.status !== 'DELIVERED') {
      return throwError(() => new Error('ثبت درخواست مرجوعی فقط برای سفارش‌های تحویل‌شده ممکن است.'));
    }

    const now = new Date().toISOString();
    const returnRequest: ReturnRequest = {
      id: `ret-${Date.now()}`,
      orderCode,
      reason,
      description: description.trim(),
      status: 'SUBMITTED',
      createdAt: now
    };
    const updated: Order = {
      ...order,
      status: 'RETURN_REQUESTED',
      updatedAt: now,
      returnRequest,
      timeline: [
        ...order.timeline,
        {
          id: `ev-${Date.now()}`,
          status: 'RETURN_REQUESTED',
          title: 'ثبت درخواست مرجوعی',
          description: `دلیل: ${reason}`,
          occurredAt: now
        }
      ]
    };

    const next = [...list];
    next[idx] = updated;
    writeStorage(STORAGE_KEYS.orders, next);
    return of({ order: updated, returnRequest }).pipe(delay(180));
  }
}
