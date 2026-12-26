import './styles.css';

import { Button, Screen, usePhotoPicker, type PhoneApp } from '@bnana-phone/kit';
import { lazy, Suspense, useState } from 'react';
import { createPortal } from 'react-dom';

import { useLegacy } from '../legacy/index.cjs';
import picture from './picture.png';

const Later = lazy(() => import('./later.tsx'));

function Home() {
  const photo = usePhotoPicker();
  const [isOpen, setIsOpen] = useState(false);
  const legacy = useLegacy();

  return (
    <Screen title={legacy}>
      <Button onClick={() => setIsOpen(!isOpen)}>Open</Button>
      <img src={photo.value?.image ?? picture} alt="" />
      {isOpen && createPortal(<Later />, document.body)}
      <Suspense fallback={null}>
        <Later />
      </Suspense>
    </Screen>
  );
}

export default { home: Home } satisfies PhoneApp;
