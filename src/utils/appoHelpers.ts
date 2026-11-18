import {tr, type Lang} from './i18n';
import {analyzeScam, buildVerdict, type RiskLevel, type ScamVerdict} from './scam';

export type ScanMode = 'medicine' | 'food' | 'small_text' | 'object';

export interface ImageAnalysisResult {
  isBlurry: boolean;
  blurReason: string;
  title: string;
  extractedText: string;
  summary: string;
  keyReminders: string[];
  simpleSummary: string;
}

export interface SocialAiAnswer {
  title: string;
  steps: string[];
  note: string;
  suggestSafeCheck: boolean;
}

export function normalizeImageAnalysis(
  raw: Partial<ImageAnalysisResult> | null | undefined,
  lang: Lang = 'fil',
): ImageAnalysisResult {
  const title =
    typeof raw?.title === 'string' && raw.title.trim() ? raw.title.trim() : tr('Nakitang bagay o label', lang);
  const extractedText = typeof raw?.extractedText === 'string' ? raw.extractedText.trim() : '';
  const summary = typeof raw?.summary === 'string' && raw.summary.trim() ? raw.summary.trim() : title;
  const blurReason =
    typeof raw?.blurReason === 'string' && raw.blurReason.trim()
      ? raw.blurReason.trim()
      : tr('Malabo po o madilim ang kuha. Kunan muli sa maliwanag.', lang);
  const keyReminders = Array.isArray(raw?.keyReminders)
    ? raw.keyReminders.map(item => String(item).trim()).filter(Boolean).slice(0, 5)
    : [];
  const simpleSummary =
    typeof raw?.simpleSummary === 'string' && raw.simpleSummary.trim() ? raw.simpleSummary.trim() : summary;

  return {
    isBlurry: Boolean(raw?.isBlurry),
    blurReason,
    title,
    extractedText,
    summary,
    keyReminders,
    simpleSummary,
  };
}

export function formatAnalysisForSpeech(result: ImageAnalysisResult): string {
  const parts: string[] = [];
  if (result.title) parts.push(result.title);
  if (result.summary && result.summary !== result.title) parts.push(result.summary);
  if (result.extractedText) parts.push(result.extractedText.replace(/\n+/g, '. '));
  if (result.keyReminders.length) parts.push(result.keyReminders.join('. '));
  return parts.join('. ').replace(/\.\.+/g, '.').trim();
}

export function mergeScamVerdict(
  sourceText: string,
  aiRaw?: {
    level?: unknown;
    title?: unknown;
    summary?: unknown;
    reasons?: unknown;
    advice?: unknown;
  } | null,
  lang: Lang = 'fil',
): ScamVerdict {
  const local = buildVerdict(sourceText, lang);
  const localReasons = analyzeScam(sourceText).map(r => tr(r, lang));

  if (!aiRaw) {
    return local;
  }

  const aiLevel: RiskLevel =
    aiRaw.level === 'bad' || aiRaw.level === 'warn' || aiRaw.level === 'ok' ? aiRaw.level : local.level;

  const rank: Record<RiskLevel, number> = {ok: 0, warn: 1, bad: 2};
  // Deterministic red flags cannot be downgraded to safe
  const finalLevel: RiskLevel = rank[local.level] > rank[aiLevel] ? local.level : aiLevel;

  const icon = finalLevel === 'bad' ? 'no' : finalLevel === 'warn' ? 'alert' : 'check';
  const defaultTitle = tr(
    finalLevel === 'bad' ? 'Mataas ang panganib' : finalLevel === 'warn' ? 'Kahina-hinala' : 'Mukhang ligtas',
    lang,
  );

  const title =
    rank[local.level] > rank[aiLevel]
      ? local.title
      : typeof aiRaw.title === 'string' && aiRaw.title.trim()
        ? aiRaw.title.trim()
        : defaultTitle;

  const summary =
    typeof aiRaw.summary === 'string' && aiRaw.summary.trim() ? aiRaw.summary.trim() : local.summary;

  const aiReasons = Array.isArray(aiRaw.reasons)
    ? aiRaw.reasons.map(r => String(r).trim()).filter(Boolean)
    : [];

  const mergedReasons = Array.from(new Set([...localReasons, ...aiReasons])).slice(0, 4);

  const advice =
    typeof aiRaw.advice === 'string' && aiRaw.advice.trim()
      ? aiRaw.advice.trim()
      : finalLevel === 'ok'
        ? ''
        : local.advice || tr('Itanong muna sa pamilya.', lang);

  const spokenText = [title + '.', summary, mergedReasons.join(' '), advice].filter(Boolean).join(' ');

  return {
    level: finalLevel,
    title,
    icon,
    summary,
    reasons: mergedReasons,
    advice,
    spokenText,
  };
}

export function formatDurationMinutes(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safeSeconds / 60);
  if (mins < 1) {
    return 'Bagong bukas ngayong araw';
  }
  if (mins < 60) {
    return `${mins} min ngayong araw`;
  }
  const hrs = (mins / 60).toFixed(1);
  return `${hrs} oras ngayong araw`;
}

export function orderMessagesChronological<T>(messages: readonly T[]): T[] {
  return [...messages];
}

