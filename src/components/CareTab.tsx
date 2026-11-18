import React from 'react';
import {AppIcon, MedsFolderSvg, RemFolderSvg, SleepFolderSvg} from './Icons';
import {MO, WD} from '../data/appoData';
import {
  computeMedLayout,
  fmtTime,
  type MedItem,
  type ReminderItem,
  type SleepEntry,
} from '../utils/schedule';

export type CareFolder = 'meds' | 'rem' | 'sleep';

interface CareTabProps {
  active: boolean;
  activeFolder: CareFolder | null;
  onSelectFolder: (folder: CareFolder | null) => void;
  meds: MedItem[];
  rem: ReminderItem[];
  bed: string;
  wake: string;
  sleepResult: string;
  hist: SleepEntry[];
  onToggleMed: (index: number) => void;
  onDeleteMed: (index: number) => void;
  onAddMed: () => void;
  onToggleRem: (index: number) => void;
  onDeleteRem: (index: number) => void;
  onAddRem: () => void;
  onBedChange: (v: string) => void;
  onWakeChange: (v: string) => void;
  onSaveSleep: () => void;
  t: (s: string) => string;
}

export const CareTab: React.FC<CareTabProps> = ({
  active,
  activeFolder,
  onSelectFolder,
  meds,
  rem,
  bed,
  wake,
  sleepResult,
  hist,
  onToggleMed,
  onDeleteMed,
  onAddMed,
  onToggleRem,
  onDeleteRem,
  onAddRem,
  onBedChange,
  onWakeChange,
  onSaveSleep,
  t,
}) => {
  const today = new Date();
  const {ys, height, fillHeight} = computeMedLayout(meds);
  const doneMeds = meds.filter(m => m.s).length;
  const doneRem = rem.filter(r => r.s).length;
  const nextMed = meds.find(m => !m.s);
  const nextRem = rem.find(r => !r.s);
  const doneTotal = doneMeds + doneRem;
  const allTotal = meds.length + rem.length;
  const lastSleep = hist[hist.length - 1];
  const lastSleepHours = lastSleep ? lastSleep.h : 7;

  const nextFolder: CareFolder = nextMed ? 'meds' : nextRem ? 'rem' : 'meds';
  const nextSummary = nextMed
    ? `${t(`Susunod: ${fmtTime(nextMed.t)}`)} · ${t(nextMed.n)}`
    : nextRem
      ? t(`Susunod: ${nextRem.n}`)
      : t('Tapos na lahat');

  return (
    <div className={`tab${active ? ' on' : ''}`} id="t-care">
      {activeFolder === null ? (
        <div className="care-home">
          <button
            type="button"
            className="care-today-bar"
            onClick={() => onSelectFolder(nextFolder)}
          >
            <div className="care-today-date" aria-hidden="true">
              <b>{today.getDate()}</b>
              <span>{t(`${MO[today.getMonth()]} ${today.getDate()}`).split(' ')[0]}</span>
            </div>
            <div className="care-today-info">
              <b>{t('Alaga ngayong araw')}</b>
              <span>{nextSummary}</span>
            </div>
            <div className="care-today-count">
              <b>
                {doneTotal}/{allTotal}
              </b>
            </div>
          </button>

          <p className="note care-subnote">{t('Pumili ng folder sa ibaba para tingnan o i-update.')}</p>

          <div className="care-folders">
            <button
              type="button"
              className="care-folder care-folder-meds"
              onClick={() => onSelectFolder('meds')}
            >
              <div className="care-folder-top">
                <span className="care-folder-title">{t('Gamot')}</span>
                <span className="care-folder-meta">
                  {t(`${doneMeds} sa ${meds.length} ang nakita`)}
                </span>
              </div>
              <div className="care-folder-art">
                <MedsFolderSvg />
              </div>
            </button>

            <button
              type="button"
              className="care-folder care-folder-rem"
              onClick={() => onSelectFolder('rem')}
            >
              <div className="care-folder-top">
                <span className="care-folder-title">{t('Mga Paalala')}</span>
                <span className="care-folder-meta">
                  {t(`${doneRem} sa ${rem.length} ang tapos na`)}
                </span>
              </div>
              <div className="care-folder-art">
                <RemFolderSvg />
              </div>
            </button>

            <button
              type="button"
              className="care-folder care-folder-sleep"
              onClick={() => onSelectFolder('sleep')}
            >
              <div className="care-folder-top">
                <span className="care-folder-title">{t('Tulog')}</span>
                <span className="care-folder-meta">
                  {lastSleepHours} {t('oras')} · {t('Kagabi')}
                </span>
              </div>
              <div className="care-folder-art">
                <SleepFolderSvg />
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="care-folder-detail">
          <div className="care-folder-nav">
            <button
              type="button"
              className="icb chat-back-btn"
              onClick={() => onSelectFolder(null)}
              aria-label={t('Bumalik')}
            >
              <AppIcon name="back" size={22} />
            </button>
            <div className="care-folder-tabs">
              <button
                type="button"
                className={`btn sm${activeFolder === 'meds' ? ' sel' : ''}`}
                onClick={() => onSelectFolder('meds')}
              >
                {t('Gamot')}
              </button>
              <button
                type="button"
                className={`btn sm${activeFolder === 'rem' ? ' sel' : ''}`}
                onClick={() => onSelectFolder('rem')}
              >
                {t('Mga Paalala')}
              </button>
              <button
                type="button"
                className={`btn sm${activeFolder === 'sleep' ? ' sel' : ''}`}
                onClick={() => onSelectFolder('sleep')}
              >
                {t('Tulog')}
              </button>
            </div>
          </div>

          {activeFolder === 'meds' && (
            <div className="card care-detail-card care-detail-meds">
              <h2>{t('Gamot')}</h2>
              <p className="note">{t('I-tap kapag nakita na ang paalala. Iskedyul ng doktor lang ang ilagay.')}</p>
              <div id="meds">
                {!meds.length ? (
                  <p className="note">{t('Walang gamot na nakalista.')}</p>
                ) : (
                  <div className="day" style={{height}}>
                    <div className="cap" style={{height}}>
                      <div className="fill" style={{height: fillHeight}}></div>
                      <span className="si" style={{top: 12}}>
                        <AppIcon name="sun" size={26} />
                      </span>
                      <span className="si" style={{bottom: 12}}>
                        <AppIcon name="moon" size={24} />
                      </span>
                    </div>
                    {meds.map((m, i) => (
                      <div key={`${m.n}-${m.t}-${i}`} className="dose" style={{top: Math.round(ys[i])}}>
                        <button
                          type="button"
                          className={`dm${m.s ? ' on' : ''}`}
                          aria-pressed={!!m.s}
                          aria-label={t(`${m.n}, ${fmtTime(m.t)}. Nakita ang paalala`)}
                          onClick={() => onToggleMed(i)}
                        >
                          <AppIcon name={m.s ? 'check' : 'pill'} size={24} strokeWidth={m.s ? 3 : 2.2} />
                        </button>
                        <button
                          type="button"
                          className="dl"
                          style={{background: 'transparent', textAlign: 'left', padding: 0}}
                          onClick={() => onToggleMed(i)}
                        >
                          <b>{fmtTime(m.t)}</b>
                          <span>{t(m.n)}</span>
                          <small>{t(m.s ? 'Nakita ang paalala' : 'Naghihintay')}</small>
                        </button>
                        <button
                          type="button"
                          className="del-btn"
                          aria-label={`${t('Alisin')} ${t(m.n)}`}
                          onClick={() => onDeleteMed(i)}
                        >
                          <AppIcon name="x" size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button className="btn sm full-btn mt-sm" onClick={onAddMed}>
                <AppIcon name="plus" size={22} />
                {t('Magdagdag ng gamot')}
              </button>
            </div>
          )}

          {activeFolder === 'rem' && (
            <div className="card care-detail-card care-detail-rem">
              <div className="who">
                <div className="av">
                  <AppIcon name="list" size={22} />
                </div>
                <div>
                  <h2>{t('Mga Paalala')}</h2>
                  <div className="note" id="rcount">
                    {t(`${doneRem} sa ${rem.length} ang tapos na`)}
                  </div>
                </div>
              </div>
              <p className="note">{t('Kay Jun-Jun at sa inyo. I-tap ang bilog kapag tapos na.')}</p>
              <div id="rems">
                {rem.map((r, i) => (
                  <div key={`${r.n}-${i}`} className={`rem${r.s ? ' done' : ''}`}>
                    <button
                      className={`chk ${r.s ? 'on' : ''}`}
                      onClick={() => onToggleRem(i)}
                      aria-pressed={!!r.s}
                      aria-label={t(`Tapos na: ${r.n}`)}
                    >
                      <AppIcon name="check" size={22} strokeWidth={3} />
                    </button>
                    <div className="rt">
                      <span>{t(r.n)}</span>
                      <div className="note">{t(r.t)}</div>
                    </div>
                    <button
                      type="button"
                      className="del-btn"
                      aria-label={`${t('Alisin')} ${t(r.n)}`}
                      onClick={() => onDeleteRem(i)}
                    >
                      <AppIcon name="x" size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="btn sm full-btn mt-sm" onClick={onAddRem}>
                <AppIcon name="plus" size={22} />
                {t('Magdagdag ng paalala')}
              </button>
            </div>
          )}

          {activeFolder === 'sleep' && (
            <div className="card care-detail-card care-detail-sleep">
              <h2>{t('Tulog')}</h2>
              <p className="note">{t('Tantiya lang, galing sa oras na inilagay ninyo.')}</p>
              <div className="fld">
                <label>
                  {t('Matulog')}
                  <input type="time" id="bed" value={bed} onChange={e => onBedChange(e.target.value)} />
                </label>
                <label>
                  {t('Gumising')}
                  <input type="time" id="wake" value={wake} onChange={e => onWakeChange(e.target.value)} />
                </label>
              </div>
              <button className="btn p full-btn" onClick={onSaveSleep}>
                {t('I-save')}
              </button>
              <p className="sres" id="sres">
                {sleepResult ? t(sleepResult) : ''}
              </p>
              <h3 className="hh">{t('Mga nakaraang gabi')}</h3>
              <div id="hist">
                {hist.map((e, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() + e.k);
                  const now = i === hist.length - 1;
                  return (
                    <div key={`${e.k}-${i}`} className={`hr${now ? ' now' : ''}`}>
                      <div className="hd">
                        {now ? <span className="chip">{t('Kagabi')}</span> : <span>{t(WD[d.getDay()])}</span>}
                        <small>{t(`${MO[d.getMonth()]} ${d.getDate()}`)}</small>
                      </div>
                      <div className="trk">
                        <span className="bar" style={{width: `${e.h * 10}%`}}></span>
                      </div>
                      <b>
                        {e.h} {t('oras')}
                      </b>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
