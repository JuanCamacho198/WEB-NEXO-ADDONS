import type { UiKey } from '@/i18n/ui.en';
import type { AddonCategory, AddonLang } from '@/data/addons';
import { COMMUNITY_LIMITS, type AddonDetails, type SubmissionField } from '@/community/contract';

export const CATEGORIES: AddonCategory[] = [
  'dominio-publico',
  'bibliotecas',
  'audiolibros',
  'wikis',
  'prensa',
  'independientes',
];
export const LANGUAGES: AddonLang[] = ['es', 'en', 'multi'];

export interface FormValues {
  author: string;
  license: string;
  descriptionEs: string;
  descriptionEn: string;
  category: AddonCategory | '';
  languages: AddonLang[];
}

export type Problem =
  | { kind: 'required' }
  | { kind: 'tooLong'; max: number }
  | { kind: 'mixedLanguages' }
  | { kind: 'server' };

export type Problems = Partial<Record<SubmissionField, Problem>>;

export const emptyValues = (): FormValues => ({
  author: '',
  license: '',
  descriptionEs: '',
  descriptionEn: '',
  category: '',
  languages: [],
});

const tooLong = (max: number): Problem => ({ kind: 'tooLong', max });

export function validate(values: FormValues, options: { licenseRequired: boolean }): Problems {
  const problems: Problems = {};
  const author = values.author.trim();
  if (!author) problems.author = { kind: 'required' };
  else if (author.length > COMMUNITY_LIMITS.authorChars) {
    problems.author = tooLong(COMMUNITY_LIMITS.authorChars);
  }

  const license = values.license.trim();
  if (options.licenseRequired && !license) problems.license = { kind: 'required' };
  else if (license.length > COMMUNITY_LIMITS.licenseChars) {
    problems.license = tooLong(COMMUNITY_LIMITS.licenseChars);
  }

  const es = values.descriptionEs.trim();
  const en = values.descriptionEn.trim();
  if (!es && !en) problems.description = { kind: 'required' };
  else if (
    es.length > COMMUNITY_LIMITS.descriptionChars ||
    en.length > COMMUNITY_LIMITS.descriptionChars
  ) {
    problems.description = tooLong(COMMUNITY_LIMITS.descriptionChars);
  }

  if (!values.category) problems.category = { kind: 'required' };

  if (values.languages.length === 0) problems.languages = { kind: 'required' };
  else if (values.languages.includes('multi') && values.languages.length > 1) {
    problems.languages = { kind: 'mixedLanguages' };
  }
  return problems;
}

/** Call only after `validate` found no problems. */
export function toDetails(values: FormValues, options: { licenseRequired: boolean }): AddonDetails {
  const description: AddonDetails['description'] = {};
  if (values.descriptionEs.trim()) description.es = values.descriptionEs.trim();
  if (values.descriptionEn.trim()) description.en = values.descriptionEn.trim();
  const details: AddonDetails = {
    author: values.author.trim(),
    description,
    category: values.category as AddonCategory,
    languages: [...values.languages],
  };
  if (options.licenseRequired) details.license = values.license.trim();
  return details;
}

/** The manifest has one description of unknown language: offer it in the page language. */
export function prefillDescription(
  manifestDescription: string | undefined,
  locale: 'es' | 'en',
): Pick<FormValues, 'descriptionEs' | 'descriptionEn'> {
  const text = (manifestDescription ?? '').trim().slice(0, COMMUNITY_LIMITS.descriptionChars);
  return locale === 'es'
    ? { descriptionEs: text, descriptionEn: '' }
    : { descriptionEs: '', descriptionEn: text };
}

/** `multi` stands alone: choosing it clears the rest, choosing another clears it. */
export function toggleLanguage(current: AddonLang[], lang: AddonLang, on: boolean): AddonLang[] {
  const without = current.filter((l) => l !== lang);
  if (!on) return without;
  if (lang === 'multi') return ['multi'];
  return [...without.filter((l) => l !== 'multi'), lang];
}

const FIELD_ORDER: SubmissionField[] = [
  'author',
  'license',
  'description',
  'category',
  'languages',
];

export function firstInvalid(fields: Iterable<string>): SubmissionField | null {
  const set = new Set(fields);
  return FIELD_ORDER.find((f) => set.has(f)) ?? null;
}

export function fieldsFromServer(fields: string[] | undefined): Problems {
  const problems: Problems = {};
  for (const field of FIELD_ORDER) {
    if (fields?.includes(field)) problems[field] = { kind: 'server' };
  }
  return problems;
}

export function problemKey(field: SubmissionField, problem: Problem): UiKey {
  if (problem.kind === 'tooLong') return 'community.problem.tooLong';
  if (problem.kind === 'mixedLanguages') return 'community.problem.mixed';
  if (problem.kind === 'server') return 'community.problem.server';
  return `community.problem.${field}`;
}
