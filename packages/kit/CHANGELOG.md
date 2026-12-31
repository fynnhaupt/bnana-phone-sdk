# @bnana/kit

## 0.1.0-rc.3

### Minor Changes

- [#14](https://github.com/fynnhaupt/bnana-sdk/pull/14) [`89dd75c`](https://github.com/fynnhaupt/bnana-sdk/commit/89dd75cd5ab1a8d0c6f489e3bb62867e75a6f9d6) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Bnana gets more than one device, so the names no longer say "phone" where something belongs to all of them. The packages were `@bnana-phone/contracts` and `@bnana-phone/kit` before. There are no aliases for the old names, and apps have to be built again:

  - The resources are now called `bnana-core` and `bnana-data`. Their exports and events have the new names too, such as `bnana-data:serviceCall`.
  - Contracts: `Player` in place of `PhonePlayer`, and `News` in place of `PhoneNews`.
  - Kit: `BnanaApp` in place of `PhoneApp`, `device` and its type `Device` in place of `phone` and `Phone`, and `DeviceActions` in place of `PhoneActions`.
  - The Vite plugin: `bnanaApp` with `BnanaAppOptions`, in place of `phoneApp` with `PhoneAppOptions`. What it builds asks `Symbol.for('bnana')` for React and the kit.

### Patch Changes

- Updated dependencies [[`89dd75c`](https://github.com/fynnhaupt/bnana-sdk/commit/89dd75cd5ab1a8d0c6f489e3bb62867e75a6f9d6)]:
  - @bnana/contracts@0.1.0-rc.3

## 0.1.0-rc.2

### Patch Changes

- [#9](https://github.com/fynnhaupt/bnana-phone-sdk/pull/9) [`dd2c25f`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/dd2c25ff9ea0fdd55a6b8a12d853ded1f19c6ff9) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - The READMEs no longer say that the phone can't use the contract and load custom apps yet: it does since `0.1.0-rc.0` of `bnana-phone-core` and `bnana-phone-data`.
- Updated dependencies [[`dd2c25f`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/dd2c25ff9ea0fdd55a6b8a12d853ded1f19c6ff9)]:
  - @bnana-phone/contracts@0.1.0-rc.2

## 0.1.0-rc.1

### Minor Changes

- [#7](https://github.com/fynnhaupt/bnana-phone-sdk/pull/7) [`e7bf89c`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/e7bf89c69a4593e9b61ff3d29fa20d7900c729a5) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Add `useResourceNews`: an app gets news that the client script of its own resource sends with `sendToApp`.

### Patch Changes

- Updated dependencies [[`e7bf89c`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/e7bf89c69a4593e9b61ff3d29fa20d7900c729a5)]:
  - @bnana-phone/contracts@0.1.0-rc.1

## 0.1.0-rc.0

### Minor Changes

- [#5](https://github.com/fynnhaupt/bnana-phone-sdk/pull/5) [`d5411c2`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/d5411c2d620d70aafe068d10bc578a82b791862b) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Build apps in the way the phone is going to load them, and add the missing types:

  - `app.js` has no imports any more: it takes React and the kit from the phone. Apps built with 0.0.0 can't be loaded.
  - Imported images and fonts are files in `assets/`, no longer part of `app.js` and `app.css`.
  - The build fails on workers, imports that would stay, and URLs that AmericasM refuses. The option `textLinks` is for links that are only text.
  - `useNavigate` and `useParams` go from one screen of an app to another.
  - `Picture` shows a photo, also one that the phone keeps itself and that has no URL.
  - `useActionInput` gives a screen what another app asked for, and `finish` answers it.
  - New action `contact.save`. For `chat.open` and `money.send` every input is optional.
  - An action has a `status`, and `useAction` and the pickers take a `key`.

### Patch Changes

- Updated dependencies [[`713ec0e`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/713ec0e886462f4e23663aaab065eb5fcf6fc6bf), [`5b84356`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/5b8435692c2ff83b2bde3aa73bcd53b12f3468b5), [`33fa864`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/33fa864764c78c107971c25a6698d0a04089fad3)]:
  - @bnana-phone/contracts@0.1.0-rc.0
