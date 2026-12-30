import type { Board, Preset, Zone } from './types';
import { PRESETS } from './presets';
import { nextId } from './id';
import { parseBoardFromHash, parseModeFromHash, loadFromLocalStorage, type AppMode } from './share';

export function freshFromPreset(preset: Preset): Board {
  const b: Board = JSON.parse(JSON.stringify(preset.board));
  b.zones.forEach((z) => {
    z.id = z.id || nextId();
    z.cards.forEach((c) => {
      c.id = nextId();
    });
  });
  return b;
}

/**
 * Deep-clones a library zone template (see ZONE_TEMPLATES in presets.ts)
 * with fresh ids, and makes sure every card's text object has a key for
 * each of the board's current languages (even if blank) — the templates
 * only write English, so the other fields show up empty and ready for the
 * per-field ✨ translate-suggest button instead of just not existing.
 */
export function freshZoneFromTemplate(template: Zone, languages: string[]): Zone {
  const z: Zone = JSON.parse(JSON.stringify(template));
  z.id = nextId();
  z.label = Object.fromEntries(languages.map((l) => [l, z.label?.[l] || '']));
  z.cards.forEach((c) => {
    c.id = nextId();
    if (!c.blank) {
      c.text = Object.fromEntries(languages.map((l) => [l, c.text?.[l] || '']));
    }
  });
  return z;
}

export interface InitialLoad {
  board: Board;
  /** Set when the link said which screen to open into (e.g. the printed QR always says 'use'). */
  mode: AppMode | null;
}

export function loadInitialBoard(): InitialLoad {
  const hash = window.location.hash;
  const fromHash = parseBoardFromHash(hash);
  if (fromHash) {
    const mode = parseModeFromHash(hash);
    // Privacy: a share link's hash can hold sensitive board content (medical
    // needs, names, etc.). Clear it from the address bar right after reading
    // it so it doesn't linger in browser history, get synced via "recently
    // closed tabs", or get picked up by any script (analytics included) that
    // reads the full URL instead of just the path. The board itself is not
    // lost — it's about to be autosaved to localStorage like any other edit,
    // and the person can always click "Share link" again for a fresh URL.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return { board: fromHash, mode };
  }
  const fromStorage = loadFromLocalStorage();
  if (fromStorage) return { board: fromStorage, mode: null };
  return { board: freshFromPreset(PRESETS.find((p) => p.id === 'caregiving-zh-id')!), mode: null };
}
