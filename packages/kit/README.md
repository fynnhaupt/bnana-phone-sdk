# @bnana-phone/kit

For custom apps of the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM): the types of what an app can use, and a [Vite](https://vite.dev) plugin that builds it.

> **Status: draft.** The phone can't load custom apps yet, and the kit behind these types isn't built. You can write and build an app, but not run it. Names and types may still change.

## How it works

A custom app is a resource of its own. It has no page: it brings one JavaScript module, which the phone loads into its own page and shows like a built-in app. The phone also hands it React and the kit, because hooks fail with two Reacts on a page. So this package has only the types of the kit, and the build leaves both out of the app.

## Installation

```sh
pnpm add -D @bnana-phone/kit @types/react typescript vite
```

You don't need `react` itself, unless a package you use asks for it.

## Building an app

Add the plugin to `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import { phoneApp } from '@bnana-phone/kit/vite';

export default defineConfig({
  plugins: [phoneApp({ entry: 'src/app/main.tsx' })]
});
```

`vite build` then writes `dist/ui/app.js`, and `dist/ui/app.css` if the app has styles. For another folder, set `build.outDir`.

- **Left as imports:** `react`, `react-dom`, everything below them such as `react/jsx-runtime`, and `@bnana-phone/kit`. This also works for packages in CommonJS that require React.
- **All in one file:** dynamic imports end up in `app.js`, so `lazy` saves no loading. Images and fonts that you import become part of `app.js` or `app.css`, so keep them small.
- **Not possible:** workers, as they need a file of their own; the build fails on one. Vite's `public` folder is ignored, as its files would be looked for in the phone and not in your resource.
- **Only for builds:** the plugin does nothing in `vite dev`, as an app only runs in the phone. Where something imports the kit without the phone, it throws an error that says so.

## The app

The entry exports the app as `default`, with the screen it starts with:

```tsx
import {
  Button,
  Screen,
  callResource,
  phone,
  usePhotoPicker,
  type PhoneApp
} from '@bnana-phone/kit';

function NewPost() {
  const photo = usePhotoPicker();

  return (
    <Screen title="New post" back>
      <Button onClick={photo.open}>Choose photo</Button>
      {photo.value && <img src={photo.value.image} alt="" />}
      <Button onClick={() => callResource('post', { image: photo.value?.image })}>Post</Button>
      <Button onClick={() => phone.call('555-0142')}>Call support</Button>
    </Screen>
  );
}

export default { home: NewPost } satisfies PhoneApp;
```

| Export                               | What it is for                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `Screen`, `Button`                   | The first components                                                                             |
| `usePhotoPicker`, `useContactPicker` | Let the player choose something. The app gets only that                                          |
| `phone`                              | Hands something to another app: `sharePhoto`, `call`, `openChat`, `sendMoney`, and `setWaypoint` |
| `useAction`                          | Any [action](#actions), also of a custom app                                                     |
| `callResource`                       | Calls a NUI callback of the app's own resource                                                   |

Not designed yet: how an app goes from one of its screens to another, how a screen gets the input of an action, and how the app's resource sends it news.

## Actions

An app says what it wants, not which app does it. An action always opens a screen, and the player confirms there whatever sends or pays.

| Action         | Input                            | Result          |
| -------------- | -------------------------------- | --------------- |
| `photo.pick`   | None                             | The photo       |
| `photo.share`  | The photo                        | None            |
| `contact.pick` | None                             | Name and number |
| `chat.open`    | Number, maybe text for the draft | None            |
| `call.start`   | Number                           | None            |
| `money.send`   | Number, amount, maybe a note     | Whether it went |
| `place.show`   | A place                          | None            |

Actions of a custom app begin with its id, as in `my-social:profile.open`. `isAvailable` is `false` if no app handles the action:

```ts
const profile = useAction('my-social:profile.open');
if (profile.isAvailable) profile.open({ userId });
```

## License

[MIT](LICENSE)
