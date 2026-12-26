---
'@bnana-phone/contracts': minor
---

Prepare the contract for being built:

- Custom apps: `CustomApp`, `RegisteredApp`, and `registerApp` for their resources. `AppId` also takes their ids; `BuiltInAppId` is the closed list. `config` can name the app for an action in `defaultApps`.
- Photos can be saved in the data resource: `photos.add` takes `{ id, image, takenAt }` and answers with the photo, and the new action `photos.loadImage` gives the picture of a reference.
- `notes.save`, `contacts.saveContact`, `places.save`, `alarms.save`, `calendar.add`, `messages.createGroup` and `messages.addMembers` can fail with `full`: a limit of the data resource is reached. So can `sendMail`, `sendMessage` and `addEvent`, with their result `Sent`.
- `CoreError` has `too-many-requests`, and `SavedPlace` has `placeId`.
- Limits and rules that the types can't show are in the comments.
