import {VoiceApiError, openSpeechStream, synthesizeSpeechUrl} from '../services/voiceApi';
import {spk, type Lang} from './i18n';
import {
  getSentenceIndexAtProgress,
  getVoicePreset,
  pcm16ChunkToFloat32,
  pcm24kBytesToSeconds,
  pickBestDeviceVoice,
  type VoiceProfile,
} from './voiceHelpers';

let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
let activeToken = 0;

let sharedAudioCtx: AudioContext | null = null;
const activeSources = new Set<AudioBufferSourceNode>();
let activeProgressTimer: number | null = null;
let audioPaused = false;
let unlockListenersInstalled = false;

// Retain strong references to active SpeechSynthesisUtterance objects to prevent premature GC in Chromium
const activeUtterances = new Set<SpeechSynthesisUtterance>();

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & {AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext};
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctor = getAudioContextClass();
  if (!Ctor) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

export function unlockAudio(): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const buf = ctx.createBuffer(1, 1, 24000);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // ignore
  }
}

function installGestureUnlockListeners(): void {
  if (unlockListenersInstalled || typeof window === 'undefined') return;
  unlockListenersInstalled = true;
  const onGesture = () => {
    unlockAudio();
  };
  window.addEventListener('pointerdown', onGesture, {passive: true});
  window.addEventListener('touchstart', onGesture, {passive: true});
  window.addEventListener('keydown', onGesture, {passive: true});
}

installGestureUnlockListeners();

function clearActiveAudioNodes(): void {
  if (activeProgressTimer !== null) {
    window.clearInterval(activeProgressTimer);
    activeProgressTimer = null;
  }
  for (const src of activeSources) {
    try {
      src.onended = null;
      src.stop();
      src.disconnect();
    } catch {
      // ignore
    }
  }
  activeSources.clear();
  audioPaused = false;
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
}

export function stopAllSpeech(): void {
  activeToken++;
  if (currentAbort) {
    currentAbort.abort();
    currentAbort = null;
  }
  clearActiveAudioNodes();
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  activeUtterances.clear();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function togglePauseSpeech(): boolean {
  if (activeSources.size > 0 && sharedAudioCtx) {
    if (sharedAudioCtx.state === 'running') {
      audioPaused = true;
      void sharedAudioCtx.suspend().catch(() => {});
      return true;
    }
    audioPaused = false;
    void sharedAudioCtx.resume().catch(() => {});
    return false;
  }
  if (currentAudio) {
    if (currentAudio.paused) {
      void currentAudio.play().catch(() => {});
      return false;
    }
    currentAudio.pause();
    return true;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      return false;
    }
    window.speechSynthesis.pause();
    return true;
  }
  return false;
}

function getVoicesWithWait(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) {
    return Promise.resolve(existing);
  }
  return new Promise(resolve => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      try {
        window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      } catch {
        // ignore
      }
      resolve(window.speechSynthesis.getVoices());
    };
    const timer = window.setTimeout(finish, 180);
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    } catch {
      // ignore
    }
  });
}

function speakDeviceFallback(
  text: string,
  lang: Lang,
  rate: number,
  token: number,
  voice: VoiceProfile = 'woman',
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (token !== activeToken) {
      resolve();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      reject(new Error('Device speech synthesis unavailable'));
      return;
    }

    let settled = false;
    let utteranceRef: SpeechSynthesisUtterance | null = null;
    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safetyTimer);
      if (utteranceRef) activeUtterances.delete(utteranceRef);
      if (err) reject(err);
      else resolve();
    };

    const maxWaitMs = Math.max(2500, Math.min(20000, text.length * 115));
    const safetyTimer = window.setTimeout(() => {
      finish();
    }, maxWaitMs);

    void getVoicesWithWait().then(voices => {
      if (settled || token !== activeToken) {
        finish();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const u = new SpeechSynthesisUtterance(text);
        utteranceRef = u;
        activeUtterances.add(u);
        const bestVoice = pickBestDeviceVoice(voices, lang, voice);
        if (bestVoice) {
          u.voice = bestVoice;
          u.lang = bestVoice.lang;
        } else {
          u.lang = lang === 'en' ? 'en-US' : 'fil-PH';
        }
        u.rate = Math.min(1.02, Math.max(0.88, rate + 0.08));
        u.pitch = getVoicePreset(voice, lang).devicePitch;
        u.onend = () => finish();
        u.onerror = () => finish(new Error('Device speech synthesis failed'));
        window.speechSynthesis.speak(u);
      } catch {
        finish(new Error('Device speech synthesis failed'));
      }
    });
  });
}

function playAudioElement(
  url: string,
  token: number,
  rate: number,
  onProgress?: (progress: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (token !== activeToken) {
      resolve();
      return;
    }
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.8, Math.min(1.25, rate / 0.85));
    currentAudio = audio;

    const handleTimeUpdate = () => {
      if (token !== activeToken || !onProgress) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        onProgress(audio.currentTime / audio.duration);
      }
    };

    if (onProgress) {
      audio.addEventListener('timeupdate', handleTimeUpdate);
    }

    audio.onended = () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('Audio playback failed.'));
    };
    audio.play().catch(err => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      if (currentAudio === audio) currentAudio = null;
      reject(err);
    });
  });
}

async function playStreamingPcm(
  text: string,
  lang: Lang,
  rate: number,
  token: number,
  signal: AbortSignal,
  voice: VoiceProfile = 'woman',
  onProgress?: (progress: number) => void,
): Promise<void> {
  const ctx = getOrCreateAudioContext();
  if (!ctx) {
    const url = await synthesizeSpeechUrl(text, lang, voice, signal);
    if (token !== activeToken) return;
    await playAudioElement(url, token, rate, onProgress);
    return;
  }

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const firstChunkAbort = new AbortController();
  const forwardAbort = () => firstChunkAbort.abort();
  signal.addEventListener('abort', forwardAbort, {once: true});
  const firstChunkTimer = window.setTimeout(() => {
    firstChunkAbort.abort();
  }, 9000);

  let streamHandle: Awaited<ReturnType<typeof openSpeechStream>>;
  try {
    streamHandle = await openSpeechStream(text, lang, voice, firstChunkAbort.signal);
  } finally {
    window.clearTimeout(firstChunkTimer);
    signal.removeEventListener('abort', forwardAbort);
  }

  if (token !== activeToken) return;

  const playbackRate = Math.max(0.8, Math.min(1.25, rate / 0.85));
  let pendingByte: number | null = null;
  let nextStartTime = ctx.currentTime + 0.08;
  const playOrigin = nextStartTime;
  let totalScheduledSeconds = 0;
  let streamFinished = false;
  const receivedChunks: Uint8Array[] = [];

  // Accumulate small PCM chunks (~120ms) so Web Audio resampler doesn't click on micro-buffers
  const MIN_BATCH_SAMPLES = 2880;
  let sampleQueue: Float32Array[] = [];
  let queuedSampleCount = 0;

  const estimatedFallbackSeconds = Math.max(1.8, (text.length / 13.5) / playbackRate);

  if (onProgress) {
    activeProgressTimer = window.setInterval(() => {
      if (token !== activeToken || audioPaused) return;
      const elapsed = Math.max(0, ctx.currentTime - playOrigin);
      const denom = streamFinished
        ? Math.max(0.1, totalScheduledSeconds)
        : Math.max(estimatedFallbackSeconds, totalScheduledSeconds);
      onProgress(Math.min(0.99, elapsed / denom));
    }, 100);
  }

  const flushSamples = (force = false) => {
    if (token !== activeToken || queuedSampleCount === 0) return;
    if (!force && queuedSampleCount < MIN_BATCH_SAMPLES) return;

    const merged = new Float32Array(queuedSampleCount);
    let offset = 0;
    for (const chunk of sampleQueue) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    sampleQueue = [];
    queuedSampleCount = 0;

    const buffer = ctx.createBuffer(1, merged.length, 24000);
    buffer.getChannelData(0).set(merged);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = playbackRate;
    src.connect(ctx.destination);

    const now = ctx.currentTime;
    if (nextStartTime < now + 0.015) {
      nextStartTime = now + 0.025;
    }
    const startAt = nextStartTime;
    const chunkDuration = (merged.length / 24000) / playbackRate;
    nextStartTime = startAt + chunkDuration;
    totalScheduledSeconds += chunkDuration;

    activeSources.add(src);
    src.onended = () => {
      activeSources.delete(src);
    };
    src.start(startAt);
  };

  const enqueueSamples = (samples: Float32Array) => {
    if (samples.length === 0 || token !== activeToken) return;
    sampleQueue.push(samples);
    queuedSampleCount += samples.length;
    flushSamples(false);
  };

  if (streamHandle.cachedPcm) {
    const {samples} = pcm16ChunkToFloat32(streamHandle.cachedPcm, null);
    streamFinished = true;
    enqueueSamples(samples);
    flushSamples(true);
  } else if (streamHandle.reader) {
    const reader = streamHandle.reader;
    const onOuterAbort = () => {
      void reader.cancel().catch(() => {});
    };
    signal.addEventListener('abort', onOuterAbort, {once: true});

    try {
      while (true) {
        if (token !== activeToken) {
          void reader.cancel().catch(() => {});
          return;
        }
        const {done, value} = await reader.read();
        if (done) break;
        if (!value || value.byteLength === 0) continue;
        receivedChunks.push(value);
        const {samples, remainingByte} = pcm16ChunkToFloat32(value, pendingByte);
        pendingByte = remainingByte;
        enqueueSamples(samples);
      }
      flushSamples(true);
      streamFinished = true;
      const totalBytes = receivedChunks.reduce((acc, c) => acc + c.byteLength, 0);
      if (totalBytes > 0) {
        const merged = new Uint8Array(totalBytes);
        let offset = 0;
        for (const c of receivedChunks) {
          merged.set(c, offset);
          offset += c.byteLength;
        }
        streamHandle.onCompletePcm(merged);
      } else {
        throw new Error('No audio received from speech stream.');
      }
    } finally {
      signal.removeEventListener('abort', onOuterAbort);
    }
  }

  if (token !== activeToken) return;
  const remainingMs = Math.max(0, (nextStartTime - ctx.currentTime) * 1000);
  if (remainingMs > 0) {
    await new Promise<void>(resolve => {
      const checkInterval = window.setInterval(() => {
        if (token !== activeToken || (activeSources.size === 0 && ctx.currentTime >= nextStartTime - 0.02)) {
          window.clearInterval(checkInterval);
          resolve();
        }
      }, 60);
    });
  }

  if (activeProgressTimer !== null) {
    window.clearInterval(activeProgressTimer);
    activeProgressTimer = null;
  }
  if (onProgress && token === activeToken) {
    onProgress(1);
  }
}

async function playUnaryGeminiFallback(
  text: string,
  lang: Lang,
  rate: number,
  token: number,
  signal: AbortSignal,
  voice: VoiceProfile,
  onProgress?: (progress: number) => void,
): Promise<void> {
  const url = await synthesizeSpeechUrl(text, lang, voice, signal);
  if (token !== activeToken) return;
  await playAudioElement(url, token, rate, onProgress);
}

export async function speakText(
  rawText: string,
  lang: Lang,
  rate: number,
  onError?: (msg: string) => void,
  voice: VoiceProfile = 'woman',
): Promise<void> {
  unlockAudio();
  stopAllSpeech();
  const token = activeToken;
  const text = spk(rawText, lang);
  if (!text.trim()) return;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    try {
      await speakDeviceFallback(text, lang, rate, token, voice);
    } catch {
      if (token === activeToken) {
        onError?.('Hindi available ang boses. Basahin na lang po ang text.');
      }
    }
    return;
  }

  const controller = new AbortController();
  currentAbort = controller;

  try {
    await playStreamingPcm(text, lang, rate, token, controller.signal, voice);
  } catch (err: unknown) {
    if (token !== activeToken) return;
    if (err instanceof DOMException && err.name === 'AbortError' && controller.signal.aborted) return;

    const isQuota = err instanceof VoiceApiError && (err.code === 'QUOTA_EXCEEDED' || err.status === 429);
    if (!isQuota) {
      try {
        await playUnaryGeminiFallback(text, lang, rate, token, controller.signal, voice);
        return;
      } catch (unaryErr) {
        if (token !== activeToken) return;
        if (unaryErr instanceof DOMException && unaryErr.name === 'AbortError' && controller.signal.aborted) return;
        err = unaryErr;
      }
    }

    const msg =
      err instanceof VoiceApiError
        ? err.message
        : 'Hindi available ang boses. Basahin na lang po ang text.';
    if (err instanceof VoiceApiError && err.shouldNotify) {
      onError?.(msg);
    }
    try {
      await speakDeviceFallback(text, lang, rate, token, voice);
    } catch {
      if (token === activeToken && (!(err instanceof VoiceApiError) || err.shouldNotify)) {
        onError?.(msg);
      }
    }
  } finally {
    if (currentAbort === controller) {
      currentAbort = null;
    }
  }
}

export async function speakSentenceSequence(
  sentences: string[],
  lang: Lang,
  rate: number,
  onSentenceStart: (index: number) => void,
  onComplete: () => void,
  onError: (msg: string) => void,
  voice: VoiceProfile = 'woman',
): Promise<void> {
  unlockAudio();
  stopAllSpeech();
  const token = activeToken;
  const spokenSentences = sentences.map(s => spk(s, lang)).filter(Boolean);
  if (!spokenSentences.length) {
    onComplete();
    return;
  }

  onSentenceStart(0);

  const playSequenceViaDevice = async () => {
    for (let i = 0; i < spokenSentences.length; i++) {
      if (token !== activeToken) return;
      onSentenceStart(i);
      await speakDeviceFallback(spokenSentences[i], lang, rate, token, voice);
    }
  };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    try {
      await playSequenceViaDevice();
    } catch {
      if (token === activeToken) onError('Hindi available ang boses. Basahin na lang po ang text.');
    } finally {
      if (token === activeToken) onComplete();
    }
    return;
  }

  const controller = new AbortController();
  currentAbort = controller;
  const fullText = spokenSentences.join(' ');
  let lastIdx = 0;

  const handleProgress = (progress: number) => {
    const idx = getSentenceIndexAtProgress(spokenSentences, progress);
    if (idx !== lastIdx) {
      lastIdx = idx;
      onSentenceStart(idx);
    }
  };

  try {
    await playStreamingPcm(fullText, lang, rate, token, controller.signal, voice, handleProgress);
    if (token === activeToken) {
      onComplete();
    }
  } catch (err: unknown) {
    if (token !== activeToken) return;
    if (err instanceof DOMException && err.name === 'AbortError' && controller.signal.aborted) return;

    const isQuota = err instanceof VoiceApiError && (err.code === 'QUOTA_EXCEEDED' || err.status === 429);
    if (!isQuota) {
      try {
        await playUnaryGeminiFallback(fullText, lang, rate, token, controller.signal, voice, handleProgress);
        if (token === activeToken) {
          onComplete();
        }
        return;
      } catch (unaryErr) {
        if (token !== activeToken) return;
        if (unaryErr instanceof DOMException && unaryErr.name === 'AbortError' && controller.signal.aborted) return;
        err = unaryErr;
      }
    }

    const msg =
      err instanceof VoiceApiError
        ? err.message
        : 'Hindi available ang boses. Basahin na lang po ang text.';
    if (err instanceof VoiceApiError && err.shouldNotify) {
      onError(msg);
    }
    try {
      await playSequenceViaDevice();
    } catch {
      if (token === activeToken && (!(err instanceof VoiceApiError) || err.shouldNotify)) {
        onError(msg);
      }
    } finally {
      if (token === activeToken) {
        onComplete();
      }
    }
  } finally {
    if (currentAbort === controller) {
      currentAbort = null;
    }
  }
}

export {pcm24kBytesToSeconds};
