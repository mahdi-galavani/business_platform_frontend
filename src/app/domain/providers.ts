import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  HttpAddressAdapter,
  HttpCheckoutAdapter,
  HttpOrderAdapter,
  HttpStorefrontAdapter
} from './adapters/http-store.adapters';

import {
  ADDRESS_REPOSITORY,
  CHECKOUT_REPOSITORY,
  ORDER_REPOSITORY,
  STOREFRONT_REPOSITORY
} from './ports/repositories';

/** Public and account data always come from the tenant API. */
export function provideDomainRepositories(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: STOREFRONT_REPOSITORY,
      useExisting: HttpStorefrontAdapter
    },
    {
      provide: ADDRESS_REPOSITORY,
      useExisting: HttpAddressAdapter
    },
    {
      provide: CHECKOUT_REPOSITORY,
      useExisting: HttpCheckoutAdapter
    },
    {
      provide: ORDER_REPOSITORY,
      useExisting: HttpOrderAdapter
    }
  ]);
}
