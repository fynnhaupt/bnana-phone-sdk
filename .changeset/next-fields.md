---
'@bnana-phone/contracts': minor
---

Add what the next features of the phone need. All fields are optional, so the contract stays version 1, but a `Provider` in TypeScript has to have the new actions:

- Messages have the content `payment`, which only the data resource writes. `SendableContent` is everything else, for `messages.send` and `sendMessage`. `bank.sendMoney` takes `isInChat` and can answer with the `chat`.
- New actions `messages.search` and `ads.search`.
- New action `vehicles.payImpound`, which the phone offers with `canPayImpound`.
- New event `bnana-phone-data:serviceCallDeclined`: the player whom `routeCall` rang doesn't take the call.
- `Settings` has `hasTouchSounds`, and `notifications` has `ads` and `apps`. Left out, they count as on.
- `world` can tell when the city restarts (`restartsAt`, `restartChanged`) and what the status bar shows (`device`, `deviceChanged`).
- `CoreClientExports` has `sendToApp`, with which a client script sends news to its custom app.
