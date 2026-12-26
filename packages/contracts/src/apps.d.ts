import type { AppColor, IconName, Time } from './basics.js';

/** What the resource of an app says about it. */
export interface CustomApp {
  /** 2 to 32 of `a-z`, `0-9` and `-`, a letter first. Not that of a built-in app. */
  id: string;
  /** At most 12 characters. */
  name: string;
  icon: IconName;
  color: AppColor;
  /** The version of the interface of `@bnana-phone/kit` it was built with. */
  kit: 1;
  /**
   * The built script, such as `dist/ui/app.js`: a path in the resource, listed under `[nui] files`.
   */
  module: string;
  /** The same for its styles, such as `dist/ui/app.css`. */
  styles?: string;
  /**
   * The actions it can do for other apps, at most 16: the name of the action, ours or one that begins
   * with `<id>:`, and the name of the screen that opens, at most 32 characters.
   */
  handles?: Record<string, string>;
  /** For the App Store. At most 40 characters. */
  tagline?: string;
  /** At most 140 characters. */
  about?: string;
  maker?: string;
}

/** With what the data resource finds out itself. */
export interface RegisteredApp extends CustomApp {
  /** The resource that called `registerApp`. */
  resource: string;
  /** Of that resource, from its manifest. */
  version: string;
  /** When it first saw the app, which is under "New" for 14 days. Left out while it isn't known. */
  addedAt?: Time;
}
