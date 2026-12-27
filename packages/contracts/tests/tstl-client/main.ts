export function tellNewPost(this: void, postId: string): void {
  exports['bnana-phone-core'].sendToApp('posted', { postId });
}

export function provide(this: void): void {
  // @ts-expect-error -- `registerApp` is an export of the server
  exports['bnana-phone-core'].registerApp({});
}
