import {parseSmsJson, type ParsedSms} from './smsParser';

export type SmsConsentState = 'prompt' | 'granted' | 'denied';

export interface DeviceSmsCapabilities {
  hasNativeBridge: boolean;
  hasWebOtp: boolean;
  hasClipboardRead: boolean;
}

interface AndroidBridgeWindow extends Window {
  AndroidSmsBridge?: {
    readSms?: () => Promise<string | unknown[]> | string | unknown[];
  };
  Android?: {
    getSmsMessages?: () => Promise<string | unknown[]> | string | unknown[];
  };
  Capacitor?: {
    Plugins?: {
      SmsReader?: {
        getMessages?: () => Promise<{messages?: unknown[]} | unknown[]>;
      };
      SMSInboxReader?: {
        getSMSList?: () => Promise<{smsList?: unknown[]} | unknown[]>;
      };
    };
  };
}

export function normalizeSmsConsent(value: unknown): SmsConsentState {
  return value === 'granted' || value === 'denied' ? value : 'prompt';
}

export function detectDeviceSmsCapabilities(): DeviceSmsCapabilities {
  if (typeof window === 'undefined') {
    return {hasNativeBridge: false, hasWebOtp: false, hasClipboardRead: false};
  }
  const w = window as AndroidBridgeWindow;
  const hasNativeBridge = Boolean(
    typeof w.AndroidSmsBridge?.readSms === 'function' ||
      typeof w.Android?.getSmsMessages === 'function' ||
      typeof w.Capacitor?.Plugins?.SmsReader?.getMessages === 'function' ||
      typeof w.Capacitor?.Plugins?.SMSInboxReader?.getSMSList === 'function',
  );
  const hasWebOtp =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.credentials && 'OTPCredential' in window);
  const hasClipboardRead =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.readText === 'function';

  return {hasNativeBridge, hasWebOtp, hasClipboardRead};
}

function normalizeBridgePayload(raw: unknown): ParsedSms[] {
  if (typeof raw === 'string') {
    return parseSmsJson(raw);
  }
  if (Array.isArray(raw)) {
    return parseSmsJson(JSON.stringify(raw));
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as {messages?: unknown[]; smsList?: unknown[]};
    const arr = obj.messages ?? obj.smsList;
    if (Array.isArray(arr)) {
      return parseSmsJson(JSON.stringify(arr));
    }
  }
  return [];
}

export async function readNativeDeviceSms(): Promise<ParsedSms[] | null> {
  if (typeof window === 'undefined') return null;
  const w = window as AndroidBridgeWindow;

  try {
    if (typeof w.AndroidSmsBridge?.readSms === 'function') {
      const raw = await w.AndroidSmsBridge.readSms();
      return normalizeBridgePayload(raw);
    }
    if (typeof w.Android?.getSmsMessages === 'function') {
      const raw = await w.Android.getSmsMessages();
      return normalizeBridgePayload(raw);
    }
    if (typeof w.Capacitor?.Plugins?.SmsReader?.getMessages === 'function') {
      const raw = await w.Capacitor.Plugins.SmsReader.getMessages();
      return normalizeBridgePayload(raw);
    }
    if (typeof w.Capacitor?.Plugins?.SMSInboxReader?.getSMSList === 'function') {
      const raw = await w.Capacitor.Plugins.SMSInboxReader.getSMSList();
      return normalizeBridgePayload(raw);
    }
  } catch {
    return [];
  }

  return null;
}

export async function listenForWebOtpSms(signal: AbortSignal): Promise<ParsedSms | null> {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.credentials?.get ||
    !('OTPCredential' in window)
  ) {
    return null;
  }

  try {
    const cred = (await navigator.credentials.get({
      otp: {transport: ['sms']},
      signal,
    } as CredentialRequestOptions & {otp: {transport: string[]}})) as {code?: string} | null;

    const code = typeof cred?.code === 'string' ? cred.code.trim() : '';
    if (!code) return null;
    return {
      sender: 'SMS',
      body: code,
    };
  } catch {
    return null;
  }
}
