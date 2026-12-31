# @bnana/contracts

## 0.1.0-rc.3

### Minor Changes

- [#14](https://github.com/fynnhaupt/bnana-sdk/pull/14) [`89dd75c`](https://github.com/fynnhaupt/bnana-sdk/commit/89dd75cd5ab1a8d0c6f489e3bb62867e75a6f9d6) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Bnana gets more than one device, so the names no longer say "phone" where something belongs to all of them. The packages were `@bnana-phone/contracts` and `@bnana-phone/kit` before. There are no aliases for the old names, and apps have to be built again:

  - The resources are now called `bnana-core` and `bnana-data`. Their exports and events have the new names too, such as `bnana-data:serviceCall`.
  - Contracts: `Player` in place of `PhonePlayer`, and `News` in place of `PhoneNews`.
  - Kit: `BnanaApp` in place of `PhoneApp`, `device` and its type `Device` in place of `phone` and `Phone`, and `DeviceActions` in place of `PhoneActions`.
  - The Vite plugin: `bnanaApp` with `BnanaAppOptions`, in place of `phoneApp` with `PhoneAppOptions`. What it builds asks `Symbol.for('bnana')` for React and the kit.

## 0.1.0-rc.2

### Patch Changes

- [#9](https://github.com/fynnhaupt/bnana-phone-sdk/pull/9) [`dd2c25f`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/dd2c25ff9ea0fdd55a6b8a12d853ded1f19c6ff9) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - The READMEs no longer say that the phone can't use the contract and load custom apps yet: it does since `0.1.0-rc.0` of `bnana-phone-core` and `bnana-phone-data`.

## 0.1.0-rc.1

### Minor Changes

- [#7](https://github.com/fynnhaupt/bnana-phone-sdk/pull/7) [`e7bf89c`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/e7bf89c69a4593e9b61ff3d29fa20d7900c729a5) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Add what the next features of the phone need. All fields are optional, so the contract stays version 1, but a `Provider` in TypeScript has to have the new actions:

  - Messages have the content `payment`, which only the data resource writes. `SendableContent` is everything else, for `messages.send` and `sendMessage`. `bank.sendMoney` takes `isInChat` and can answer with the `chat`.
  - New actions `messages.search` and `ads.search`.
  - New action `vehicles.payImpound`, which the phone offers with `canPayImpound`.
  - New event `bnana-phone-data:serviceCallDeclined`: the player whom `routeCall` rang doesn't take the call.
  - `Settings` has `hasTouchSounds`, and `notifications` has `ads` and `apps`. Left out, they count as on.
  - `world` can tell when the city restarts (`restartsAt`, `restartChanged`) and what the status bar shows (`device`, `deviceChanged`).
  - `CoreClientExports` has `sendToApp`, with which a client script sends news to its custom app.

## 0.1.0-rc.0

### Minor Changes

- [#4](https://github.com/fynnhaupt/bnana-phone-sdk/pull/4) [`713ec0e`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/713ec0e886462f4e23663aaab065eb5fcf6fc6bf) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Prepare the contract for being built:

  - Custom apps: `CustomApp`, `RegisteredApp`, and `registerApp` for their resources. `AppId` also takes their ids; `BuiltInAppId` is the closed list. `config` can name the app for an action in `defaultApps`.
  - Photos can be saved in the data resource: `photos.add` takes `{ id, image, takenAt }` and answers with the photo, and the new action `photos.loadImage` gives the picture of a reference.
  - `notes.save`, `contacts.saveContact`, `places.save`, `alarms.save`, `calendar.add`, `messages.createGroup` and `messages.addMembers` can fail with `full`: a limit of the data resource is reached. So can `sendMail`, `sendMessage` and `addEvent`, with their result `Sent`.
  - `CoreError` has `too-many-requests`, and `SavedPlace` has `placeId`.
  - Limits and rules that the types can't show are in the comments.

- [#3](https://github.com/fynnhaupt/bnana-phone-sdk/pull/3) [`5b84356`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/5b8435692c2ff83b2bde3aa73bcd53b12f3468b5) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - Add the required field `hasKeyHints` to `Settings`: whether the hints for the keys are shown next to the phone.

- [#5](https://github.com/fynnhaupt/bnana-phone-sdk/pull/5) [`33fa864`](https://github.com/fynnhaupt/bnana-phone-sdk/commit/33fa864764c78c107971c25a6698d0a04089fad3) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - `CatalogueApp` has `addedAt` in place of `isNew`: an app is under "New" for 14 days, and `bnana-phone-data` remembers since when it is there. `RegisteredApp` has it too.
