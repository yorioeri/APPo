import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, type LiveServerMessage, Modality, ThinkingLevel, Type} from '@google/genai';
import {
  getTtsCooldownMs,
  getVoicePreset,
  isDailyQuotaError,
  normalizeVoiceProfile,
  pcm24kToWavBuffer,
  prepareTextForSpeech,
  shouldRetryGeminiError,
  stripWavHeaderIfPresent,
  type VoiceProfile,
} from './src/utils/voiceHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type AppLang = 'fil' | 'en' | 'tl';

function getLanguageDirective(lang: AppLang): string {
  if (lang === 'en') {
    return 'Respond ONLY in warm, simple, clear English suitable for an older adult. Do not mix in Tagalog or Filipino words (except proper nouns).';
  }
  if (lang === 'tl') {
    return 'Respond in warm, respectful, simple Taglish (natural Filipino-English mix) suitable for a Filipino senior citizen.';
  }
  return 'Respond ONLY in warm, natural, respectful Tagalog / Filipino (using "po") suitable for a Filipino senior citizen. Use everyday Tagalog words and avoid unnecessary English jargon.';
}

const MAX_SERVER_TTS_CACHE = 160;
const serverPcmCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();
let primaryTtsCooldownUntil = 0;

function getCachedPcm(key: string): Buffer | undefined {
  const hit = serverPcmCache.get(key);
  if (!hit) return undefined;
  serverPcmCache.delete(key);
  serverPcmCache.set(key, hit);
  return hit;
}

function setCachedPcm(key: string, pcm: Buffer): void {
  if (pcm.byteLength === 0) return;
  if (serverPcmCache.size >= MAX_SERVER_TTS_CACHE) {
    const oldestKey = serverPcmCache.keys().next().value;
    if (oldestKey !== undefined) {
      serverPcmCache.delete(oldestKey);
    }
  }
  serverPcmCache.set(key, pcm);
}

function createAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(503, 'GEMINI_API_KEY is not configured in Settings > Secrets.', 'API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, message: string, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (!shouldRetryGeminiError(msg) || attempt === retries) {
        throw err;
      }
      await new Promise(resolve => setTimeout(resolve, 450 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function getLiveTtsInstruction(lang: AppLang, voice: VoiceProfile): string {
  const persona =
    voice === 'man'
      ? 'as a warm, caring adult Filipino man'
      : voice === 'kid'
        ? 'as a sweet, cheerful, polite 9-year-old Filipino grandchild'
        : 'as a warm, gentle adult Filipino woman';
  if (lang === 'en') {
    return `You are APPo (pronounced ah-poh), speaking ${persona}. Read ONLY the exact text provided by the user aloud in gentle, natural English. Do not add greetings, commentary, or extra words.`;
  }
  if (lang === 'tl') {
    return `You are a fluent native Filipino speaker from Metro Manila reading text aloud as APPo (pronounced apó, like grandchild), speaking ${persona}. Read ONLY the exact Taglish text provided by the user aloud with authentic, natural Filipino pronunciation and warm respect. Do not add extra words.`;
  }
  return `You are a fluent native Tagalog speaker from Manila reading text aloud as APPo (pronounced apó, like grandchild), speaking ${persona}. Read ONLY the exact Tagalog text provided by the user aloud with authentic, natural Filipino pronunciation, smooth phrasing, and gentle warmth. Do not add extra words.`;
}

async function streamWithGeminiLive(
  ai: GoogleGenAI,
  text: string,
  lang: AppLang,
  voice: VoiceProfile,
  onChunk: (pcm: Buffer) => void,
  signal?: AbortSignal,
): Promise<Buffer> {
  const preset = getVoicePreset(voice, lang);
  return new Promise((resolve, reject) => {
    const pcmChunks: Buffer[] = [];
    let settled = false;
    let sessionRef: {close: () => void} | null = null;

    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      try {
        sessionRef?.close();
      } catch {
        // ignore
      }
    };

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (err) {
        reject(err);
        return;
      }
      const pcm = Buffer.concat(pcmChunks);
      if (pcm.byteLength === 0) {
        reject(new ApiError(502, 'No audio returned from live speech model.', 'EMPTY_AUDIO'));
        return;
      }
      resolve(pcm);
    };

    const onAbort = () => {
      finish(new ApiError(499, 'Client aborted speech stream.', 'ABORTED'));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort, {once: true});

    const timer = setTimeout(() => {
      if (pcmChunks.length > 0) {
        finish();
      } else {
        finish(new ApiError(504, 'Speech synthesis timed out.', 'TIMEOUT'));
      }
    }, 15000);

    void ai.live
      .connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {prebuiltVoiceConfig: {voiceName: preset.geminiVoiceName}},
          },
          systemInstruction: getLiveTtsInstruction(lang, voice),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (settled) return;
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                const buf = Buffer.from(part.inlineData.data, 'base64');
                if (buf.byteLength > 0) {
                  pcmChunks.push(buf);
                  onChunk(buf);
                }
              }
            }
            if (message.serverContent?.turnComplete) {
              finish();
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : 'Live speech connection failed.';
            finish(new Error(msg));
          },
          onclose: () => {
            if (!settled) {
              if (pcmChunks.length > 0) finish();
              else finish(new ApiError(502, 'Live speech session closed before audio finished.', 'EMPTY_AUDIO'));
            }
          },
        },
      })
      .then(session => {
        if (settled) {
          try {
            session.close();
          } catch {
            // ignore
          }
          return;
        }
        sessionRef = session;
        session.sendClientContent({
          turns: [{role: 'user', parts: [{text}]}],
          turnComplete: true,
        });
      })
      .catch(err => {
        finish(err instanceof Error ? err : new Error(String(err)));
      });
  });
}

async function streamTtsAudio(
  ai: GoogleGenAI,
  text: string,
  lang: AppLang,
  voice: VoiceProfile,
  onChunk: (pcm: Buffer) => void,
  signal?: AbortSignal,
): Promise<Buffer> {
  const pcmChunks: Buffer[] = [];
  let emittedChunk = false;
  const preset = getVoicePreset(voice, lang);

  if (Date.now() < primaryTtsCooldownUntil) {
    return streamWithGeminiLive(ai, text, lang, voice, onChunk, signal);
  }

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text,
              speechMetadata: {
                style: preset.style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: preset.geminiVoiceName},
          },
        },
      },
    });

    for await (const chunk of responseStream) {
      if (signal?.aborted) {
        throw new ApiError(499, 'Client aborted speech stream.', 'ABORTED');
      }
      const parts = chunk.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        const data = part.inlineData?.data;
        if (!data) continue;
        const rawBytes = Buffer.from(data, 'base64');
        const pcm = pcmChunks.length === 0 ? Buffer.from(stripWavHeaderIfPresent(rawBytes)) : rawBytes;
        if (pcm.byteLength > 0) {
          emittedChunk = true;
          pcmChunks.push(pcm);
          onChunk(pcm);
        }
      }
    }

    const total = Buffer.concat(pcmChunks);
    if (total.byteLength > 0) {
      return total;
    }
    throw new ApiError(502, 'No audio returned by streaming TTS model.', 'EMPTY_AUDIO');
  } catch (primaryErr) {
    if (signal?.aborted || emittedChunk) {
      if (pcmChunks.length > 0) {
        return Buffer.concat(pcmChunks);
      }
      throw primaryErr;
    }
    const errMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    const cooldownMs = getTtsCooldownMs(errMsg);
    if (cooldownMs > 0) {
      primaryTtsCooldownUntil = Date.now() + cooldownMs;
      console.info(`[TTS] Primary model rate/quota limited; using Gemini Live speech for ${Math.round(cooldownMs / 1000)}s.`);
    } else {
      console.info('[TTS] Switching speech stream to Gemini Live fallback.');
    }
    return streamWithGeminiLive(ai, text, lang, voice, onChunk, signal);
  }
}

function getTranscribePrompt(lang: AppLang): string {
  if (lang === 'en') {
    return 'Transcribe the spoken audio verbatim into text. Output only the exact spoken words without quotes, labels, or commentary. If there is no speech, output an empty string.';
  }
  if (lang === 'tl') {
    return 'Transcribe the spoken Taglish, Filipino, or English audio verbatim into text. Output only the exact spoken words without quotes, labels, or commentary. If there is no speech, output an empty string.';
  }
  return 'Transcribe the spoken Filipino (Tagalog) or English audio verbatim into text. Output only the exact spoken words without quotes, labels, or commentary. If there is no speech, output an empty string.';
}

function mapGeminiError(err: unknown): {status: number; message: string; code: string} {
  if (err instanceof ApiError) {
    return {status: err.status, message: err.message, code: err.code};
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  if (isDailyQuotaError(message)) {
    return {
      status: 429,
      message:
        'Naabot ang daily voice limit (10/araw). Gamit muna ang boses ng device; magdagdag ng billing key sa Settings > Secrets.',
      code: 'QUOTA_EXCEEDED',
    };
  }
  console.error('[Gemini API error]', message);
  if (/API_KEY_INVALID|API key not valid/i.test(message)) {
    return {status: 400, message: 'Invalid Gemini API key. Please check Settings > Secrets.', code: 'API_KEY_INVALID'};
  }
  if (/INVALID_ARGUMENT/i.test(message)) {
    return {status: 400, message, code: 'INVALID_ARGUMENT'};
  }
  if (/PERMISSION_DENIED|403/i.test(message)) {
    return {status: 403, message: 'Gemini API permission denied. Please check your API key.', code: 'PERMISSION_DENIED'};
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(message)) {
    return {
      status: 429,
      message: 'Pansamantalang abala ang serbisyo ng boses. Subukan muli pagkatapos ng ilang segundo.',
      code: 'RESOURCE_EXHAUSTED',
    };
  }
  if (/NOT_FOUND|404/i.test(message)) {
    return {status: 404, message: 'Requested Gemini speech model was not found.', code: 'NOT_FOUND'};
  }
  return {status: 500, message, code: 'INTERNAL_ERROR'};
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '15mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/tts/stream', async (req, res) => {
    const abortCtrl = new AbortController();
    const handleClose = () => {
      if (!res.writableEnded) {
        abortCtrl.abort();
      }
    };
    res.on('close', handleClose);

    try {
      const body = req.body as {text?: unknown; lang?: unknown; voice?: unknown};
      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';
      const voice = normalizeVoiceProfile(body?.voice);

      if (!rawText) {
        res.status(400).json({error: 'Text is required for speech synthesis.', code: 'EMPTY_TEXT'});
        return;
      }

      const text = prepareTextForSpeech(rawText, lang).slice(0, 2000);
      const cacheKey = `v5::${voice}::${lang}::${text}`;
      const cached = getCachedPcm(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('X-Audio-Format', 'pcm-24k-le');
        res.setHeader('Cache-Control', 'no-store');
        res.end(cached);
        return;
      }

      const ai = createAiClient();
      let headersSentForStream = false;

      const sendStreamHeaders = () => {
        if (headersSentForStream || res.headersSent) return;
        headersSentForStream = true;
        res.status(200);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('X-Audio-Format', 'pcm-24k-le');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
      };

      const fullPcm = await streamTtsAudio(
        ai,
        text,
        lang,
        voice,
        chunk => {
          if (abortCtrl.signal.aborted || res.writableEnded) return;
          sendStreamHeaders();
          res.write(chunk);
        },
        abortCtrl.signal,
      );

      if (fullPcm.byteLength > 0) {
        setCachedPcm(cacheKey, fullPcm);
      }
      if (!res.writableEnded) {
        if (!headersSentForStream) sendStreamHeaders();
        res.end();
      }
    } catch (err: unknown) {
      if (abortCtrl.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      if (res.headersSent) {
        if (!res.writableEnded) res.end();
        return;
      }
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    } finally {
      res.off('close', handleClose);
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const body = req.body as {text?: unknown; lang?: unknown; voice?: unknown};
      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';
      const voice = normalizeVoiceProfile(body?.voice);

      if (!rawText) {
        res.status(400).json({error: 'Text is required for speech synthesis.', code: 'EMPTY_TEXT'});
        return;
      }

      const text = prepareTextForSpeech(rawText, lang).slice(0, 2000);
      const cacheKey = `v5::${voice}::${lang}::${text}`;
      const cached = getCachedPcm(cacheKey);
      if (cached) {
        const wavBytes = pcm24kToWavBuffer(cached);
        res.json({
          audioBase64: Buffer.from(wavBytes).toString('base64'),
          mimeType: 'audio/wav',
        });
        return;
      }

      const preset = getVoicePreset(voice, lang);
      let pending = inFlightTts.get(cacheKey);
      if (!pending) {
        const ai = createAiClient();
        pending = (async () => {
          let pcmBuffer: Buffer | undefined;
          try {
            if (Date.now() < primaryTtsCooldownUntil) {
              pcmBuffer = await streamWithGeminiLive(ai, text, lang, voice, () => {});
            } else {
              const response = await withRetry(() =>
                ai.models.generateContent({
                  model: 'gemini-3.8-flash-lite-tts',
                  contents: [
                    {
                      role: 'user',
                      parts: [
                        {
                          text,
                          speechMetadata: {
                            style: preset.style,
                          },
                        },
                      ],
                    },
                  ],
                  config: {
                    responseModalities: ['AUDIO'],
                    speechConfig: {
                      voiceConfig: {
                        prebuiltVoiceConfig: {voiceName: preset.geminiVoiceName},
                      },
                    },
                  },
                }),
              );
              const rawB64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
              if (rawB64) {
                pcmBuffer = Buffer.from(stripWavHeaderIfPresent(Buffer.from(rawB64, 'base64')));
              }
            }
          } catch (primaryErr) {
            const errMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
            const cooldownMs = getTtsCooldownMs(errMsg);
            if (cooldownMs > 0) {
              primaryTtsCooldownUntil = Date.now() + cooldownMs;
            }
            console.info('[TTS] Switching unary speech request to Gemini Live fallback.');
            pcmBuffer = await streamWithGeminiLive(ai, text, lang, voice, () => {});
          }

          if (!pcmBuffer || pcmBuffer.byteLength === 0) {
            throw new ApiError(502, 'No audio was returned by the speech service.', 'EMPTY_AUDIO');
          }

          setCachedPcm(cacheKey, pcmBuffer);
          return pcmBuffer;
        })().finally(() => {
          inFlightTts.delete(cacheKey);
        });
        inFlightTts.set(cacheKey, pending);
      }

      const pcm = await pending;
      const wavBytes = pcm24kToWavBuffer(pcm);
      res.json({
        audioBase64: Buffer.from(wavBytes).toString('base64'),
        mimeType: 'audio/wav',
      });
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/transcribe', async (req, res) => {
    try {
      const body = req.body as {audioBase64?: unknown; mimeType?: unknown; lang?: unknown};
      const audioBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType : 'audio/webm';
      const mimeType = rawMime.split(';')[0].trim() || 'audio/webm';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      if (!audioBase64) {
        res.status(400).json({error: 'Audio data is required for transcription.', code: 'EMPTY_AUDIO'});
        return;
      }

      const ai = createAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBase64,
                },
              },
              {
                text:
                  lang === 'en'
                    ? 'Transcribe this audio.'
                    : 'Transcribe this Filipino or English audio accurately.',
              },
            ],
          },
        }),
      );

      let text = (response.text ?? '').trim();
      if (!text) {
        const fallback = await withRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: audioBase64,
                  },
                },
                {
                  text: getTranscribePrompt(lang),
                },
              ],
            },
          }),
        );
        text = (fallback.text ?? '').trim();
      }
      res.json({text});
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/analyze-image', async (req, res) => {
    try {
      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        mode?: unknown;
        lang?: unknown;
      };
      const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType : 'image/jpeg';
      const mimeType = rawMime.split(';')[0].trim() || 'image/jpeg';
      const mode =
        body?.mode === 'food' || body?.mode === 'small_text' || body?.mode === 'object'
          ? body.mode
          : 'medicine';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      if (!imageBase64) {
        res.status(400).json({error: 'Image data is required for analysis.', code: 'EMPTY_IMAGE'});
        return;
      }

      const modeHint: Record<string, string> = {
        medicine:
          'Focus on medicine packaging or labels: drug name, strength/mg, dosage instructions, warnings, and expiration date if visible. Remind them to ask a pharmacist or doctor if unsure.',
        food: 'Focus on food packaging or nutrition labels: product name, key ingredients/allergens, sugar/salt warnings for seniors, and expiry date if visible.',
        small_text:
          'Focus on accurately transcribing small printed text (bills, receipts, notices, forms, labels) clearly and explaining the main point.',
        object:
          'Focus on identifying the everyday object, button, screen, or item shown, and explain simply what it is and how it is used.',
      };

      const ai = createAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
              {
                text: `${modeHint[mode]} Examine the photo carefully. Only report text and details that are genuinely visible—never guess blurry numbers or medicine dosages. If the photo is too blurry, dark, or unreadable to tell safely, set isBlurry to true and give a helpful retake tip.`,
              },
            ],
          },
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
            systemInstruction: `You are APPo, a patient, caring companion helping older adults read labels, objects, and small text from photos. ${getLanguageDirective(lang)} Keep sentences short and easy to read.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isBlurry: {
                  type: Type.BOOLEAN,
                  description: 'True only if the photo is too blurry, dark, or cut off to read or identify reliably.',
                },
                blurReason: {
                  type: Type.STRING,
                  description: 'Short polite retake instruction if isBlurry is true, otherwise empty string.',
                },
                title: {
                  type: Type.STRING,
                  description: 'Short clear name of what is in the photo.',
                },
                extractedText: {
                  type: Type.STRING,
                  description: 'Clean transcription of readable text in the photo, separated by newlines where appropriate. Empty string if no readable text.',
                },
                summary: {
                  type: Type.STRING,
                  description: 'Clear 1-2 sentence explanation of what this item is.',
                },
                keyReminders: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                  description: '2 to 4 short, practical reminders or safety points based only on what is shown.',
                },
                simpleSummary: {
                  type: Type.STRING,
                  description: 'Ultra-simple 1-sentence plain summary for a senior.',
                },
              },
              required: [
                'isBlurry',
                'blurReason',
                'title',
                'extractedText',
                'summary',
                'keyReminders',
                'simpleSummary',
              ],
            },
          },
        }),
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json(parsed);
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/what-ask', async (req, res) => {
    try {
      const body = req.body as {
        question?: unknown;
        imageBase64?: unknown;
        mimeType?: unknown;
        title?: unknown;
        extractedText?: unknown;
        summary?: unknown;
        lang?: unknown;
      };
      const question = typeof body?.question === 'string' ? body.question.trim() : '';
      const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType : 'image/jpeg';
      const mimeType = rawMime.split(';')[0].trim() || 'image/jpeg';
      const title = typeof body?.title === 'string' ? body.title.trim() : '';
      const extractedText = typeof body?.extractedText === 'string' ? body.extractedText.trim() : '';
      const summary = typeof body?.summary === 'string' ? body.summary.trim() : '';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      if (!question) {
        res.status(400).json({error: 'Question is required.', code: 'EMPTY_QUESTION'});
        return;
      }

      const parts: Array<{text: string} | {inlineData: {mimeType: string; data: string}}> = [];
      if (imageBase64) {
        parts.push({inlineData: {mimeType, data: imageBase64}});
      }
      parts.push({
        text: `Context about the scanned item:\nTitle: ${title}\nSummary: ${summary}\nVisible text: ${extractedText}\n\nSenior's question: ${question}\n\nAnswer clearly in 1-3 short sentences. For medicines or health items, remind them to confirm with a pharmacist or doctor if unsure.`,
      });

      const ai = createAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: {parts},
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
            systemInstruction: `You are APPo, helping an older adult understand a photo they just scanned. ${getLanguageDirective(lang)} Be direct, warm, and avoid jargon. Do NOT use markdown formatting (no asterisks, bold **text**, or bullet symbols)—write plain text only.`,
          },
        }),
      );

      const answer = (response.text ?? '').replace(/\*\*|__/g, '').trim();
      if (!answer) {
        res.status(502).json({error: 'No answer was returned.', code: 'EMPTY_ANSWER'});
        return;
      }
      res.json({answer});
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/check-scam', async (req, res) => {
    try {
      const body = req.body as {
        text?: unknown;
        context?: unknown;
        action?: unknown;
        lang?: unknown;
      };
      const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 3000) : '';
      const context =
        body?.context === 'story' || body?.context === 'social_post' ? body.context : 'sms';
      const action = body?.action === 'explain' ? 'explain' : 'scam';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      if (!text) {
        res.status(400).json({error: 'Message text is required.', code: 'EMPTY_TEXT'});
        return;
      }

      const ai = createAiClient();
      if (action === 'explain') {
        const explainResp = await withRetry(() =>
          ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: `Explain this social post or message to an older adult in 2-3 very simple sentences, noting if anything looks suspicious or asks for money/personal info:\n\n${text}`,
            config: {
              thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
              systemInstruction: `You are APPo, helping a senior citizen understand an online post. ${getLanguageDirective(lang)}`,
            },
          }),
        );
        res.json({
          level: 'ok',
          title: lang === 'en' ? 'Explanation' : 'Paliwanag',
          summary: (explainResp.text ?? '').trim(),
          reasons: [],
          advice: '',
        });
        return;
      }

      const contextLabel =
        context === 'story'
          ? 'spoken story of what happened'
          : context === 'social_post'
            ? 'social media post'
            : 'SMS or chat message';

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `Analyze this ${contextLabel} for scam, phishing, impersonation, fake prize, OTP theft, or urgent pressure tactics:\n\n${text}`,
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
            systemInstruction: `You are APPo's scam safety assistant for older adults. ${getLanguageDirective(lang)} Be cautious and clear.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                level: {
                  type: Type.STRING,
                  description: 'Must be exactly one of: "bad" (high scam risk), "warn" (suspicious), or "ok" (looks safe).',
                },
                title: {
                  type: Type.STRING,
                  description: 'Short verdict heading (2-4 words) in target language.',
                },
                summary: {
                  type: Type.STRING,
                  description: '1-2 short sentences explaining why it is dangerous, suspicious, or safe.',
                },
                reasons: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                  description: 'Up to 3 short bullet reasons explaining the warning signs found.',
                },
                advice: {
                  type: Type.STRING,
                  description: 'Clear next step for the senior (e.g., do not tap link, block sender, ask family).',
                },
              },
              required: ['level', 'title', 'summary', 'reasons', 'advice'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      res.json(parsed);
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/analyze-sms-batch', async (req, res) => {
    try {
      const body = req.body as {messages?: unknown; lang?: unknown};
      const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      const cleaned = rawMessages
        .slice(0, 20)
        .map((m, idx) => {
          const item = m && typeof m === 'object' ? (m as {sender?: unknown; body?: unknown}) : {};
          return {
            index: idx,
            sender: typeof item.sender === 'string' && item.sender.trim() ? item.sender.trim().slice(0, 80) : 'SMS',
            body: typeof item.body === 'string' ? item.body.trim().slice(0, 2000) : '',
          };
        })
        .filter(m => m.body.length > 0);

      if (cleaned.length === 0) {
        res.status(400).json({error: 'At least one SMS message is required.', code: 'EMPTY_MESSAGES'});
        return;
      }

      const ai = createAiClient();
      const promptList = cleaned
        .map(m => `[${m.index}] From: ${m.sender}\nMessage: ${m.body}`)
        .join('\n\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `Analyze each of these ${cleaned.length} SMS messages received on a senior citizen's phone for scam, phishing, fake prize, OTP theft, impersonation, or urgent payment traps:\n\n${promptList}`,
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
            systemInstruction: `You are APPo's SMS safety assistant protecting senior citizens in the Philippines. ${getLanguageDirective(lang)} Be cautious, concise, and clear. Return one verdict object for each message index.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                results: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      index: {type: Type.INTEGER},
                      level: {
                        type: Type.STRING,
                        description: 'Must be "bad" (scam), "warn" (suspicious), or "ok" (safe).',
                      },
                      title: {type: Type.STRING},
                      summary: {type: Type.STRING},
                      reasons: {type: Type.ARRAY, items: {type: Type.STRING}},
                      advice: {type: Type.STRING},
                    },
                    required: ['index', 'level', 'title', 'summary', 'reasons', 'advice'],
                  },
                },
              },
              required: ['results'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {results?: unknown[]};
      res.json({results: Array.isArray(parsed.results) ? parsed.results : []});
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  app.post('/api/social-ask', async (req, res) => {
    try {
      const body = req.body as {question?: unknown; lang?: unknown};
      const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 1000) : '';
      const lang: AppLang = body?.lang === 'en' || body?.lang === 'tl' ? body.lang : 'fil';

      if (!question) {
        res.status(400).json({error: 'Question is required.', code: 'EMPTY_QUESTION'});
        return;
      }

      const ai = createAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `An older adult asks: "${question}"\nGive a calm, practical, step-by-step guide so they can do it safely on their phone or online.`,
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
            systemInstruction: `You are APPo, a patient digital-literacy companion for seniors. ${getLanguageDirective(lang)} Break instructions into 3-5 short, easy steps.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'Short friendly title summarizing the answer.',
                },
                steps: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                  description: '3 to 5 simple, numbered-ready instruction steps.',
                },
                note: {
                  type: Type.STRING,
                  description: 'Short reassuring tip or safety reminder.',
                },
                suggestSafeCheck: {
                  type: Type.BOOLEAN,
                  description: 'True if the question mentions scams, links, suspicious messages, or unknown callers.',
                },
              },
              required: ['title', 'steps', 'note', 'suggestSafeCheck'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      res.json(parsed);
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message, code: mapped.code});
    }
  });

  const httpServer = http.createServer(app);
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html'));

  if (isProd) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`APPo server listening on http://localhost:${port}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start APPo server:', err);
  process.exit(1);
});
