import LZString from 'lz-string';
import type { Board } from './types';

export type AppMode = 'edit' | 'use';

/**
 * `mode` controls which screen the link opens straight into:
 * 'use' is for the printed QR / a link handed to the board's actual user —
 * it skips the editor and goes straight to the big tap-to-hear view.
 * Still fully static/no-backend: it's just an extra flag in the URL hash.
 */
export function buildShareURL(board: Board, mode?: AppMode): string {
  const json = JSON.stringify(board);
  const compressed = LZString.compressToEncodedURIComponent(json);
  const url = new URL(window.location.href);
  url.hash = 'b=' + compressed + (mode === 'use' ? '&mode=use' : '');
  return url.toString();
}

export function parseBoardFromHash(hash: string): Board | null {
  if (!hash.startsWith('#b=')) return null;
  try {
    const body = hash.slice(3).split('&')[0];
    const json = LZString.decompressFromEncodedURIComponent(body);
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (parsed && Array.isArray(parsed.zones)) return parsed as Board;
  } catch (e) {
    console.warn('commboard: could not read board from link', e);
  }
  return null;
}

export function parseModeFromHash(hash: string): AppMode | null {
  const match = hash.match(/[#&]mode=(edit|use)\b/);
  return (match?.[1] as AppMode) ?? null;
}

const STORAGE_KEY = 'commboard.board.v1';

export function loadFromLocalStorage(): Board | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && Array.isArray(parsed.zones)) return parsed as Board;
  } catch (e) {
    /* localStorage unavailable — fine, just skip autosave-restore */
  }
  return null;
}

export function saveToLocalStorage(board: Board) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  } catch (e) {
    /* ignore — best-effort only */
  }
}
