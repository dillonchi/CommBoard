// Translation "suggest" helper — never silent/automatic. It only ever runs
// from an explicit click (Chrome's on-device model download requires a user
// gesture anyway), and the result lands in a normal, editable text field —
// never auto-submitted, never trusted for medical-safety-critical phrases
// without a human check (see README "Known limitations").
//
// Two backends, tried in order:
//   1. Chrome/Edge's built-in on-device Translator (`window.Translator`):
//      fully local, zero network calls — but only on Chrome 138+ / Edge 148+
//      desktop today, not Firefox/Safari, not confirmed on mobile.
//   2. MyMemory (api.mymemory.translated.net): free, no API key required,
//      works in any browser — but it's a live call, so the one phrase being
//      translated (never the whole board) goes to a third-party server.

type OnDeviceStatus = 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'unsupported';

// Chrome's Translator global isn't in lib.dom yet, so it's typed by hand here.
interface ChromeTranslator {
  translate(text: string): Promise<string>;
}
interface DownloadMonitor {
  addEventListener(ev: 'downloadprogress', cb: (e: { loaded: number }) => void): void;
}
interface ChromeTranslatorStatic {
  availability(opts: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(opts: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (m: DownloadMonitor) => void;
  }): Promise<ChromeTranslator>;
}
declare global {
  interface Window {
    Translator?: ChromeTranslatorStatic;
  }
}

const onDeviceCache = new Map<string, ChromeTranslator>();

export async function onDeviceStatus(source: string, target: string): Promise<OnDeviceStatus> {
  if (source === target) return 'unavailable';
  const Translator = window.Translator;
  if (!Translator) return 'unsupported';
  try {
    const status = await Translator.availability({ sourceLanguage: source, targetLanguage: target });
    return (status as OnDeviceStatus) || 'unavailable';
  } catch {
    return 'unsupported';
  }
}

async function translateOnDevice(text: string, source: string, target: string): Promise<string> {
  const Translator = window.Translator;
  if (!Translator) throw new Error('on-device translator unsupported');
  const key = `${source}:${target}`;
  let translator = onDeviceCache.get(key);
  if (!translator) {
    translator = await Translator.create({ sourceLanguage: source, targetLanguage: target });
    onDeviceCache.set(key, translator);
  }
  return translator.translate(text);
}

// MyMemory's language codes mostly follow ISO 639-1, but it wants
// region-qualified tags for Chinese. Best-effort mapping for the codes our
// presets use; anything else passes through unchanged.
const MYMEMORY_LANG_OVERRIDES: Record<string, string> = {
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
};
function myMemoryCode(code: string): string {
  return MYMEMORY_LANG_OVERRIDES[code] ?? code;
}

async function translateViaMyMemory(text: string, source: string, target: string): Promise<string> {
  const langpair = `${myMemoryCode(source)}|${myMemoryCode(target)}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langpair)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`MyMemory request failed (${res.status})`);
  const data = await res.json();
  const translated = data?.responseData?.translatedText as string | undefined;
  if (!translated || (typeof data?.responseStatus === 'number' && data.responseStatus >= 400)) {
    throw new Error('MyMemory returned no translation');
  }
  return translated;
}

export type TranslationSource = 'on-device' | 'mymemory';
export interface TranslationResult {
  text: string;
  source: TranslationSource;
}

/**
 * Tries the on-device model first (only if it's already downloaded and
 * ready — this never triggers a download itself), then falls back to
 * MyMemory. Returns null if neither backend can help.
 */
export async function suggestTranslation(
  text: string,
  source: string,
  target: string
): Promise<TranslationResult | null> {
  const trimmed = text.trim();
  if (!trimmed || source === target) return null;

  if ((await onDeviceStatus(source, target)) === 'available') {
    try {
      const translated = await translateOnDevice(trimmed, source, target);
      if (translated) return { text: translated, source: 'on-device' };
    } catch {
      /* fall through to MyMemory */
    }
  }

  try {
    const translated = await translateViaMyMemory(trimmed, source, target);
    if (translated) return { text: translated, source: 'mymemory' };
  } catch {
    /* no translation available right now */
  }

  return null;
}

/**
 * Explicitly downloads the on-device model for a language pair. Must be
 * called from inside a click handler (the download needs a user gesture).
 * suggestTranslation() alone never triggers a download.
 */
export async function downloadOnDeviceModel(
  source: string,
  target: string,
  onProgress?: (fraction: number) => void
): Promise<boolean> {
  const Translator = window.Translator;
  if (!Translator) return false;
  try {
    const translator = await Translator.create({
      sourceLanguage: source,
      targetLanguage: target,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => onProgress?.(e.loaded));
      },
    });
    onDeviceCache.set(`${source}:${target}`, translator);
    return true;
  } catch {
    return false;
  }
}
