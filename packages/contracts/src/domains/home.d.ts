import type { Action, Empty } from '../basics.js';
import type { DeviceId } from '../devices.js';

/** An app by its id, or a folder. The name has at most 12 characters, and it holds 9 apps. */
export type HomeItem = string | { id: string; name: string; apps: string[] };

/** `index` counts the places row by row. Free places are left out. */
export interface HomeEntry {
  index: number;
  item: HomeItem;
}

export interface HomeLayout {
  /** At most 6. */
  pages: { entries: HomeEntry[] }[];
  dock: HomeEntry[];
}

export interface HomeState {
  layout: HomeLayout;
  /** Where apps were that the server took away. `page` is left out for the dock. */
  remembered: { appId: string; page?: number; index: number; folderId?: string }[];
  lastUsed: string[];
  /** From Search. */
  opened: string[];
}

export interface HomeDomain {
  snapshot: {
    /** The home screen of each device. One that is new is left out. */
    homes: Partial<Record<DeviceId, HomeState>>;
    /**
     * Ids of the catalogue or of custom apps, in the order they were installed. The same on all
     * devices.
     */
    installed: string[];
    /** Those whose badge is gone, on all devices. */
    seenApps: string[];
  };
  actions: {
    save: Action<{ device: DeviceId; home: HomeState }>;
    install: Action<{ appId: string }, Empty, 'app-gone'>;
    remove: Action<{ appId: string }>;
    markSeen: Action<{ appId: string }>;
  };
  events: {
    installedChanged: { installed: string[] };
  };
}
