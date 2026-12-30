import type { Board, Preset } from './types';
import { PRESETS } from './presets';
import { nextId } from './id';
import { parseBoardFromHash, loadFromLocalStorage } from './share';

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

export function loadInitialBoard(): Board {
  const fromHash = parseBoardFromHash(window.location.hash);
  if (fromHash) {
    // Privacy: a share link's hash can hold sensitive board content (medical
    // needs, names, etc.). Clear it from the address bar right after reading
    // it so it doesn't linger in browser history, get synced via "recently
    // closed tabs", or get picked up by any script (analytics included) that
    // reads the full URL instead of just the path. The board itself is not
    // lost — it's about to be autosaved to localStorage like any other edit,
    // and the person can always click "Share link" again for a fresh URL.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return fromHash;
  }
  const fromStorage = loadFromLocalStorage();
  if (fromStorage) return fromStorage;
  return freshFromPreset(PRESETS.find((p) => p.id === 'caregiving-zh-id')!);
}
