## Package

`@bnana/contracts`: the types of the contract between core, data resource and adapter of Bnana. Types only.

## Layout

- `src/index.d.ts` — the only entry; exports every type of the other files
- `src/basics.d.ts` — what the domains share, such as `Action`, `Result` and `Player`
- `src/identity.d.ts` — `identity`, which differs from the other domains
- `src/devices.d.ts` — what the resource of a device says about it, for `registerDevice`
- `src/domains/` — one file per domain, with its `<Name>Domain` and the types in it
- `src/apps.d.ts` — what a custom app says about itself, for `registerApp`
- `src/core.d.ts` — `Domains`, `Provider` and the exports of core, also `CoreClientExports` for the client
- `src/adapter.d.ts` — the exports of the data resource for the adapter
- `src/public.d.ts` — its exports and events for any other resource
- `tests/contract.test-d.ts` — type tests, checked by `pnpm type-check`
- `tests/tstl/`, `tests/tstl-public/`, `tests/tstl-client/`, `tests/tstl-device/` — the examples of the README, for an adapter, for another resource and for the client scripts of a custom app and of a device, as scripts that TypeScriptToLua compiles; `tests/lua.test.ts` looks at the Lua

## Commands

`pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm lint:fix`, `pnpm format` and `pnpm format:fix`, from this directory.

## Rules

- No dependencies and no globals of the game, Node or the DOM: `tsconfig.json` checks `src/` without any.
- Every function has `this: void`, or TypeScriptToLua passes it an extra argument.
- Core, the data resource and the adapters all build on these types. A new optional field, action or event is fine; anything that breaks one of them raises the version of the contract, once version 1 is settled.
- A new rule in the types gets a test that something wrong is refused, with `@ts-expect-error` and the reason.
- Keep the examples of the README and those in `tests/tstl/`, `tests/tstl-public/`, `tests/tstl-client/` and `tests/tstl-device/` the same.
