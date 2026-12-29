/**
 * Central feature switch for backend integration.
 * When `useBackendApi` is true (default) the storefront/cart/checkout flow is wired to the
 * Java REST backend (`/api/v1`) through the HTTP adapters; set it to false to run the
 * front-end standalone against the in-browser local adapters (seed data in localStorage).
 */
export const DOMAIN_CONFIG = {
  useBackendApi: true,
  apiBaseUrl: '/api/v1',
  defaultSiteSlug: 'fandoq',
  currency: 'IRT' as const,
  vatRate: 0.1,
  freeShippingThreshold: 1_800_000
} as const;
