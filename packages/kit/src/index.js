// The phone brings the kit and hands it to an app when it loads it. So this file only runs where
// something imports the kit without the phone, and says so before anything else can go wrong.
function missing() {
  throw new Error(
    '@bnana-phone/kit only has types: the phone provides the kit itself when it loads an app. ' +
      'Build the app with the plugin of @bnana-phone/kit/vite, which leaves the import as it is, ' +
      'and open it in the phone.'
  );
}

export const Button = missing();
export const Screen = missing();
export const callResource = missing();
export const phone = missing();
export const useAction = missing();
export const useContactPicker = missing();
export const usePhotoPicker = missing();
