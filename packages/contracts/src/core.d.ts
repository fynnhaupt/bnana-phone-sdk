import type { RegisteredApp } from './apps.js';
import type { Action, PhonePlayer, Result } from './basics.js';
import type { AdsDomain } from './domains/ads.js';
import type { AlarmsDomain } from './domains/alarms.js';
import type { BankDomain } from './domains/bank.js';
import type { CalendarDomain } from './domains/calendar.js';
import type { CallsDomain } from './domains/calls.js';
import type { AppId, ConfigDomain } from './domains/config.js';
import type { ContactsDomain } from './domains/contacts.js';
import type { HomeDomain } from './domains/home.js';
import type { MailDomain } from './domains/mail.js';
import type { MessagesDomain } from './domains/messages.js';
import type { NotesDomain } from './domains/notes.js';
import type { PhotosDomain } from './domains/photos.js';
import type { PlacesDomain } from './domains/places.js';
import type { SettingsDomain } from './domains/settings.js';
import type { VehiclesDomain } from './domains/vehicles.js';
import type { WorldDomain } from './domains/world.js';
import type { IdentityProvider } from './identity.js';

export interface Domains {
  config: ConfigDomain;
  world: WorldDomain;
  bank: BankDomain;
  vehicles: VehiclesDomain;
  settings: SettingsDomain;
  home: HomeDomain;
  contacts: ContactsDomain;
  messages: MessagesDomain;
  calls: CallsDomain;
  places: PlacesDomain;
  notes: NotesDomain;
  alarms: AlarmsDomain;
  calendar: CalendarDomain;
  photos: PhotosDomain;
  mail: MailDomain;
  ads: AdsDomain;
}

export type ActionHandler<Item> =
  Item extends Action<infer Payload, infer Data, infer Failure>
    ? (
        this: void,
        player: PhonePlayer,
        payload: Payload,
        requestId: string
      ) => Result<Data, Failure>
    : never;

export interface Provider<Name extends keyof Domains> {
  contract: 1;
  load: (this: void, player: PhonePlayer) => Domains[Name]['snapshot'];
  actions: {
    [Key in keyof Domains[Name]['actions']]: ActionHandler<Domains[Name]['actions'][Key]>;
  };
}

/** All that can be told without being asked. */
export interface PhoneNews {
  /** To a player by `source`, or to `all`. Returns `false` if nobody could get it. */
  push<Name extends keyof Domains, Key extends keyof Domains[Name]['events']>(
    this: void,
    domain: Name,
    target: number | 'all',
    event: Key,
    data: Domains[Name]['events'][Key]
  ): boolean;
  /** Another character, or none any more. */
  playerChanged(this: void, source: number): void;
  /** A notification that opens an app. It isn't saved. */
  notify(
    this: void,
    source: number,
    notification: { app: AppId; title: string; body: string }
  ): boolean;
  /** The player of a character, if they are on the server. */
  findPlayer(this: void, characterId: string): PhonePlayer | undefined;
}

export interface DataResource {
  contract: 1;
  identity: IdentityProvider;
  /** One that is left out is empty on the phone. */
  domains: { [Name in keyof Domains]?: Provider<Name> };
}

export interface CoreExports extends PhoneNews {
  /** Returns `false` if core refuses it, and prints why. */
  registerData(this: void, data: DataResource): boolean;
  /** The phones load these domains again, or everything after a change of `identity`. */
  reload(this: void, domains: (keyof Domains | 'identity')[]): void;
  /**
   * Adds a custom app, or replaces the one the same resource registered before. Returns `false` if
   * core refuses it, and prints why.
   */
  registerApp(this: void, app: RegisteredApp): boolean;
  /** When the resource of the app stops. */
  unregisterApp(this: void, id: string): void;
  /** Who stands close enough to get a card or a note. */
  getNearbyPlayers(this: void, source: number): PhonePlayer[];
}

/** The exports of core on the client, for the client script of a custom app's resource. */
export interface CoreClientExports {
  /**
   * Sends news to the app of the resource that calls this, which gets it with `useResourceNews` of
   * `@bnana-phone/kit`. Nothing is kept for later: it only arrives while the app is loaded. Returns
   * `false` if the page of the phone can't get it, such as when the resource has no app.
   */
  sendToApp(this: void, name: string, data?: object): boolean;
}
