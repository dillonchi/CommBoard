// Wraps the Web Speech API's text-to-speech (SpeechSynthesis) with a handful
// of fixes for things that make it *silently* do nothing, which is the worst
// failure mode for a communication board — a card someone taps should either
// speak or very visibly fail, never just sit there.
//
// Known real-world gremlins this works around:
//  1. getVoices() can return an empty list on first call (Chrome especially)
//     until the async 'voiceschanged' event fires once. Speaking immediately
//     can end up with no voice matched for the requested language.
//  2. Calling speechSynthesis.cancel() and .speak() back-to-back in the same
//     tick has a well-known Chrome/Android bug where the new utterance gets
//     silently dropped. A tiny delay after cancel() avoids it.
//  3. A board's configured language code (e.g. "zh-Hant") often doesn't
//     exactly match any voice installed on the device (which might only have
//     "zh-TW"). Some engines fail closed (no sound) instead of falling back.
//     We match by primary subtag ("zh") against installed voices ourselves.
//  4. Speech failures are reported async via utterance.onerror, not a thrown
//     exception — the original code's try/catch never actually saw them.

let cachedVoices: SpeechSynthesisVoice[] | null = null;
let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (cachedVoices && cachedVoices.length) return Promise.resolve(cachedVoices);
  if (voicesPromise) return voicesPromise;

  voicesPromise = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const existing = synth.getVoices();
    if (existing.length) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    let settled = false;
    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      cachedVoices = voices;
      resolve(voices);
    };
    synth.addEventListener(
      'voiceschanged',
      () => finish(synth.getVoices()),
      { once: true },
    );
    // Some browsers never fire voiceschanged (or already had voices but
    // getVoices() raced us) — don't hang forever waiting.
    window.setTimeout(() => finish(synth.getVoices()), 350);
  });
  return voicesPromise;
}

function primarySubtag(lang: string): string {
  return lang.split('-')[0].toLowerCase();
}

/** Best available voice for a BCP-47-ish language code, or undefined to let
 * the engine use its own default (still better than nothing). */
function pickVoice(voices: SpeechSynthesisVoice[], lang?: string): SpeechSynthesisVoice | undefined {
  if (!lang || !voices.length) return undefined;
  const wanted = lang.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === wanted) ||
    voices.find((v) => primarySubtag(v.lang) === primarySubtag(wanted)) ||
    undefined
  );
}

export interface SpeakResult {
  ok: boolean;
  /** Human-readable reason, for surfacing a warning in the UI if the caller wants to. */
  reason?: string;
}

/**
 * Speaks `text` in `lang`, waiting for voices to be ready and picking the
 * closest installed voice for that language. Resolves once the utterance
 * actually starts (or definitively fails) — never throws.
 */
export async function speak(text: string, lang?: string): Promise<SpeakResult> {
  if (!('speechSynthesis' in window) || !text) {
    return { ok: false, reason: 'Text-to-speech is not available in this browser.' };
  }
  const synth = window.speechSynthesis;

  try {
    if (synth.speaking || synth.pending) {
      synth.cancel();
      // Let the cancel actually land before queuing the next utterance —
      // speaking immediately after cancel() is what silently drops speech
      // on Chrome/Android (see file header).
      await new Promise((r) => window.setTimeout(r, 30));
    }

    const voices = await loadVoices();
    const voice = pickVoice(voices, lang);

    return await new Promise<SpeakResult>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      if (lang) utterance.lang = lang;
      if (voice) utterance.voice = voice;
      let started = false;
      utterance.onstart = () => {
        started = true;
        resolve({ ok: true });
      };
      utterance.onerror = (e) => {
        if (started) return; // a late error after speech already began isn't a "didn't speak" failure
        const noVoice = !voice && lang && !voices.some((v) => primarySubtag(v.lang) === primarySubtag(lang));
        resolve({
          ok: false,
          reason: noVoice
            ? `No installed voice for "${lang}" on this device.`
            : `Speech failed (${e.error || 'unknown error'}).`,
        });
      };
      synth.speak(utterance);
      // Some engines never fire onstart for very short utterances — don't
      // leave the caller hanging if nothing's reported back promptly.
      window.setTimeout(() => resolve({ ok: true }), 400);
    });
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : 'Unknown text-to-speech error.' };
  }
}

/** True once at least one voice is known to exist for this primary language
 * subtag — used to decide whether it's worth offering a language as the
 * "speak in" choice in Use mode. Resolves quickly; defaults to true while
 * voices are still loading so we never hide a working option by mistake. */
export async function hasVoiceFor(lang: string): Promise<boolean> {
  if (!('speechSynthesis' in window)) return false;
  const voices = await loadVoices();
  if (!voices.length) return true;
  return voices.some((v) => primarySubtag(v.lang) === primarySubtag(lang));
}
