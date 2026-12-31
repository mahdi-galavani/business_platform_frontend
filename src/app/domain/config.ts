export const DOMAIN_CONFIG = {
  apiBaseUrl: '/api/v1',
  defaultSiteSlug: 'fandoq',
  currency: 'IRT' as const,
  vatRate: 0.1,
  freeShippingThreshold: 1_800_000
} as const;
