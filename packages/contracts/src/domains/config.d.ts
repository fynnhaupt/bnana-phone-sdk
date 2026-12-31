import type { AppColor, Empty, IconName, Time } from '../basics.js';
import type { DeviceId } from '../devices.js';
import type { HomeLayout } from './home.js';
import type { DeviceSettings, Settings } from './settings.js';

export type BuiltInAppId =
  | 'app-store'
  | 'bank'
  | 'browser'
  | 'calculator'
  | 'calendar'
  | 'camera'
  | 'clock'
  | 'contacts'
  | 'garage'
  | 'mail'
  | 'map'
  | 'messages'
  | 'notes'
  | 'phone'
  | 'photos'
  | 'radio'
  | 'settings'
  | 'weather';

/** A built-in app, or the id of a custom one. */
export type AppId = BuiltInAppId | (string & {});

export interface Service {
  id: string;
  name: string;
  number: string;
  icon: IconName;
  color: AppColor;
  isOnDuty: boolean;
}

export interface CatalogueApp {
  id: string;
  name: string;
  icon: IconName;
  color: AppColor;
  /** At most 40 characters. */
  tagline: string;
  /** At most 140 characters. */
  about: string;
  maker: string;
  /**
   * Since when the server has it: it is under "New" for 14 days. Left out, `bnana-data` says when it
   * first saw the app.
   */
  addedAt?: Time;
  badge: number;
}

export interface SitePage {
  id: string;
  title: string;
  publishedAt: Time;
  /** Paragraphs. */
  text: string[];
  details?: Detail[];
  number?: string;
  /** Of a place in `world`. */
  placeId?: string;
}

export interface Site {
  /** The address. */
  id: string;
  name: string;
  tagline: string;
  intro: string;
  icon: IconName;
  color: AppColor;
  number?: string;
  placeId?: string;
  /** For a business: how many people are on duty. */
  onDuty?: number;
  /** The newest first. */
  pages: SitePage[];
}

/** A line such as pay or price. With `at` it shows that time instead of `value`. */
export interface Detail {
  label: string;
  value?: string;
  at?: Time;
}

export interface ConfigDomain {
  snapshot: {
    /** Apps this server doesn't have. Phone, Messages and Settings always stay. */
    hiddenApps: AppId[];
    /** Which app opens for an action: its name, such as `photo.pick`, and the id of the app. */
    defaultApps?: Record<string, string>;
    /** For a new device. Left out, it is the layout of core. */
    defaultLayout?: HomeLayout;
    /** For a new character and after a reset. What is left out is as in core. */
    defaultSettings?: Partial<Settings>;
    /** The same for what each device has of its own. For a new device and after a reset. */
    defaultDeviceSettings?: Partial<Record<DeviceId, Partial<DeviceSettings>>>;
    catalogue: CatalogueApp[];
    services: Service[];
    sites: Site[];
  };
  actions: Empty;
  events: {
    dutyChanged: { serviceId: string; isOnDuty: boolean };
    siteChanged: { site: Site };
  };
}
