import { interpolate, type TranslationParams } from '@/i18n';
import type { UiKey } from '@/i18n/ui.en';
import type { Locale } from '@/community/safe';

export type Tr = (key: UiKey, params?: TranslationParams) => string;

/** Reads the dictionary subset the page ships in a JSON script tag. */
export function loadStrings(): { tr: Tr; locale: Locale } {
  const node = document.querySelector('script[data-community-strings]');
  const table: Record<string, string> = node?.textContent ? JSON.parse(node.textContent) : {};
  const locale: Locale = document.documentElement.lang === 'en' ? 'en' : 'es';
  const tr: Tr = (key, params) => interpolate(table[key] ?? key, params);
  return { tr, locale };
}
