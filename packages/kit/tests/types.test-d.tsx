// Checked by `pnpm type-check`. Each line below a `@ts-expect-error` has to be wrong, or tsc fails.

import {
  Button,
  Picture,
  Screen,
  callResource,
  phone,
  useAction,
  useActionInput,
  useContactPicker,
  useNavigate,
  useParams,
  usePhotoPicker,
  useResourceNews,
  type ActionInput,
  type ActionResult,
  type ActionStatus,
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
expect<Equal<ActionInput<'contact.save'>, { number?: string; name?: string }>>();
expect<Equal<ActionInput<'chat.open'>, { number?: string; text?: string }>>();

function NewPost() {
  const photo = usePhotoPicker();
  // Opened by `photo.share` of another app.
  const request = useActionInput('photo.share');
  const shared: string | undefined = request?.input.image;

  return (
    <Screen title="New post" back>
      <Button onClick={photo.open}>Choose photo</Button>
      {photo.value && <Picture image={photo.value.image} alt="" />}
      {request && <Button onClick={request.finish}>Share {shared}</Button>}
      <Button onClick={() => callResource('post', { image: photo.value?.image })}>Post</Button>
      <Button onClick={() => phone.call('555-0142')}>Call support</Button>
    </Screen>
  );
}

function Friend() {
  const navigate = useNavigate();
  const { userId } = useParams();
  expect<Equal<typeof userId, string | undefined>>();

  const contact = useContactPicker();
  const payment = useAction('money.send');
  const profile = useAction('my-social:profile.open');

  const number: string | undefined = contact.value?.number;
  expect<Equal<typeof payment.status, ActionStatus>>();
  const went: boolean | undefined = payment.value;

  useResourceNews('friendCameOnline', (data) => {
    expect<Equal<typeof data, unknown>>();
    if (typeof data === 'string') navigate.open('NewPost', { userId: data });
  });

  const save = useAction('contact.save');
  const before = usePhotoPicker({ key: 'before' });
  const after = usePhotoPicker({ key: 'after' });

  return (
    <Screen title={contact.value?.name ?? 'Friend'}>
      <Button onClick={before.open}>{before.value?.image ?? 'Before'}</Button>
      <Button onClick={after.open}>{after.value?.image ?? 'After'}</Button>
      <Button onClick={() => navigate.open('NewPost', { userId: userId ?? '1' })}>New post</Button>
      <Button onClick={navigate.back}>Back</Button>
      <Button onClick={() => save.open({ number })}>Save</Button>
      {profile.isAvailable && <Button onClick={() => profile.open({ userId })}>Profile</Button>}
      <Button onClick={() => payment.open({ number: number ?? '555-0142', amount: 20 })}>
        {went === true ? 'Sent' : 'Send money'}
      </Button>
    </Screen>
  );
}

export default {
  home: Friend,
  screens: { NewPost }
} satisfies PhoneApp;

export function useMistakes() {
  // @ts-expect-error -- an action without a prefix that isn't ours
  useAction('photo.steal');
  // @ts-expect-error -- an amount is a number
  useAction('money.send').open({ amount: '20' });
  // @ts-expect-error -- the input is missing
  useAction('call.start').open();
  // @ts-expect-error -- who picks has to give what was picked
  useActionInput('contact.pick')?.finish();
  // @ts-expect-error -- not what was asked for
  useActionInput('contact.pick')?.finish({ image: '' });
  // @ts-expect-error -- the input of an action of another app has to be checked first
  void useActionInput('my-social:profile.open')?.input.userId;
  // @ts-expect-error -- params are text
  useNavigate().open('Post', { id: 1 });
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
  // @ts-expect-error -- news of the resource has to be checked first
  useResourceNews('posted', (data) => void data.id);
  // @ts-expect-error -- it needs a function that gets the news
  useResourceNews('posted');
}

// @ts-expect-error -- a screen needs a title
export const untitled = <Screen>Text</Screen>;

// @ts-expect-error -- an app needs a screen to start with
export const empty: PhoneApp = { screens: { NewPost } };

// @ts-expect-error -- a picture needs a text for those who can't see it
export const undescribed = <Picture image="photo:1" />;
