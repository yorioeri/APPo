import React from 'react';
import {AppIcon} from './Icons';
import type {CareFolder} from './CareTab';
import type {TabId} from '../data/appoData';
import {fmtTime, getGreetingPart, type MedItem, type ReminderItem} from '../utils/schedule';

interface HomeTabProps {
  active: boolean;
  userName: string;
  meds: MedItem[];
  rem: ReminderItem[];
  screenTimeLabel: string;
  onTab: (id: TabId) => void;
  onOpenCareFolder: (folder: CareFolder) => void;
  onOpenChat: () => void;
  onAddRem: () => void;
  t: (s: string) => string;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  active,
  userName,
  meds,
  rem,
  screenTimeLabel,
  onTab,
  onOpenCareFolder,
  onOpenChat,
  onAddRem,
  t,
}) => {
  const greetPart = getGreetingPart(new Date().getHours());
  const displayName = userName.trim() || 'Lola Aida';
  const dm = meds.filter(m => m.s).length;
  const nm = meds.find(m => !m.s);
  const dr = rem.filter(r => r.s).length;
  const nr = rem.find(r => !r.s);

  const medPct = meds.length ? (dm / meds.length) * 100 : 0;
  const remPct = rem.length ? (dr / rem.length) * 100 : 0;

  const medSummary = !meds.length
    ? t('Walang gamot')
    : nm
      ? t(`Susunod: ${fmtTime(nm.t)}`)
      : t('Tapos na lahat');
  const remSummary = !rem.length
    ? t('Walang paalala')
    : nr
      ? t(`Susunod: ${nr.n}`)
      : t('Tapos na lahat');

  return (
    <div className={`tab${active ? ' on' : ''}`} id="t-home">
      <div className="ghead">
        <h1 className="g" id="hello">
          {t(`Magandang ${greetPart},`)}
          <br />
          {displayName}!
        </h1>
        <div className="ghead-actions">
          <button type="button" className="btn p talk-appo-btn" onClick={onOpenChat}>
            <AppIcon name="chat" size={22} />
            {t('Kausapin si APPo')}
          </button>
          <button type="button" className="btn sm" onClick={onAddRem}>
            <AppIcon name="plus" size={22} />
            {t('Magdagdag ng paalala')}
          </button>
        </div>
      </div>
      <hr />
      <div className="card">
        <h2>{t('Daily Health Summary')}</h2>
        <button className="sr" onClick={() => onOpenCareFolder('meds')}>
          <div className="ring sm" id="rg1" style={{'--p': medPct} as React.CSSProperties}>
            <b id="rt1">
              {dm}/{meds.length}
            </b>
          </div>
          <span className="st2">
            <b>{t('Gamot')}</b>
            <span id="rs1">{medSummary}</span>
          </span>
        </button>
        <button className="sr" onClick={() => onOpenCareFolder('rem')}>
          <div className="ring sm" id="rg2" style={{'--p': remPct} as React.CSSProperties}>
            <b id="rt2">
              {dr}/{rem.length}
            </b>
          </div>
          <span className="st2">
            <b>{t('Mga Paalala')}</b>
            <span id="rs2">{remSummary}</span>
          </span>
        </button>
        <div className="sr">
          <span className="ic">
            <AppIcon name="phone" size={26} />
          </span>
          <span className="st2">
            <b>{t('Screentime')}</b>
            <span>{t(screenTimeLabel)}</span>
          </span>
        </div>
      </div>

      <h2 className="lead">{t('Ano ang kailangan ninyo?')}</h2>
      <div className="grid">
        <button className="tile" onClick={() => onTab('care')}>
          <div className="ib">
            <AppIcon name="heart" size={26} />
          </div>
          <b>{t('Alaga sa Katawan')}</b>
          <span>{t('Mga paalala')}</span>
        </button>
        <button className="tile" onClick={() => onTab('what')}>
          <div className="ib">
            <AppIcon name="cam" size={26} />
          </div>
          <b>{t('Ano ’To?')}</b>
          <span>{t('Ituro at alamin')}</span>
        </button>
        <button className="tile" onClick={() => onTab('safe')}>
          <div className="ib">
            <AppIcon name="shield" size={26} />
          </div>
          <b>{t('Safe Ba ’To?')}</b>
          <span>{t('Scam ba o hindi?')}</span>
        </button>
        <button className="tile" onClick={() => onOpenCareFolder('sleep')}>
          <div className="ib">
            <AppIcon name="moon" size={26} />
          </div>
          <b>{t('Tulog')}</b>
          <span>{t('Pahinga')}</span>
        </button>
        <button
          className="tile sg"
          aria-label={`${t('APPo Social Guide')}. ${t('Tulong sa Facebook at online')}`}
          onClick={() => onTab('social')}
        >
          <AppIcon name="chat" size={36} />
          <div>
            <b>{t('APPo Social Guide')}</b>
            <br />
            <span>{t('Tulong sa Facebook at online')}</span>
          </div>
        </button>
      </div>
    </div>
  );
};
