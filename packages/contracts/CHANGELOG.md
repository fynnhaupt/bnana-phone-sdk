# @bnana-phone/contracts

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
