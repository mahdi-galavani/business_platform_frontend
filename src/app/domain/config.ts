/**
 * Central feature switch for backend integration.
 * Set `useBackendApi: true` once the Java / REST backend implements the contracts
 * documented in `/docs/BACKEND_API_SPEC.md`.
 */
export const DOMAIN_CONFIG = {
  useBackendApi: false,
  apiBaseUrl: '/api/v1',
  defaultSiteSlug: 'fandoq',
  currency: 'IRT' as const,
  vatRate: 0.1,
  freeShippingThreshold: 1_800_000
} as const;
