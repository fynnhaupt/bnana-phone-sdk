// Checked by `pnpm type-check`. Each line below a `@ts-expect-error` has to be wrong, or tsc fails.
// The Equal checks also fail when a type becomes too loose, such as `any`.

import type {
  ActionHandler,
  AdapterDomain,
  AdapterExports,
  AppId,
  BuiltInAppId,
  CalendarEvent,
  Chat,
  Contact,
  CoreClientExports,
  CoreError,
  CoreExports,
  CustomApp,
  DataResource,
  DeviceState,
  Domains,
  Empty,
  EndReason,
  IdentityProvider,
  Message,
  MessageContent,
  Photo,
  Provider,
  PublicEvents,
  RegisteredApp,
  Result,
  SavedPlace,
  SendableContent,
  Sent,
  ServiceExports,
  Settings,
  Vehicle
} from '@bnana-phone/contracts';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
declare function expect<T extends true>(this: void): T;

type ResultOf<Name extends keyof Domains, Key extends keyof Domains[Name]['actions']> = ReturnType<
  Extract<ActionHandler<Domains[Name]['actions'][Key]>, (...args: never[]) => unknown>
>;

// --- What the types work out ---

expect<Equal<AdapterDomain, 'config' | 'world' | 'bank' | 'vehicles'>>();
expect<Equal<ResultOf<'bank', 'refuseBill'>, Result<Empty, 'bill-gone' | 'is-fine'>>>();
expect<Equal<ResultOf<'calls', 'start'>['ok'], boolean>>();
expect<Equal<Extract<ResultOf<'calls', 'start'>, { ok: false }>['error'], EndReason>>();
/** An action without errors of its own can't return one. */
expect<Equal<Extract<ResultOf<'settings', 'save'>, { ok: false }>['error'], never>>();
expect<Equal<Contact['photoId'], string | undefined>>();
/** Every domain has the three parts. */
expect<Equal<Domains[keyof Domains] extends Record<Parts, unknown> ? true : false, true>>();
expect<Equal<ReturnType<Provider<'bank'>['load']>, Domains['bank']['snapshot']>>();
/** Without `this: void` these would be `unknown`, and Lua would get an extra argument. */
expect<Equal<ThisParameterType<Provider<'bank'>['load']>, void>>();
expect<Equal<ThisParameterType<Provider<'bank'>['actions']['payBill']>, void>>();
expect<Equal<ThisParameterType<IdentityProvider['load']>, void>>();
type Parts = 'snapshot' | 'actions' | 'events';

// --- An adapter ---

declare const data: AdapterExports;
const activity = { id: '1', kind: 'transfer', title: 'Lena', amount: -20, at: 0 } as const;

const bank: Provider<'bank'> = {
  contract: 1,
  load: (player) => ({
    balance: player.characterId.length,
    bills: [],
    activity: [activity],
    hasMore: false
  }),
  actions: {
    loadActivity: () => ({ ok: true, data: { activity: [], hasMore: false } }),
    sendMoney: (player, payload, requestId) => {
      expect<
        Equal<typeof payload, { number: string; amount: number; note?: string; isInChat?: boolean }>
      >();
      if (payload.amount > 100) return { ok: false, error: 'not-enough-money' };
      return { ok: true, data: { balance: 0, activity: { ...activity, requestId } } };
    },
    payBill: () => ({ ok: false, error: 'bill-gone' }),
    refuseBill: () => ({ ok: true, data: {} })
  }
};

const identity: IdentityProvider = {
  contract: 1,
  load: (source) =>
    source === 1 ? { characterId: 'a', number: '555-0142', name: 'Lena' } : undefined,
  findByNumber: () => undefined
};

data.provideIdentity(identity);
data.provide('bank', bank);
data.push('bank', 1, 'billGone', { billId: '1' });
data.push('vehicles', 'all', 'drivingChanged', {});

// @ts-expect-error -- the provider of another domain
data.provide('world', bank);
// @ts-expect-error -- `messages` is not a domain of the adapter
data.provide('messages', {} as Provider<'messages'>);
// @ts-expect-error -- no such event
data.push('bank', 1, 'billLost', { billId: '1' });
// @ts-expect-error -- the data of another event
data.push('bank', 1, 'billGone', { balance: 1, activity });
// @ts-expect-error -- `settings` has no events
data.push('settings', 1, 'changed', { theme: 'dark' });

export const mistakes: Partial<Provider<'bank'>['actions']>[] = [
  {
    // @ts-expect-error -- not an error of this action
    refuseBill: () => ({ ok: false, error: 'not-enough-money' })
  },
  {
    // @ts-expect-error -- the activity is missing
    payBill: () => ({ ok: true, data: { balance: 1 } })
  },
  {
    // @ts-expect-error -- no such field in the payload
    payBill: (_, payload) => ({ ok: false, error: payload.id })
  }
];

export const wrongSnapshots: Provider<'bank'>['load'][] = [
  // @ts-expect-error -- the balance is a number
  () => ({ balance: '1', bills: [], activity: [], hasMore: false }),
  // @ts-expect-error -- the bills are missing
  () => ({ balance: 1, activity: [], hasMore: false })
];

// @ts-expect-error -- another version of the contract
export const newer: Provider<'config'> = { ...({} as Provider<'config'>), contract: 2 };

// @ts-expect-error -- an action is missing
export const incomplete: Provider<'vehicles'>['actions'] = {};

// --- A data resource ---

declare const core: CoreExports;

const resource: DataResource = { contract: 1, identity, domains: { bank } };
core.registerData(resource);
core.reload(['identity', 'bank']);
// @ts-expect-error -- no such domain
core.reload(['money']);
// @ts-expect-error -- the provider of another domain
export const mixed: DataResource = { contract: 1, identity, domains: { world: bank } };

// --- Other resources ---

export const sent: Sent = data.sendMessage({
  from: '911',
  to: '555-0142',
  content: { type: 'text', text: 'On our way.' }
});
expect<
  Equal<
    Extract<typeof sent, { ok: false }>['error'],
    'unknown-character' | 'unknown-number' | 'invalid' | 'full'
  >
>();
data.notify(1, { app: 'mail', title: 'New mail', body: '' });
// The id of a custom app
data.notify(1, { app: 'my-app', title: 'New post', body: '' });
// @ts-expect-error -- an id is a string
data.notify(1, { app: 1, title: 'New post', body: '' });

declare const services: ServiceExports;
export const onCall: PublicEvents['bnana-phone-data:serviceCall'] = (call) => {
  services.routeCall(call.id, call.from.source);
};

// --- Custom apps ---

expect<Equal<AppId, BuiltInAppId | (string & {})>>();
expect<Equal<Extract<BuiltInAppId, 'bank' | 'my-app'>, 'bank'>>();
expect<Equal<Domains['config']['snapshot']['defaultApps'], Record<string, string> | undefined>>();

const app = {
  id: 'my-app',
  name: 'My App',
  icon: 'star',
  color: 'blue',
  kit: 1,
  module: 'dist/ui/app.js'
} satisfies CustomApp;

data.registerApp({ ...app, styles: 'dist/ui/app.css', handles: { 'photo.share': 'NewPost' } });
// @ts-expect-error -- another version of the kit
data.registerApp({ ...app, kit: 2 });
// @ts-expect-error -- the data resource finds out the resource, the app can't name another one
data.registerApp({ ...app, resource: 'other', version: '1.0.0' });

core.registerApp({ ...app, resource: 'my-app', version: '1.0.0' } satisfies RegisteredApp);
core.unregisterApp('my-app');
// @ts-expect-error -- core needs the resource and its version
core.registerApp(app);

// --- A limit of the data resource ---

expect<Equal<ResultOf<'notes', 'save'>, Result<Empty, 'full'>>>();
expect<Equal<ResultOf<'contacts', 'saveContact'>, Result<Empty, 'number-taken' | 'full'>>>();
expect<Equal<ResultOf<'places', 'save'>, Result<Empty, 'full'>>>();
expect<Equal<ResultOf<'alarms', 'save'>, Result<Empty, 'full'>>>();
expect<Equal<ResultOf<'calendar', 'add'>, Result<{ event: CalendarEvent }, 'full'>>>();

expect<Equal<ResultOf<'messages', 'createGroup'>, Result<{ chat: Chat }, 'full'>>>();
expect<Equal<ResultOf<'messages', 'addMembers'>, Result<{ chat: Chat }, 'chat-gone' | 'full'>>>();

// --- Photos, places and errors of core ---

expect<Equal<ResultOf<'photos', 'add'>, Result<{ photo: Photo }, 'full'>>>();
expect<Equal<ResultOf<'photos', 'loadImage'>, Result<{ data: string }, 'photo-gone'>>>();
expect<Equal<SavedPlace['placeId'], string | undefined>>();
expect<Equal<CoreError, 'no-provider' | 'invalid' | 'failed' | 'timeout' | 'too-many-requests'>>();

// --- Money in a chat ---

expect<
  Equal<
    Extract<ResultOf<'bank', 'sendMoney'>, { ok: true }>['data']['chat'],
    { chat: Chat; message: Message } | undefined
  >
>();
expect<Equal<SendableContent['type'], Exclude<MessageContent['type'], 'payment'>>>();
export const payment: MessageContent = { type: 'payment', amount: 20, note: 'Pizza' };
// @ts-expect-error -- a payment needs its amount
export const unpaid: MessageContent = { type: 'payment' };
// @ts-expect-error -- only the data resource writes a payment
data.sendMessage({ from: '911', to: '555-0142', content: { type: 'payment', amount: 20 } });
export const forged: Domains['messages']['actions']['send']['payload'] = {
  chatId: '1',
  id: '2',
  // @ts-expect-error -- nor can a player send one
  content: { type: 'payment', amount: 20 }
};

// --- Search ---

expect<
  Equal<
    ResultOf<'messages', 'search'>,
    Result<{ results: { chat: Chat; message: Message }[]; hasMore: boolean }, never>
  >
>();
expect<Equal<Domains['ads']['actions']['search']['payload'], { text: string; before?: string }>>();
// @ts-expect-error -- it needs the text to look for
export const searchForNothing: Domains['ads']['actions']['search']['payload'] = { before: '1' };

// --- Paying for an impounded vehicle ---

expect<
  Equal<
    ResultOf<'vehicles', 'payImpound'>,
    Result<{ vehicle: Vehicle }, 'not-enough-money' | 'not-impounded' | 'not-ready'>
  >
>();
export const payImpound: Partial<Provider<'vehicles'>['actions']> = {
  // @ts-expect-error -- not an error of this action
  payImpound: () => ({ ok: false, error: 'no-room' })
};

// --- A service call that isn't taken ---

export const onDeclined: PublicEvents['bnana-phone-data:serviceCallDeclined'] = (call) => {
  expect<Equal<typeof call.reason, 'declined' | 'no-answer'>>();
  services.routeCall(call.id, call.target.source + 1);
  // @ts-expect-error -- it says who didn't take it, not who calls
  void call.from;
};

// --- Settings that may be left out ---

type Notifications = Settings['notifications'];
expect<Equal<Settings['hasTouchSounds'], boolean | undefined>>();
expect<Equal<Notifications['ads'], boolean | undefined>>();
expect<Equal<Notifications['apps'], boolean | undefined>>();
const notifications: Notifications = {
  messages: true,
  phone: true,
  bank: true,
  mail: true,
  garage: true,
  calendar: true,
  weather: true,
  nearby: true
};
export const withAds: Notifications = { ...notifications, ads: false, apps: true };
// @ts-expect-error -- no such notifications
export const withGames: Notifications = { ...notifications, games: true };
// @ts-expect-error -- the ones from before are still required
export const onlyAds: Notifications = { ads: true };

// --- Restart and status bar ---

data.push('world', 'all', 'restartChanged', { restartsAt: 0 });
data.push('world', 'all', 'restartChanged', {});
data.push('world', 1, 'deviceChanged', {
  device: { battery: 80, isCharging: true, signal: 3, network: '5G' }
});
// @ts-expect-error -- the device is missing
data.push('world', 1, 'deviceChanged', { battery: 80 });
// @ts-expect-error -- there are at most 4 bars
export const strongSignal: DeviceState = { signal: 5 };

// --- News for a custom app ---

declare const coreClient: CoreClientExports;
expect<Equal<ReturnType<typeof coreClient.sendToApp>, boolean>>();
expect<Equal<ThisParameterType<typeof coreClient.sendToApp>, void>>();
coreClient.sendToApp('posted');
coreClient.sendToApp('posted', { id: '1' });
// @ts-expect-error -- the data is a table
coreClient.sendToApp('posted', 'hello');
