import type {Lang} from '../utils/i18n';
import {
  mergeScamVerdict,
  normalizeImageAnalysis,
  type ImageAnalysisResult,
  type ScanMode,
  type SocialAiAnswer,
} from '../utils/appoHelpers';
import {buildVerdict, type ScamVerdict} from '../utils/scam';
import type {ParsedSms} from '../utils/smsParser';

export interface CapturedImagePayload {
  imageBase64: string;
  mimeType: string;
  previewUrl: string;
}

const MAX_IMAGE_DIMENSION = 1280;

function canvasToCapturedPayload(
  canvas: HTMLCanvasElement,
): CapturedImagePayload {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const comma = dataUrl.indexOf(',');
  const imageBase64 = comma >= 0 ? dataUrl.slice(comma + 1) : '';
  return {
    imageBase64,
    mimeType: 'image/jpeg',
    previewUrl: dataUrl,
  };
}

export async function captureVideoFrame(video: HTMLVideoElement): Promise<CapturedImagePayload> {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(vw, vh));
  const width = Math.max(1, Math.round(vw * scale));
  const height = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize camera canvas.');
  }
  ctx.drawImage(video, 0, 0, width, height);
  return canvasToCapturedPayload(canvas);
}

export function resizeImageFileToBase64(file: Blob): Promise<CapturedImagePayload> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width || 800;
        const ih = img.naturalHeight || img.height || 600;
        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(iw, ih));
        const width = Math.max(1, Math.round(iw * scale));
        const height = Math.max(1, Math.round(ih * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process selected image.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvasToCapturedPayload(canvas));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to process image.'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Hindi mabasa ang napiling litrato.'));
    };
    img.src = objectUrl;
  });
}

export async function analyzeImageWithAi(params: {
  imageBase64: string;
  mimeType: string;
  mode: ScanMode;
  lang: Lang;
}): Promise<ImageAnalysisResult> {
  const response = await fetch('/api/analyze-image', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as Partial<ImageAnalysisResult> & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(payload.error || `Image analysis failed (${response.status})`);
  }
  return normalizeImageAnalysis(payload, params.lang);
}

export async function askAboutImageWithAi(params: {
  question: string;
  imageBase64?: string;
  mimeType?: string;
  title?: string;
  extractedText?: string;
  summary?: string;
  lang: Lang;
}): Promise<string> {
  const response = await fetch('/api/what-ask', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as {answer?: string; error?: string};
  if (!response.ok || !payload.answer) {
    throw new Error(payload.error || `Image Q&A failed (${response.status})`);
  }
  return payload.answer.trim();
}

export async function checkScamWithAi(params: {
  text: string;
  context: 'sms' | 'story' | 'social_post';
  action?: 'scam' | 'explain';
  lang: Lang;
}): Promise<ScamVerdict> {
  const response = await fetch('/api/check-scam', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    level?: unknown;
    title?: unknown;
    summary?: unknown;
    reasons?: unknown;
    advice?: unknown;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(payload.error || `Scam check failed (${response.status})`);
  }
  return mergeScamVerdict(params.text, payload, params.lang);
}

export interface AnalyzedSmsResult {
  sender: string;
  text: string;
  verdict: ScamVerdict;
}

export async function analyzeSmsBatchWithAi(params: {
  messages: ParsedSms[];
  lang: Lang;
}): Promise<AnalyzedSmsResult[]> {
  const cleaned = params.messages.filter(m => m.body.trim().length > 0).slice(0, 20);
  if (cleaned.length === 0) return [];

  try {
    const response = await fetch('/api/analyze-sms-batch', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        messages: cleaned.map(m => ({sender: m.sender, body: m.body})),
        lang: params.lang,
      }),
    });
    if (!response.ok) {
      throw new Error(`Batch SMS check failed (${response.status})`);
    }
    const payload = (await response.json().catch(() => ({}))) as {
      results?: Array<{
        index?: number;
        level?: unknown;
        title?: unknown;
        summary?: unknown;
        reasons?: unknown;
        advice?: unknown;
      }>;
    };
    const byIndex = new Map<number, NonNullable<typeof payload.results>[number]>();
    for (const item of payload.results ?? []) {
      if (item && typeof item.index === 'number') {
        byIndex.set(item.index, item);
      }
    }
    return cleaned.map((msg, idx) => {
      const raw = byIndex.get(idx);
      const verdict = raw ? mergeScamVerdict(msg.body, raw, params.lang) : buildVerdict(msg.body, params.lang);
      return {sender: msg.sender, text: msg.body, verdict};
    });
  } catch {
    return cleaned.map(msg => ({
      sender: msg.sender,
      text: msg.body,
      verdict: buildVerdict(msg.body, params.lang),
    }));
  }
}

export async function askSocialAssistantWithAi(params: {
  question: string;
  lang: Lang;
}): Promise<SocialAiAnswer> {
  const response = await fetch('/api/social-ask', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as Partial<SocialAiAnswer> & {error?: string};
  if (!response.ok || !payload.title) {
    throw new Error(payload.error || `Assistant failed (${response.status})`);
  }
  return {
    title: payload.title.trim(),
    steps: Array.isArray(payload.steps) ? payload.steps.map(s => String(s).trim()).filter(Boolean) : [],
    note: typeof payload.note === 'string' ? payload.note.trim() : '',
    suggestSafeCheck: Boolean(payload.suggestSafeCheck),
  };
}
