import type { Action, Empty, Time } from '../basics.js';

export interface Photo {
  id: string;
  /** URL of the picture, 3:4 upright. */
  image: string;
  takenAt: Time;
}

export interface PhotosDomain {
  /** The newest first, at most 100. */
  snapshot: { photos: Photo[]; hasMore: boolean };
  actions: {
    loadPhotos: Action<{ before: string }, { photos: Photo[]; hasMore: boolean }>;
    add: Action<{ photo: Photo }, Empty, 'full'>;
    remove: Action<{ id: string }>;
  };
  events: Empty;
}
