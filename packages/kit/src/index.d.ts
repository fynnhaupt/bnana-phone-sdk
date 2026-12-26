import type { Photo, Place } from '@bnana-phone/contracts';
import type { ComponentType, ReactNode } from 'react';

// --- The app ---

/**
 * What the entry of an app exports as `default`.
 *
 * The name, icon and actions of the app are not here: its resource registers them, so that the
 * phone knows them before it loads the module.
 */
export interface PhoneApp {
  /** The screen that the app starts with. */
  home: ComponentType;
  /** The other screens, by the names that the app gives them when it registers its actions. */
  screens?: Record<string, ComponentType>;
}

// --- Components ---

export interface ScreenProps {
  title: string;
  /** Shows the back button. For every screen but the first one of the app. */
  back?: boolean;
  children?: ReactNode;
}

/** A screen of the app, with its header, and content that scrolls. */
export declare function Screen(props: ScreenProps): ReactNode;

export interface ButtonProps {
  onClick: () => void;
  children: ReactNode;
}

export declare function Button(props: ButtonProps): ReactNode;

// --- Actions ---

export type PickedPhoto = Pick<Photo, 'image'>;

export interface PickedContact {
  name: string;
  number: string;
}

/**
 * What an app can ask for, without knowing which app does it. An action always opens a screen, and
 * the player confirms there whatever sends or pays.
 *
 * `input` is what it takes and `result` what comes back, `undefined` for nothing.
 */
export interface PhoneActions {
  'photo.pick': { input: undefined; result: PickedPhoto };
  'photo.share': { input: PickedPhoto; result: undefined };
  'contact.pick': { input: undefined; result: PickedContact };
  /** `text` is for the draft. */
  'chat.open': { input: { number: string; text?: string }; result: undefined };
  'call.start': { input: { number: string }; result: undefined };
  /** The result is whether it went. */
  'money.send': { input: { number: string; amount: number; note?: string }; result: boolean };
  'place.show': { input: Place; result: undefined };
}

/** An action of a custom app. It begins with the id of the app, as in `my-social:profile.open`. */
export type CustomActionName = `${string}:${string}`;

export type ActionName = keyof PhoneActions | CustomActionName;

export type ActionInput<Name extends ActionName> = Name extends keyof PhoneActions
  ? PhoneActions[Name]['input']
  : unknown;

export type ActionResult<Name extends ActionName> = Name extends keyof PhoneActions
  ? PhoneActions[Name]['result']
  : unknown;

export interface ActionHandle<Name extends ActionName> {
  /** `false` if no app on this phone handles the action. Leave the button out then. */
  isAvailable: boolean;
  /** Opens the app that handles it. */
  open: (...args: ActionInput<Name> extends undefined ? [] : [input: ActionInput<Name>]) => void;
  /**
   * What came back. `undefined` until then, and if the player goes back without a result. The kit
   * keeps it, as the screens of an app are unmounted while another app is open.
   */
  value: ActionResult<Name> | undefined;
}

export declare function useAction<Name extends ActionName>(name: Name): ActionHandle<Name>;

/** Lets the player choose a photo. The app gets only that one. Short for `photo.pick`. */
export declare function usePhotoPicker(): ActionHandle<'photo.pick'>;

/** Lets the player choose a contact. The app gets only that one. Short for `contact.pick`. */
export declare function useContactPicker(): ActionHandle<'contact.pick'>;

/** Hands something over to another app, which opens with it filled in. */
export interface Phone {
  /** Short for `photo.share`. */
  sharePhoto(photo: ActionInput<'photo.share'>): void;
  /** Short for `call.start`. */
  call(number: string): void;
  /** Short for `chat.open`. */
  openChat(chat: ActionInput<'chat.open'>): void;
  /** Short for `money.send`. For whether it went, use `useAction('money.send')`. */
  sendMoney(payment: ActionInput<'money.send'>): void;
  /** Opens nothing: the phone sets the waypoint itself. */
  setWaypoint(place: Place): void;
}

export declare const phone: Phone;

// --- The resource of the app ---

/**
 * Calls a NUI callback that the client script of the app's own resource registers, and returns what
 * that one answers. Check the answer before you use it: nothing else does.
 */
export declare function callResource(name: string, payload?: object): Promise<unknown>;
