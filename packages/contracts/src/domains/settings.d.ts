import type { Action, Empty, Time } from '../basics.js';

export interface Settings {
  theme: 'light' | 'dark' | 'automatic';
  isSilent: boolean;
  isAirplaneMode: boolean;
  isNumberHidden: boolean;
  isStreamerMode: boolean;
  callFilter: 'everyone' | 'no-hidden' | 'contacts-only';
  notifications: Record<
    'messages' | 'phone' | 'bank' | 'mail' | 'garage' | 'calendar' | 'weather' | 'nearby',
    boolean
  > & {
    /** New ads on Swap Shed. Left out counts as on. */
    ads?: boolean;
    /** New apps in the App Store. Left out counts as on. */
    apps?: boolean;
  };
  /** Both volumes in percent, 10 to 100. */
  ringVolume: number;
  callVolume: number;
  ringtone: 'Classic' | 'Digital' | 'Arcade' | 'Guitar';
  notificationSound: 'Tap' | 'Chime' | 'Knock' | 'None';
  /** Left out for the banana. */
  wallpaperPhotoId?: string;
  phoneColor: 'yellow' | 'white' | 'black';
  is24HourTime: boolean;
  /** Whether the hints for the keys are shown next to the phone. */
  hasKeyHints: boolean;
  /**
   * The sounds of using the phone: keys, switches, unlocking and the shutter. Left out counts as on.
   */
  hasTouchSounds?: boolean;
}

/** Has either `number` or, for a hidden caller, `callerId`. */
export interface Blocked {
  id: string;
  number?: string;
  callerId?: string;
  blockedAt: Time;
}

export interface SettingsDomain {
  snapshot: {
    /** Left out for a new phone, which starts with the defaults. */
    settings?: Settings;
    blocked: Blocked[];
    /** At most 12 stations in the wheel. */
    radio?: { wheel: string[]; lastId: string };
    /** Impounded vehicles the player has seen in Garage since. */
    seenImpoundedIds: string[];
  };
  actions: {
    /** All of them, so that leaving out the wallpaper means the banana. */
    save: Action<{ settings: Settings }>;
    block: Action<{ blocked: Blocked }>;
    unblock: Action<{ id: string }>;
    saveRadio: Action<{ wheel: string[]; lastId: string }>;
    saveSeenImpounded: Action<{ ids: string[] }>;
  };
  events: Empty;
}
