import type {Lang} from '../utils/i18n';
import {pcm24kToWavBuffer, stripWavHeaderIfPresent, type VoiceProfile} from '../utils/voiceHelpers';

const ttsCache = new Map<string, string>();
const pcmCache = new Map<string, Uint8Array>();
const inFlightTts = new Map<string, Promise<string>>();
const MAX_TTS_CACHE = 60;
const QUOTA_COOLDOWN_MS = 5 * 60 * 1000;

let quotaCooldownUntil = 0;
let quotaNoticeShown = false;
let lastQuotaMessage =
  'Naabot ang daily voice limit (10/araw). Gamit muna ang boses ng device; magdagdag ng billing key sa Settings > Secrets.';

export class VoiceApiError extends Error {
  status: number;
  code: string;
  shouldNotify: boolean;
  constructor(message: string, status = 500, code = 'API_ERROR', shouldNotify = true) {
    super(message);
    this.name = 'VoiceApiError';
    this.status = status;
    this.code = code;
    this.shouldNotify = shouldNotify;
  }
}

export function isQuotaCooldownActive(): boolean {
  return Date.now() < quotaCooldownUntil;
}

export function getQuotaCooldownMessage(): string {
  return lastQuotaMessage;
}

export function getCachedPcmSpeech(
  text: string,
  lang: Lang,
  voice: VoiceProfile = 'woman',
): Uint8Array | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  const key = `${voice}::${lang}::${trimmed}`;
  const hit = pcmCache.get(key);
  if (!hit) return undefined;
  pcmCache.delete(key);
  pcmCache.set(key, hit);
  return hit;
}

export function setCachedPcmSpeech(
  text: string,
  lang: Lang,
  pcm: Uint8Array,
  voice: VoiceProfile = 'woman',
): void {
  const trimmed = text.trim();
  if (!trimmed || pcm.byteLength === 0) return;
  const key = `${voice}::${lang}::${trimmed}`;
  if (pcmCache.size >= MAX_TTS_CACHE) {
    const oldestKey = pcmCache.keys().next().value;
    if (oldestKey !== undefined) {
      pcmCache.delete(oldestKey);
    }
  }
  pcmCache.set(key, pcm);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const bytes = base64ToBytes(base64);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {type: mimeType});
  return URL.createObjectURL(blob);
}

export interface StreamSpeechResponse {
  cachedPcm?: Uint8Array;
  reader?: ReadableStreamDefaultReader<Uint8Array>;
  onCompletePcm: (pcm: Uint8Array) => void;
}

export async function openSpeechStream(
  text: string,
  lang: Lang,
  voice: VoiceProfile = 'woman',
  signal?: AbortSignal,
): Promise<StreamSpeechResponse> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new VoiceApiError('Empty text for speech synthesis.', 400, 'EMPTY_TEXT');
  }

  const cachedPcm = getCachedPcmSpeech(trimmed, lang, voice);
  if (cachedPcm) {
    return {
      cachedPcm,
      onCompletePcm: () => {},
    };
  }

  if (Date.now() < quotaCooldownUntil) {
    const notify = !quotaNoticeShown;
    quotaNoticeShown = true;
    throw new VoiceApiError(lastQuotaMessage, 429, 'QUOTA_EXCEEDED', notify);
  }

  const response = await fetch('/api/tts/stream', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({text: trimmed, lang, voice}),
    signal,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      code?: string;
    };
    const code = payload.code || (response.status === 429 ? 'QUOTA_EXCEEDED' : 'API_ERROR');
    const errMsg = payload.error || `Speech API failed (${response.status})`;
    let notify = true;
    if (response.status === 429 && code === 'QUOTA_EXCEEDED') {
      quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
      lastQuotaMessage = errMsg;
      notify = !quotaNoticeShown;
      quotaNoticeShown = true;
    }
    throw new VoiceApiError(errMsg, response.status, code, notify);
  }

  if (!response.body) {
    const buf = new Uint8Array(await response.arrayBuffer());
    const pcm = stripWavHeaderIfPresent(buf);
    setCachedPcmSpeech(trimmed, lang, pcm, voice);
    return {
      cachedPcm: pcm,
      onCompletePcm: () => {},
    };
  }

  return {
    reader: response.body.getReader(),
    onCompletePcm: fullPcm => {
      setCachedPcmSpeech(trimmed, lang, fullPcm, voice);
    },
  };
}

export async function synthesizeSpeechUrl(
  text: string,
  lang: Lang,
  voice: VoiceProfile = 'woman',
  signal?: AbortSignal,
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new VoiceApiError('Empty text for speech synthesis.', 400, 'EMPTY_TEXT');
  }

  const cachedPcm = getCachedPcmSpeech(trimmed, lang, voice);
  if (cachedPcm) {
    const wav = pcm24kToWavBuffer(cachedPcm);
    return URL.createObjectURL(new Blob([wav.buffer as ArrayBuffer], {type: 'audio/wav'}));
  }

  const cacheKey = `${voice}::${lang}::${trimmed}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (Date.now() < quotaCooldownUntil) {
    const notify = !quotaNoticeShown;
    quotaNoticeShown = true;
    throw new VoiceApiError(lastQuotaMessage, 429, 'QUOTA_EXCEEDED', notify);
  }

  const existing = inFlightTts.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text: trimmed, lang, voice}),
      signal,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
      code?: string;
    };

    if (!response.ok || !payload.audioBase64) {
      const code = payload.code || (response.status === 429 ? 'QUOTA_EXCEEDED' : 'API_ERROR');
      const errMsg = payload.error || `Speech API failed (${response.status})`;
      let notify = true;
      if (response.status === 429 && code === 'QUOTA_EXCEEDED') {
        quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
        lastQuotaMessage = errMsg;
        notify = !quotaNoticeShown;
        quotaNoticeShown = true;
      }
      throw new VoiceApiError(errMsg, response.status, code, notify);
    }

    const pcm = stripWavHeaderIfPresent(base64ToBytes(payload.audioBase64));
    setCachedPcmSpeech(trimmed, lang, pcm, voice);

    const url = base64ToBlobUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
    if (ttsCache.size >= MAX_TTS_CACHE) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) {
        const oldUrl = ttsCache.get(oldestKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        ttsCache.delete(oldestKey);
      }
    }
    ttsCache.set(cacheKey, url);
    return url;
  })().finally(() => {
    inFlightTts.delete(cacheKey);
  });

  inFlightTts.set(cacheKey, promise);
  return promise;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      if (comma === -1) {
        reject(new Error('Failed to encode audio recording.'));
        return;
      }
      resolve(result.slice(comma + 1));
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export async function transcribeAudioBlob(blob: Blob, lang: Lang): Promise<string> {
  if (!blob || blob.size === 0) {
    return '';
  }
  const audioBase64 = await blobToBase64(blob);
  const response = await fetch('/api/transcribe', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      audioBase64,
      mimeType: blob.type || 'audio/webm',
      lang,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    text?: string;
    error?: string;
    code?: string;
  };

  if (!response.ok) {
    throw new VoiceApiError(
      payload.error || `Transcription API failed (${response.status})`,
      response.status,
      payload.code || 'API_ERROR',
    );
  }

  return (payload.text ?? '').trim();
}
