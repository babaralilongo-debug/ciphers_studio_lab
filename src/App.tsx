import React, { useEffect, useState } from 'react';
import { DoubleColumnarPlayground } from './components/DoubleColumnarPlayground';
import { GenericCipherPlayground } from './components/GenericCipherPlayground';
import { HomeHub } from './components/HomeHub';
import type { CipherId } from './types/cipher';

type ActiveView = 'home' | CipherId;

const VALID_CIPHER_IDS: CipherId[] = [
  'caesar',
  'hill',
  'playfair',
  'rail-fence',
  'single-columnar',
  'double-columnar',
  'otp',
  'vernam',
  'xor',
  'des',
  'rsa-signature',
];

function parseViewFromHash(hash: string): ActiveView | null {
  if (hash === '' || hash === '#home') return 'home';
  if (hash.startsWith('#cipher=')) {
    const candidate = hash.slice('#cipher='.length) as CipherId;
    if (VALID_CIPHER_IDS.includes(candidate)) {
      return candidate;
    }
  }
  return null;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window === 'undefined') return 'home';
    return parseViewFromHash(window.location.hash) ?? 'home';
  });

  useEffect(() => {
    document.title = 'Ciphers Studio Lab';
    const handleHashChange = () => {
      const parsed = parseViewFromHash(window.location.hash);
      if (parsed !== null) {
        setActiveView(parsed);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToView = (nextView: ActiveView) => {
    setActiveView(nextView);
    if (typeof window !== 'undefined') {
      const targetHash = nextView === 'home' ? '#home' : `#cipher=${nextView}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  if (activeView === 'home') {
    return <HomeHub onSelectCipher={(id) => navigateToView(id)} />;
  }

  if (activeView === 'double-columnar') {
    return <DoubleColumnarPlayground onBackHome={() => navigateToView('home')} />;
  }

  return (
    <GenericCipherPlayground
      key={activeView}
      cipherId={activeView}
      onBackHome={() => navigateToView('home')}
    />
  );
}
