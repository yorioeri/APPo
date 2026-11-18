export type SpeechLang = 'fil' | 'en' | 'tl';
export type VoiceProfile = 'woman' | 'man' | 'kid';

export function normalizeVoiceProfile(value: unknown): VoiceProfile {
  return value === 'man' || value === 'kid' ? value : 'woman';
}

export interface VoicePreset {
  geminiVoiceName: 'Kore' | 'Charon' | 'Zephyr' | 'Puck';
  style: string;
  devicePitch: number;
}

export function getVoicePreset(voice: VoiceProfile, lang: SpeechLang): VoicePreset {
  const filipinoPhonetics =
    'Speak with authentic Metro Manila native Tagalog phonetics: pure crisp vowels (a, e, i, o, u without English diphthong glides), soft unaspirated consonants, smooth syllable-timed rhythm, gentle natural intonation, and heartfelt respect on "po" and "opo". Pronounce "apo" naturally as the Filipino word for grandchild (stress on the last syllable, ah-POH), never as letters. Unhurried, clear, and comforting for an older adult, never robotic or rushed.';

  const taglishPhonetics =
    'Speak like a warm native Filipino from Metro Manila speaking natural everyday Taglish. Use authentic Filipino vowel clarity on Tagalog words and natural conversational pacing on English words. Pronounce "apo" naturally as the Filipino word for grandchild (ah-POH), never as letters. Warm, respectful, and unhurried for a senior citizen.';

  const englishPhonetics =
    'Speak in warm, gentle, natural conversational English with clear articulation, relaxed everyday pacing, and patient kindness for an older adult. Pronounce "ah-poh" smoothly and warmly.';

  const langGuidance =
    lang === 'en' ? englishPhonetics : lang === 'tl' ? taglishPhonetics : filipinoPhonetics;

  if (voice === 'man') {
    return {
      geminiVoiceName: 'Charon',
      style: `A warm, caring, steady adult Filipino man (baritone voice) talking respectfully to his Lola or Lolo. ${langGuidance}`,
      devicePitch: 0.88,
    };
  }

  if (voice === 'kid') {
    return {
      geminiVoiceName: 'Zephyr',
      style: `A sweet, cheerful, polite 9-year-old Filipino grandchild (batang apo) with a bright, clear child voice talking lovingly to Lola and Lolo. ${langGuidance}`,
      devicePitch: 1.24,
    };
  }

  return {
    geminiVoiceName: 'Kore',
    style: `A warm, gentle, patient adult Filipino woman (caring daughter or granddaughter voice) speaking clearly to Lola or Lolo. ${langGuidance}`,
    devicePitch: 1.03,
  };
}

export function isDailyQuotaError(message: string): boolean {
  if (!message) return false;
  if (/quota exceeded|generaterequestsperday|free_tier|freetier|daily limit|billing/i.test(message)) {
    return true;
  }
  const retrySecondsMatch = message.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (retrySecondsMatch && Number(retrySecondsMatch[1]) > 15) {
    return true;
  }
  if (/retry in\s+\d+\s*[hm]/i.test(message)) {
    return true;
  }
  return false;
}

export function isRateOrQuotaError(message: string): boolean {
  if (!message) return false;
  return isDailyQuotaError(message) || /\b429\b|RESOURCE_EXHAUSTED|rate limit|too many requests/i.test(message);
}

export function getTtsCooldownMs(message: string): number {
  if (!isRateOrQuotaError(message)) return 0;
  const retrySecondsMatch = message.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (retrySecondsMatch) {
    const ms = Math.round(Number(retrySecondsMatch[1]) * 1000);
    return Math.max(60_000, Math.min(30 * 60_000, ms));
  }
  const retryTextMatch = message.match(/retry in\s+(?:(\d+)m)?\s*(\d+(?:\.\d+)?)s/i);
  if (retryTextMatch) {
    const mins = Number(retryTextMatch[1] || 0);
    const secs = Number(retryTextMatch[2] || 0);
    const ms = Math.round((mins * 60 + secs) * 1000);
    return Math.max(60_000, Math.min(30 * 60_000, ms));
  }
  return isDailyQuotaError(message) ? 15 * 60_000 : 60_000;
}

export function shouldRetryGeminiError(message: string): boolean {
  if (!message) return false;
  if (isDailyQuotaError(message)) {
    return false;
  }
  if (/API_KEY_INVALID|INVALID_ARGUMENT|PERMISSION_DENIED|NOT_FOUND|\b(400|401|403|404)\b/i.test(message)) {
    return false;
  }
  return /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|ECONNRESET|ETIMEDOUT|EAI_AGAIN/i.test(message);
}

export function getSentenceIndexAtProgress(sentences: string[], progress: number): number {
  if (sentences.length <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const weights = sentences.map(s => Math.max(1, s.trim().length));
  const total = weights.reduce((acc, w) => acc + w, 0);
  if (total <= 0) return 0;

  const target = clamped * total;
  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (target < cumulative || i === weights.length - 1) {
      return i;
    }
  }
  return sentences.length - 1;
}

export function prepareTextForSpeech(text: string, lang: SpeechLang): string {
  let out = String(text ?? '');
  if (!out.trim()) return '';

  // Convert multi-line breaks into natural sentence pauses before collapsing whitespace
  const lines = out
    .split(/\r?\n+/)
    .map(line => line.trim())
    .filter(Boolean);
  out =
    lines.length > 1
      ? lines
          .map((line, i) => (i < lines.length - 1 && !/[.!?…:;]$/.test(line) ? `${line}.` : line))
          .join(' ')
      : lines[0] ?? '';

  // App name APPo is always pronounced "apo" (like grandchild in Filipino)
  out = out.replace(/\bAPPo['’]s\b/g, lang === 'en' ? "ah-poh's" : "apo's");
  out = out.replace(/\bAPPo\b/g, lang === 'en' ? 'ah-poh' : 'apo');

  // Replace raw URLs with natural spoken phrase
  out = out.replace(/https?:\/\/\S+/gi, lang === 'fil' ? 'isang link' : 'a link');

  // Currency symbol reading
  out = out.replace(/₱\s*([\d,]+(?:\.\d+)?)/g, lang === 'en' ? '$1 pesos' : '$1 piso');

  // Numeric ranges (e.g., 4–6 or 4-6)
  out = out.replace(/(\d+)\s*[–-]\s*(\d+)/g, lang === 'en' ? '$1 to $2' : '$1 hanggang $2');

  // Abbreviations and short units
  out = out.replace(/(\d+(?:\.\d+)?)\s*mg\b/gi, '$1 milligrams');
  out = out.replace(/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1 milliliters');
  out = out.replace(/(\d+(?:\.\d+)?)h\b/gi, lang === 'en' ? '$1 hours' : '$1 oras');
  out = out.replace(/\bkodigong\s+OTP\b/gi, 'kodigong O-T-P');
  out = out.replace(/\bOTP\b/g, lang === 'fil' ? 'kodigong O-T-P' : 'O-T-P code');
  out = out.replace(/\bmensaheng\s+SMS\b/gi, 'mensaheng text');
  out = out.replace(/\bSMS\b/g, lang === 'fil' ? 'mensahe' : 'text message');
  out = out.replace(/\bExp:\s*/gi, 'Expiration: ');
  out = out.replace(/(\d{1,2}:\d{2})\s*(AM|PM)\b/gi, '$1 $2');

  // Smooth pauses for ellipses and repeated dots
  out = out.replace(/…+/g, '. ').replace(/\.{2,}/g, '. ').replace(/\s+/g, ' ').trim();
  return out;
}

export interface VoiceCandidate {
  lang: string;
  name: string;
  default?: boolean;
  localService?: boolean;
}

export function pickBestDeviceVoice<T extends VoiceCandidate>(
  voices: T[],
  lang: SpeechLang,
  voiceProfile: VoiceProfile = 'woman',
): T | undefined {
  if (!voices.length) return undefined;

  const isFilipino = lang === 'fil' || lang === 'tl';
  const scored: Array<{voice: T; score: number}> = [];

  const manRe = /\b(angelo|daniel|david|james|mark|male|man|guy|ryan|christopher|arthur|george|liam|andrew)\b/i;
  const womanRe = /\b(blessica|rosa|samantha|ava|aria|jenny|zira|hazel|karen|female|woman|maria|susan|emma|sonia)\b/i;
  const kidRe = /\b(child|kid|junior|young|boy|girl|ivy|justin)\b/i;

  for (const voice of voices) {
    const vLang = (voice.lang || '').toLowerCase();
    const vName = (voice.name || '').toLowerCase();
    let score = 0;

    if (isFilipino) {
      const matchesFil = /^(fil|tl)(-|$)/.test(vLang) || /tagalog|filipino/.test(vName);
      if (!matchesFil) continue;
      score += 100;
      if (/^(fil|tl)-ph/.test(vLang)) score += 20;
    } else {
      const matchesEn = /^en(-|$)/.test(vLang) || /english/.test(vName);
      if (!matchesEn) continue;
      score += 100;
      if (/^en-(ph|us|gb|au)/.test(vLang)) score += 15;
    }

    if (/natural|neural|online|google|microsoft|samantha|ava|aria|jenny|angelo|blessica|rosa/.test(vName)) {
      score += 30;
    }
    if (/espeak|eloquence/.test(vName)) {
      score -= 50;
    }
    if (voiceProfile === 'man') {
      if (manRe.test(vName)) score += 25;
      if (womanRe.test(vName)) score -= 15;
    } else if (voiceProfile === 'kid') {
      if (kidRe.test(vName)) score += 25;
      if (womanRe.test(vName)) score += 10;
      if (manRe.test(vName)) score -= 15;
    } else {
      if (womanRe.test(vName)) score += 25;
      if (manRe.test(vName)) score -= 15;
    }
    if (!voice.localService) {
      score += 10;
    }
    if (voice.default) {
      score += 5;
    }

    scored.push({voice, score});
  }

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.voice;
}

export function pcm24kToWavBuffer(pcm: Uint8Array): Uint8Array {
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcm.byteLength;
  const wav = new Uint8Array(44 + dataSize);
  const view = new DataView(wav.buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      wav[offset + i] = str.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  wav.set(pcm, 44);
  return wav;
}

export function stripWavHeaderIfPresent(bytes: Uint8Array): Uint8Array {
  if (
    bytes.byteLength >= 44 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x41 && // A
    bytes[10] === 0x56 && // V
    bytes[11] === 0x45 // E
  ) {
    return bytes.subarray(44);
  }
  return bytes;
}

export function pcm16ChunkToFloat32(
  chunk: Uint8Array,
  pendingByte: number | null,
): {samples: Float32Array; remainingByte: number | null} {
  const totalBytes = (pendingByte !== null ? 1 : 0) + chunk.byteLength;
  const usableBytes = totalBytes - (totalBytes % 2);
  const sampleCount = usableBytes / 2;
  const samples = new Float32Array(sampleCount);

  let readIndex = 0;
  let sampleIdx = 0;

  if (pendingByte !== null && chunk.byteLength > 0) {
    const lo = pendingByte;
    const hi = chunk[0];
    let val = (hi << 8) | lo;
    if (val >= 0x8000) val -= 0x10000;
    samples[sampleIdx++] = val / 32768;
    readIndex = 1;
  }

  while (readIndex + 1 < chunk.byteLength) {
    const lo = chunk[readIndex];
    const hi = chunk[readIndex + 1];
    let val = (hi << 8) | lo;
    if (val >= 0x8000) val -= 0x10000;
    samples[sampleIdx++] = val / 32768;
    readIndex += 2;
  }

  const remainingByte = readIndex < chunk.byteLength ? chunk[readIndex] : totalBytes === 1 && pendingByte !== null ? pendingByte : null;
  return {samples, remainingByte};
}

export function pcm24kBytesToSeconds(byteLength: number): number {
  if (!Number.isFinite(byteLength) || byteLength <= 0) return 0;
  return byteLength / (24000 * 2);
}
