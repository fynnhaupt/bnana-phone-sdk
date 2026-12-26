// Checked by `pnpm type-check`. Each line below a `@ts-expect-error` has to be wrong, or tsc fails.

import {
  Button,
  Screen,
  callResource,
  phone,
  useAction,
  useContactPicker,
  usePhotoPicker,
  type ActionResult,
  type PhoneApp,
  type PickedContact,
  type PickedPhoto
} from '@bnana-phone/kit';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
declare function expect<T extends true>(): T;

// These also fail when a type becomes too loose, such as `any`.
expect<Equal<ActionResult<'photo.pick'>, PickedPhoto>>();
expect<Equal<ActionResult<'contact.pick'>, { name: string; number: string }>>();
expect<Equal<ActionResult<'contact.pick'>, PickedContact>>();
expect<Equal<ActionResult<'money.send'>, boolean>>();
/** What another app gives back is not known here. */
expect<Equal<ActionResult<'my-social:profile.open'>, unknown>>();

function NewPost() {
  const photo = usePhotoPicker();

  return (
    <Screen title="New post" back>
      <Button onClick={photo.open}>Choose photo</Button>
      {photo.value && <img src={photo.value.image} alt="" />}
      <Button onClick={() => callResource('post', { image: photo.value?.image })}>Post</Button>
      <Button onClick={() => phone.call('555-0142')}>Call support</Button>
    </Screen>
  );
}

function Friend({ userId }: { userId: string }) {
  const contact = useContactPicker();
  const payment = useAction('money.send');
  const profile = useAction('my-social:profile.open');

  const number: string | undefined = contact.value?.number;
  const went: boolean | undefined = payment.value;

  return (
    <Screen title={contact.value?.name ?? 'Friend'}>
      {profile.isAvailable && <Button onClick={() => profile.open({ userId })}>Profile</Button>}
      <Button onClick={() => payment.open({ number: number ?? '555-0142', amount: 20 })}>
        {went === true ? 'Sent' : 'Send money'}
      </Button>
    </Screen>
  );
}

export default {
  home: () => <Friend userId="1" />,
  screens: { NewPost }
} satisfies PhoneApp;

export function useMistakes() {
  // @ts-expect-error -- an action without a prefix that isn't ours
  useAction('photo.steal');
  // @ts-expect-error -- the amount is missing
  useAction('money.send').open({ number: '555-0142' });
  // @ts-expect-error -- picking takes no input
  usePhotoPicker().open({ image: '' });
  // @ts-expect-error -- it may not have been chosen yet
  void usePhotoPicker().value.image;
  // @ts-expect-error -- a number is text
  phone.call(5550142);
  // @ts-expect-error -- a place needs an id and a name
  phone.setWaypoint({ position: { x: 0, y: 0, z: 0 } });
  // @ts-expect-error -- the answer of the resource has to be checked first
  void callResource('post').then((answer) => answer.id);
}

// @ts-expect-error -- a screen needs a title
export const untitled = <Screen>Text</Screen>;

// @ts-expect-error -- an app needs a screen to start with
export const empty: PhoneApp = { screens: { NewPost } };
