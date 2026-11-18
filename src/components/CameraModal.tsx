import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AppIcon} from './Icons';
import {CAM_MODES, CAM_MODE_KEYS} from '../data/appoData';
import {captureVideoFrame, resizeImageFileToBase64, type CapturedImagePayload} from '../services/appoApi';
import type {ScanMode} from '../utils/appoHelpers';

interface CameraModalProps {
  open: boolean;
  initialMode: number;
  onClose: () => void;
  onCaptureImage: (payload: CapturedImagePayload, mode: ScanMode) => void;
  onSpeak: (text: string) => void;
  onError: (msg: string) => void;
  t: (s: string) => string;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  open,
  initialMode,
  onClose,
  onCaptureImage,
  onSpeak,
  onError,
  t,
}) => {
  const [modeIndex, setModeIndex] = useState(initialMode);
  const [flashOn, setFlashOn] = useState(false);
  const [hasLiveVideo, setHasLiveVideo] = useState(false);
  const [statusMsg, setStatusMsg] = useState(CAM_MODES[initialMode][1]);
  const [flashing, setFlashing] = useState(false);
  const [busy, setBusy] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(tr => tr.stop());
      streamRef.current = null;
    }
    setHasLiveVideo(false);
    setFlashOn(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) {
      setHasLiveVideo(false);
      setStatusMsg('Walang camera dito — pumili ng litrato mula sa gallery.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {facingMode: {ideal: 'environment'}},
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasLiveVideo(true);
      setStatusMsg(CAM_MODES[modeIndex]?.[1] ?? CAM_MODES[0][1]);
    } catch {
      setHasLiveVideo(false);
      setStatusMsg('Walang camera dito — pumili ng litrato mula sa gallery.');
    }
  }, [modeIndex, stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setBusy(false);
      return;
    }

    setModeIndex(initialMode);
    setStatusMsg(CAM_MODES[initialMode][1]);
    let active = true;

    async function init() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setHasLiveVideo(false);
        setStatusMsg('Walang camera dito — pumili ng litrato mula sa gallery.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {facingMode: {ideal: 'environment'}},
        });
        if (!active) {
          stream.getTracks().forEach(tr => tr.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasLiveVideo(true);
      } catch {
        if (active) {
          setHasLiveVideo(false);
          setStatusMsg('Walang camera dito — pumili ng litrato mula sa gallery.');
        }
      }
    }

    void init();
    return () => {
      active = false;
      stopCamera();
    };
  }, [open, initialMode, stopCamera]);

  const handleMode = (idx: number) => {
    setModeIndex(idx);
    setStatusMsg(CAM_MODES[idx][1]);
  };

  const handleShoot = async () => {
    if (busy) return;
    if (!hasLiveVideo || !videoRef.current) {
      fileInputRef.current?.click();
      return;
    }
    setBusy(true);
    setFlashing(true);
    setTimeout(() => setFlashing(false), 300);
    setStatusMsg('Binabasa ni APPo…');

    try {
      const captured = await captureVideoFrame(videoRef.current);
      const modeKey = CAM_MODE_KEYS[modeIndex] ?? 'medicine';
      onCaptureImage(captured, modeKey);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Hindi nakunan ang larawan.');
      setBusy(false);
    }
  };

  const handleToggleFlash = async () => {
    const next = !flashOn;
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (track && 'applyConstraints' in track) {
      try {
        const caps = (track.getCapabilities?.() ?? {}) as {torch?: boolean};
        if (caps.torch) {
          await track.applyConstraints({advanced: [{torch: next} as MediaTrackConstraintSet]});
          setFlashOn(next);
          setStatusMsg(`Flash: ${next ? 'bukas' : 'sarado'}`);
          return;
        }
      } catch {
        // Fallback below if browser denies torch constraint
      }
    }
    setFlashOn(false);
    setStatusMsg(CAM_MODES[modeIndex][1]);
  };

  const handleGallery = () => {
    fileInputRef.current?.click();
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    setBusy(true);
    setStatusMsg('Binabasa ni APPo…');
    try {
      const payload = await resizeImageFileToBase64(file);
      const modeKey = CAM_MODE_KEYS[modeIndex] ?? 'medicine';
      onCaptureImage(payload, modeKey);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Hindi mabasa ang napiling litrato.');
      setBusy(false);
      setStatusMsg(CAM_MODES[modeIndex][1]);
    }
  };

  return (
    <div className={open ? 'on' : ''} id="cam">
      <div className="ctop">
        <button className="icb cb" onClick={onClose} aria-label={t('Isara ang camera')}>
          <AppIcon name="x" />
        </button>
        <b>{t('Ano ’To?')}</b>
        <button className="icb cb" onClick={() => void handleToggleFlash()} aria-label={t('Flash')}>
          <AppIcon name="bolt" />
        </button>
      </div>
      <div id="vf">
        <video
          ref={videoRef}
          id="vid"
          autoPlay
          playsInline
          muted
          style={{display: hasLiveVideo ? 'block' : 'none'}}
        ></video>
        <div id="sim" style={{display: hasLiveVideo ? 'none' : 'grid'}}>
          <div className="sim-actions">
            <AppIcon name="cam" size={44} />
            <b>{t('Walang nakitang camera sa device na ito.')}</b>
            <button type="button" className="btn p" onClick={handleGallery}>
              <AppIcon name="img" /> {t('Pumili ng litrato sa device')}
            </button>
            <button type="button" className="btn sm cb" onClick={() => void startCamera()}>
              {t('Subukan muli ang camera')}
            </button>
          </div>
        </div>
        <div className="fr">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
        <div id="vfmsg">{t(statusMsg)}</div>
        <div
          id="fl"
          style={{
            transition: flashing ? 'none' : 'opacity .4s',
            opacity: flashing ? 1 : 0,
          }}
        ></div>
      </div>
      <div className="modes" id="modes">
        {CAM_MODES.map((m, j) => (
          <button key={m[0]} className={j === modeIndex ? 'on' : ''} onClick={() => handleMode(j)}>
            {t(m[0])}
          </button>
        ))}
      </div>
      <div className="cbot">
        <button className="icb cb" onClick={handleGallery} aria-label={t('Pumili sa gallery')}>
          <AppIcon name="img" />
        </button>
        <button id="shut" onClick={() => void handleShoot()} disabled={busy} aria-label={t('Kunan ng litrato')}></button>
        <button className="icb cb" onClick={() => onSpeak(CAM_MODES[modeIndex][1])} aria-label={t('Pakinggan ang tulong')}>
          <AppIcon name="vol" />
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{display: 'none'}}
        onChange={e => void handleFilePicked(e)}
      />
      <div id="cnote">{t('Bukas lang ang camera habang ginagamit. Walang sine-save.')}</div>
    </div>
  );
};
