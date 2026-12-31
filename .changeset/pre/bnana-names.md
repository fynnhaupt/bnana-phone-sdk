---
'@bnana/contracts': minor
'@bnana/kit': minor
---

Bnana gets more than one device, so the names no longer say "phone" where something belongs to all of them. The packages were `@bnana-phone/contracts` and `@bnana-phone/kit` before. There are no aliases for the old names, and apps have to be built again:

- The resources are now called `bnana-core` and `bnana-data`. Their exports and events have the new names too, such as `bnana-data:serviceCall`.
- Contracts: `Player` in place of `PhonePlayer`, and `News` in place of `PhoneNews`.
- Kit: `BnanaApp` in place of `PhoneApp`, `device` and its type `Device` in place of `phone` and `Phone`, and `DeviceActions` in place of `PhoneActions`.
- The Vite plugin: `bnanaApp` with `BnanaAppOptions`, in place of `phoneApp` with `PhoneAppOptions`. What it builds asks `Symbol.for('bnana')` for React and the kit.
