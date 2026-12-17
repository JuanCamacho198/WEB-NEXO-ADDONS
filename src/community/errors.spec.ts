import { describe, expect, it } from 'vitest';
import { ALL_CODES, errorKey, isErrorCode, isManifestCode } from '@/community/errors';
import { messagesEn } from '@/i18n/ui.en';
import { messagesEs } from '@/i18n/ui.es';

describe('error messages', () => {
  const codes = [...ALL_CODES, 'NETWORK' as const];

  it.each(codes)('%s has a non-empty message in both languages', (code) => {
    const key = errorKey(code);
    expect(messagesEs[key].trim().length).toBeGreaterThan(20);
    expect(messagesEn[key].trim().length).toBeGreaterThan(20);
  });

  it('lists exactly the contract codes', () => {
    expect(ALL_CODES).toHaveLength(21);
    expect(isErrorCode('MANIFEST_NOT_JSON')).toBe(true);
    expect(isErrorCode('nope')).toBe(false);
    expect(isErrorCode(undefined)).toBe(false);
  });

  it('separates manifest codes from the rest', () => {
    expect(isManifestCode('MANIFEST_NOT_JSON')).toBe(true);
    expect(isManifestCode('CAPTCHA_FAILED')).toBe(false);
  });

  it('says how to fix a manifest problem, not only what failed', () => {
    for (const code of ALL_CODES.filter(isManifestCode)) {
      expect(messagesEs[errorKey(code)].split(/[.!?]/).filter(Boolean).length).toBeGreaterThan(1);
    }
  });
});
