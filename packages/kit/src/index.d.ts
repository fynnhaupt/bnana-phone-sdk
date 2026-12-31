import type { Photo, Place } from '@bnana/contracts';
import type { ComponentType, ReactNode } from 'react';

// --- The app ---

/**
 * What the entry of an app exports as `default`.
 *
 * The name, icon and actions of the app are not here: its resource registers them, so that
 * core knows them before it loads the module.
 */
export interface BnanaApp {
  /** The screen that the app starts with. */
  home: ComponentType;
  /**
   * The other screens, by the names that `useNavigate` opens them with, and `handles` when the app
   * registers its actions. A name has at most 32 characters.
   */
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

export interface PictureProps {
  /** As in `PickedPhoto`: a URL, or a reference `photo:<uuid>`. */
  image: string;
  /** What it shows, for those who can't see it. Empty if it only decorates. */
  alt: string;
}

/** Shows a photo. An `<img>` can't show one that Bnana keeps, as it only has its reference. */
export declare function Picture(props: PictureProps): ReactNode;

// --- Screens ---

/**
 * Text only, so pass an id and not what it stands for: core keeps the params while the app is
 * closed, and what they stand for may have changed until it is opened again.
 */
export type ScreenParams = Record<string, string>;

export interface Navigate {
  /** Opens a screen of the app by its name in `screens`, on top of this one. */
  open(name: string, params?: ScreenParams): void;
  /** What the back button does: to the screen before, or out of the app from its first one. */
  back(): void;
}

/** Goes from one screen of the app to another. For another app use an action. */
export declare function useNavigate(): Navigate;

/** What this screen was opened with. Empty for `home`, and for a screen opened by an action. */
export declare function useParams(): Partial<ScreenParams>;

// --- Actions ---

/**
 * `image` is a URL, or a reference `photo:<uuid>` to a photo that Bnana keeps. Both are short
 * enough to save and send. Show it with `Picture`.
 */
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
export interface DeviceActions {
  'photo.pick': { input: undefined; result: PickedPhoto };
  'photo.share': { input: PickedPhoto; result: undefined };
  'contact.pick': { input: undefined; result: PickedContact };
  /** Opens the form for a contact with this filled in, or the contact that has the number. */
  'contact.save': { input: { number?: string; name?: string }; result: undefined };
  /** `text` is for the draft. Without a number the player chooses who gets it. */
  'chat.open': { input: { number?: string; text?: string }; result: undefined };
  'call.start': { input: { number: string }; result: undefined };
  /**
   * What is left out, the player fills in. Only the result `true` means something: the money went.
   * Without it nobody knows. Before you give something for it, check the payment on the server.
   */
  'money.send': { input: { number?: string; amount?: number; note?: string }; result: boolean };
  'place.show': { input: Place; result: undefined };
}

/**
 * An action of a custom app. It begins with the id of the app, as in `my-social:profile.open`. Its
 * input and result are plain data, without functions or elements.
 */
export type CustomActionName = `${string}:${string}`;

export type ActionName = keyof DeviceActions | CustomActionName;

export type ActionInput<Name extends ActionName> = Name extends keyof DeviceActions
  ? DeviceActions[Name]['input']
  : unknown;

export type ActionResult<Name extends ActionName> = Name extends keyof DeviceActions
  ? DeviceActions[Name]['result']
  : unknown;

/** One argument, or none if `Value` can be left out. */
type Argument<Value> = undefined extends Value ? [value?: Value] : [value: Value];

/**
 * What became of the last `open`: `idle` before the first one, `open` while the other app has it,
 * `done`, or `cancelled` if the player went back.
 */
export type ActionStatus = 'idle' | 'open' | 'done' | 'cancelled';

export interface ActionHandle<Name extends ActionName> {
  /** `false` if no app on this device handles the action. Leave the button out then. */
  isAvailable: boolean;
  /** Opens the app that handles it. */
  open: (...input: Argument<ActionInput<Name>>) => void;
  status: ActionStatus;
  /**
   * What came back from the last `open`: `undefined` until it is `done`. Only a picker keeps what was
   * chosen before when the player goes back. The kit keeps the value, as the screens of an app are
   * unmounted while another app is open.
   */
  value: ActionResult<Name> | undefined;
}

export interface ActionOptions {
  /** Tells two uses of the same action on one screen apart, such as two photos to choose. */
  key?: string;
}

export declare function useAction<Name extends ActionName>(
  name: Name,
  options?: ActionOptions
): ActionHandle<Name>;

/** Lets the player choose a photo. The app gets only that one. Short for `photo.pick`. */
export declare function usePhotoPicker(options?: ActionOptions): ActionHandle<'photo.pick'>;

/** Lets the player choose a contact. The app gets only that one. Short for `contact.pick`. */
export declare function useContactPicker(options?: ActionOptions): ActionHandle<'contact.pick'>;

export interface ActionRequest<Name extends ActionName> {
  /** From an action of a custom app it is `unknown`: check it before you use it. */
  input: ActionInput<Name>;
  /** Hands over the result and returns to the app that asked. Going back instead cancels. */
  finish: (...result: Argument<ActionResult<Name>>) => void;
}

/**
 * For a screen that `handles` an action: what it was opened for. `undefined` if that was another
 * action, or if it was opened within the app.
 */
export declare function useActionInput<Name extends ActionName>(
  name: Name
): ActionRequest<Name> | undefined;

/**
 * The device the app runs on. Hands something over to another app, which opens with it filled in.
 */
export interface Device {
  /** Short for `photo.share`. */
  sharePhoto(photo: ActionInput<'photo.share'>): void;
  /** Short for `call.start`. */
  call(number: string): void;
  /** Short for `chat.open`. */
  openChat(chat: ActionInput<'chat.open'>): void;
  /** Short for `money.send`. For whether it went, use `useAction('money.send')`. */
  sendMoney(payment: ActionInput<'money.send'>): void;
  /** Opens nothing: core sets the waypoint itself. */
  setWaypoint(place: Place): void;
}

export declare const device: Device;

// --- The resource of the app ---

/**
 * Calls a NUI callback that the client script of the app's own resource registers, and returns what
 * that one answers. Check the answer before you use it: nothing else does.
 */
export declare function callResource(name: string, payload?: object): Promise<unknown>;

/**
 * Calls `handler` with news that the client script of the app's own resource sends with
 * `exports['bnana-core'].sendToApp(name, data)`, as long as this component is on the page.
 *
 * Nothing is kept: news that comes while the app isn't loaded or its screen isn't there is lost. So
 * load what matters again with `callResource` when the screen opens. Check the data before you use
 * it: nothing else does. It is `undefined` if none was sent.
 */
export declare function useResourceNews(name: string, handler: (data: unknown) => void): void;
