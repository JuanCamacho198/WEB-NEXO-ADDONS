import { COMMUNITY_LIMITS } from '../src/community/contract';
import type { AddonDetails, ReportReason, SubmissionField } from '../src/community/contract';
import type { AddonCategory, AddonLang } from '../src/data/addons';
import { Fail } from './errors';
import { cleanText, textLength } from './text';

export const CATEGORIES: readonly AddonCategory[] = [
  'dominio-publico',
  'bibliotecas',
  'audiolibros',
  'wikis',
  'prensa',
  'independientes',
];
const LANGUAGES: readonly AddonLang[] = ['es', 'en', 'multi'];
export const REPORT_REASONS: readonly ReportReason[] = [
  'illegal',
  'impersonation',
  'malicious',
  'broken',
  'other',
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function boundedText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = cleanText(value);
  return textLength(cleaned) <= max ? cleaned : null;
}

/** `licenseLocked`: the manifest carries `nexo.license`, so the form value is not needed. */
export function parseDetails(raw: unknown, licenseLocked: boolean): AddonDetails {
  const bad = new Set<SubmissionField>();
  const input = isRecord(raw) ? raw : {};
  if (!isRecord(raw)) ['author', 'description', 'category', 'languages'].forEach(addField(bad));

  const author = boundedText(input.author, COMMUNITY_LIMITS.authorChars);
  if (!author) bad.add('author');

  let license: string | undefined;
  if (input.license !== undefined && input.license !== '') {
    const value = boundedText(input.license, COMMUNITY_LIMITS.licenseChars);
    if (value === null) bad.add('license');
    else license = value || undefined;
  }
  if (!licenseLocked && !license) bad.add('license');

  const description: AddonDetails['description'] = {};
  const rawDescription = input.description;
  if (
    !isRecord(rawDescription) ||
    Object.keys(rawDescription).some((k) => k !== 'es' && k !== 'en')
  ) {
    bad.add('description');
  } else {
    for (const lang of ['es', 'en'] as const) {
      if (rawDescription[lang] === undefined) continue;
      const value = boundedText(rawDescription[lang], COMMUNITY_LIMITS.descriptionChars);
      if (value === null) bad.add('description');
      else if (value) description[lang] = value;
    }
    if (!description.es && !description.en) bad.add('description');
  }

  const category = input.category;
  if (typeof category !== 'string' || !CATEGORIES.includes(category as AddonCategory)) {
    bad.add('category');
  }

  const languages = input.languages;
  const validLanguages =
    Array.isArray(languages) &&
    languages.length >= 1 &&
    languages.length <= 3 &&
    new Set(languages).size === languages.length &&
    languages.every((lang) => LANGUAGES.includes(lang as AddonLang)) &&
    (!languages.includes('multi') || languages.length === 1);
  if (!validLanguages) bad.add('languages');

  if (bad.size > 0) throw new Fail('FIELDS_INVALID', undefined, [...bad]);
  return {
    author: author as string,
    ...(license ? { license } : {}),
    description,
    category: category as AddonCategory,
    languages: languages as AddonLang[],
  };
}

function addField(bad: Set<SubmissionField>) {
  return (field: string) => void bad.add(field as SubmissionField);
}

export function parseReport(raw: Record<string, unknown>): {
  reason: ReportReason;
  note: string | null;
  token: string;
} {
  const reason = raw.reason;
  if (typeof reason !== 'string' || !REPORT_REASONS.includes(reason as ReportReason)) {
    throw new Fail('FIELDS_INVALID', 'reason', []);
  }
  let note: string | null = null;
  if (raw.note !== undefined && raw.note !== null) {
    note = boundedText(raw.note, COMMUNITY_LIMITS.reportNoteChars);
    if (note === null) throw new Fail('FIELDS_INVALID', 'note', []);
  }
  return { reason: reason as ReportReason, note: note || null, token: tokenOf(raw) };
}

export function tokenOf(raw: Record<string, unknown>): string {
  const token = raw.turnstileToken;
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    throw new Fail('CAPTCHA_FAILED', 'missing token');
  }
  return token;
}
