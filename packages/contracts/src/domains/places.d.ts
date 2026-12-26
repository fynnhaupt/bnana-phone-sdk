import type { Action, Empty, Place, Time } from '../basics.js';

export interface SavedPlace extends Place {
  /** The place of `world` it was saved from. */
  placeId?: string;
  addedAt: Time;
  /** The number of who sent it. Left out for a spot the player saved. */
  from?: string;
}

export interface PlacesDomain {
  /** At most three received ones, the newest of each person. */
  snapshot: { places: SavedPlace[] };
  actions: {
    save: Action<{ place: SavedPlace }, Empty, 'full'>;
    rename: Action<{ id: string; name: string }>;
    remove: Action<{ id: string }>;
  };
  events: Empty;
}
