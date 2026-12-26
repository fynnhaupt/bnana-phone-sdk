import type { PhoneNews, Provider } from './core.js';
import type { IdentityProvider } from './identity.js';
import type { PublicExports } from './public.js';

/** What an adapter can provide. */
export type AdapterDomain = 'config' | 'world' | 'bank' | 'vehicles';

export interface AdapterExports extends PublicExports, Pick<PhoneNews, 'push' | 'playerChanged'> {
  /** Returns `false` if it is refused, and prints why. */
  provide<Name extends AdapterDomain>(
    this: void,
    domain: Name,
    provider: Provider<NoInfer<Name>>
  ): boolean;
  provideIdentity(this: void, provider: IdentityProvider): boolean;
}
