import React, {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  t: (s: string) => string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({t}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <div className="row" style={{marginTop: 8}}>
        <button className="btn p" style={{width: '100%'}} onClick={() => void install()}>
          {t('I-install ang APPo sa Phone')}
        </button>
      </div>
    );
  }

  if (isIOS) {
    return (
      <div className="row" style={{marginTop: 8}}>
        <button className="btn" style={{width: '100%'}} onClick={() => setShowIOSGuide(v => !v)}>
          {t('I-install sa iPhone / iPad')}
        </button>
        {showIOSGuide && (
          <div className="card" style={{width: '100%', marginTop: 8, marginBottom: 0}}>
            <p className="note" style={{marginBottom: 4}}>
              {t('1. Tap the Share button in Safari toolbar.')}
            </p>
            <p className="note" style={{marginBottom: 0}}>
              {t('2. Scroll down and tap Add to Home Screen.')}
            </p>
          </div>
        )}
      </div>
    );
  }

  return null;
};
