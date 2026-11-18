import React, {useEffect, useState} from 'react';
import {AppIcon, AppoLogoSvg, HeroSvg} from './Icons';
import type {Lang} from '../utils/i18n';
import type {VoiceProfile} from '../utils/voiceHelpers';

type PermState = 'prompt' | 'granted' | 'denied';

interface OnboardingOverlayProps {
  visible: boolean;
  lang: Lang;
  voiceProfile: VoiceProfile;
  userName: string;
  hc: boolean;
  onChangeUserName: (name: string) => void;
  onSelectLang: (lang: Lang) => void;
  onSelectVoice: (voice: VoiceProfile) => void;
  onIncreaseText: () => void;
  onToggleContrast: () => void;
  onStart: () => void;
  t: (s: string) => string;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  visible,
  lang,
  voiceProfile,
  userName,
  hc,
  onChangeUserName,
  onSelectLang,
  onSelectVoice,
  onIncreaseText,
  onToggleContrast,
  onStart,
  t,
}) => {
  const [camPerm, setCamPerm] = useState<PermState>('prompt');
  const [micPerm, setMicPerm] = useState<PermState>('prompt');
  const [requesting, setRequesting] = useState<'camera' | 'microphone' | null>(null);
  const [permFeedback, setPermFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!visible || typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let active = true;

    async function checkPermissions() {
      try {
        const cam = await navigator.permissions.query({name: 'camera' as PermissionName});
        if (active && (cam.state === 'granted' || cam.state === 'denied' || cam.state === 'prompt')) {
          setCamPerm(cam.state);
        }
      } catch {
        // Browser does not support querying camera permission
      }
      try {
        const mic = await navigator.permissions.query({name: 'microphone' as PermissionName});
        if (active && (mic.state === 'granted' || mic.state === 'denied' || mic.state === 'prompt')) {
          setMicPerm(mic.state);
        }
      } catch {
        // Browser does not support querying microphone permission
      }
    }

    void checkPermissions();
    return () => {
      active = false;
    };
  }, [visible]);

  if (!visible) return null;

  const requestPermission = async (kind: 'camera' | 'microphone') => {
    if (requesting) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      if (kind === 'camera') {
        setCamPerm('denied');
        setPermFeedback('Walang nakitang camera sa device na ito.');
      } else {
        setMicPerm('denied');
        setPermFeedback('Walang mikropono o permiso. Pakipayagan ang mikropono.');
      }
      return;
    }

    setRequesting(kind);
    try {
      const constraints: MediaStreamConstraints =
        kind === 'camera' ? {video: {facingMode: {ideal: 'environment'}}} : {audio: true};
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      stream.getTracks().forEach(track => track.stop());
      if (kind === 'camera') {
        setCamPerm('granted');
        setPermFeedback(
          micPerm === 'granted' ? 'Pinayagan na ang kamera at mikropono.' : 'Pinayagan na ang kamera.',
        );
      } else {
        setMicPerm('granted');
        setPermFeedback(
          camPerm === 'granted' ? 'Pinayagan na ang kamera at mikropono.' : 'Pinayagan na ang mikropono.',
        );
      }
    } catch (err: unknown) {
      if (kind === 'camera') {
        setCamPerm('denied');
        if (err instanceof DOMException && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError')) {
          setPermFeedback('Walang nakitang camera sa device na ito.');
        } else {
          setPermFeedback('Hindi pinayagan ang kamera. Puwedeng pumili ng litrato mula sa device.');
        }
      } else {
        setMicPerm('denied');
        setPermFeedback('Walang mikropono o permiso. Pakipayagan ang mikropono.');
      }
    } finally {
      setRequesting(null);
    }
  };

  const statusMessage =
    permFeedback ||
    (camPerm === 'granted' && micPerm === 'granted'
      ? 'Pinayagan na ang kamera at mikropono.'
      : camPerm === 'granted'
        ? 'Pinayagan na ang kamera.'
        : micPerm === 'granted'
          ? 'Pinayagan na ang mikropono.'
          : null);

  return (
    <div id="onb">
      <div style={{textAlign: 'center'}}>
        <div className="hero">
          <HeroSvg t={t} />
          <div className="hb a">{t('Mano po!')}</div>
          <div className="hb b">{t('Kaawaan ka ng Diyos.')}</div>
        </div>
        <div className="wm">
          <span className="lg">
            <AppoLogoSvg />
          </span>
          <h1 className="g">
            APP<span className="oo">o</span>
          </h1>
        </div>
        <p className="note" style={{margin: '10px 0 14px'}}>
          {t('Alalay sa araw-araw. Kasama sa bawat tanong.')}
        </p>
      </div>
      <div className="card">
        <p>{t('Ako si APPo. Tutulong ako sa kalusugan, pag-unawa, at kaligtasan online.')}</p>
        <h2>{t('Ano po ang pangalan ninyo?')}</h2>
        <div style={{margin: '8px 0 14px'}}>
          <input
            className="in"
            id="onb-name"
            type="text"
            value={userName}
            onChange={e => onChangeUserName(e.target.value)}
            placeholder={t('Hal. Lola Aida')}
            aria-label={t('Ano po ang pangalan ninyo?')}
            maxLength={40}
          />
        </div>
        <h2>{t('Wika')}</h2>
        <div className="oprow">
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
        <h2>{t('Boses ni APPo')}</h2>
        <div className="oprow" role="group" aria-label={t('Boses ni APPo')}>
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
        <h2>{t('Mga Pahintulot')}</h2>
        <p className="note" style={{marginBottom: 8}}>
          {t('Payagan ang kamera at mikropono para mabasa ni APPo ang mga label at marinig kayo.')}
        </p>
        <div className="oprow perms">
          <button
            type="button"
            className={`btn${camPerm === 'granted' ? ' sel' : ''}`}
            onClick={() => void requestPermission('camera')}
            disabled={requesting === 'camera'}
            aria-pressed={camPerm === 'granted'}
          >
            <AppIcon name={camPerm === 'granted' ? 'check' : 'cam'} size={20} />
            {t('Kamera')}
          </button>
          <button
            type="button"
            className={`btn${micPerm === 'granted' ? ' sel' : ''}`}
            onClick={() => void requestPermission('microphone')}
            disabled={requesting === 'microphone'}
            aria-pressed={micPerm === 'granted'}
          >
            <AppIcon name={micPerm === 'granted' ? 'check' : 'mic'} size={20} />
            {t('Mikropono')}
          </button>
        </div>
        {statusMessage && (
          <p className="note" style={{margin: '-4px 0 12px'}}>
            {t(statusMessage)}
          </p>
        )}
        <h2>{t('Mas madaling basahin')}</h2>
        <div className="oprow">
          <button type="button" className="btn" onClick={onIncreaseText}>
            {t('A+ Malaking text')}
          </button>
          <button type="button" className={`btn${hc ? ' sel' : ''}`} onClick={onToggleContrast}>
            {t('Matingkad')}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="btn p"
        style={{width: '100%', minHeight: 64, fontSize: '1.1em'}}
        onClick={onStart}
      >
        {t('Magsimula')}
      </button>
      <p className="note" style={{textAlign: 'center', marginTop: 10}}>
        {t('Puwedeng laktawan ang setup.')}
      </p>
    </div>
  );
};
