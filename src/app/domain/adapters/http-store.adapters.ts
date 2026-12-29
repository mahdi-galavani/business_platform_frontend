import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MonoTypeOperatorFunction, Observable, catchError, map, of, throwError } from 'rxjs';
import { errorMessage } from '../../core/api';
import { API_ENDPOINTS } from '../api/endpoints';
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
import { COURSE_CATEGORIES, PRODUCT_CATEGORIES } from '../seed/fandogh.seed';

/**
 * Production HTTP adapters wired to `API_ENDPOINTS`.
 * Enable by setting `DOMAIN_CONFIG.useBackendApi = true` in `src/app/domain/config.ts`.
 * Full API contract & DTO spec lives in `/docs/BACKEND_API_SPEC.md`.
 */

/** Converts Angular HttpErrorResponse (ProblemDetail or storefront `{code,message}`) into a readable Error. */
function friendlyErrors<T>(): MonoTypeOperatorFunction<T> {
  return catchError(err => throwError(() => new Error(errorMessage(err))));
}

function toAddressInput(address: Omit<SavedAddress, 'id'> & { id?: string }) {
  return {
    id: address.id,
    label: address.label,
    recipientName: address.recipientName,
    phone: address.phone,
    province: address.province,
    city: address.city,
    streetAddress: address.streetAddress,
    postalCode: address.postalCode,
    note: address.note,
    isDefault: Boolean(address.isDefault)
  };
}

function toOrderItemInputs(items: OrderItem[]) {
  return items.map(item => ({
    productId: item.productId,
    variant: item.variant,
    quantity: item.quantity
  }));
}

@Injectable({ providedIn: 'root' })
export class HttpStorefrontAdapter implements StorefrontRepository {
  private readonly http = inject(HttpClient);

  getProducts(slug: string): Observable<FandoghProduct[]> {
    return this.http.get<FandoghProduct[]>(API_ENDPOINTS.products(slug)).pipe(friendlyErrors());
  }

  getProductCategories(slug: string): Observable<readonly string[]> {
    return this.getProducts(slug).pipe(
      map(list => Array.from(new Set(list.map(p => p.category).filter(Boolean)))),
      catchError(() => of(PRODUCT_CATEGORIES))
    );
  }

  getProductReviews(slug: string, productId: string): Observable<ProductReview[]> {
    return this.http
      .get<ProductReview[]>(API_ENDPOINTS.productReviews(slug, productId))
      .pipe(friendlyErrors());
  }

  addProductReview(
    slug: string,
    productId: string,
    review: Omit<ProductReview, 'id' | 'productId' | 'createdAt' | 'verifiedPurchase'>
  ): Observable<ProductReview> {
    return this.http
      .post<ProductReview>(API_ENDPOINTS.productReviews(slug, productId), review)
      .pipe(friendlyErrors());
  }

  getCourses(slug: string): Observable<FandoghCourse[]> {
    return this.http.get<FandoghCourse[]>(API_ENDPOINTS.courses(slug)).pipe(friendlyErrors());
  }

  getCourseCategories(slug: string): Observable<readonly string[]> {
    return this.getCourses(slug).pipe(
      map(list => Array.from(new Set(list.map(c => c.category).filter(Boolean)))),
      catchError(() => of(COURSE_CATEGORIES))
    );
  }

  getArticles(slug: string): Observable<EditorialArticle[]> {
    return this.http.get<EditorialArticle[]>(API_ENDPOINTS.articles(slug)).pipe(friendlyErrors());
  }

  getTestimonials(slug: string): Observable<TestimonialItem[]> {
    return this.http.get<TestimonialItem[]>(API_ENDPOINTS.testimonials(slug)).pipe(friendlyErrors());
  }
}

@Injectable({ providedIn: 'root' })
export class HttpAddressAdapter implements AddressRepository {
  private readonly http = inject(HttpClient);

  listAddresses(): Observable<SavedAddress[]> {
    return this.http.get<SavedAddress[]>(API_ENDPOINTS.addresses()).pipe(friendlyErrors());
  }

  saveAddress(address: Omit<SavedAddress, 'id'> & { id?: string }): Observable<SavedAddress> {
    const body = toAddressInput(address);
    return (
      address.id
        ? this.http.put<SavedAddress>(API_ENDPOINTS.addressById(address.id), body)
        : this.http.post<SavedAddress>(API_ENDPOINTS.addresses(), body)
    ).pipe(friendlyErrors());
  }

  deleteAddress(id: string): Observable<void> {
    return this.http.delete<void>(API_ENDPOINTS.addressById(id)).pipe(friendlyErrors());
  }
}

@Injectable({ providedIn: 'root' })
export class HttpCheckoutAdapter implements CheckoutRepository {
  private readonly http = inject(HttpClient);

  getShippingMethods(): Observable<ShippingMethod[]> {
    return this.http.get<ShippingMethod[]>(API_ENDPOINTS.shippingMethods()).pipe(friendlyErrors());
  }

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(API_ENDPOINTS.paymentMethods()).pipe(friendlyErrors());
  }

  validateCoupon(code: string, subtotal: number): Observable<CouponValidationResult> {
    return this.http
      .post<CouponValidationResult>(API_ENDPOINTS.validateCoupon(), { code, subtotal })
      .pipe(friendlyErrors());
  }

  calculatePricing(
    items: OrderItem[],
    shippingMethodId?: string,
    couponCode?: string
  ): Observable<PricingBreakdown> {
    return this.http
      .post<PricingBreakdown>(API_ENDPOINTS.checkoutQuote(), {
        items: toOrderItemInputs(items),
        shippingMethodId,
        couponCode
      })
      .pipe(friendlyErrors());
  }

  submitOrder(payload: CheckoutSubmission): Observable<Order> {
    const body = {
      requestId: payload.requestId,
      items: toOrderItemInputs(payload.items),
      address: toAddressInput(payload.address),
      shippingMethodId: payload.shippingMethodId,
      requestedDeliveryDate: payload.requestedDeliveryDate || null,
      timeSlot: payload.timeSlot || null,
      paymentMethodId: payload.paymentMethodId,
      couponCode: payload.couponCode || null,
      note: payload.note || null
    };
    return this.http
      .post<Order>(API_ENDPOINTS.checkoutSubmit(), body, {
        headers: { 'Idempotency-Key': payload.requestId }
      })
      .pipe(friendlyErrors());
  }

  initiatePayment(orderCode: string): Observable<PaymentInitiation> {
    return this.http
      .post<PaymentInitiation>(API_ENDPOINTS.paymentInitiate(orderCode), {})
      .pipe(friendlyErrors());
  }

  verifyPayment(input: PaymentVerificationInput): Observable<Order> {
    if (input.outcome === 'AWAITING_VERIFICATION') {
      return this.http
        .post<Order>(API_ENDPOINTS.paymentBankProof(input.orderCode), {
          bankTrackingCode: input.bankTrackingCode
        })
        .pipe(friendlyErrors());
    }
    return this.http
      .post<Order>(API_ENDPOINTS.paymentVerify(), {
        orderCode: input.orderCode,
        outcome: input.outcome,
        bankTrackingCode: input.bankTrackingCode
      })
      .pipe(friendlyErrors());
  }
}

@Injectable({ providedIn: 'root' })
export class HttpOrderAdapter implements OrderRepository {
  private readonly http = inject(HttpClient);

  listOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(API_ENDPOINTS.orders()).pipe(friendlyErrors());
  }

  getOrderByCode(orderCode: string): Observable<Order | null> {
    return this.http.get<Order>(API_ENDPOINTS.orderByCode(orderCode)).pipe(
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 404) {
          return of(null);
        }
        return throwError(() => new Error(errorMessage(err)));
      })
    );
  }

  cancelOrder(orderCode: string, reason: string): Observable<Order> {
    return this.http
      .post<Order>(API_ENDPOINTS.orderCancel(orderCode), { reason })
      .pipe(friendlyErrors());
  }

  submitReturnRequest(
    orderCode: string,
    reason: string,
    description: string
  ): Observable<{ order: Order; returnRequest: ReturnRequest }> {
    return this.http
      .post<{ order: Order; returnRequest: ReturnRequest }>(
        API_ENDPOINTS.orderReturn(orderCode),
        { reason, description }
      )
      .pipe(friendlyErrors());
  }
}
