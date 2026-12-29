import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { API_ENDPOINTS } from '../api/endpoints';
import {
  CheckoutSubmission,
  CouponValidationResult,
  EditorialArticle,
  FandoghCourse,
  FandoghProduct,
  Order,
  OrderItem,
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
@Injectable({ providedIn: 'root' })
export class HttpStorefrontAdapter implements StorefrontRepository {
  private readonly http = inject(HttpClient);

  getProducts(slug: string): Observable<FandoghProduct[]> {
    return this.http.get<FandoghProduct[]>(API_ENDPOINTS.products(slug));
  }

  getProductCategories(): Observable<readonly string[]> {
    return of(PRODUCT_CATEGORIES);
  }

  getProductReviews(slug: string, productId: string): Observable<ProductReview[]> {
    return this.http.get<ProductReview[]>(API_ENDPOINTS.productReviews(slug, productId));
  }

  addProductReview(
    slug: string,
    productId: string,
    review: Omit<ProductReview, 'id' | 'productId' | 'createdAt' | 'verifiedPurchase'>
  ): Observable<ProductReview> {
    return this.http.post<ProductReview>(API_ENDPOINTS.productReviews(slug, productId), review);
  }

  getCourses(slug: string): Observable<FandoghCourse[]> {
    return this.http.get<FandoghCourse[]>(API_ENDPOINTS.courses(slug));
  }

  getCourseCategories(): Observable<readonly string[]> {
    return of(COURSE_CATEGORIES);
  }

  getArticles(slug: string): Observable<EditorialArticle[]> {
    return this.http.get<EditorialArticle[]>(API_ENDPOINTS.articles(slug));
  }

  getTestimonials(slug: string): Observable<TestimonialItem[]> {
    return this.http.get<TestimonialItem[]>(API_ENDPOINTS.testimonials(slug));
  }
}

@Injectable({ providedIn: 'root' })
export class HttpAddressAdapter implements AddressRepository {
  private readonly http = inject(HttpClient);

  listAddresses(): Observable<SavedAddress[]> {
    return this.http.get<SavedAddress[]>(API_ENDPOINTS.addresses());
  }

  saveAddress(address: Omit<SavedAddress, 'id'> & { id?: string }): Observable<SavedAddress> {
    return address.id
      ? this.http.put<SavedAddress>(API_ENDPOINTS.addressById(address.id), address)
      : this.http.post<SavedAddress>(API_ENDPOINTS.addresses(), address);
  }

  deleteAddress(id: string): Observable<void> {
    return this.http.delete<void>(API_ENDPOINTS.addressById(id));
  }
}

@Injectable({ providedIn: 'root' })
export class HttpCheckoutAdapter implements CheckoutRepository {
  private readonly http = inject(HttpClient);

  getShippingMethods(): Observable<ShippingMethod[]> {
    return this.http.get<ShippingMethod[]>(API_ENDPOINTS.shippingMethods());
  }

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(API_ENDPOINTS.paymentMethods());
  }

  validateCoupon(code: string, subtotal: number): Observable<CouponValidationResult> {
    return this.http.post<CouponValidationResult>(API_ENDPOINTS.validateCoupon(), { code, subtotal });
  }

  calculatePricing(
    items: OrderItem[],
    shippingMethodId?: string,
    couponCode?: string
  ): Observable<PricingBreakdown> {
    return this.http.post<PricingBreakdown>(API_ENDPOINTS.checkoutQuote(), {
      items,
      shippingMethodId,
      couponCode
    });
  }

  submitOrder(payload: CheckoutSubmission): Observable<Order> {
    return this.http.post<Order>(API_ENDPOINTS.checkoutSubmit(), payload);
  }

  verifyPayment(input: PaymentVerificationInput): Observable<Order> {
    if (input.outcome === 'AWAITING_VERIFICATION') {
      return this.http.post<Order>(API_ENDPOINTS.paymentBankProof(input.orderCode), {
        bankTrackingCode: input.bankTrackingCode
      });
    }
    return this.http.post<Order>(API_ENDPOINTS.paymentVerify(), input);
  }
}

@Injectable({ providedIn: 'root' })
export class HttpOrderAdapter implements OrderRepository {
  private readonly http = inject(HttpClient);

  listOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(API_ENDPOINTS.orders());
  }

  getOrderByCode(orderCode: string): Observable<Order | null> {
    return this.http
      .get<Order>(API_ENDPOINTS.orderTrackPublic(orderCode))
      .pipe(catchError(() => of(null)));
  }

  cancelOrder(orderCode: string, reason: string): Observable<Order> {
    return this.http.post<Order>(API_ENDPOINTS.orderCancel(orderCode), { reason });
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
      .pipe(map(res => res));
  }
}
