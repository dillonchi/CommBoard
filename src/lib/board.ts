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
  if (fromHash) return fromHash;
  const fromStorage = loadFromLocalStorage();
  if (fromStorage) return fromStorage;
  return freshFromPreset(PRESETS.find((p) => p.id === 'caregiving-zh-id')!);
}
