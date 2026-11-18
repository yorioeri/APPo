import {useCallback, useRef, useState} from 'react';
import {transcribeAudioBlob} from '../services/voiceApi';
import type {Lang} from '../utils/i18n';

export type RecorderStatus = 'idle' | 'listening' | 'transcribing';

interface RecorderSession {
  stream: MediaStream;
  recorder: MediaRecorder;
  chunks: Blob[];
  audioCtx: AudioContext | null;
  rafId: number | null;
  cancelled: boolean;
  onResult: (text: string) => void;
  onError: (msg: string) => void;
  lang: Lang;
}

function pickAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export function useVoiceRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const sessionRef = useRef<RecorderSession | null>(null);

  const cleanupSession = useCallback((session: RecorderSession | null) => {
    if (!session) return;
    if (session.rafId !== null) {
      cancelAnimationFrame(session.rafId);
      session.rafId = null;
    }
    if (session.audioCtx) {
      void session.audioCtx.close().catch(() => {});
      session.audioCtx = null;
    }
    session.stream.getTracks().forEach(track => track.stop());
  }, []);

  const cancelRecording = useCallback(() => {
    const s = sessionRef.current;
    if (!s) {
      setStatus('idle');
      return;
    }
    s.cancelled = true;
    try {
      if (s.recorder.state !== 'inactive') {
        s.recorder.stop();
      }
    } catch {
      // ignore
    }
    cleanupSession(s);
    sessionRef.current = null;
    setStatus('idle');
  }, [cleanupSession]);

  const finishRecording = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    if (s.rafId !== null) {
      cancelAnimationFrame(s.rafId);
      s.rafId = null;
    }
    try {
      if (s.recorder.state !== 'inactive') {
        s.recorder.stop();
      }
    } catch {
      // ignore
    }
  }, []);

  const startRecording = useCallback(
    async (
      lang: Lang,
      onResult: (text: string) => void,
      onError: (msg: string) => void,
    ): Promise<boolean> => {
      cancelRecording();
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        onError('Walang mikropono o permiso. Pakipayagan ang mikropono.');
        return false;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({audio: true});
        const mimeType = pickAudioMimeType();
        const recorder = mimeType ? new MediaRecorder(stream, {mimeType}) : new MediaRecorder(stream);
        const chunks: Blob[] = [];

        const session: RecorderSession = {
          stream,
          recorder,
          chunks,
          audioCtx: null,
          rafId: null,
          cancelled: false,
          onResult,
          onError,
          lang,
        };
        sessionRef.current = session;

        recorder.ondataavailable = e => {
          if (e.data && e.data.size > 0) {
            session.chunks.push(e.data);
          }
        };

        recorder.onstop = async () => {
          cleanupSession(session);
          if (sessionRef.current === session) {
            sessionRef.current = null;
          }
          if (session.cancelled) {
            setStatus('idle');
            return;
          }
          const blob = new Blob(session.chunks, {
            type: recorder.mimeType || mimeType || 'audio/webm',
          });
          setStatus('transcribing');
          try {
            const text = await transcribeAudioBlob(blob, session.lang);
            setStatus('idle');
            if (!text) {
              session.onError('Hindi marinig nang malinaw. Pakisubukan muli.');
              return;
            }
            session.onResult(text);
          } catch (err: unknown) {
            setStatus('idle');
            const msg = err instanceof Error ? err.message : 'Hindi marinig nang malinaw. Pakisubukan muli.';
            session.onError(msg);
          }
        };

        recorder.start(250);
        setStatus('listening');

        // Auto-stop after 1.8s of silence once speech has started (with 15s max cap)
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
          const audioCtx = new AudioCtx();
          session.audioCtx = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);

          const data = new Uint8Array(analyser.frequencyBinCount);
          const startedAt = Date.now();
          let heardSpeech = false;
          let lastSpeechAt = startedAt;

          const monitor = () => {
            if (session.cancelled || sessionRef.current !== session) return;
            analyser.getByteFrequencyData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) sum += data[i];
            const avg = sum / data.length;
            const now = Date.now();
            if (avg > 14) {
              heardSpeech = true;
              lastSpeechAt = now;
            }
            if ((heardSpeech && now - lastSpeechAt > 1800) || now - startedAt > 15000) {
              finishRecording();
              return;
            }
            session.rafId = requestAnimationFrame(monitor);
          };
          session.rafId = requestAnimationFrame(monitor);
        } catch {
          // VAD optional; user can tap Done/Tapos na manually
        }

        return true;
      } catch {
        setStatus('idle');
        onError('Walang mikropono o permiso. Pakipayagan ang mikropono.');
        return false;
      }
    },
    [cancelRecording, cleanupSession, finishRecording],
  );

  return {
    status,
    startRecording,
    finishRecording,
    cancelRecording,
  };
}
