import type { AddonLang } from '@/data/addons';

/** Returns the URL only when it is plain https without credentials; anything else is null. */
export function httpsUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username !== '' || url.password !== '') return null;
    return url.href;
  } catch {
    return null;
  }
}

export function installLink(installUrl: string): string | null {
  const safe = httpsUrl(installUrl);
  return safe === null ? null : `nexo://install?url=${encodeURIComponent(safe)}`;
}

export type Locale = 'es' | 'en';

/** The description in the page language, or the other one when it is missing. */
export function pickDescription(description: { es?: string; en?: string }, locale: Locale): string {
  const other: Locale = locale === 'es' ? 'en' : 'es';
  const first = description[locale]?.trim();
  if (first) return first;
  return description[other]?.trim() ?? '';
}

export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

export function formatLanguages(
  languages: AddonLang[],
  labels: Record<AddonLang, string>,
  locale: Locale,
): string {
  return new Intl.ListFormat(locale, { type: 'conjunction' }).format(
    languages.map((l, i) => (i > 0 && locale === 'es' ? labels[l].toLowerCase() : labels[l])),
  );
}

export function communityDetailHref(locale: Locale, id: string): string {
  const base = locale === 'es' ? '/comunidad' : '/en/community';
  return `${base}?id=${encodeURIComponent(id)}`;
}
