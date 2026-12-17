import { describe, expect, it } from 'vitest';
import {
  emptyValues,
  fieldsFromServer,
  firstInvalid,
  prefillDescription,
  toDetails,
  toggleLanguage,
  validate,
  type FormValues,
} from '@/community/form';

const valid = (): FormValues => ({
  author: 'Ana',
  license: '',
  descriptionEs: 'Una descripción',
  descriptionEn: '',
  category: 'bibliotecas',
  languages: ['es'],
});

describe('validate', () => {
  it('accepts a complete form with one description language', () => {
    expect(validate(valid(), { licenseRequired: false })).toEqual({});
  });
  it('flags every empty required field', () => {
    const problems = validate(emptyValues(), { licenseRequired: true });
    expect(Object.keys(problems).sort()).toEqual([
      'author',
      'category',
      'description',
      'languages',
      'license',
    ]);
  });
  it('does not ask for a license the manifest already has', () => {
    expect(validate(valid(), { licenseRequired: false }).license).toBeUndefined();
    expect(validate(valid(), { licenseRequired: true }).license).toEqual({ kind: 'required' });
  });
  it('rejects text over the limits', () => {
    const values = { ...valid(), author: 'a'.repeat(81), descriptionEn: 'b'.repeat(301) };
    const problems = validate(values, { licenseRequired: false });
    expect(problems.author).toEqual({ kind: 'tooLong', max: 80 });
    expect(problems.description).toEqual({ kind: 'tooLong', max: 300 });
  });
  it('accepts text exactly at the limit', () => {
    const values = { ...valid(), author: 'a'.repeat(80), descriptionEs: 'b'.repeat(300) };
    expect(validate(values, { licenseRequired: false })).toEqual({});
  });
  it('counts whitespace-only as empty', () => {
    const values = { ...valid(), author: '   ', descriptionEs: ' \n' };
    const problems = validate(values, { licenseRequired: false });
    expect(problems.author).toEqual({ kind: 'required' });
    expect(problems.description).toEqual({ kind: 'required' });
  });
  it('rejects multi mixed with other languages', () => {
    const values: FormValues = { ...valid(), languages: ['multi', 'es'] };
    expect(validate(values, { licenseRequired: false }).languages).toEqual({
      kind: 'mixedLanguages',
    });
  });
});

describe('toDetails', () => {
  it('trims, omits the blank description and the manifest license', () => {
    const values = { ...valid(), author: '  Ana ', license: 'MIT' };
    expect(toDetails(values, { licenseRequired: false })).toEqual({
      author: 'Ana',
      description: { es: 'Una descripción' },
      category: 'bibliotecas',
      languages: ['es'],
    });
  });
  it('sends the license only when the manifest has none', () => {
    const values = { ...valid(), license: ' MIT ' };
    expect(toDetails(values, { licenseRequired: true }).license).toBe('MIT');
  });
});

describe('prefillDescription', () => {
  it('fills the page language and truncates', () => {
    expect(prefillDescription('  hola ', 'es')).toEqual({
      descriptionEs: 'hola',
      descriptionEn: '',
    });
    expect(prefillDescription('x'.repeat(400), 'en').descriptionEn).toHaveLength(300);
  });
  it('copes with a missing description', () => {
    expect(prefillDescription(undefined, 'es')).toEqual({ descriptionEs: '', descriptionEn: '' });
  });
});

describe('toggleLanguage', () => {
  it('keeps multi alone', () => {
    expect(toggleLanguage(['es', 'en'], 'multi', true)).toEqual(['multi']);
    expect(toggleLanguage(['multi'], 'es', true)).toEqual(['es']);
  });
  it('adds and removes', () => {
    expect(toggleLanguage(['es'], 'en', true)).toEqual(['es', 'en']);
    expect(toggleLanguage(['es', 'en'], 'es', false)).toEqual(['en']);
  });
});

describe('server field errors', () => {
  it('maps known fields and ignores unknown ones', () => {
    expect(Object.keys(fieldsFromServer(['category', 'bogus', 'author']))).toEqual([
      'author',
      'category',
    ]);
    expect(fieldsFromServer(undefined)).toEqual({});
  });
  it('picks the first invalid field in page order', () => {
    expect(firstInvalid(['languages', 'description'])).toBe('description');
    expect(firstInvalid([])).toBeNull();
  });
});

describe('problemKey', () => {
  it('names a dictionary message for every field and problem', async () => {
    const { problemKey } = await import('@/community/form');
    const { messagesEs } = await import('@/i18n/ui.es');
    const { messagesEn } = await import('@/i18n/ui.en');
    const fields = ['author', 'license', 'description', 'category', 'languages'] as const;
    for (const field of fields) {
      for (const problem of [
        { kind: 'required' },
        { kind: 'tooLong', max: 80 },
        { kind: 'mixedLanguages' },
      ] as const) {
        const key = problemKey(field, problem);
        expect(messagesEs[key]).toBeTruthy();
        expect(messagesEn[key]).toBeTruthy();
      }
    }
  });
});
