## Package

`@bnana-phone/kit`: the types of what custom apps of the Bnana Phone can use, and the Vite plugin that builds them. The kit itself is going to be part of the phone, never of this package.

## Layout

- `src/index.d.ts` — the entry: the types of the kit
- `src/index.js` — what runs when something imports the kit without the phone: an error that says so. It has one export for each value of `index.d.ts`, or the browser complains about a missing name first; a test compares them
- `src/provided.js` — the names of all that the phone provides, React's too. Tests compare them with the installed React and with `src/index.js`
- `src/urls.js` — finds the URLs that AmericasM refuses
- `src/vite.js`, `src/vite.d.ts` — the entry `./vite`, the plugin. `src/tsconfig.json` checks the `.js` files against their types and isn't an app's config
- `tests/types.test-d.tsx` — type tests, checked by `pnpm type-check`
- `tests/vite.test.ts` — builds the app in `tests/fixture/` with the real Vite, looks at the output and runs it with a stand-in for the phone

## Commands

`pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm lint:fix`, `pnpm format` and `pnpm format:fix`, from this directory.

## Rules

- A draft of the design: don't add components, hooks or options that it doesn't have.
- `app.js` has no imports, as the page of the phone can't resolve them: it takes React, `react-dom` and the kit from `globalThis[Symbol.for('bnana-phone')].provide(import.meta.url)`, which gives the modules by name. An app with a React of its own breaks.
- An app is `app.js`, `app.css` and the images and fonts in `assets/`, nothing else. The plugin refuses other files.
- Take the types of the phone's data, such as `Place`, from `@bnana-phone/contracts`.
- A new rule in the types gets a test that something wrong is refused, with `@ts-expect-error` and the reason.
