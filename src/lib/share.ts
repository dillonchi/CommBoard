import LZString from 'lz-string';
import type { Board } from './types';

export function buildShareURL(board: Board): string {
  const json = JSON.stringify(board);
  const compressed = LZString.compressToEncodedURIComponent(json);
  const url = new URL(window.location.href);
  url.hash = 'b=' + compressed;
  return url.toString();
}

export function parseBoardFromHash(hash: string): Board | null {
  if (!hash.startsWith('#b=')) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(hash.slice(3));
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (parsed && Array.isArray(parsed.zones)) return parsed as Board;
  } catch (e) {
    console.warn('commboard: could not read board from link', e);
  }
  return null;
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
