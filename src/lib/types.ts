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
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  board: Board;
}
