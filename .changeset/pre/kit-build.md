---
'@bnana-phone/kit': minor
---

Build apps in the way the phone is going to load them, and add the missing types:

- `app.js` has no imports any more: it takes React and the kit from the phone. Apps built with 0.0.0 can't be loaded.
- Imported images and fonts are files in `assets/`, no longer part of `app.js` and `app.css`.
- The build fails on workers, imports that would stay, and URLs that AmericasM refuses. The option `textLinks` is for links that are only text.
- `useNavigate` and `useParams` go from one screen of an app to another.
- `Picture` shows a photo, also one that the phone keeps itself and that has no URL.
- `useActionInput` gives a screen what another app asked for, and `finish` answers it.
- New action `contact.save`. For `chat.open` and `money.send` every input is optional.
- An action has a `status`, and `useAction` and the pickers take a `key`.
