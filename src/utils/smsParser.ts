import type {Lang} from './i18n';
import type {RiskLevel} from './scam';

export interface ParsedSms {
  sender: string;
  body: string;
  date?: string;
}

const MAX_BATCH_SMS = 20;

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function getXmlAttr(attrs: string, name: string): string {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = attrs.match(re);
  if (!m) return '';
  return decodeXmlEntities((m[1] ?? m[2] ?? '').trim());
}

export function parseSmsBackupXml(xmlText: string): ParsedSms[] {
  const results: ParsedSms[] = [];
  const smsTagRe = /<sms\b([^>]*?)\/?>/gi;
  let match: RegExpExecArray | null;

  while ((match = smsTagRe.exec(xmlText)) !== null) {
    const attrs = match[1] ?? '';
    const body = getXmlAttr(attrs, 'body');
    if (!body) continue;

    // Type "2" in SMS Backup & Restore is sent messages; prioritize received ("1") or unspecified
    const type = getXmlAttr(attrs, 'type');
    if (type === '2') continue;

    const contactName = getXmlAttr(attrs, 'contact_name');
    const address = getXmlAttr(attrs, 'address');
    const sender =
      contactName && contactName.toLowerCase() !== '(unknown)'
        ? contactName
        : address || 'SMS';
    const date = getXmlAttr(attrs, 'readable_date') || getXmlAttr(attrs, 'date') || undefined;

    results.push({sender: sender.slice(0, 80), body: body.slice(0, 2000), date});
    if (results.length >= MAX_BATCH_SMS) break;
  }

  return results;
}

export function parseSmsJson(jsonText: string): ParsedSms[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return [];
  }

  let list: unknown[] = [];
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.messages)) list = obj.messages;
    else if (Array.isArray(obj.sms)) list = obj.sms;
    else if (Array.isArray(obj.inbox)) list = obj.inbox;
  }

  const results: ParsedSms[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawBody = rec.body ?? rec.text ?? rec.message ?? rec.content ?? rec.t;
    const body = typeof rawBody === 'string' ? rawBody.trim() : '';
    if (!body) continue;

    const rawSender = rec.sender ?? rec.from ?? rec.address ?? rec.contact ?? rec.f;
    const sender = typeof rawSender === 'string' && rawSender.trim() ? rawSender.trim() : 'SMS';
    const rawDate = rec.date ?? rec.timestamp;
    const date = typeof rawDate === 'string' || typeof rawDate === 'number' ? String(rawDate) : undefined;

    results.push({sender: sender.slice(0, 80), body: body.slice(0, 2000), date});
    if (results.length >= MAX_BATCH_SMS) break;
  }

  return results;
}

function splitCsvRow(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseSmsCsvOrText(rawText: string): ParsedSms[] {
  const normalized = rawText.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length >= 2) {
    const headerCells = splitCsvRow(lines[0]).map(c => c.toLowerCase());
    const bodyIdx = headerCells.findIndex(c => /^(body|message|text|content|sms)$/.test(c));
    if (bodyIdx >= 0) {
      const senderIdx = headerCells.findIndex(c => /^(sender|from|address|contact|number)$/.test(c));
      const dateIdx = headerCells.findIndex(c => /^(date|time|timestamp)$/.test(c));
      const results: ParsedSms[] = [];

      for (let i = 1; i < lines.length && results.length < MAX_BATCH_SMS; i++) {
        const row = splitCsvRow(lines[i]);
        const body = (row[bodyIdx] ?? '').trim();
        if (!body) continue;
        const sender = (senderIdx >= 0 ? row[senderIdx] : '')?.trim() || 'SMS';
        const date = dateIdx >= 0 ? row[dateIdx]?.trim() || undefined : undefined;
        results.push({sender: sender.slice(0, 80), body: body.slice(0, 2000), date});
      }
      if (results.length > 0) return results;
    }
  }

  // Fallback for "From: ..." / "Sender: ..." blocks or plain multi-line messages
  const blocks = normalized.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  const results: ParsedSms[] = [];
  const entries = blocks.length > 1 ? blocks : lines;

  for (const entry of entries) {
    const fromMatch = entry.match(/^(?:From|Sender|Mula sa)\s*:\s*([^\n]+)\n+([\s\S]+)$/i);
    if (fromMatch) {
      const sender = fromMatch[1].trim() || 'SMS';
      const body = fromMatch[2].replace(/\n+/g, ' ').trim();
      if (body) {
        results.push({sender: sender.slice(0, 80), body: body.slice(0, 2000)});
      }
    } else {
      const clean = entry.replace(/\n+/g, ' ').trim();
      if (clean) {
        results.push({sender: 'SMS', body: clean.slice(0, 2000)});
      }
    }
    if (results.length >= MAX_BATCH_SMS) break;
  }

  return results;
}

export function parseDeviceSmsFile(fileName: string, content: string): ParsedSms[] {
  const lower = fileName.toLowerCase();
  const trimmed = content.trim();
  if (!trimmed) return [];

  if (lower.endsWith('.xml') || /<sms\b/i.test(trimmed)) {
    const xmlParsed = parseSmsBackupXml(trimmed);
    if (xmlParsed.length > 0) return xmlParsed;
  }

  if (lower.endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const jsonParsed = parseSmsJson(trimmed);
    if (jsonParsed.length > 0) return jsonParsed;
  }

  return parseSmsCsvOrText(trimmed);
}

export function summarizeSmsBatch(
  items: Array<{sender: string; level: RiskLevel}>,
  lang: Lang,
): string {
  const total = items.length;
  if (total === 0) {
    return lang === 'en' ? 'No SMS messages found to check.' : 'Walang nakitang SMS na susuriin.';
  }
  const badCount = items.filter(i => i.level === 'bad').length;
  const warnCount = items.filter(i => i.level === 'warn').length;
  const okCount = items.filter(i => i.level === 'ok').length;

  if (lang === 'en') {
    if (badCount > 0) {
      return `I checked ${total} messages. Watch out: ${badCount} look like a scam, ${warnCount} are suspicious, and ${okCount} look safe.`;
    }
    if (warnCount > 0) {
      return `I checked ${total} messages. ${warnCount} look suspicious and ${okCount} look safe.`;
    }
    return `I checked ${total} messages. All ${total} look safe.`;
  }

  if (lang === 'tl') {
    if (badCount > 0) {
      return `Na-check ko ang ${total} messages. Ingat po: ${badCount} ang mukhang scam, ${warnCount} ang kahina-hinala, at ${okCount} ang mukhang safe.`;
    }
    if (warnCount > 0) {
      return `Na-check ko ang ${total} messages. ${warnCount} ang kahina-hinala at ${okCount} ang mukhang safe.`;
    }
    return `Na-check ko ang ${total} messages. Mukhang safe naman lahat.`;
  }

  if (badCount > 0) {
    return `Sinuri ko po ang ${total} mensahe. Mag-ingat: ${badCount} ang mukhang panloloko, ${warnCount} ang kahina-hinala, at ${okCount} ang mukhang ligtas.`;
  }
  if (warnCount > 0) {
    return `Sinuri ko po ang ${total} mensahe. ${warnCount} ang kahina-hinala at ${okCount} ang mukhang ligtas.`;
  }
  return `Sinuri ko po ang ${total} mensahe. Lahat po ay mukhang ligtas.`;
}
