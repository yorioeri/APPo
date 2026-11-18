export interface MedItem {
  n: string;
  t: string;
  s: number;
}

export interface ReminderItem {
  n: string;
  t: string;
  s: number;
}

export interface SleepEntry {
  h: number;
  k: number;
}

export function fmtTime(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? 'AM' : 'PM');
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function computeMedLayout(meds: MedItem[]): {ys: number[]; height: number; fillHeight: number} {
  if (!meds.length) {
    return {ys: [], height: 300, fillHeight: 0};
  }
  const ys: number[] = [];
  let pv = -1e9;
  for (const m of meds) {
    const f = Math.min(1, Math.max(0, (timeToMinutes(m.t) - 300) / 1020));
    const y = Math.max(46 + f * 240, pv + 88);
    ys.push(y);
    pv = y;
  }
  const height = Math.round(Math.max(300, pv + 60));
  const fillHeight = Math.max(0, ...meds.map((m, i) => (m.s ? ys[i] + 6 : 0)));
  return {ys, height, fillHeight};
}

export function computeSleepHours(bed: string, wake: string): number {
  const a = timeToMinutes(bed);
  const b = timeToMinutes(wake);
  return +(((b - a + 1440) % 1440) / 60).toFixed(1);
}

export function getGreetingPart(hour: number): 'Umaga' | 'Tanghali' | 'Hapon' | 'Gabi' {
  if (hour < 12) return 'Umaga';
  if (hour < 13) return 'Tanghali';
  if (hour < 18) return 'Hapon';
  return 'Gabi';
}

export function splitSentences(text: string): string[] {
  const tokens = text.match(/(?:https?:\/\/\S+|[^.!?])+(?:[.!?]+(?=\s|$))?/g) ?? [text];
  return tokens.map(s => s.trim()).filter(Boolean);
}
