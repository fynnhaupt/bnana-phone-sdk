import type { Action, IconName, Time } from '../basics.js';

export interface Ad {
  id: string;
  /** At most 40 characters. */
  title: string;
  /** 0 for free. */
  price: number;
  /** At most 200 characters. */
  text: string;
  /** The number of the player who posted it. The phone finds the name by it. */
  seller: string;
  postedAt: Time;
  /** In place of the picture. */
  icon: IconName;
  /** As `image` of a `Photo`. */
  image?: string;
}

export interface AdsDomain {
  /** The newest first, only the open ones. */
  snapshot: { ads: Ad[]; hasMore: boolean };
  actions: {
    loadAds: Action<{ before: string }, { ads: Ad[]; hasMore: boolean }>;
    post: Action<
      { id: string; title: string; price: number; text: string; image?: string },
      { ad: Ad },
      'too-many'
    >;
    remove: Action<{ id: string }>;
  };
  events: { adPosted: { ad: Ad }; adGone: { id: string } };
}
