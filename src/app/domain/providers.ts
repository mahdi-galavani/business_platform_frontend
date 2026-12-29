import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  HttpAddressAdapter,
  HttpCheckoutAdapter,
  HttpOrderAdapter,
  HttpStorefrontAdapter
} from './adapters/http-store.adapters';
import {
  LocalAddressAdapter,
  LocalCheckoutAdapter,
  LocalOrderAdapter,
  LocalStorefrontAdapter
} from './adapters/local-store.adapters';
import { DOMAIN_CONFIG } from './config';
import {
  ADDRESS_REPOSITORY,
  CHECKOUT_REPOSITORY,
  ORDER_REPOSITORY,
  STOREFRONT_REPOSITORY
} from './ports/repositories';

/**
 * Registers repository implementations based on `DOMAIN_CONFIG.useBackendApi`.
 * Switch that single boolean flag to move the entire storefront to the real REST backend.
 */
export function provideDomainRepositories(): EnvironmentProviders {
  const useHttp = DOMAIN_CONFIG.useBackendApi;
  return makeEnvironmentProviders([
    {
      provide: STOREFRONT_REPOSITORY,
      useExisting: useHttp ? HttpStorefrontAdapter : LocalStorefrontAdapter
    },
    {
      provide: ADDRESS_REPOSITORY,
      useExisting: useHttp ? HttpAddressAdapter : LocalAddressAdapter
    },
    {
      provide: CHECKOUT_REPOSITORY,
      useExisting: useHttp ? HttpCheckoutAdapter : LocalCheckoutAdapter
    },
    {
      provide: ORDER_REPOSITORY,
      useExisting: useHttp ? HttpOrderAdapter : LocalOrderAdapter
    }
  ]);
}
