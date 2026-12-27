# @bnana-phone/contracts

The types of the contract between the three parts of the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM):

- **core**, `bnana-phone-core`: the phone and its apps
- the **data resource**, `bnana-phone-data`: the only one core asks for data
- the **adapter**: a resource of the server that connects the data resource to its framework

Types only: the package contains no runtime code. It needs no game, Node or DOM types, so it works in scripts that [TypeScriptToLua](https://typescripttolua.github.io) compiles to Lua and in pages.

> **Status: release candidate.** This is version 1 of the contract, and it isn't settled: it may still change without a new version number as long as there are only release candidates. `bnana-phone-core` and `bnana-phone-data` have the exports described here since their `0.1.0-rc.0`.

## Installation

```sh
pnpm add -D @bnana-phone/contracts@rc
```

Without `@rc` you get 0.0.0, which lacks much of what is described here.

It needs TypeScript 5.4 or newer, and `moduleResolution` set to `bundler`, `node16` or `nodenext`.

## What is in it

Everything comes from the one entry `@bnana-phone/contracts`:

| Types                                             | What they are                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Domains`, such as `Domains['bank']`              | The parts of the data. Each has a `snapshot` to start with, `actions` of the player, and `events` |
| `Provider<'bank'>`                                | What answers for a domain: `load` and one function for each action                                |
| `IdentityProvider`                                | The same for `identity`: which character plays                                                    |
| `AdapterExports`                                  | The exports of `bnana-phone-data` for the adapter                                                 |
| `PublicExports`, `PublicEvents`, `ServiceExports` | The exports and events of `bnana-phone-data` for any other server script                          |
| `CoreExports`, `DataResource`                     | The exports of core for the data resource, and what that one registers                            |
| `CoreClientExports`                               | The exports of core on the client, for the client script of a custom app                          |
| `CustomApp`                                       | What the resource of a custom app registers with `registerApp`                                    |

Times are Unix milliseconds and amounts whole dollars. What is missing is left out, as Lua has no `null` in a table.

## An adapter in TypeScript

An adapter provides `identity` and whichever of `config`, `world`, `bank` and `vehicles` the server has. The types check each payload, result and error.

Tell your server scripts about the exports in a `.d.ts` file, with [`@americasm-sdk/tstl-types`](https://www.npmjs.com/package/@americasm-sdk/tstl-types):

```ts
interface AmericasmServerExports extends AmericasmDefineExports<{
  'bnana-phone-data': import('@bnana-phone/contracts').AdapterExports;
}> {}
```

Then provide a domain in a server script:

```ts
import type { Provider } from '@bnana-phone/contracts';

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

exports['bnana-phone-data'].provide('config', config);
```

Import with `import type`: there is nothing to import at runtime.

## Another resource

A job or a shop uses the same declaration with `PublicExports & ServiceExports` in place of `AdapterExports`:

```ts
interface AmericasmServerExports extends AmericasmDefineExports<{
  'bnana-phone-data': import('@bnana-phone/contracts').PublicExports &
    import('@bnana-phone/contracts').ServiceExports;
}> {}
```

Calls to a service of the server, such as 911, come as the event `bnana-phone-data:serviceCall`, and the script says with `routeCall` whose phone rings. If that player doesn't take the call, `bnana-phone-data:serviceCallDeclined` tells the script, which can then route it to somebody else.

`sendMessage` takes a `SendableContent`: everything that can be in a message except a payment. Only the data resource writes one, after the bank has booked the money.

## A custom app

The resource of an app built with [`@bnana-phone/kit`](https://www.npmjs.com/package/@bnana-phone/kit) registers it in a server script, when it starts and again when `bnana-phone-data` does:

```ts
exports['bnana-phone-data'].registerApp({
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
  'bnana-phone-core': import('@bnana-phone/contracts').CoreClientExports;
}> {}
```

Then call it. The app gets the news with `useResourceNews` of the kit:

```ts
export function tellNewPost(this: void, postId: string): void {
  exports['bnana-phone-core'].sendToApp('posted', { postId });
}
```

Nothing is kept for later. `sendToApp` returns `false` if the page of the phone can't get the news, such as when the resource has no app.

## License

[MIT](LICENSE)
