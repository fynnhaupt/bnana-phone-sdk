import type { Action, Empty, Time } from '../basics.js';

export interface Contact {
  id: string;
  /** At most 30 characters. */
  name: string;
  number: string;
  /** At most 300 characters. Never shown to anybody else. */
  note: string;
  isFavorite: boolean;
  photoId?: string;
}

export interface MyCard {
  /** At most 30 characters. What the player calls themselves, at first the name in `identity`. */
  name: string;
  /** At most 40 characters. */
  about: string;
  photoId?: string;
}

export interface ReceivedCard {
  id: string;
  name: string;
  number: string;
  receivedAt: Time;
}

export interface ContactsDomain {
  snapshot: { myCard: MyCard; contacts: Contact[]; receivedCards: ReceivedCard[] };
  actions: {
    saveMyCard: Action<{ myCard: MyCard }>;
    /** To everyone near, whom the data resource gets from `getNearbyPlayers`. */
    shareMyCard: Action<Empty, { count: number }>;
    /** Adds it, or changes the one with this id. */
    saveContact: Action<{ contact: Contact }, Empty, 'number-taken' | 'full'>;
    deleteContact: Action<{ id: string }>;
    dismissCard: Action<{ id: string }>;
  };
  events: { cardReceived: { card: ReceivedCard } };
}
