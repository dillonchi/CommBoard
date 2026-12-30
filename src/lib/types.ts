export type LangMap = Record<string, string>;

export interface Card {
  id: string;
  blank?: boolean;
  icon?: string;
  bg?: string;
  fg?: string;
  text?: LangMap;
}

export interface Zone {
  id: string;
  label: LangMap;
  color: string;
  cards: Card[];
}

export type PaperSize = 'letter' | 'a4' | 'tabloid';
export type Orientation = 'portrait' | 'landscape';

export interface Board {
  title: LangMap;
  paperSize: PaperSize;
  orientation: Orientation;
  languages: string[];
  languageNames?: Record<string, string>;
  zones: Zone[];
  /** Multiplier on auto-sized text and icons (1 = default). Omitted/older
   * boards fall back to 1 — see fitForCount() in lib/paper.ts. */
  sizeScale?: number;
  /** Per-language multiplier on top of sizeScale (1 = default), keyed by
   * language code — e.g. make Chinese text bigger than Indonesian at the
   * same overall size. Omitted/missing languages fall back to 1. */
  sizeScalePerLang?: Record<string, number>;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  board: Board;
}
