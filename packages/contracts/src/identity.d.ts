export interface Identity {
  /** Stays the same for good. */
  characterId: string;
  number: string;
  name: string;
}

export interface IdentityProvider {
  contract: 1;
  /** Nothing while no character is chosen, or if it has no phone. */
  load: (this: void, source: number) => Identity | undefined;
  /** Also finds characters who aren't on the server. */
  findByNumber: (this: void, number: string) => string | undefined;
}
