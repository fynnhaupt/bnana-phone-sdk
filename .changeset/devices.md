---
'@bnana/contracts': minor
---

Prepare the contract for more than one device. It stays version 1:

- `Identity` has `devices`: which ones the character owns. Left out, it is all that the server runs.
- `home` has a home screen for each device: `homes` in place of `home`, and `save` takes the `device`. The installed apps are the same on all of them.
- `wallpaperPhotoId`, `phoneColor` (now `color`) and `hasKeyHints` move from `Settings` to the new `DeviceSettings`. The snapshot of `settings` has them in `devices`, and the new action `saveDevice` saves those of one device. Their defaults move from `defaultSettings` of `config` to the new `defaultDeviceSettings`, which has them for each device.
- A resource adds a device with `registerDevice`, a new export of core on the client. `DeviceDefinition` is what it says about its models and textures.
