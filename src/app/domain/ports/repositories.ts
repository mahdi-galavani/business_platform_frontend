import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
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

export interface StorefrontRepository {
  getProducts(slug: string): Observable<FandoghProduct[]>;
  getProductCategories(slug: string): Observable<readonly string[]>;
  getProductReviews(slug: string, productId: string): Observable<ProductReview[]>;
  addProductReview(
    slug: string,
    productId: string,
    review: Omit<ProductReview, 'id' | 'productId' | 'createdAt' | 'verifiedPurchase'>
  ): Observable<ProductReview>;
  getCourses(slug: string): Observable<FandoghCourse[]>;
  getCourseCategories(slug: string): Observable<readonly string[]>;
  getArticles(slug: string): Observable<EditorialArticle[]>;
  getTestimonials(slug: string): Observable<TestimonialItem[]>;
}

export interface CheckoutRepository {
  getShippingMethods(): Observable<ShippingMethod[]>;
  getPaymentMethods(): Observable<PaymentMethod[]>;
  validateCoupon(code: string, subtotal: number): Observable<CouponValidationResult>;
  calculatePricing(
    items: OrderItem[],
    shippingMethodId?: string,
    couponCode?: string
  ): Observable<PricingBreakdown>;
  submitOrder(payload: CheckoutSubmission): Observable<Order>;
  initiatePayment(orderCode: string): Observable<PaymentInitiation>;
  verifyPayment(input: PaymentVerificationInput): Observable<Order>;
}

export interface OrderRepository {
  listOrders(): Observable<Order[]>;
  getOrderByCode(orderCode: string): Observable<Order | null>;
  cancelOrder(orderCode: string, reason: string): Observable<Order>;
  submitReturnRequest(
    orderCode: string,
    reason: string,
    description: string
  ): Observable<{ order: Order; returnRequest: ReturnRequest }>;
}

export interface AddressRepository {
  listAddresses(): Observable<SavedAddress[]>;
  saveAddress(address: Omit<SavedAddress, 'id'> & { id?: string }): Observable<SavedAddress>;
  deleteAddress(id: string): Observable<void>;
}

export const STOREFRONT_REPOSITORY = new InjectionToken<StorefrontRepository>('STOREFRONT_REPOSITORY');
export const CHECKOUT_REPOSITORY = new InjectionToken<CheckoutRepository>('CHECKOUT_REPOSITORY');
export const ORDER_REPOSITORY = new InjectionToken<OrderRepository>('ORDER_REPOSITORY');
export const ADDRESS_REPOSITORY = new InjectionToken<AddressRepository>('ADDRESS_REPOSITORY');
