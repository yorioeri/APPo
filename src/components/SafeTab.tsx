import React, {useEffect, useRef, useState} from 'react';
import {AppIcon, SafeAvatarSvg} from './Icons';
import {SMS_POOL} from '../data/appoData';
import type {RecorderStatus} from '../hooks/useVoiceRecorder';
import type {ScamVerdict} from '../utils/scam';

interface SafeTabProps {
  active: boolean;
  checkingScam: boolean;
  verdictState: {verdict: ScamVerdict; source: string} | null;
  storyText: string | null;
  screenshotPreviewUrl: string | null;
  voiceStatus: RecorderStatus;
  voiceTarget: 'tell' | 'chat' | null;
  onStartTell: () => void;
  onFinishTell: () => void;
  onCancelTell: () => void;
  onTrySampleStory: () => void;
  onUploadScreenshot: (file: File) => void;
  onCheckCustomMessage: (text: string, sender?: string) => void;
  onSpeak: (text: string) => void;
  t: (s: string) => string;
}

export const SafeTab: React.FC<SafeTabProps> = ({
  active,
  checkingScam,
  verdictState,
  storyText,
  screenshotPreviewUrl,
  voiceStatus,
  voiceTarget,
  onStartTell,
  onFinishTell,
  onCancelTell,
  onTrySampleStory,
  onUploadScreenshot,
  onCheckCustomMessage,
  onSpeak,
  t,
}) => {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [exampleIdx, setExampleIdx] = useState(0);
  const verdictRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prevVerdictRef = useRef<typeof verdictState>(null);
  const isTellListening = voiceTarget === 'tell' && voiceStatus !== 'idle';

  const scrollToVerdict = () => {
    setTimeout(() => {
      verdictRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }, 40);
  };

  useEffect(() => {
    if (active && !checkingScam && verdictState && verdictState !== prevVerdictRef.current) {
      prevVerdictRef.current = verdictState;
      setTimeout(() => {
        verdictRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
      }, 40);
    } else if (!verdictState) {
      prevVerdictRef.current = null;
    }
  }, [active, checkingScam, verdictState]);

  const handleSubmitMessage = () => {
    const trimmed = messageInput.trim();
    if (!trimmed) {
      onCheckCustomMessage('');
      return;
    }
    setMessageInput('');
    setUploadModalOpen(false);
    onCheckCustomMessage(trimmed);
    scrollToVerdict();
  };

  const handleTryExample = () => {
    const sample = SMS_POOL[exampleIdx % SMS_POOL.length];
    setExampleIdx(i => i + 1);
    setUploadModalOpen(false);
    onCheckCustomMessage(sample.t, sample.f);
    scrollToVerdict();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      setUploadModalOpen(false);
      onUploadScreenshot(file);
      scrollToVerdict();
    }
  };

  return (
    <div className={`tab${active ? ' on' : ''}`} id="t-safe">
      {!isTellListening ? (
        <div className="safe-full-shell">
          <div className="safe-full-sky" aria-hidden="true">
            <SafeAvatarSvg />
          </div>

          <div className="safe-full-sheet">
            <h2 className="safe-hero-title">{t('Ikuwento ang nangyari')}</h2>
            <p className="note safe-lead">
              {t('Pindutin ang mikropono at sabihin ang natanggap na text, tawag, o link. Sasabihin ni APPo kung scam ito.')}
            </p>

            <div className="safe-cta-stack">
              <button
                type="button"
                id="btn-safe-mic"
                className="btn p full-btn safe-btn-primary"
                disabled={checkingScam}
                onClick={onStartTell}
              >
                <AppIcon name="mic" size={22} />
                <span>{t('Pindutin para magsalita')}</span>
              </button>

              <button
                type="button"
                id="btn-safe-open-upload"
                className="btn full-btn safe-btn-secondary"
                disabled={checkingScam}
                onClick={() => setUploadModalOpen(true)}
              >
                <AppIcon name="img" size={22} />
                <span>{t('Mag-upload ng screenshot o mensahe')}</span>
              </button>

              <button
                type="button"
                id="btn-safe-story-sample"
                className="safe-sample-link"
                disabled={checkingScam}
                onClick={() => {
                  onTrySampleStory();
                  scrollToVerdict();
                }}
              >
                <AppIcon name="vol" size={16} />
                <span>{t('Subukan ang halimbawang kuwento')}</span>
              </button>
            </div>

            {storyText && (
              <div id="story" className="safe-story-wrap">
                <div className="bub me">{storyText}</div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div id="story" className="safe-listening-stage">
          <div className="safe-listening-top">
            <span className="safe-listening-kicker">
              {voiceStatus === 'transcribing' ? t('Sinusuri ang sinabi ninyo…') : t('Nakikinig po ako…')}
            </span>
            <p className="safe-listening-prompt">{t('Ikuwento ang nangyari.')}</p>
          </div>

          <div className="safe-listening-orb-wrap">
            <button
              type="button"
              className="safe-listen-orb"
              aria-label={t('Tapos na')}
              onClick={onFinishTell}
              disabled={voiceStatus === 'transcribing'}
            >
              <span className="safe-orb-ring r1" aria-hidden="true"></span>
              <span className="safe-orb-ring r2" aria-hidden="true"></span>
              <span className="safe-orb-core">
                <AppIcon name="mic" size={32} />
              </span>
            </button>
          </div>

          <div className="safe-listening-actions">
            {voiceStatus === 'listening' && (
              <button type="button" id="btn-safe-mic-done" className="btn p sm safe-btn-listen-done" onClick={onFinishTell}>
                {t('Tapos na')}
              </button>
            )}
            <button type="button" id="btn-safe-mic-cancel" className="btn sm safe-btn-listen-cancel" onClick={onCancelTell}>
              {t('Itigil')}
            </button>
          </div>
        </div>
      )}

      <div id="sres2" ref={verdictRef}>
        {checkingScam && (
          <div className="card">
            <div className="scan-loading">
              <span className="spin-dot" aria-hidden="true"></span>
              <span>{t('Sinusuri ni APPo…')}</span>
            </div>
          </div>
        )}
        {!checkingScam && verdictState && (
          <div className="card">
            {screenshotPreviewUrl && (
              <img
                src={screenshotPreviewUrl}
                alt={t('Na-upload na screenshot ng mensahe')}
                className="scan-thumb"
              />
            )}
            <span className={`tag ${verdictState.verdict.level}`}>
              <AppIcon name={verdictState.verdict.icon} size={20} strokeWidth={2.6} /> {t(verdictState.verdict.title)}
            </span>
            <p className="mt-sm">{t(verdictState.verdict.summary)}</p>
            {verdictState.verdict.reasons.length > 0 && (
              <ul>
                {verdictState.verdict.reasons.slice(0, 3).map((reason, idx) => (
                  <li key={idx}>{t(reason)}</li>
                ))}
              </ul>
            )}
            {verdictState.verdict.advice && (
              <p>
                <b>{t(verdictState.verdict.advice)}</b>
              </p>
            )}
            {verdictState.source && <p className="note">{t(verdictState.source)}</p>}
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                const spoken = [
                  `${t(verdictState.verdict.title)}.`,
                  t(verdictState.verdict.summary),
                  verdictState.verdict.advice ? t(verdictState.verdict.advice) : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                onSpeak(spoken);
              }}
            >
              <AppIcon name="vol" /> {t('Pakinggan')}
            </button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        id="safe-screenshot-input"
        type="file"
        accept="image/*"
        style={{display: 'none'}}
        onChange={handleFileChange}
      />

      {uploadModalOpen && (
        <div
          className="safe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t('Mag-upload ng screenshot o mensahe')}
          onClick={e => {
            if (e.target === e.currentTarget) setUploadModalOpen(false);
          }}
        >
          <div className="safe-modal-card">
            <div className="safe-modal-hdr">
              <h2>{t('Mag-upload ng screenshot o mensahe')}</h2>
              <button
                type="button"
                className="icb"
                aria-label={t('Isara')}
                onClick={() => setUploadModalOpen(false)}
              >
                <AppIcon name="x" size={20} />
              </button>
            </div>
            <p className="note">
              {t('Kung may litrato ng text o chat, i-upload ito o i-paste sa ibaba para masuri ni APPo.')}
            </p>
            <button
              type="button"
              id="btn-upload-screenshot"
              className="btn p full-btn safe-modal-primary"
              disabled={checkingScam}
              onClick={() => fileInputRef.current?.click()}
            >
              <AppIcon name="img" size={22} /> {t('Mag-upload ng screenshot')}
            </button>

            <textarea
              className="ta"
              id="safe-input"
              value={messageInput}
              onChange={e => setMessageInput(e.target.value)}
              placeholder={t('O i-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…')}
              aria-label={t('Suriin ang mensahe o link')}
            />
            <div className="row">
              <button
                type="button"
                id="btn-safe-check-text"
                className="btn p safe-modal-primary"
                disabled={checkingScam}
                onClick={handleSubmitMessage}
              >
                <AppIcon name="shield" /> {checkingScam ? t('Sinusuri ni APPo…') : t('Suriin ngayon')}
              </button>
              <button
                type="button"
                id="btn-safe-example"
                className="btn sm"
                onClick={handleTryExample}
                disabled={checkingScam}
              >
                {t('I-test ang halimbawa')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
