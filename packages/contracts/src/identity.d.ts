import type { DeviceId } from './devices.js';

export interface Identity {
  /** Stays the same for good. */
  characterId: string;
  /** Belongs to the character and not to a device, so it is there without a phone, too. */
  number: string;
  name: string;
  /**
   * Which devices the character owns. Left out, it is all that the server runs. With an empty list it
   * has none, so nothing opens. After a change call `playerChanged`.
   */
  devices?: DeviceId[];
}

export interface IdentityProvider {
  contract: 1;
  /** Nothing while no character is chosen. One without a device has an empty list in `devices`. */
  load: (this: void, source: number) => Identity | undefined;
  /** Also finds characters who aren't on the server. */
  findByNumber: (this: void, number: string) => string | undefined;
}
