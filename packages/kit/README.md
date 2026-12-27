# @bnana-phone/kit

For custom apps of the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM): the types of what an app can use, and a [Vite](https://vite.dev) plugin that builds it.

> **Status: draft.** The phone can't load custom apps yet, and the kit behind these types isn't built. You can write and build an app, but not run it. Names and types may still change.

## How it works

A custom app is a resource of its own. It has no page: it brings one JavaScript module, which the phone loads into its own page and shows like a built-in app. The phone also hands it React and the kit, because hooks fail with two Reacts on a page. So this package has only the types of the kit, and the plugin puts neither into the app: `app.js` takes both from the phone when it is loaded.

## Installation

```sh
pnpm add -D @bnana-phone/kit@rc @types/react typescript vite
```

This works once the first prerelease is out. Without `@rc` you get 0.0.0, whose apps the phone can't load.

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

`vite build` then writes `dist/ui/app.js`, `dist/ui/app.css` if the app has styles, and `dist/ui/assets/` if it imports images or fonts. For another folder, set `build.outDir`. List them all in the `resource.toml` of the app, which needs no `page`:

```toml
[nui]
files = ["dist/ui/**/*"]
```

- **From the phone:** `react` with its JSX and compiler runtimes, `react-dom` and `@bnana-phone/kit`. This also works for packages in CommonJS that require React. The build fails on anything else of React, such as `react-dom/client`: an app makes no root of its own.
- **All in one file:** dynamic imports end up in `app.js`, so `lazy` saves no loading. Images and fonts that you import stay files.
- **Not possible:** workers, which AmericasM doesn't allow. The build fails on one, but it can't find one that the code makes itself, as in `new Worker(URL.createObjectURL(blob))`. Vite's `public` folder is ignored, as its files would be looked for in the phone and not in your resource.
- **No URLs to somewhere else:** AmericasM refuses a whole file with one in it, even in a comment, so the build fails on it. If it is only text, such as a link in an error of a library, add it to the option `textLinks`: `phoneApp({ entry, textLinks: ['https://example.com/docs'] })`. In the build it then begins with `links://`, which nobody can open but `new URL` still takes. AmericasM also refuses `eval` and `new Function`, which the build doesn't look for: `americasm-cli validate` does.
- **Only for builds:** the plugin does nothing in `vite dev`, as an app only runs in the phone. Where something imports the kit without the phone, it throws an error that says so.

## The app

The entry exports the app as `default`, with the screen it starts with:

```tsx
import {
  Button,
  Picture,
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
      {photo.value && <Picture image={photo.value.image} alt="" />}
      <Button onClick={() => callResource('post', { image: photo.value?.image })}>Post</Button>
      <Button onClick={() => phone.call('555-0142')}>Call support</Button>
    </Screen>
  );
}

export default { home: NewPost } satisfies PhoneApp;
```

| Export                               | What it is for                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `Screen`, `Button`, `Picture`        | The first components                                                                             |
| `usePhotoPicker`, `useContactPicker` | Let the player choose something. The app gets only that                                          |
| `useNavigate`, `useParams`           | [Go to another screen](#screens) of the app, and what this one was opened with                   |
| `phone`                              | Hands something to another app: `sharePhoto`, `call`, `openChat`, `sendMoney`, and `setWaypoint` |
| `useAction`                          | Any [action](#actions), also of a custom app                                                     |
| `useActionInput`                     | For a screen that does an action for another app: what it was asked for                          |
| `callResource`                       | Calls a NUI callback of the app's own resource                                                   |
| `useResourceNews`                    | Gets [news](#news-from-the-resource) from the client script of the app's own resource            |

Show a photo with `Picture`. The `image` of one that the phone keeps itself is not a URL but a reference such as `photo:<uuid>`, which an `<img>` can't show. Either is short enough to save and send.

## Screens

The other screens of the app are in `screens`, by name. Params are text, so pass an id:

```tsx
import { Button, Screen, useNavigate, useParams, type PhoneApp } from '@bnana-phone/kit';

function Feed() {
  const navigate = useNavigate();

  return (
    <Screen title="Posts">
      <Button onClick={() => navigate.open('Post', { postId: '1' })}>First post</Button>
    </Screen>
  );
}

function Post() {
  const { postId } = useParams();
  const navigate = useNavigate();

  return (
    <Screen title={`Post ${postId}`} back>
      <Button onClick={() => navigate.back()}>Done</Button>
    </Screen>
  );
}

export default { home: Feed, screens: { Post } } satisfies PhoneApp;
```

The phone unmounts a screen while another one or another app is open, so state in it is lost.

## News from the resource

The client script of the app's resource can tell the app something without being asked, with an export of the phone. In Lua or TypeScript:

```ts
exports['bnana-phone-core'].sendToApp('posted', { postId: '1' });
```

A screen gets it with `useResourceNews`:

```tsx
import { useEffect, useState } from 'react';
import { Screen, callResource, useResourceNews } from '@bnana-phone/kit';

function Feed() {
  const [count, setCount] = useState(0);

  const load = async () => {
    const answer = await callResource('countPosts');
    if (typeof answer === 'number') setCount(answer);
  };

  useEffect(() => {
    void load();
  }, []);
  useResourceNews('posted', () => void load());

  return <Screen title="Posts">{count} posts</Screen>;
}
```

The phone keeps no news: what comes while the app isn't loaded, or while the screen isn't there, is lost. So load what matters again when the screen opens, as above. Check the data that comes with the news before you use it.

## Styles

The phone keeps the styles of an app inside of it, and shows what the player sees in a second page that only has a copy of the elements. So these don't work:

- `:hover`, `:active` and `:focus`. Use `[data-hover]`, `[data-pressed]` and `[data-focus]`.
- Variables on `:root`. Use a class or `:scope`. For the same reason Tailwind doesn't work as it is.
- `<style>` elements and CSS-in-JS that makes them, canvas, video, `blob:` pictures, fonts as `data:`, and the Web Animations API.

The names of `@keyframes` are common to the whole page; CSS modules make them unique.

## Actions

An app says what it wants, not which app does it. An action always opens a screen, and the player confirms there whatever sends or pays.

| Action         | Input                            | Result          |
| -------------- | -------------------------------- | --------------- |
| `photo.pick`   | None                             | The photo       |
| `photo.share`  | The photo                        | None            |
| `contact.pick` | None                             | Name and number |
| `contact.save` | Maybe number and name            | None            |
| `chat.open`    | Maybe number, text for the draft | None            |
| `call.start`   | Number                           | None            |
| `money.send`   | Maybe number, amount, a note     | Whether it went |
| `place.show`   | A place                          | None            |

Actions of a custom app begin with its id, as in `my-social:profile.open`. `isAvailable` is `false` if no app handles the action:

```ts
const profile = useAction('my-social:profile.open');
if (profile.isAvailable) profile.open({ userId });
```

`status` says what became of it: `idle`, `open`, `done` or `cancelled`. The result is in `value`. For the same action twice on one screen, give each a `key`: `usePhotoPicker({ key: 'before' })`. Both stay when the screen is shown again, so an effect that waits for `done` runs once more then: don't send anything to the server in it without checking whether that has happened already.

An app never decides from `money.send` that it was paid: check that on the server.

To do an action for other apps, name the screen in `handles` when the resource registers the app, such as `{ 'photo.share': 'NewPost' }`. The screen asks what it was opened for:

```ts
const request = useActionInput('photo.share');
// request.input.image, and request.finish() when it is done
```

## License

[MIT](LICENSE)
