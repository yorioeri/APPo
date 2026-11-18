import React, {useEffect, useState} from 'react';
import {AppIcon} from './Icons';
import {PWAInstallButton} from './PWAInstallButton';
import type {RecorderStatus} from '../hooks/useVoiceRecorder';
import type {Lang} from '../utils/i18n';
import type {VoiceProfile} from '../utils/voiceHelpers';

export type SheetMode = 'none' | 'settings' | 'addMed' | 'addRem' | 'voice';

interface BottomSheetProps {
  mode: SheetMode;
  lang: Lang;
  voiceProfile: VoiceProfile;
  userName: string;
  voiceStatus: RecorderStatus;
  voiceTranscript: string | null;
  voiceError: string | null;
  onClose: () => void;
  onChangeUserName: (name: string) => void;
  onSelectLang: (lang: Lang) => void;
  onSelectVoice: (voice: VoiceProfile) => void;
  onResizeText: (delta: number) => void;
  onToggleContrast: () => void;
  onToggleTheme: () => void;
  onWipe: () => void;
  onSaveMed: (name: string, time: string) => void;
  onSaveRem: (text: string, time: string) => void;
  onFinishVoice: () => void;
  onCancelVoice: () => void;
  onOpenSocialFromVoice: (transcript?: string) => void;
  t: (s: string) => string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  mode,
  lang,
  voiceProfile,
  userName,
  voiceStatus,
  voiceTranscript,
  voiceError,
  onClose,
  onChangeUserName,
  onSelectLang,
  onSelectVoice,
  onResizeText,
  onToggleContrast,
  onToggleTheme,
  onWipe,
  onSaveMed,
  onSaveRem,
  onFinishVoice,
  onCancelVoice,
  onOpenSocialFromVoice,
  t,
}) => {
  const [medName, setMedName] = useState('');
  const [medTime, setMedTime] = useState('18:00');
  const [remText, setRemText] = useState('');
  const [remTime, setRemTime] = useState('09:00');

  useEffect(() => {
    if (mode === 'addMed') {
      setMedName('');
      setMedTime('18:00');
    } else if (mode === 'addRem') {
      setRemText('');
      setRemTime('09:00');
    }
  }, [mode]);

  return (
    <div
      id="sheet"
      className={mode !== 'none' ? 'on' : ''}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div id="sc">
        {mode === 'settings' && (
          <>
            <h2>{t('Settings')}</h2>
            <div className="fld" style={{gridTemplateColumns: '1fr', marginBottom: 12}}>
              <label>
                {t('Pangalan')}
                <input
                  className="in"
                  id="set-name"
                  type="text"
                  value={userName}
                  onChange={e => onChangeUserName(e.target.value)}
                  placeholder={t('Hal. Lola Aida')}
                  maxLength={40}
                />
              </label>
            </div>
            <div className="row">
              <button
                type="button"
                className={`btn${lang === 'fil' ? ' sel' : ''}`}
                data-lang="fil"
                aria-pressed={lang === 'fil'}
                onClick={() => onSelectLang('fil')}
              >
                Filipino
              </button>
              <button
                type="button"
                className={`btn${lang === 'en' ? ' sel' : ''}`}
                data-lang="en"
                aria-pressed={lang === 'en'}
                onClick={() => onSelectLang('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`btn${lang === 'tl' ? ' sel' : ''}`}
                data-lang="tl"
                aria-pressed={lang === 'tl'}
                onClick={() => onSelectLang('tl')}
              >
                Taglish
              </button>
            </div>
            <h3>{t('Boses ni APPo')}</h3>
            <div className="row" role="group" aria-label={t('Boses ni APPo')}>
              <button
                type="button"
                className={`btn${voiceProfile === 'woman' ? ' sel' : ''}`}
                data-voice="woman"
                aria-pressed={voiceProfile === 'woman'}
                onClick={() => onSelectVoice('woman')}
              >
                {t('Babae')}
              </button>
              <button
                type="button"
                className={`btn${voiceProfile === 'man' ? ' sel' : ''}`}
                data-voice="man"
                aria-pressed={voiceProfile === 'man'}
                onClick={() => onSelectVoice('man')}
              >
                {t('Lalaki')}
              </button>
              <button
                type="button"
                className={`btn${voiceProfile === 'kid' ? ' sel' : ''}`}
                data-voice="kid"
                aria-pressed={voiceProfile === 'kid'}
                onClick={() => onSelectVoice('kid')}
              >
                {t('Bata')}
              </button>
            </div>
            <div className="row">
              <button className="btn" onClick={() => onResizeText(-1)}>
                {t('A− Maliit')}
              </button>
              <button className="btn" onClick={() => onResizeText(1)}>
                {t('A+ Malaki')}
              </button>
              <button className="btn" onClick={onToggleContrast}>
                {t('Mataas na contrast')}
              </button>
              <button className="btn" onClick={onToggleTheme}>
                {t('Dark / Light')}
              </button>
            </div>
            <PWAInstallButton t={t} />
            <p className="note">{t('Walang nakikinig o nanonood sa background.')}</p>
            <div className="row">
              <button className="btn" onClick={onWipe}>
                {t('Burahin ang data')}
              </button>
              <button className="btn p" onClick={onClose}>
                {t('Isara')}
              </button>
            </div>
          </>
        )}

        {mode === 'addMed' && (
          <>
            <h2>{t('Bagong gamot')}</h2>
            <div className="fld" style={{gridTemplateColumns: '1fr'}}>
              <label>
                {t('Pangalan ng gamot')}
                <input
                  className="in"
                  id="mn"
                  value={medName}
                  onChange={e => setMedName(e.target.value)}
                  placeholder={t('Hal. Bitamina C')}
                />
              </label>
              <label>
                {t('Anong oras?')}
                <input type="time" id="mt" value={medTime} onChange={e => setMedTime(e.target.value)} />
              </label>
            </div>
            <p className="note">{t('Iskedyul ng doktor lang ang ilagay.')}</p>
            <div className="row">
              <button className="btn p" onClick={() => onSaveMed(medName, medTime)}>
                {t('I-save')}
              </button>
              <button className="btn" onClick={onClose}>
                {t('Kanselahin')}
              </button>
            </div>
          </>
        )}

        {mode === 'addRem' && (
          <>
            <h2>{t('Bagong paalala')}</h2>
            <div className="fld" style={{gridTemplateColumns: '1fr'}}>
              <label>
                {t('Ano ang paalala?')}
                <input
                  className="in"
                  id="rtx"
                  value={remText}
                  onChange={e => setRemText(e.target.value)}
                  placeholder={t('Hal. Uminom ng tubig')}
                />
              </label>
              <label>
                {t('Anong oras?')}
                <input type="time" id="rtm" value={remTime} onChange={e => setRemTime(e.target.value)} />
              </label>
            </div>
            <div className="row">
              <button className="btn p" onClick={() => onSaveRem(remText, remTime)}>
                {t('I-save')}
              </button>
              <button className="btn" onClick={onClose}>
                {t('Kanselahin')}
              </button>
            </div>
          </>
        )}

        {mode === 'voice' && (
          <>
            {voiceStatus !== 'idle' && (
              <div style={{textAlign: 'center'}}>
                <button
                  type="button"
                  className="pulse"
                  onClick={onFinishVoice}
                  aria-label={t('Tapos na')}
                  disabled={voiceStatus === 'transcribing'}
                >
                  <AppIcon name="mic" size={40} />
                </button>
                <h2>{voiceStatus === 'transcribing' ? t('Sinusuri ang sinabi ninyo…') : t('Nakikinig po ako…')}</h2>
                <p className="note">{t('Bukas ang mikropono — magsalita na po')}</p>
                <div className="row">
                  {voiceStatus === 'listening' && (
                    <button className="btn p" onClick={onFinishVoice}>
                      {t('Tapos na')}
                    </button>
                  )}
                  <button className="btn" onClick={onCancelVoice}>
                    {t('Itigil')}
                  </button>
                </div>
              </div>
            )}

            {voiceStatus === 'idle' && voiceTranscript && (
              <>
                <div className="bub me">{voiceTranscript}</div>
                <div className="bub ap">{t('Basahin ko po ba o ipaliwanag?')}</div>
                <div className="row">
                  <button className="btn p" onClick={() => onOpenSocialFromVoice(voiceTranscript)}>
                    {t('Buksan ang Social Guide')}
                  </button>
                  <button className="btn" onClick={onClose}>
                    {t('Isara')}
                  </button>
                </div>
              </>
            )}

            {voiceStatus === 'idle' && !voiceTranscript && voiceError && (
              <>
                <div className="bub ap">{t(voiceError)}</div>
                <div className="row">
                  <button className="btn p" onClick={() => onOpenSocialFromVoice(t('Ano itong nakita ko sa Facebook?'))}>
                    {t('Buksan ang Social Guide')}
                  </button>
                  <button className="btn" onClick={onClose}>
                    {t('Isara')}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
