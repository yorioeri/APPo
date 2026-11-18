import React, {useRef, useState} from 'react';
import {AppIcon, MedicineBoxSvg} from './Icons';
import {CAM_MODE_KEYS} from '../data/appoData';
import {resizeImageFileToBase64, type CapturedImagePayload} from '../services/appoApi';
import {formatAnalysisForSpeech, type ImageAnalysisResult, type ScanMode} from '../utils/appoHelpers';

export interface WhatQaMessage {
  q: string;
  a: string;
}

interface WhatTabProps {
  active: boolean;
  scanStatus: 'none' | 'analyzing' | 'blurry' | 'ok' | 'error';
  scanResult: ImageAnalysisResult | null;
  scanPreviewUrl: string | null;
  scanError: string | null;
  qaHistory: WhatQaMessage[];
  qaLoading: boolean;
  onOpenCam: (modeIndex: number) => void;
  onAnalyzeUpload: (payload: CapturedImagePayload, mode: ScanMode) => void;
  onAskAboutScan: (question: string) => void;
  onSpeak: (text: string) => void;
  onError: (msg: string) => void;
  t: (s: string) => string;
}

export const WhatTab: React.FC<WhatTabProps> = ({
  active,
  scanStatus,
  scanResult,
  scanPreviewUrl,
  scanError,
  qaHistory,
  qaLoading,
  onOpenCam,
  onAnalyzeUpload,
  onAskAboutScan,
  onSpeak,
  onError,
  t,
}) => {
  const [labelFontDelta, setLabelFontDelta] = useState(0);
  const [customQuestion, setCustomQuestion] = useState('');
  const [selectedModeIndex, setSelectedModeIndex] = useState(0);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenUpload = (modeIdx = 0) => {
    setSelectedModeIndex(modeIdx);
    uploadInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const payload = await resizeImageFileToBase64(file);
      const mode = CAM_MODE_KEYS[selectedModeIndex] ?? 'medicine';
      onAnalyzeUpload(payload, mode);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Hindi mabasa ang napiling litrato.');
    }
  };

  const submitCustomQuestion = () => {
    const q = customQuestion.trim();
    if (!q || qaLoading) return;
    setCustomQuestion('');
    onAskAboutScan(q);
  };

  const readableText = scanResult
    ? scanResult.extractedText || scanResult.summary
    : '';

  return (
    <div className={`tab${active ? ' on' : ''}`} id="t-what">
      <div className="card">
        <h2>{t('Ituro ang camera')}</h2>
        <div
          className="demo"
          role="img"
          aria-label={t('Halimbawa: itinuturo ang camera sa kahon ng gamot, kinukunan, at binabasa ni APPo')}
        >
          <div className="bx">
            <MedicineBoxSvg width={96} height={114} />
          </div>
          <div className="vf">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <u className="scan"></u>
          </div>
          <div className="shut2"></div>
          <div className="flash2"></div>
          <div className="say">
            <span>
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            </span>
            <b>Paracetamol, 500 mg</b>
          </div>
        </div>
        <div className="steps">
          <span className="s1">{t('1 Ituro')}</span>
          <span className="s2">{t('2 Kunan')}</span>
          <span className="s3">{t('3 Basahin')}</span>
        </div>
        <p className="note">{t('Babasahin at ipapaliwanag ko ang nasa larawan.')}</p>
        <button className="btn p full-btn" style={{minHeight: 60}} onClick={() => onOpenCam(0)}>
          <AppIcon name="cam" /> {t('Buksan ang camera')}
        </button>
        <button
          className="btn sm full-btn mt-sm"
          onClick={() => handleOpenUpload(0)}
          disabled={scanStatus === 'analyzing'}
        >
          <AppIcon name="img" /> {t('Pumili ng litrato sa device')}
        </button>
        <input
          ref={uploadInputRef}
          id="what-file"
          type="file"
          accept="image/*"
          style={{display: 'none'}}
          onChange={e => void handleFileChange(e)}
        />
      </div>

      <div className="card">
        <h2>{t('Ano ang puwedeng ituro?')}</h2>
        <div className="kinds">
          <button className="kd k1" onClick={() => onOpenCam(0)}>
            <AppIcon name="pill" size={28} />
            {t('Gamot')}
          </button>
          <button className="kd k2" onClick={() => onOpenCam(1)}>
            <AppIcon name="list" size={28} />
            {t('Pagkain')}
          </button>
          <button className="kd k3" onClick={() => onOpenCam(2)}>
            <AppIcon name="zoom" size={28} />
            {t('Maliit na text')}
          </button>
          <button className="kd k4" onClick={() => onOpenCam(3)}>
            <AppIcon name="bulb" size={28} />
            {t('Bagay')}
          </button>
        </div>
      </div>

      <div id="wres">
        {scanStatus === 'analyzing' && (
          <div className="card">
            <div className="scan-loading">
              <span className="spin-dot" aria-hidden="true"></span>
              <span>{t('Sinusuri ni APPo ang larawan…')}</span>
            </div>
            {scanPreviewUrl && <img className="scan-thumb" src={scanPreviewUrl} alt={t('Sinusuring larawan')} />}
          </div>
        )}

        {scanStatus === 'error' && (
          <div className="card">
            <span className="tag bad">
              <AppIcon name="no" size={20} strokeWidth={2.6} /> {t('Hindi mabasa ngayon')}
            </span>
            <p className="mt-sm">{scanError || t('Hindi masuri ang larawan ngayon. Pakisubukan muli.')}</p>
            <div className="row">
              <button className="btn p" onClick={() => onOpenCam(selectedModeIndex)}>
                <AppIcon name="cam" /> {t('Kunan o pumili muli')}
              </button>
              <button className="btn" onClick={() => handleOpenUpload(selectedModeIndex)}>
                <AppIcon name="img" /> {t('Pumili ng litrato sa device')}
              </button>
            </div>
          </div>
        )}

        {scanStatus === 'blurry' && scanResult && (
          <div className="card">
            <span className="tag warn">
              <AppIcon name="alert" size={20} /> {t('Malabo ang litrato')}
            </span>
            {scanPreviewUrl && <img className="scan-thumb" src={scanPreviewUrl} alt={scanResult.title} />}
            <p className="mt-sm">{scanResult.blurReason}</p>
            <div className="row">
              <button className="btn p" onClick={() => onOpenCam(selectedModeIndex)}>
                <AppIcon name="cam" /> {t('Kunan muli')}
              </button>
              <button className="btn" onClick={() => handleOpenUpload(selectedModeIndex)}>
                <AppIcon name="img" /> {t('Pumili ng litrato sa device')}
              </button>
            </div>
          </div>
        )}

        {scanStatus === 'ok' && scanResult && (
          <>
            <div className="card">
              <span className="tag ok">
                <AppIcon name="check" size={20} strokeWidth={3} /> {t('Nabasa na')}
              </span>
              <h3 className="scan-title">{scanResult.title}</h3>
              {scanPreviewUrl && <img className="scan-thumb" src={scanPreviewUrl} alt={scanResult.title} />}
              <p>{scanResult.summary}</p>
              {scanResult.extractedText ? (
                <pre
                  id="lt"
                  style={{
                    whiteSpace: 'pre-wrap',
                    font: 'inherit',
                    margin: '12px 0',
                    fontSize: labelFontDelta ? `calc(1em + ${labelFontDelta}px)` : undefined,
                  }}
                >
                  {scanResult.extractedText}
                </pre>
              ) : (
                <p className="note">{t('Walang nakitang text sa larawan.')}</p>
              )}
              {scanResult.keyReminders.length > 0 && (
                <>
                  <div className="note">{t('Mga paalala mula sa larawan')}</div>
                  <ul className="rem-list">
                    {scanResult.keyReminders.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
              <div className="row">
                <button className="btn p" onClick={() => onSpeak(formatAnalysisForSpeech(scanResult) || readableText)}>
                  <AppIcon name="vol" /> {t('Basahin')}
                </button>
                <button className="btn" onClick={() => setLabelFontDelta(d => Math.min(20, d + 4))}>
                  <AppIcon name="zoom" /> {t('Palakihin')}
                </button>
                {labelFontDelta > 0 && (
                  <button className="btn" onClick={() => setLabelFontDelta(d => Math.max(0, d - 4))}>
                    {t('A− Maliit')}
                  </button>
                )}
              </div>
            </div>

            <div className="card">
              <h2>{t('Itanong kay APPo')}</h2>
              <div className="chips">
                <button
                  className="btn sm"
                  disabled={qaLoading}
                  onClick={() => onAskAboutScan(t('Ano po ito?'))}
                >
                  {t('Ano po ito?')}
                </button>
                <button
                  className="btn sm"
                  disabled={qaLoading}
                  onClick={() => onAskAboutScan(t('Ano ang dapat kong tandaan?'))}
                >
                  {t('Ano ang tatandaan?')}
                </button>
                <button
                  className="btn sm"
                  disabled={qaLoading}
                  onClick={() => onAskAboutScan(t('Paki-explain nang mas simple.'))}
                >
                  {t('Mas simple po')}
                </button>
              </div>
              <div id="wans">
                {qaHistory.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <div className="bub me">{item.q}</div>
                    <div className="bub ap">{item.a}</div>
                  </React.Fragment>
                ))}
                {qaLoading && (
                  <div className="bub ap">
                    <div className="scan-loading">
                      <span className="spin-dot" aria-hidden="true"></span>
                      <span>{t('Sinusuri ang tanong ninyo…')}</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="ask-row">
                <input
                  className="in"
                  value={customQuestion}
                  onChange={e => setCustomQuestion(e.target.value)}
                  placeholder={t('Magtanong tungkol dito…')}
                  aria-label={t('Magtanong tungkol dito…')}
                  onKeyDown={e => {
                    if (e.key === 'Enter') submitCustomQuestion();
                  }}
                />
                <button
                  className="icb p"
                  onClick={submitCustomQuestion}
                  disabled={qaLoading || !customQuestion.trim()}
                  aria-label={t('Ipadala')}
                >
                  <AppIcon name="next" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
