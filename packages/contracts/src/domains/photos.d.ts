import type { Action, Empty, Time } from '../basics.js';

export interface Photo {
  id: string;
  /**
   * The picture, 3:4 upright: a URL, or a reference `photo:<uuid>` that `loadImage` turns into the
   * picture. A reference can't be guessed: who knows it may see the picture.
   */
  image: string;
  takenAt: Time;
}

export interface PhotosDomain {
  /** The newest first, at most 100. */
  snapshot: { photos: Photo[]; hasMore: boolean };
  actions: {
    loadPhotos: Action<{ before: string }, { photos: Photo[]; hasMore: boolean }>;
    /**
     * `image` is a URL, or the picture as `data:image/jpeg;base64,…` of at most 40,000 characters.
     * For the latter, the photo in the answer has a reference.
     */
    add: Action<{ id: string; image: string; takenAt: Time }, { photo: Photo }, 'full'>;
    /** For the reference of any photo, also one in a message. `data` is a `data:` URL. */
    loadImage: Action<{ image: string }, { data: string }, 'photo-gone'>;
    remove: Action<{ id: string }>;
  };
  events: Empty;
}
