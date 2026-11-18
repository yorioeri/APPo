import React from 'react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  t: (s: string) => string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({t}) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        top: 6,
        left: 16,
        right: 16,
        zIndex: 60,
        background: 'var(--ambbg)',
        color: 'var(--amb)',
        borderRadius: 16,
        padding: '6px 12px',
        fontSize: '0.78em',
        fontWeight: 700,
        textAlign: 'center',
        boxShadow: 'var(--sh)',
      }}
    >
      {t('Offline Mode — Gumagamit ng lokal na data.')}
    </div>
  );
};
