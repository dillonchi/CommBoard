import type { PaperSize, Orientation } from './types';

// Full sheet size, portrait, in inches. Print margin is fixed at 0.35in on
// every side (matches the @page rule injected by BoardCanvas).
export const FULL_INCHES: Record<PaperSize, { w: number; h: number; name: string }> = {
  letter: { w: 8.5, h: 11, name: 'Letter' },
  a4: { w: 8.27, h: 11.69, name: 'A4' },
  tabloid: { w: 11, h: 17, name: 'Tabloid / Ledger' },
};

export const PRINT_MARGIN_IN = 0.35;
export const PX_PER_IN = 96;

export function canvasPx(paperSize: PaperSize, orientation: Orientation) {
  const full = FULL_INCHES[paperSize] || FULL_INCHES.letter;
  let w = full.w;
  let h = full.h;
  if (orientation === 'landscape') {
    [w, h] = [h, w];
  }
  return {
    w: Math.round((w - PRINT_MARGIN_IN * 2) * PX_PER_IN),
    h: Math.round((h - PRINT_MARGIN_IN * 2) * PX_PER_IN),
    pageSizeStr:
      orientation === 'landscape' ? `${h}in ${w}in landscape` : `${w}in ${h}in portrait`,
  };
}

// Auto-sizing heuristic: more cards in a zone -> smaller icons/text, more
// grid columns. This is a deliberately simple fitting rule, not a true
// layout solver — very long strings can still overflow a card. See
// README "Known limitations".
export function fitForCount(n: number) {
  if (n <= 4) return { cols: Math.max(1, n), iconPx: 64, font1: 22, font2: 15 };
  if (n <= 6) return { cols: 3, iconPx: 58, font1: 20, font2: 14 };
  if (n <= 8) return { cols: 4, iconPx: 52, font1: 18, font2: 13 };
  if (n <= 12) return { cols: 4, iconPx: 42, font1: 15, font2: 11 };
  return { cols: 4, iconPx: 34, font1: 12, font2: 9 };
}

// crude WCAG-ish contrast pick: light text on dark backgrounds, dark text on
// light ones.
export function textColorFor(hex?: string): string {
  if (!hex) return '#fff';
  const c = hex.replace('#', '');
  if (c.length !== 6) return '#fff';
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#000' : '#fff';
}
