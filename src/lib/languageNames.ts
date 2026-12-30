import type { Board } from './types';

export const LANG_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
  pt: 'Portuguese', ru: 'Russian', ar: 'Arabic', hi: 'Hindi', th: 'Thai',
  vi: 'Vietnamese', tl: 'Tagalog', ja: 'Japanese', ko: 'Korean',
  'zh-Hant': 'Chinese (Traditional)', 'zh-Hans': 'Chinese (Simplified)', id: 'Indonesian',
};

export function langDisplayName(board: Pick<Board, 'languageNames'>, code: string): string {
  return board.languageNames?.[code] || LANG_NAMES[code] || code;
}
