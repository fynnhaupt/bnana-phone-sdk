import type { Provider } from '@bnana/contracts';

export function takeCall(this: void, callId: string, target: number): boolean {
  return exports['bnana-data'].routeCall(callId, target);
}

export function tellNumber(this: void, characterId: string): void {
  const number: string = exports['bnana-data'].getNumber(characterId);
  print(number);
}

export function provide(this: void, bank: Provider<'bank'>): void {
  // @ts-expect-error -- only the adapter provides domains
  exports['bnana-data'].provide('bank', bank);
}

exports['bnana-data'].registerApp({
  id: 'my-app',
  name: 'My App',
  icon: 'star',
  color: 'blue',
  kit: 1,
  module: 'dist/ui/app.js',
  styles: 'dist/ui/app.css',
  handles: { 'photo.share': 'NewPost' }
});
