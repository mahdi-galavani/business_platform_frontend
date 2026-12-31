import { DOMAIN_CONFIG } from '../config';

const BASE = DOMAIN_CONFIG.apiBaseUrl;

/**
 * Single source of truth for backend REST endpoints.
 * Any backend migration only needs to adjust paths here or in `http-store.adapters.ts`.
 */
export const API_ENDPOINTS = {
  publicSite: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}`,
  publicPages: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}/pages`,
  publicPage: (slug: string, page: string) =>
    `${BASE}/public/${encodeURIComponent(slug)}/pages/${encodeURIComponent(page)}`,

  products: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}/products`,
  productById: (slug: string, id: string) =>
    `${BASE}/public/${encodeURIComponent(slug)}/products/${encodeURIComponent(id)}`,
  productReviews: (slug: string, id: string) =>
    `${BASE}/public/${encodeURIComponent(slug)}/products/${encodeURIComponent(id)}/reviews`,

  courses: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}/courses`,
  courseById: (slug: string, id: string) =>
    `${BASE}/public/${encodeURIComponent(slug)}/courses/${encodeURIComponent(id)}`,

  articles: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}/articles`,
  testimonials: (slug: string) => `${BASE}/public/${encodeURIComponent(slug)}/testimonials`,

  shippingMethods: () => `${BASE}/tenant/portal/shipping/methods`,
  paymentMethods: () => `${BASE}/tenant/portal/payments/methods`,
  validateCoupon: () => `${BASE}/tenant/portal/shop/coupons/validate`,

  addresses: () => `${BASE}/tenant/portal/account/addresses`,
  addressById: (id: string) => `${BASE}/tenant/portal/account/addresses/${encodeURIComponent(id)}`,

  cart: () => `${BASE}/tenant/portal/shop/cart`,
  cartItem: (productId: string) =>
    `${BASE}/tenant/portal/shop/cart/${encodeURIComponent(productId)}`,
  checkoutQuote: () => `${BASE}/tenant/portal/shop/checkout/quote`,
  checkoutSubmit: () => `${BASE}/tenant/portal/shop/checkout`,

  orders: () => `${BASE}/tenant/portal/shop/orders`,
  orderByCode: (orderCode: string) =>
    `${BASE}/tenant/portal/shop/orders/${encodeURIComponent(orderCode)}`,
  orderTrackPublic: (orderCode: string) =>
    `${BASE}/public/orders/track/${encodeURIComponent(orderCode)}`,
  orderCancel: (orderCode: string) =>
    `${BASE}/tenant/portal/shop/orders/${encodeURIComponent(orderCode)}/cancel`,
  orderReturn: (orderCode: string) =>
    `${BASE}/tenant/portal/shop/orders/${encodeURIComponent(orderCode)}/returns`,

  paymentInitiate: (orderCode: string) =>
    `${BASE}/tenant/portal/payments/${encodeURIComponent(orderCode)}/initiate`,
  paymentVerify: () => `${BASE}/tenant/portal/payments/verify`,
  paymentBankProof: (orderCode: string) =>
    `${BASE}/tenant/portal/payments/${encodeURIComponent(orderCode)}/bank-receipt`
} as const;
