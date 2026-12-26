import type { Provider } from '@bnana-phone/contracts';

const config: Provider<'config'> = {
  contract: 1,
  load: () => ({
    hiddenApps: ['weather'],
    catalogue: [],
    services: [
      {
        id: 'police',
        name: 'Police',
        number: '911',
        icon: 'siren',
        color: 'blue',
        isOnDuty: true
      }
    ],
    sites: []
  }),
  actions: {}
};

exports['bnana-phone-data'].provide('config', config);
