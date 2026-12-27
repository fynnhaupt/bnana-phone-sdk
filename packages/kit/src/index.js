// The phone brings the kit and hands it to an app when it loads it. So this file only runs where
// something imports the kit without the phone, and says so before anything else can go wrong.
function missing() {
  throw new Error(
    '@bnana-phone/kit only has types: the phone provides the kit itself when it loads an app. ' +
      'Build the app with the plugin of @bnana-phone/kit/vite, which takes the kit from the phone, ' +
      'and open it there.'
  );
}

export const Button = missing();
export const Picture = missing();
export const Screen = missing();
export const callResource = missing();
export const phone = missing();
export const useAction = missing();
export const useActionInput = missing();
export const useContactPicker = missing();
export const useNavigate = missing();
export const useParams = missing();
export const usePhotoPicker = missing();
export const useResourceNews = missing();
