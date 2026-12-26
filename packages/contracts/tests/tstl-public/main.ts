import type { Provider } from '@bnana-phone/contracts';

export function takeCall(this: void, callId: string, target: number): boolean {
  return exports['bnana-phone-data'].routeCall(callId, target);
}

export function tellNumber(this: void, characterId: string): void {
  const number: string = exports['bnana-phone-data'].getNumber(characterId);
  print(number);
}

export function provide(this: void, bank: Provider<'bank'>): void {
  // @ts-expect-error -- only the adapter provides domains
  exports['bnana-phone-data'].provide('bank', bank);
}

exports['bnana-phone-data'].registerApp({
  id: 'my-app',
  name: 'My App',
  icon: 'star',
  color: 'blue',
  kit: 1,
  module: 'dist/ui/app.js',
  styles: 'dist/ui/app.css',
  handles: { 'photo.share': 'NewPost' }
});
