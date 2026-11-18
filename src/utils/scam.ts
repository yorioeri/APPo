import {tr, type Lang} from './i18n';

export type RiskLevel = 'ok' | 'warn' | 'bad';

export const SCAM_SIGNALS: Array<[RegExp, string]> = [
  [/https?:\/\/|\bbit\.ly|\b(click|link)\b/i, 'May link na pinapapindot.'],
  [/\b(won|prize|premyo|panalo|congratulations|giveaway)\b/i, 'Hindi inaasahang premyo o pera.'],
  [/\b(otp|code|password|pin)\b/i, 'Humihingi ng code o password.'],
  [/\b(now|agad|urgent|ngayon din|immediately|expire)\b/i, 'Minamadali kayo.'],
  [/\b(gcash|maya|bank|bangko|send money|padala ng pera|pay)\b/i, 'May kinalaman sa pera o account.'],
  [/\b(install|download app)\b/i, 'Pinapa-install ang app.'],
  [/\b(tumawag|nagpakilala|caller|pulis)\b/i, 'May nagpakilala na hindi kilala.'],
  [/\b(sikreto|secret)\b|huwag.*sabihin/i, 'Pinapasekreto.'],
  [/\b(hinihingi|humihingi|hingi)\b/i, 'May hinihingi sa inyo.'],
];

export function analyzeScam(text: string): string[] {
  return SCAM_SIGNALS.filter(([re]) => re.test(text)).map(([, msg]) => msg);
}

export function scamLevel(text: string): RiskLevel {
  const n = analyzeScam(text).length;
  return n >= 3 ? 'bad' : n ? 'warn' : 'ok';
}

export interface ScamVerdict {
  level: RiskLevel;
  icon: 'no' | 'alert' | 'check';
  title: string;
  summary: string;
  advice: string;
  reasons: string[];
  spokenText: string;
}

export function buildVerdict(text: string, lang: Lang = 'fil'): ScamVerdict {
  const reasons = analyzeScam(text).map(r => tr(r, lang));
  const n = reasons.length;
  if (n >= 3) {
    const title = tr('Mataas ang panganib', lang);
    const summary = tr('Parang scam ito.', lang);
    const advice = tr('Huwag pindutin o sumagot. Itanong sa pamilya.', lang);
    return {
      level: 'bad',
      icon: 'no',
      title,
      summary,
      advice,
      reasons,
      spokenText: `${title}. ${summary} ${advice}`,
    };
  }
  if (n > 0) {
    const title = tr('Kahina-hinala', lang);
    const summary = tr('Medyo kahina-hinala ito.', lang);
    const advice = tr('Itanong muna sa pamilya.', lang);
    return {
      level: 'warn',
      icon: 'alert',
      title,
      summary,
      advice,
      reasons,
      spokenText: `${title}. ${summary} ${advice}`,
    };
  }
  const title = tr('Mukhang ligtas', lang);
  const summary = tr('Walang kahina-hinala dito.', lang);
  return {
    level: 'ok',
    icon: 'check',
    title,
    summary,
    advice: '',
    reasons: [],
    spokenText: `${title}. ${summary}`,
  };
}
