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

// Lowest and highest value the size slider accepts (see SizeControl).
export const SIZE_SCALE_MIN = 0.7;
export const SIZE_SCALE_MAX = 1.6;
export const SIZE_SCALE_STEP = 0.1;

export function clampSizeScale(scale: number): number {
  return Math.min(SIZE_SCALE_MAX, Math.max(SIZE_SCALE_MIN, scale));
}

// Per-language multiplier is looser than the global one (0.6–1.8) since it's
// meant to correct for one language's script just reading bigger/smaller at
// the same point size (e.g. CJK vs. Latin), on top of whatever the global
// slider already set.
export const LANG_SCALE_MIN = 0.6;
export const LANG_SCALE_MAX = 1.8;
export const LANG_SCALE_STEP = 0.1;

export function clampLangScale(scale: number): number {
  return Math.min(LANG_SCALE_MAX, Math.max(LANG_SCALE_MIN, scale));
}

export function langScaleFor(board: { sizeScalePerLang?: Record<string, number> }, lang: string): number {
  return clampLangScale(board.sizeScalePerLang?.[lang] ?? 1);
}

// Auto-sizing heuristic: more cards in a zone -> smaller icons/text, more
// grid columns. This is a deliberately simple fitting rule, not a true
// layout solver — very long strings can still overflow a card. See
// README "Known limitations".
//
// `scale` is the user-controlled multiplier from the toolbar's size control
// (1 = default). Column count never changes with scale — only how big each
// card's icon and text render within it.
export function fitForCount(n: number, scale = 1) {
  const s = clampSizeScale(scale);
  const base =
    n <= 4
      ? { cols: Math.max(1, n), iconPx: 64, font1: 22, font2: 15 }
      : n <= 6
        ? { cols: 3, iconPx: 58, font1: 20, font2: 14 }
        : n <= 8
          ? { cols: 4, iconPx: 52, font1: 18, font2: 13 }
          : n <= 12
            ? { cols: 4, iconPx: 42, font1: 15, font2: 11 }
            : { cols: 4, iconPx: 34, font1: 12, font2: 9 };
  return {
    cols: base.cols,
    iconPx: Math.round(base.iconPx * s),
    font1: Math.round(base.font1 * s),
    font2: Math.round(base.font2 * s),
  };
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
