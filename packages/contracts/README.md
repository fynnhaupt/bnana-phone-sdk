# @bnana/contracts

The types of the contract between the three parts of Bnana, which brings a phone to [AmericasM](https://github.com/Vonsek/AmericasM) servers:

- **core**, `bnana-core`: the apps and all that shows them, on devices such as the Bnana Phone
- the **data resource**, `bnana-data`: the only one core asks for data
- the **adapter**: a resource of the server that connects the data resource to its framework

Types only: the package contains no runtime code. It needs no game, Node or DOM types, so it works in scripts that [TypeScriptToLua](https://typescripttolua.github.io) compiles to Lua and in pages.

> **Status: release candidate.** This is version 1 of the contract, and it isn't settled: it may still change without a new version number as long as there are only release candidates. `bnana-core` and `bnana-data` have the exports described here.

## Installation

```sh
pnpm add -D "@bnana/contracts@^0.1.0-rc.3"
```

Name a version, as there are only release candidates so far: without one, npm may give you another than the newest.

It needs TypeScript 5.4 or newer, and `moduleResolution` set to `bundler`, `node16` or `nodenext`.

## What is in it

Everything comes from the one entry `@bnana/contracts`:

| Types                                             | What they are                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Domains`, such as `Domains['bank']`              | The parts of the data. Each has a `snapshot` to start with, `actions` of the player, and `events` |
| `Provider<'bank'>`                                | What answers for a domain: `load` and one function for each action                                |
| `IdentityProvider`                                | The same for `identity`: which character plays                                                    |
| `AdapterExports`                                  | The exports of `bnana-data` for the adapter                                                       |
| `PublicExports`, `PublicEvents`, `ServiceExports` | The exports and events of `bnana-data` for any other server script                                |
| `CoreExports`, `DataResource`                     | The exports of core for the data resource, and what that one registers                            |
| `CoreClientExports`                               | The exports of core on the client, for the client scripts of custom apps and devices              |
| `DeviceDefinition`                                | What the resource of a device registers with `registerDevice`                                     |
| `CustomApp`                                       | What the resource of a custom app registers with `registerApp`                                    |

Times are Unix milliseconds and amounts whole dollars. What is missing is left out, as Lua has no `null` in a table.

## An adapter in TypeScript

An adapter provides `identity` and whichever of `config`, `world`, `bank` and `vehicles` the server has. The types check each payload, result and error.

Tell your server scripts about the exports in a `.d.ts` file, with [`@americasm-sdk/tstl-types`](https://www.npmjs.com/package/@americasm-sdk/tstl-types):

```ts
interface AmericasmServerExports extends AmericasmDefineExports<{
  'bnana-data': import('@bnana/contracts').AdapterExports;
}> {}
```

Then provide a domain in a server script:

```ts
import type { Provider } from '@bnana/contracts';

const config: Provider<'config'> = {
  contract: 1,
  load: () => ({
    hiddenApps: ['weather'],
    catalogue: [],
    services: [
      {
        id: 'police',
        name: 'Police',
        number: '911',
        icon: 'siren',
        color: 'blue',
        isOnDuty: true
      }
    ],
    sites: []
  }),
  actions: {}
};

exports['bnana-data'].provide('config', config);
```

Import with `import type`: there is nothing to import at runtime.

`identity` says with `devices` which devices a character owns, such as `['phone']`. Without it, or with an empty list, the character has none and nothing opens. The character keeps the number either way.

## Another resource

A job or a shop uses the same declaration with `PublicExports & ServiceExports` in place of `AdapterExports`:

```ts
interface AmericasmServerExports extends AmericasmDefineExports<{
  'bnana-data': import('@bnana/contracts').PublicExports &
    import('@bnana/contracts').ServiceExports;
}> {}
```

Calls to a service of the server, such as 911, come as the event `bnana-data:serviceCall`, and the script says with `routeCall` with whom it rings. If that player doesn't take the call, `bnana-data:serviceCallDeclined` tells the script, which can then route it to somebody else.

`sendMessage` takes a `SendableContent`: everything that can be in a message except a payment. Only the data resource writes one, after the bank has booked the money.

## A device

`bnana-core` opens nothing by itself: a device is a resource of its own, such as `bnana-phone`. It streams the models and textures, and its client script tells core their names and measures. Declare the export in a `.d.ts` file:

```ts
interface AmericasmClientExports extends AmericasmDefineExports<{
  'bnana-core': import('@bnana/contracts').CoreClientExports;
}> {}
```

Then register it, when the resource starts and again when `bnana-core` does:

```ts
import type { DeviceDefinition } from '@bnana/contracts';

const phone: DeviceDefinition = {
  contract: 1,
  id: 'phone',
  models: {
    own: 'prop_bnana_phone_self',
    others: {
      black: 'prop_bnana_phone_black',
      white: 'prop_bnana_phone_white',
      yellow: 'prop_bnana_phone_yellow'
    }
  },
  textures: {
    pack: 'bnana_phone',
    body: { black: 'bnana_body_black', white: 'bnana_body_white', yellow: 'bnana_body_yellow' },
    home: 'bnana_home',
    keyHints: 'bnana_key_hints'
  },
  screen: {
    texture: '0x76bb9bc0e95902f1',
    material: 2,
    slot: 6,
    corners: [
      { x: -0.039, y: -0.01, z: 0.094 },
      { x: 0.039, y: -0.01, z: 0.094 },
      { x: 0.039, y: -0.01, z: -0.074 },
      { x: -0.039, y: -0.01, z: -0.074 }
    ]
  },
  keyHints: {
    corners: [
      { x: 0.042, y: -0.01, z: 0.094 },
      { x: 0.085, y: -0.04, z: 0.094 },
      { x: 0.085, y: -0.04, z: -0.074 },
      { x: 0.042, y: -0.01, z: -0.074 }
    ]
  }
};

exports['bnana-core'].registerDevice(phone);

AddEventHandler('onClientResourceStart', (resource) => {
  if (resource === 'bnana-core') exports['bnana-core'].registerDevice(phone);
});
```

The command and the key are the device's own. They ask core to open it, or to close it if it is open:

```ts
RegisterCommand('phone', () => {
  exports['bnana-core'].toggleDevice();
});
RegisterKeyMapping('phone', 'Take the phone out or put it away', 'keyboard', 'UP');
```

`registerDevice` returns `false` if core refuses the device, and prints why. Core drops it when its resource stops. Start it after `bnana-core`, as it calls an export of it.

This is only for the devices of Bnana. Core puts its page on no other texture than theirs, and takes each only from the resource it belongs to: the phone from `bnana-phone`.

No version of `bnana-core` has these exports yet: they come with the next one.

What a player sets up is saved for each device: the home screen in `homes` of `home`, and the wallpaper, colour and key hints in `devices` of `settings`. An adapter can give defaults for these settings with `defaultDeviceSettings` of `config`. All other data is the same on all of them.

## A custom app

The resource of an app built with [`@bnana/kit`](https://www.npmjs.com/package/@bnana/kit) registers it in a server script, when it starts and again when `bnana-data` does:

```ts
exports['bnana-data'].registerApp({
  id: 'my-app',
  name: 'My App',
  icon: 'star',
  color: 'blue',
  kit: 1,
  module: 'dist/ui/app.js',
  styles: 'dist/ui/app.css',
  handles: { 'photo.share': 'NewPost' }
});
```

The two files also have to be listed under `[nui] files` in its `resource.toml`.

A client script of that resource can send the app news while it is loaded. Declare the export in a `.d.ts` file:

```ts
interface AmericasmClientExports extends AmericasmDefineExports<{
  'bnana-core': import('@bnana/contracts').CoreClientExports;
}> {}
```

Then call it. The app gets the news with `useResourceNews` of the kit:

```ts
export function tellNewPost(this: void, postId: string): void {
  exports['bnana-core'].sendToApp('posted', { postId });
}
```

Nothing is kept for later. `sendToApp` returns `false` if the page of core can't get the news, such as when the resource has no app.

## License

[MIT](LICENSE)
