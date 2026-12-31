import type { DeviceDefinition } from '@bnana/contracts';

const phone: DeviceDefinition = {
  contract: 1,
  id: 'phone',
  models: {
    own: 'my_phone_self',
    others: { black: 'my_phone_black', white: 'my_phone_white', yellow: 'my_phone_yellow' }
  },
  textures: {
    pack: 'my_phone',
    body: { black: 'body_black', white: 'body_white', yellow: 'body_yellow' },
    home: 'home',
    keyHints: 'key_hints'
  },
  screen: {
    texture: '0x76bb9bc0e95902f1',
    material: 2,
    slot: 6,
    corners: [
      { x: -0.039, y: -0.01, z: 0.094 },
      { x: 0.039, y: -0.01, z: 0.094 },
      { x: 0.039, y: -0.01, z: -0.074 },
      { x: -0.039, y: -0.01, z: -0.074 }
    ]
  },
  keyHints: {
    corners: [
      { x: 0.042, y: -0.01, z: 0.094 },
      { x: 0.085, y: -0.04, z: 0.094 },
      { x: 0.085, y: -0.04, z: -0.074 },
      { x: 0.042, y: -0.01, z: -0.074 }
    ]
  }
};

exports['bnana-core'].registerDevice(phone);

AddEventHandler('onClientResourceStart', (resource) => {
  if (resource === 'bnana-core') exports['bnana-core'].registerDevice(phone);
});

RegisterCommand('phone', () => {
  exports['bnana-core'].toggleDevice();
});
RegisterKeyMapping('phone', 'Take the phone out or put it away', 'keyboard', 'UP');
