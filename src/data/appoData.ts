import type {MedItem, ReminderItem, SleepEntry} from '../utils/schedule';
import type {RiskLevel} from '../utils/scam';

export type TabId = 'home' | 'care' | 'what' | 'safe' | 'social';

export interface SmsItem {
  f: string;
  t: string;
  n: number;
  lv: RiskLevel;
}

export interface QaItem {
  i: 'cam' | 'shield' | 'img' | 'bulb' | 'chat' | 'list' | 'alert' | 'no';
  l: string;
  q: string;
  re: RegExp;
  a: string[];
  n?: string;
  go?: TabId;
}

export interface SocialPost {
  a: string;
  t: string;
}

export const TABS: Array<[TabId, 'home' | 'heart' | 'cam' | 'shield' | 'chat', string, string]> = [
  ['home', 'home', 'Home', 'APPo'],
  ['care', 'heart', 'Alaga', 'Alaga sa Katawan'],
  ['what', 'cam', 'Ano ’To?', 'Ano ’To?'],
  ['safe', 'shield', 'Safe Ba?', 'Safe Ba ’To?'],
  ['social', 'chat', 'Social', 'Social Guide'],
];

export const INITIAL_MEDS: MedItem[] = [
  {n: 'Gamot sa presyon', t: '09:30', s: 1},
  {n: 'Bitamina', t: '12:00', s: 1},
  {n: 'Gamot sa gabi', t: '19:30', s: 0},
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {n: 'Uminom ng tubig bago mag-almusal.', t: '7:00 AM', s: 0},
  {n: 'Dalhin ang payong at susi paglabas ng bahay.', t: 'Bago lumabas', s: 0},
  {n: 'Tawagan si Jun-Jun bago mag-tanghali.', t: '11:30 AM', s: 1},
  {n: 'I-lock ang pinto at patayin ang kalan bago matulog.', t: 'Bago matulog', s: 0},
];

export const INITIAL_SLEEP_HISTORY: SleepEntry[] = [
  {h: 7.5, k: -4},
  {h: 6, k: -3},
  {h: 8, k: -2},
  {h: 7, k: -1},
];

export const WD = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
export const MO = ['Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun', 'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis'];

export const SAMPLE_LABEL =
  'PARACETAMOL 500 mg TABLET\nUminom ng 1 tablet kada 4 hanggang 6 na oras kung kinakailangan.\nHuwag lumampas sa 8 tablet sa loob ng 24 oras.\nItago sa malamig at tuyong lugar.\nExp: 08/2027';

export const WHAT_QA: Array<{q: string; a: string}> = [
  {q: 'Ano po ito?', a: 'Paracetamol po, 500 mg bawat tableta.'},
  {
    q: 'Ano ang dapat kong tandaan?',
    a: '1 tablet kada 4–6 oras kung kailangan. Hindi hihigit sa 8 sa isang araw. Duda? Itanong sa parmasyutiko.',
  },
  {
    q: 'Paki-explain nang mas simple.',
    a: 'Isang tableta lang bawat beses. Huwag sobra sa 8 sa isang araw.',
  },
];

export const SMS_POOL: Array<{f: string; t: string}> = [
  {
    f: 'GCash-Alert',
    t: 'URGENT: Na-lock ang account mo. Click http://bit.ly/gcash-verify at ibigay ang OTP ngayon din.',
  },
  {
    f: 'Jun-Jun',
    t: 'Lola, nasa bahay na po ako mamaya. Magdadala ako ng ulam. Ingat po!',
  },
  {
    f: '0917-xxx-4521',
    t: 'Congratulations! You won ₱50,000. Click this link now to claim your prize! http://bit.ly/claim-now',
  },
];

export const POSTS: SocialPost[] = [
  {
    a: 'Balita Ngayon PH',
    t: 'BREAKING! Lahat ng senior citizen ay makakatanggap ng ₱10,000 sa susunod na linggo. Mag-register agad gamit ang link na ito: http://bit.ly/senior10k',
  },
  {
    a: 'Aling Nena’s Kitchen',
    t: 'Masarap na champorado ngayong umaga! Gamitin ang malagkit na bigas at tablea. Pakuluan ng 20 minuto. Magluto po tayo!',
  },
];

export const FEED_POSTS: SocialPost[] = [
  POSTS[0],
  {a: 'Jun-Jun, pamangkin', t: 'Kumain kami sa labas kanina. Ang saya ng pamilya!'},
  POSTS[1],
];

export const CAM_MODES: Array<[string, string]> = [
  ['Label ng gamot', 'Ituro sa label. Siguraduhing maliwanag.'],
  ['Pagkain', 'Ituro ang likod ng pakete.'],
  ['Maliit na text', 'Ituro ang maliit na sulat. Papalakihin ko.'],
  ['Bagay', 'Ituro ang bagay. Sasabihin ko kung hindi sigurado.'],
];

export const CAM_MODE_KEYS = ['medicine', 'food', 'small_text', 'object'] as const;

export const SOCIAL_QA: QaItem[] = [
  {
    i: 'cam',
    l: 'Mag-video call',
    q: 'Paano mag-video call sa pamilya?',
    re: /video|tawag|\bcall\b/i,
    a: [
      'Buksan ang Messenger.',
      'Piliin ang pangalan ng taong tatawagan.',
      'I-tap ang icon ng video camera sa itaas.',
      'Hintayin silang sumagot. Ang pulang button ay pangtapos ng tawag.',
    ],
    n: 'Kailangan ng internet.',
  },
  {
    i: 'shield',
    l: 'Scam ba ito?',
    q: 'Paano ko malalaman kung scam ang post o mensahe?',
    re: /scam|niloko|link|otp|premyo|ligtas|mapanlinlang/i,
    a: [
      'May pinapapindot na link o pinapa-install na app? Mag-ingat.',
      'Humihingi ng code, password, o pera? Huwag magbigay.',
      'Minamadali kayo o may “panalo” na hindi sinalihan? Scam ito.',
      'Itanong muna sa pamilya.',
    ],
    n: 'Mag-ingat po palagi.',
    go: 'safe',
  },
  {
    i: 'img',
    l: 'Mag-share ng litrato',
    q: 'Paano mag-share ng litrato?',
    re: /litrato|larawan|photo|picture|mag-?post/i,
    a: [
      'I-tap ang “Ano’ng iniisip mo?” sa itaas.',
      'I-tap ang Photo, tapos pumili ng litrato.',
      'Piliin kung sino ang makakakita, halimbawa Friends lang.',
      'I-tap ang Post.',
    ],
    n: 'Baka bahagyang iba ang itsura.',
  },
  {
    i: 'bulb',
    l: 'Like, Share, Comment',
    q: 'Ano ang ibig sabihin ng Like, Share, at Comment?',
    re: /\blike\b|share|comment|react|ibig sabihin/i,
    a: [
      'Like: ipinapakita na gusto ninyo ito.',
      'Comment: sumusulat ng sagot sa post.',
      'Share: ipinapasa ang post sa iba.',
    ],
    n: 'Huwag mag-share kung hindi sigurado.',
  },
  {
    i: 'chat',
    l: 'Mag-message',
    q: 'Paano mag-message sa pamilya ko?',
    re: /message|mensahe|chat|messenger/i,
    a: [
      'Buksan ang Messenger.',
      'I-tap ang search at i-type ang pangalan ng kausap.',
      'Piliin ang pangalan, tapos isulat ang mensahe sa ibaba.',
      'Puwede ring i-tap ang mikropono para magsalita, tapos i-tap ang send.',
    ],
  },
  {
    i: 'list',
    l: 'Totoo ba ang balita?',
    q: 'Paano malalaman kung totoo ang balita?',
    re: /balita|totoo|fake|news|peke/i,
    a: [
      'Tingnan kung sino ang nag-post. Opisyal ba ang page?',
      'Tingnan ang petsa. Baka luma na ang balita.',
      'Hanapin kung may ibang kilalang news source na nag-uulat nito.',
      'Mag-ingat sa post na sobrang madiin o nagsasabing “i-share agad!”. Kung duda, huwag i-share.',
    ],
  },
  {
    i: 'alert',
    l: 'Hindi dapat i-post',
    q: 'Ano ang hindi dapat ibahagi online?',
    re: /ibahagi|privacy|pribado|personal|password/i,
    a: [
      'Huwag ibigay ang OTP, password, o PIN kahit kanino.',
      'Huwag mag-post ng litrato ng ID, ATM card, o resibong may account number.',
      'Huwag ilagay ang buong birthday, address, o kung kailan kayo wala sa bahay.',
      'Kung hindi sigurado, itanong muna sa pamilya.',
    ],
  },
  {
    i: 'no',
    l: 'I-block ang nanggugulo',
    q: 'Paano i-block ang nanggugulo?',
    re: /block|nanggugulo|bastos|harass|istorbo/i,
    a: [
      'Buksan ang profile ng taong nanggugulo.',
      'I-tap ang tatlong tuldok (…).',
      'Piliin ang Block, tapos kumpirmahin.',
      'Kung scam o bastos ang ginagawa, piliin din ang Report.',
    ],
  },
];

export const GREET = 'Magandang araw po! Ano ang gusto ninyong malaman? Pumili sa ibaba.';
