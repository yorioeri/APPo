import test from 'node:test';
import assert from 'node:assert/strict';
import {tr, spk} from './i18n';
import {analyzeScam, scamLevel, buildVerdict} from './scam';
import {fmtTime, timeToMinutes, computeMedLayout, computeSleepHours, getGreetingPart, splitSentences} from './schedule';
import {
  isDailyQuotaError,
  isRateOrQuotaError,
  getTtsCooldownMs,
  shouldRetryGeminiError,
  getSentenceIndexAtProgress,
  prepareTextForSpeech,
  pickBestDeviceVoice,
  pcm24kToWavBuffer,
  normalizeVoiceProfile,
  getVoicePreset,
  stripWavHeaderIfPresent,
  pcm16ChunkToFloat32,
  pcm24kBytesToSeconds,
} from './voiceHelpers';
import {
  normalizeImageAnalysis,
  formatAnalysisForSpeech,
  mergeScamVerdict,
  formatDurationMinutes,
  orderMessagesChronological,
} from './appoHelpers';
import {
  parseSmsBackupXml,
  parseSmsJson,
  parseSmsCsvOrText,
  parseDeviceSmsFile,
  summarizeSmsBatch,
} from './smsParser';
import {normalizeSmsConsent} from './deviceSms';

test('i18n translates every screen string cleanly across fil, en, and tl', () => {
  assert.equal(tr('Gamot', 'fil'), 'Gamot');
  assert.equal(tr('Gamot', 'en'), 'Medicine');
  assert.equal(tr('Gamot', 'tl'), 'Meds');
  assert.equal(tr('Daily Health Summary', 'fil'), 'Buod ng Kalusugan Ngayon');
  assert.equal(tr('Daily Health Summary', 'en'), 'Daily Health Summary');
  assert.equal(tr('Screentime', 'fil'), 'Oras sa Telepono');
  assert.equal(tr('Screentime', 'en'), 'Screen time');
  assert.equal(tr('Home', 'fil'), 'Tahanan');
  assert.equal(tr('Settings', 'fil'), 'Mga Ayos');
  assert.equal(tr('Dark / Light', 'fil'), 'Madilim / Maliwanag');
  assert.equal(tr('Pause / Resume', 'fil'), 'Ihinto / Ituloy');
  assert.equal(tr('Safe Ba ’To?', 'fil'), 'Ligtas Ba ’To?');
  assert.equal(tr('Safe Ba ’To?', 'en'), 'Is This Safe?');
  assert.equal(tr('Hindi mabasa ngayon', 'en'), 'Could not read right now');
  assert.equal(tr('Sinuring mensahe', 'en'), 'Checked message');
  assert.equal(tr('15 min ngayong araw', 'fil'), '15 minuto ngayong araw');
  assert.equal(tr('15 min ngayong araw', 'en'), '15 min today');
  assert.equal(tr('Susunod: Gamot sa gabi', 'en'), 'Next: Night medicine');
  assert.equal(tr('1 sa 4 ang tapos na', 'en'), '1 of 4 done');
  assert.equal(tr('Tinatayang 8.0 oras ang tulog.', 'en'), 'About 8.0 hours of sleep.');
  assert.equal(tr('Ano po ang pangalan ninyo?', 'fil'), 'Ano po ang pangalan ninyo?');
  assert.equal(tr('Ano po ang pangalan ninyo?', 'en'), 'What is your name?');
  assert.equal(tr('Ano po ang pangalan ninyo?', 'tl'), 'Ano po ang name ninyo?');
  assert.equal(tr('Mga Pahintulot', 'en'), 'Permissions');
  assert.equal(tr('Kamera', 'en'), 'Camera');
  assert.equal(tr('Kamera', 'tl'), 'Camera');
  assert.equal(tr('Boses ni APPo', 'fil'), 'Boses ni APPo');
  assert.equal(tr('Boses ni APPo', 'en'), 'APPo’s voice');
  assert.equal(tr('Babae', 'en'), 'Woman');
  assert.equal(tr('Lalaki', 'en'), 'Man');
  assert.equal(tr('Bata', 'en'), 'Kid');
  assert.equal(tr('Nagustuhan', 'en'), 'Liked');
  assert.equal(tr('Paano mag-share?', 'fil'), 'Paano magbahagi?');
  assert.equal(tr('Paano mag-share?', 'en'), 'How do I share?');
  assert.equal(tr('Paano mag-share?', 'tl'), 'Paano mag-share?');
  assert.equal(tr('Pindutin ang Litrato, tapos piliin ang Ibahagi.', 'en'), 'Tap Photo, then choose Share.');
  assert.equal(tr('Pindutin para magsalita', 'en'), 'Tap to speak');
  assert.equal(tr('Pindutin para magsalita', 'tl'), 'I-tap para magsalita');
  assert.equal(tr('Mag-upload ng screenshot', 'fil'), 'Pumili ng litrato ng mensahe');
  assert.equal(tr('Mag-upload ng screenshot', 'en'), 'Upload screenshot');
  assert.equal(tr('Mag-upload ng screenshot', 'tl'), 'Mag-upload ng screenshot');
  assert.equal(tr('Kausapin si APPo', 'en'), 'Talk to APPo');
  assert.equal(tr('Handang tumulong sa inyo', 'en'), 'Ready to help you');
  assert.equal(tr('Mga karaniwang tanong', 'en'), 'Common questions');
  assert.equal(tr('Ikaw', 'en'), 'You');
  assert.equal(tr('Bumalik', 'en'), 'Back');
  assert.equal(tr('Usapan kay APPo', 'en'), 'Chat with APPo');
  assert.equal(tr('Alaga ngayong araw', 'en'), 'Daily Care');
  assert.equal(tr('Pumili ng folder sa ibaba para tingnan o i-update.', 'en'), 'Tap a folder below to view or update.');
  assert.equal(tr('I-save', 'fil'), 'Itala');
});

test('spk translates multi-sentence text and pronounces APPo as apo cleanly', () => {
  assert.equal(spk('Magandang araw po! Si APPo po ito.', 'fil'), 'Magandang araw po! Si apo po ito.');
  assert.equal(spk('Hello! This is APPo, here to help you.', 'en'), 'Hello! This is ah-poh, here to help you.');
  assert.equal(
    spk('Mataas ang panganib. Parang scam ito. Huwag pindutin o sumagot. Itanong sa pamilya.', 'en'),
    'High risk. This looks like a scam. Do not tap or reply. Ask family.',
  );
  assert.equal(
    prepareTextForSpeech('APPo found ₱10,000 in 4–6 hours at https://bit.ly/fake', 'fil'),
    'apo found 10,000 piso in 4 hanggang 6 hours at isang link',
  );
  assert.equal(
    prepareTextForSpeech("APPo's guide: take 500 mg every 4–6 hours for ₱500", 'en'),
    "ah-poh's guide: take 500 milligrams every 4 to 6 hours for 500 pesos",
  );
});

test('pickBestDeviceVoice prefers natural Tagalog voices for Filipino/Taglish and English voices for English', () => {
  const voices = [
    {lang: 'en-US', name: 'Google US English', localService: false, default: true},
    {lang: 'fil-PH', name: 'Google Filipino', localService: false, default: false},
    {lang: 'tl-PH', name: 'eSpeak Tagalog', localService: true, default: false},
  ];
  assert.equal(pickBestDeviceVoice(voices, 'fil')?.name, 'Google Filipino');
  assert.equal(pickBestDeviceVoice(voices, 'tl')?.name, 'Google Filipino');
  assert.equal(pickBestDeviceVoice(voices, 'en')?.name, 'Google US English');

  const wav = pcm24kToWavBuffer(new Uint8Array([1, 2, 3, 4]));
  assert.equal(wav.byteLength, 48);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
});

test('voice profile presets and Filipino speech normalization behave accurately', () => {
  assert.equal(normalizeVoiceProfile('man'), 'man');
  assert.equal(normalizeVoiceProfile('kid'), 'kid');
  assert.equal(normalizeVoiceProfile('woman'), 'woman');
  assert.equal(normalizeVoiceProfile('unknown'), 'woman');
  assert.equal(normalizeVoiceProfile(undefined), 'woman');

  const womanFil = getVoicePreset('woman', 'fil');
  const manFil = getVoicePreset('man', 'fil');
  const kidFil = getVoicePreset('kid', 'fil');
  assert.equal(womanFil.geminiVoiceName, 'Kore');
  assert.equal(manFil.geminiVoiceName, 'Charon');
  assert.equal(kidFil.geminiVoiceName, 'Zephyr');
  assert.ok(manFil.devicePitch < womanFil.devicePitch && womanFil.devicePitch < kidFil.devicePitch);
  assert.match(womanFil.style, /Tagalog phonetics/i);
  assert.match(manFil.style, /adult Filipino man/i);
  assert.match(kidFil.style, /9-year-old Filipino grandchild/i);

  const genderVoices = [
    {lang: 'fil-PH', name: 'Microsoft Blessica Online (Natural) - Filipino', localService: false},
    {lang: 'fil-PH', name: 'Microsoft Angelo Online (Natural) - Filipino', localService: false},
  ];
  assert.equal(pickBestDeviceVoice(genderVoices, 'fil', 'man')?.name, 'Microsoft Angelo Online (Natural) - Filipino');
  assert.equal(pickBestDeviceVoice(genderVoices, 'fil', 'woman')?.name, 'Microsoft Blessica Online (Natural) - Filipino');

  assert.equal(
    prepareTextForSpeech('Ibigay ang kodigong OTP\n5 ml\nExp: 12/2026', 'fil'),
    'Ibigay ang kodigong O-T-P. 5 milliliters. Expiration: 12/2026',
  );
});

test('scam analyzer detects signals and assigns accurate risk levels in chosen language', () => {
  const phishing = 'URGENT: Na-lock ang account mo. Click http://bit.ly/gcash-verify at ibigay ang OTP ngayon din.';
  const reasons = analyzeScam(phishing);
  assert.ok(reasons.length >= 3);
  assert.equal(scamLevel(phishing), 'bad');
  assert.equal(buildVerdict(phishing, 'fil').title, 'Mataas ang panganib');
  assert.equal(buildVerdict(phishing, 'en').title, 'High risk');
  assert.equal(buildVerdict(phishing, 'en').summary, 'This looks like a scam.');

  const safeMsg = 'Lola, nasa bahay na po ako mamaya. Magdadala ako ng ulam. Ingat po!';
  assert.equal(analyzeScam(safeMsg).length, 0);
  assert.equal(scamLevel(safeMsg), 'ok');
  assert.equal(buildVerdict(safeMsg, 'en').title, 'Looks safe');
});

test('schedule calculations handle times, med timeline spacing, and overnight sleep', () => {
  assert.equal(fmtTime('09:30'), '9:30AM');
  assert.equal(fmtTime('19:30'), '7:30PM');
  assert.equal(timeToMinutes('21:30'), 1290);
  assert.equal(computeSleepHours('21:30', '05:30'), 8);
  assert.equal(computeSleepHours('23:00', '06:30'), 7.5);
  assert.equal(getGreetingPart(9), 'Umaga');
  assert.equal(getGreetingPart(12), 'Tanghali');
  assert.equal(getGreetingPart(15), 'Hapon');
  assert.equal(getGreetingPart(20), 'Gabi');

  const layout = computeMedLayout([
    {n: 'A', t: '09:30', s: 1},
    {n: 'B', t: '09:45', s: 0},
  ]);
  assert.equal(layout.ys.length, 2);
  assert.ok(layout.ys[1] - layout.ys[0] >= 88);
  assert.equal(splitSentences('Kumain kami. Ang saya!').length, 2);
  const urlSentences = splitSentences('Register here: http://bit.ly/senior10k Now!');
  assert.equal(urlSentences.length, 1);
  assert.ok(urlSentences[0].includes('http://bit.ly/senior10k'));
});

test('voice error helpers prevent daily quota retries and map sentence progress accurately', () => {
  const daily429 =
    '{"error":{"code":429,"message":"You exceeded your current quota, limit: 10, model: gemini-3.8-flash-lite-tts","status":"RESOURCE_EXHAUSTED","details":[{"retryDelay":"19148s"}]}}';
  assert.equal(isDailyQuotaError(daily429), true);
  assert.equal(isRateOrQuotaError(daily429), true);
  assert.equal(getTtsCooldownMs(daily429), 30 * 60_000);
  assert.equal(shouldRetryGeminiError(daily429), false);

  assert.equal(isDailyQuotaError('503 Service Unavailable'), false);
  assert.equal(isRateOrQuotaError('503 Service Unavailable'), false);
  assert.equal(getTtsCooldownMs('503 Service Unavailable'), 0);
  assert.equal(getTtsCooldownMs('429 Please retry in 29m42.27s.'), 1782_270);
  assert.equal(shouldRetryGeminiError('503 Service Unavailable'), true);
  assert.equal(shouldRetryGeminiError('400 INVALID_ARGUMENT'), false);

  const sentences = ['First.', 'Second much longer sentence here.', 'End.'];
  assert.equal(getSentenceIndexAtProgress(sentences, 0), 0);
  assert.equal(getSentenceIndexAtProgress(sentences, 0.4), 1);
  assert.equal(getSentenceIndexAtProgress(sentences, 0.99), 2);
});

test('appoHelpers normalizes image scans, prevents AI from downgrading OTP scams, and formats screentime', () => {
  const norm = normalizeImageAnalysis({
    isBlurry: false,
    title: '  Biogesic 500mg ',
    extractedText: 'Take 1 tablet every 4 hours',
    keyReminders: ['Do not exceed 8 tablets', '  '],
  });
  assert.equal(norm.title, 'Biogesic 500mg');
  assert.equal(norm.keyReminders.length, 1);
  assert.ok(formatAnalysisForSpeech(norm).includes('Biogesic 500mg'));

  // Even if AI raw response tries to return 'ok', deterministic red flags keep it 'bad' in active lang
  const mergedEn = mergeScamVerdict(
    'URGENT: Click http://bit.ly/bank and send your OTP immediately!',
    {level: 'ok', title: 'Looks fine', summary: 'Not sure', reasons: [], advice: ''},
    'en',
  );
  assert.equal(mergedEn.level, 'bad');
  assert.equal(mergedEn.title, 'High risk');
  assert.ok(mergedEn.reasons.includes('Asks for a code or password.'));

  assert.equal(formatDurationMinutes(20), 'Bagong bukas ngayong araw');
  assert.equal(formatDurationMinutes(900), '15 min ngayong araw');
  assert.equal(formatDurationMinutes(5400), '1.5 oras ngayong araw');
});

test('streaming PCM helpers align odd chunks, strip WAV headers, and compute duration', () => {
  const wav = pcm24kToWavBuffer(new Uint8Array([0, 0, 255, 127]));
  const stripped = stripWavHeaderIfPresent(wav);
  assert.equal(stripped.byteLength, 4);
  assert.deepEqual(Array.from(stripped), [0, 0, 255, 127]);

  const rawOnly = new Uint8Array([10, 20, 30, 40]);
  assert.equal(stripWavHeaderIfPresent(rawOnly).byteLength, 4);

  // Split 4 bytes (two 16-bit samples: 0x0000 and 0x7FFF) into 3 bytes + 1 byte
  const c1 = pcm16ChunkToFloat32(new Uint8Array([0, 0, 255]), null);
  assert.equal(c1.samples.length, 1);
  assert.equal(c1.samples[0], 0);
  assert.equal(c1.remainingByte, 255);

  const c2 = pcm16ChunkToFloat32(new Uint8Array([127]), c1.remainingByte);
  assert.equal(c2.samples.length, 1);
  assert.ok(c2.samples[0] > 0.999);
  assert.equal(c2.remainingByte, null);

  assert.equal(pcm24kBytesToSeconds(48000), 1);
});

test('SMS parser handles Android XML backups, JSON, CSV/text, consent normalization, and batch summaries', () => {
  assert.equal(normalizeSmsConsent('granted'), 'granted');
  assert.equal(normalizeSmsConsent('denied'), 'denied');
  assert.equal(normalizeSmsConsent('other'), 'prompt');
  assert.equal(normalizeSmsConsent(undefined), 'prompt');

  const xml = `
    <smses count="3">
      <sms address="GCash-Verify" contact_name="(Unknown)" type="1" body="URGENT: Click http://bit.ly/gcash &amp; send OTP&#10;now!" readable_date="Nov 17, 2026" />
      <sms address="Me" contact_name="Self" type="2" body="Sent message should be skipped" />
      <sms address="09171234567" contact_name="Anak" type="1" body="Nay, uwi na po ako mamaya." />
    </smses>
  `;
  const parsedXml = parseSmsBackupXml(xml);
  assert.equal(parsedXml.length, 2);
  assert.equal(parsedXml[0].sender, 'GCash-Verify');
  assert.equal(parsedXml[0].body, 'URGENT: Click http://bit.ly/gcash & send OTP\nnow!');
  assert.equal(parsedXml[1].sender, 'Anak');

  const parsedJson = parseSmsJson(
    JSON.stringify({messages: [{from: 'Bank', text: 'Send PIN now'}, {f: 'Ate', t: 'Kumain ka na?'}]}),
  );
  assert.equal(parsedJson.length, 2);
  assert.equal(parsedJson[0].sender, 'Bank');
  assert.equal(parsedJson[1].body, 'Kumain ka na?');

  const csv = 'sender,body,date\n"+639181112222","Hello, Nay!",2026-11-17\nPromo,"You won ₱50,000! Click bit.ly/win",2026-11-17';
  const parsedCsv = parseSmsCsvOrText(csv);
  assert.equal(parsedCsv.length, 2);
  assert.equal(parsedCsv[0].body, 'Hello, Nay!');
  assert.equal(parsedCsv[1].sender, 'Promo');

  const autoXml = parseDeviceSmsFile('sms-2026.xml', xml);
  assert.equal(autoXml.length, 2);

  assert.match(summarizeSmsBatch([{sender: 'A', level: 'bad'}, {sender: 'B', level: 'ok'}], 'fil'), /1 ang mukhang panloloko/);
  assert.match(summarizeSmsBatch([{sender: 'A', level: 'bad'}, {sender: 'B', level: 'ok'}], 'en'), /1 look like a scam/);
  assert.match(summarizeSmsBatch([{sender: 'A', level: 'ok'}], 'tl'), /Mukhang safe naman lahat/);
});

test('orderMessagesChronological preserves standard oldest-to-newest message sequence without mutating input', () => {
  const original = [
    {id: 1, text: 'Greeting'},
    {id: 2, text: 'Question 1'},
    {id: 3, text: 'Answer 1'},
  ];
  const ordered = orderMessagesChronological(original);
  assert.deepEqual(
    ordered.map(m => m.id),
    [1, 2, 3],
  );
  assert.notEqual(ordered, original);
  assert.deepEqual(orderMessagesChronological([]), []);
});


