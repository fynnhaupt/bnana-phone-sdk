import type { Action, Empty, Time } from '../basics.js';
import type { DeviceColor, DeviceId } from '../devices.js';

/** The same on all devices of a character. */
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
  is24HourTime: boolean;
  /**
   * The sounds of using a device: keys, switches, unlocking and the shutter. Left out counts as on.
   */
  hasTouchSounds?: boolean;
}

/** Each device has its own. */
export interface DeviceSettings {
  /** Left out for the banana. */
  wallpaperPhotoId?: string;
  color: DeviceColor;
  /** Whether the hints for the keys are shown next to the device. */
  hasKeyHints: boolean;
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
    /** Left out for a new character, which starts with the defaults. */
    settings?: Settings;
    /** One that is left out is new and starts with the defaults. */
    devices: Partial<Record<DeviceId, DeviceSettings>>;
    blocked: Blocked[];
    /** At most 12 stations in the wheel. */
    radio?: { wheel: string[]; lastId: string };
    /** Impounded vehicles the player has seen in Garage since. */
    seenImpoundedIds: string[];
  };
  actions: {
    /** All of them. */
    save: Action<{ settings: Settings }>;
    /** All of them for this device, so that leaving out the wallpaper means the banana. */
    saveDevice: Action<{ device: DeviceId; settings: DeviceSettings }>;
    block: Action<{ blocked: Blocked }>;
    unblock: Action<{ id: string }>;
    saveRadio: Action<{ wheel: string[]; lastId: string }>;
    saveSeenImpounded: Action<{ ids: string[] }>;
  };
  events: Empty;
}
