import React, {useCallback, useEffect, useRef, useState} from 'react';
import {BottomSheet, type SheetMode} from './components/BottomSheet';
import {CameraModal} from './components/CameraModal';
import {CareTab, type CareFolder} from './components/CareTab';
import {HomeTab} from './components/HomeTab';
import {AppIcon} from './components/Icons';
import {OfflineIndicator} from './components/OfflineIndicator';
import {OnboardingOverlay} from './components/OnboardingOverlay';
import {SafeTab} from './components/SafeTab';
import {SocialTab, type ChatMessage} from './components/SocialTab';
import {WhatTab, type WhatQaMessage} from './components/WhatTab';
import {
  GREET,
  INITIAL_MEDS,
  INITIAL_REMINDERS,
  INITIAL_SLEEP_HISTORY,
  SOCIAL_QA,
  TABS,
  type TabId,
} from './data/appoData';
import {useVoiceRecorder} from './hooks/useVoiceRecorder';
import {
  analyzeImageWithAi,
  askAboutImageWithAi,
  askSocialAssistantWithAi,
  checkScamWithAi,
  resizeImageFileToBase64,
  type CapturedImagePayload,
} from './services/appoApi';
import {
  formatAnalysisForSpeech,
  formatDurationMinutes,
  type ImageAnalysisResult,
  type ScanMode,
} from './utils/appoHelpers';
import {
  speakText,
  stopAllSpeech,
  unlockAudio,
} from './utils/audioController';
import {tr, type Lang} from './utils/i18n';
import {buildVerdict, type ScamVerdict} from './utils/scam';
import {
  computeSleepHours,
  fmtTime,
  type MedItem,
  type ReminderItem,
  type SleepEntry,
} from './utils/schedule';
import {normalizeVoiceProfile, type VoiceProfile} from './utils/voiceHelpers';

const STORAGE_KEY = 'appo_state_v1';
const SCREENTIME_KEY = 'appo_screentime_v1';

interface PersistedState {
  meds: MedItem[];
  rem: ReminderItem[];
  hist: SleepEntry[];
  bed: string;
  wake: string;
  lang: Lang;
  voiceProfile?: VoiceProfile;
  fs: number;
  hc: boolean;
  theme: 'light' | 'dark';
  onboarded: boolean;
  userName?: string;
}

function loadState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadTodayScreenSeconds(): number {
  try {
    const raw = localStorage.getItem(SCREENTIME_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as {date?: string; seconds?: number};
    return parsed.date === getTodayKey() && typeof parsed.seconds === 'number' ? parsed.seconds : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const initialRef = useRef<Partial<PersistedState> | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadState();
  }
  const saved = initialRef.current;

  const autostart =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1';

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    autostart ? false : saved.onboarded === true ? false : true,
  );
  const [lang, setLangState] = useState<Lang>(saved.lang ?? 'fil');
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(() =>
    normalizeVoiceProfile(saved.voiceProfile),
  );
  const [userName, setUserName] = useState<string>(saved.userName ?? '');
  const [fs, setFs] = useState<number>(saved.fs ?? 19);
  const [hc, setHc] = useState<boolean>(saved.hc ?? false);
  const [theme, setTheme] = useState<'light' | 'dark'>(saved.theme ?? 'light');

  const [meds, setMeds] = useState<MedItem[]>(saved.meds ?? INITIAL_MEDS);
  const [rem, setRem] = useState<ReminderItem[]>(saved.rem ?? INITIAL_REMINDERS);
  const [hist, setHist] = useState<SleepEntry[]>(saved.hist ?? INITIAL_SLEEP_HISTORY);
  const [bed, setBed] = useState<string>(saved.bed ?? '21:30');
  const [wake, setWake] = useState<string>(saved.wake ?? '05:30');
  const [sleepResult, setSleepResult] = useState<string>('');
  const [screenSeconds, setScreenSeconds] = useState<number>(() => loadTodayScreenSeconds());

  // Real "What's This?" image scan state
  const [scanStatus, setScanStatus] = useState<'none' | 'analyzing' | 'blurry' | 'ok' | 'error'>('none');
  const [scanResult, setScanResult] = useState<ImageAnalysisResult | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [qaHistory, setQaHistory] = useState<WhatQaMessage[]>([]);
  const [qaLoading, setQaLoading] = useState<boolean>(false);
  const lastImageRef = useRef<{imageBase64: string; mimeType: string} | null>(null);

  const [camOpen, setCamOpen] = useState<boolean>(false);
  const [camMode, setCamMode] = useState<number>(0);

  // Real "Safe Ba 'To?" voice + screenshot scam check state
  const [checkingScam, setCheckingScam] = useState<boolean>(false);
  const [verdictState, setVerdictState] = useState<{verdict: ScamVerdict; source: string} | null>(null);
  const [storyText, setStoryText] = useState<string | null>(null);
  const [scamScreenshotUrl, setScamScreenshotUrl] = useState<string | null>(null);

  const [sheetMode, setSheetMode] = useState<SheetMode>('none');

  const nextMsgIdRef = useRef(2);
  const [careFolder, setCareFolder] = useState<CareFolder | null>(null);
  const [socialChatOpen, setSocialChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {id: 1, sender: 'ap', text: GREET},
  ]);
  const [askedOnce, setAskedOnce] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const viewRef = useRef<HTMLDivElement | null>(null);

  const [voiceTarget, setVoiceTarget] = useState<'tell' | 'chat' | null>(null);
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recorder = useVoiceRecorder();

  const rt = 0.85;
  const t = useCallback((s: string) => tr(s, lang), [lang]);

  const showToast = useCallback(
    (msg: string) => {
      setToastMsg(tr(msg, lang));
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMsg(null);
      }, 3200);
    },
    [lang],
  );

  // Sync document appearance & persist app state
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'fil';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('hc', hc);
    document.documentElement.style.setProperty('--fs', `${fs}px`);
  }, [lang, theme, hc, fs]);

  useEffect(() => {
    try {
      const state: PersistedState = {
        meds,
        rem,
        hist,
        bed,
        wake,
        lang,
        voiceProfile,
        fs,
        hc,
        theme,
        onboarded: !showOnboarding,
        userName,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [
    meds,
    rem,
    hist,
    bed,
    wake,
    lang,
    voiceProfile,
    fs,
    hc,
    theme,
    showOnboarding,
    userName,
  ]);

  // Track real active app usage today
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setScreenSeconds(prev => {
          const next = prev + 15;
          try {
            localStorage.setItem(SCREENTIME_KEY, JSON.stringify({date: getTodayKey(), seconds: next}));
          } catch {
            // ignore
          }
          return next;
        });
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const speak = useCallback(
    (text: string) => {
      unlockAudio();
      void speakText(
        text,
        lang,
        rt,
        errMsg => {
          showToast(errMsg);
        },
        voiceProfile,
      );
    },
    [lang, voiceProfile, showToast],
  );

  const switchTab = useCallback((id: TabId) => {
    setActiveTab(id);
    if (id === 'social') {
      setSocialChatOpen(false);
    }
    if (id === 'care') {
      setCareFolder(null);
    }
    stopAllSpeech();
    if (viewRef.current) viewRef.current.scrollTop = 0;
  }, []);

  const openCareFolder = useCallback((folder: CareFolder) => {
    setActiveTab('care');
    setCareFolder(folder);
    stopAllSpeech();
    if (viewRef.current) viewRef.current.scrollTop = 0;
  }, []);

  const openSocialChat = useCallback(() => {
    setActiveTab('social');
    setSocialChatOpen(true);
    stopAllSpeech();
    if (viewRef.current) viewRef.current.scrollTop = 0;
    window.setTimeout(() => {
      document.getElementById('q')?.focus({preventScroll: true});
    }, 60);
  }, []);

  const handleSelectLang = (nextLang: Lang) => {
    if (nextLang !== lang) {
      setSleepResult('');
      setScanStatus('none');
      setScanResult(null);
      setScanError(null);
      setQaHistory([]);
      setVerdictState(null);
      setStoryText(null);
      setAskedOnce(false);
      setChatMessages([{id: nextMsgIdRef.current++, sender: 'ap', text: GREET}]);
    }
    setLangState(nextLang);
    const greetings: Record<Lang, string> = {
      fil: 'Magandang araw po! Si APPo po ito.',
      en: 'Hello! This is APPo, here to help you.',
      tl: 'Hello po! Si APPo ito, ready to help.',
    };
    void speakText(
      greetings[nextLang],
      nextLang,
      rt,
      errMsg => {
        setToastMsg(tr(errMsg, nextLang));
        if (toastTimerRef.current) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setToastMsg(null);
        }, 3200);
      },
      voiceProfile,
    );
  };

  const handleSelectVoice = (nextVoice: VoiceProfile) => {
    setVoiceProfile(nextVoice);
    unlockAudio();
    const previews: Record<Lang, string> = {
      fil: 'Magandang araw po! Ganito ang magiging boses ni APPo.',
      en: 'Hello! This is how APPo will sound when reading for you.',
      tl: 'Hello po! Ganito ang magiging voice ni APPo para sa inyo.',
    };
    void speakText(
      previews[lang],
      lang,
      rt,
      errMsg => {
        showToast(errMsg);
      },
      nextVoice,
    );
  };

  const handleResizeText = (delta: number) => {
    const next = Math.min(30, Math.max(16, fs + delta * 3));
    if (next === fs) {
      showToast(delta > 0 ? 'Pinakamalaki na po ito.' : 'Pinakamaliit na po ito.');
      return;
    }
    setFs(next);
  };

  const handleCloseSheet = () => {
    recorder.cancelRecording();
    setVoiceTarget(null);
    setSheetMode('none');
    stopAllSpeech();
  };

  const handleWipe = () => {
    setUserName('');
    setMeds([]);
    setVerdictState(null);
    setStoryText(null);
    setScamScreenshotUrl(null);
    setScanStatus('none');
    setScanResult(null);
    setScanPreviewUrl(null);
    setQaHistory([]);
    stopAllSpeech();
    setAskedOnce(false);
    setChatMessages([{id: nextMsgIdRef.current++, sender: 'ap', text: GREET}]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    handleCloseSheet();
    showToast('Nabura na ang data.');
  };

  const handleSaveMed = (name: string, time: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Isulat muna ang pangalan.');
      return;
    }
    setMeds(prev => [...prev, {n: trimmed, t: time || '18:00', s: 0}].sort((a, b) => a.t.localeCompare(b.t)));
    handleCloseSheet();
    openCareFolder('meds');
    showToast('Naidagdag na po.');
  };

  const handleSaveRem = (text: string, time: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      showToast('Isulat muna ang paalala.');
      return;
    }
    setRem(prev => [...prev, {n: trimmed, t: fmtTime(time || '09:00'), s: 0}]);
    handleCloseSheet();
    openCareFolder('rem');
    showToast('Naidagdag na po.');
  };

  const handleSaveSleep = () => {
    const d = computeSleepHours(bed, wake);
    setHist(prev => {
      const copy = [...prev];
      const last = copy[copy.length - 1];
      if (last && last.k === -1) {
        copy[copy.length - 1] = {...last, h: d};
      } else {
        copy.push({h: d, k: -1});
      }
      return copy.slice(-7);
    });
    setSleepResult(`Tinatayang ${d} oras ang tulog.`);
  };

  // Real "What's This?" image analysis
  const handleAnalyzeImage = async (payload: CapturedImagePayload, mode: ScanMode) => {
    unlockAudio();
    setCamOpen(false);
    setScanPreviewUrl(payload.previewUrl);
    setScanResult(null);
    setScanError(null);
    setQaHistory([]);
    setScanStatus('analyzing');
    lastImageRef.current = {imageBase64: payload.imageBase64, mimeType: payload.mimeType};

    window.setTimeout(() => {
      document.getElementById('wres')?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 50);

    try {
      const result = await analyzeImageWithAi({
        imageBase64: payload.imageBase64,
        mimeType: payload.mimeType,
        mode,
        lang,
      });
      setScanResult(result);
      if (result.isBlurry) {
        setScanStatus('blurry');
        speak(result.blurReason);
      } else {
        setScanStatus('ok');
        const spoken = formatAnalysisForSpeech(result);
        if (spoken) speak(spoken);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t('Hindi masuri ang larawan ngayon. Pakisubukan muli.');
      setScanError(msg);
      setScanStatus('error');
      showToast(msg);
    }
  };

  const handleAskAboutScan = async (question: string) => {
    if (!scanResult || qaLoading) return;
    unlockAudio();
    setQaLoading(true);
    try {
      const answer = await askAboutImageWithAi({
        question,
        imageBase64: lastImageRef.current?.imageBase64,
        mimeType: lastImageRef.current?.mimeType,
        title: scanResult.title,
        extractedText: scanResult.extractedText,
        summary: scanResult.summary,
        lang,
      });
      setQaHistory(prev => [...prev, {q: question, a: answer}]);
      speak(answer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t('Hindi masuri ang larawan ngayon. Pakisubukan muli.');
      showToast(msg);
    } finally {
      setQaLoading(false);
    }
  };

  // Real scam checking for spoken stories, uploaded screenshots, and pasted messages
  const runScamAnalysis = useCallback(
    async (text: string, context: 'sms' | 'story', sourceLabel: string) => {
      unlockAudio();
      setCheckingScam(true);
      try {
        const verdict = await checkScamWithAi({text, context, action: 'scam', lang});
        setVerdictState({verdict, source: sourceLabel});
        speak(verdict.spokenText);
      } catch {
        const local = buildVerdict(text, lang);
        setVerdictState({verdict: local, source: sourceLabel});
        speak(local.spokenText);
      } finally {
        setCheckingScam(false);
      }
    },
    [lang, speak],
  );

  const handleCheckCustomMessage = (rawText: string, sender?: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      showToast('Isulat muna ang mensahe o link na susuriin.');
      return;
    }
    const sourceLabel = sender ? `Mula sa: ${sender}` : 'Sinuring mensahe';
    void runScamAnalysis(trimmed, 'sms', sourceLabel);
  };

  const handleUploadScamScreenshot = useCallback(
    async (file: File) => {
      unlockAudio();
      setCheckingScam(true);
      try {
        const imgPayload = await resizeImageFileToBase64(file);
        setScamScreenshotUrl(imgPayload.previewUrl);
        const ocr = await analyzeImageWithAi({
          imageBase64: imgPayload.imageBase64,
          mimeType: imgPayload.mimeType,
          mode: 'small_text',
          lang,
        });
        const extracted = [ocr.title, ocr.extractedText, ocr.summary].filter(Boolean).join('\n').trim();
        if (!extracted || ocr.isBlurry) {
          setCheckingScam(false);
          showToast(ocr.blurReason || 'Hindi mabasa ngayon');
          return;
        }
        await runScamAnalysis(extracted, 'sms', file.name || 'Screenshot ng mensahe');
      } catch (err) {
        setCheckingScam(false);
        showToast(err instanceof Error ? err.message : 'Hindi mabasa ang napiling litrato.');
      }
    },
    [lang, runScamAnalysis, showToast],
  );

  const handleTrySampleStory = useCallback(() => {
    const sample = tr('Tumawag po ang nagpakilalang taga-bangko. Hinihingi niya ang OTP ko at minamadali ako agad.', lang);
    setStoryText(sample);
    void runScamAnalysis(sample, 'story', 'Halimbawang kuwento');
  }, [lang, runScamAnalysis]);

  const handleTellStart = () => {
    stopAllSpeech();
    setVoiceTarget('tell');
    void recorder.startRecording(
      lang,
      transcript => {
        setVoiceTarget(null);
        setStoryText(transcript);
        void runScamAnalysis(transcript, 'story', 'Ikinuwento gamit ang mikropono');
      },
      errMsg => {
        setVoiceTarget(null);
        showToast(errMsg);
      },
    );
  };

  const handleVoiceChatOpen = () => {
    stopAllSpeech();
    setVoiceTranscript(null);
    setVoiceError(null);
    setVoiceTarget('chat');
    setSheetMode('voice');
    void recorder.startRecording(
      lang,
      transcript => {
        setVoiceTarget(null);
        setVoiceTranscript(transcript);
      },
      errMsg => {
        setVoiceTarget(null);
        setVoiceError(errMsg);
      },
    );
  };

  const handleSelectQa = (index: number) => {
    const x = SOCIAL_QA[index];
    setAskedOnce(true);
    const spoken = x.a.map((s, j) => `${j + 1}. ${t(s)}`).join(' ') + (x.n ? ` ${t(x.n)}` : '');
    setChatMessages(prev => [
      ...prev,
      {id: nextMsgIdRef.current++, sender: 'me', text: t(x.q)},
      {id: nextMsgIdRef.current++, sender: 'ap', qa: x},
    ]);
    speak(spoken);
  };

  const handleAskText = async (raw: string) => {
    const text = raw.trim();
    if (!text) {
      showToast('Pumili po sa listahan o mag-type ng tanong.');
      return;
    }
    unlockAudio();
    setAskedOnce(true);

    const loadingId = nextMsgIdRef.current++;
    setChatMessages(prev => [
      ...prev,
      {id: nextMsgIdRef.current++, sender: 'me', text},
      {id: loadingId, sender: 'ap', loading: true},
    ]);

    try {
      const aiAnswer = await askSocialAssistantWithAi({question: text, lang});
      setChatMessages(prev =>
        prev.map(m => (m.id === loadingId ? {id: loadingId, sender: 'ap', aiAnswer} : m)),
      );
      const spoken =
        `${aiAnswer.title}. ` +
        aiAnswer.steps.map((s, j) => `${j + 1}. ${s}`).join(' ') +
        (aiAnswer.note ? ` ${aiAnswer.note}` : '');
      speak(spoken);
    } catch (err) {
      const match = SOCIAL_QA.find(x => x.re.test(text));
      if (match) {
        const spoken = match.a.map((s, j) => `${j + 1}. ${t(s)}`).join(' ') + (match.n ? ` ${t(match.n)}` : '');
        setChatMessages(prev =>
          prev.map(m => (m.id === loadingId ? {id: loadingId, sender: 'ap', qa: match} : m)),
        );
        speak(spoken);
        return;
      }
      const errMsg = err instanceof Error ? err.message : 'Hindi makakonekta ngayon. Pakisubukan muli.';
      setChatMessages(prev =>
        prev.map(m => (m.id === loadingId ? {id: loadingId, sender: 'ap', text: errMsg} : m)),
      );
      showToast(errMsg);
    }
  };

  const handleOpenSocialFromVoice = (transcript?: string) => {
    handleCloseSheet();
    openSocialChat();
    if (transcript) {
      void handleAskText(transcript);
    }
  };

  const activeTitle = TABS.find(item => item[0] === activeTab)?.[3] ?? 'APPo';
  const screenTimeLabel = formatDurationMinutes(screenSeconds);

  return (
    <div id="phone">
      <OfflineIndicator t={t} />

      <div id="top">
        <h1 id="ttl">{t(activeTitle)}</h1>
        <button
          className="icb"
          onClick={() => setSheetMode('settings')}
          aria-label={t('Settings at pag-aayos ng app')}
        >
          <AppIcon name="elder" size={30} />
        </button>
      </div>

      <div id="view" ref={viewRef}>
        <HomeTab
          active={activeTab === 'home'}
          userName={userName}
          meds={meds}
          rem={rem}
          screenTimeLabel={screenTimeLabel}
          onTab={switchTab}
          onOpenCareFolder={openCareFolder}
          onOpenChat={openSocialChat}
          onAddRem={() => setSheetMode('addRem')}
          t={t}
        />

        <CareTab
          active={activeTab === 'care'}
          activeFolder={careFolder}
          onSelectFolder={setCareFolder}
          meds={meds}
          rem={rem}
          bed={bed}
          wake={wake}
          sleepResult={sleepResult}
          hist={hist}
          onToggleMed={i => setMeds(prev => prev.map((m, idx) => (idx === i ? {...m, s: m.s ? 0 : 1} : m)))}
          onDeleteMed={i => setMeds(prev => prev.filter((_, idx) => idx !== i))}
          onAddMed={() => setSheetMode('addMed')}
          onToggleRem={i => setRem(prev => prev.map((r, idx) => (idx === i ? {...r, s: r.s ? 0 : 1} : r)))}
          onDeleteRem={i => setRem(prev => prev.filter((_, idx) => idx !== i))}
          onAddRem={() => setSheetMode('addRem')}
          onBedChange={setBed}
          onWakeChange={setWake}
          onSaveSleep={handleSaveSleep}
          t={t}
        />

        <WhatTab
          active={activeTab === 'what'}
          scanStatus={scanStatus}
          scanResult={scanResult}
          scanPreviewUrl={scanPreviewUrl}
          scanError={scanError}
          qaHistory={qaHistory}
          qaLoading={qaLoading}
          onOpenCam={modeIdx => {
            setCamMode(modeIdx);
            setCamOpen(true);
          }}
          onAnalyzeUpload={(payload, mode) => void handleAnalyzeImage(payload, mode)}
          onAskAboutScan={q => void handleAskAboutScan(q)}
          onSpeak={speak}
          onError={showToast}
          t={t}
        />

        <SafeTab
          active={activeTab === 'safe'}
          checkingScam={checkingScam}
          verdictState={verdictState}
          storyText={storyText}
          screenshotPreviewUrl={scamScreenshotUrl}
          voiceStatus={recorder.status}
          voiceTarget={voiceTarget}
          onStartTell={handleTellStart}
          onFinishTell={() => recorder.finishRecording()}
          onCancelTell={() => {
            recorder.cancelRecording();
            setVoiceTarget(null);
          }}
          onTrySampleStory={handleTrySampleStory}
          onUploadScreenshot={file => void handleUploadScamScreenshot(file)}
          onCheckCustomMessage={handleCheckCustomMessage}
          onSpeak={speak}
          t={t}
        />

        <SocialTab
          active={activeTab === 'social'}
          chatOpen={socialChatOpen}
          messages={chatMessages}
          askedOnce={askedOnce}
          onOpenChat={openSocialChat}
          onBackToIntro={() => setSocialChatOpen(false)}
          onSelectQa={handleSelectQa}
          onAskText={text => void handleAskText(text)}
          onOpenVoice={handleVoiceChatOpen}
          onSpeak={speak}
          onStopSpeech={stopAllSpeech}
          onTab={switchTab}
          t={t}
        />
      </div>

      <div id="toast" style={{display: toastMsg ? 'block' : 'none'}} role="status" aria-live="polite">
        {toastMsg}
      </div>

      <nav id="nav">
        {TABS.map(([id, iconName, label]) => (
          <button
            key={id}
            id={`n-${id}`}
            className={activeTab === id ? 'on' : ''}
            onClick={() => switchTab(id)}
          >
            <AppIcon name={iconName} size={26} />
            {t(label)}
          </button>
        ))}
      </nav>

      <BottomSheet
        mode={sheetMode}
        lang={lang}
        voiceProfile={voiceProfile}
        userName={userName}
        voiceStatus={voiceTarget === 'chat' ? recorder.status : 'idle'}
        voiceTranscript={voiceTranscript}
        voiceError={voiceError}
        onClose={handleCloseSheet}
        onChangeUserName={setUserName}
        onSelectLang={handleSelectLang}
        onSelectVoice={handleSelectVoice}
        onResizeText={handleResizeText}
        onToggleContrast={() => setHc(v => !v)}
        onToggleTheme={() => setTheme(th => (th === 'dark' ? 'light' : 'dark'))}
        onWipe={handleWipe}
        onSaveMed={handleSaveMed}
        onSaveRem={handleSaveRem}
        onFinishVoice={() => recorder.finishRecording()}
        onCancelVoice={handleCloseSheet}
        onOpenSocialFromVoice={handleOpenSocialFromVoice}
        t={t}
      />

      <CameraModal
        open={camOpen}
        initialMode={camMode}
        onClose={() => setCamOpen(false)}
        onCaptureImage={(payload, mode) => void handleAnalyzeImage(payload, mode)}
        onSpeak={speak}
        onError={showToast}
        t={t}
      />

      <OnboardingOverlay
        visible={showOnboarding}
        lang={lang}
        voiceProfile={voiceProfile}
        userName={userName}
        hc={hc}
        onChangeUserName={setUserName}
        onSelectLang={handleSelectLang}
        onSelectVoice={handleSelectVoice}
        onIncreaseText={() => handleResizeText(1)}
        onToggleContrast={() => setHc(v => !v)}
        onStart={() => setShowOnboarding(false)}
        t={t}
      />
    </div>
  );
}
