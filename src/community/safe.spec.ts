import { describe, expect, it } from 'vitest';
import {
  communityDetailHref,
  formatDate,
  httpsUrl,
  installLink,
  pickDescription,
} from '@/community/safe';

describe('httpsUrl', () => {
  it('accepts plain https', () => {
    expect(httpsUrl('https://example.com/manifest.json')).toBe('https://example.com/manifest.json');
  });
  it.each([
    'http://example.com',
    'javascript:alert(1)',
    'data:text/html,<b>x</b>',
    'nexo://install?url=x',
    'https://user:pass@example.com',
    'not a url',
    '',
    'ftp://example.com',
  ])('rejects %s', (value) => {
    expect(httpsUrl(value)).toBeNull();
  });
  it('rejects non strings', () => {
    expect(httpsUrl(undefined)).toBeNull();
    expect(httpsUrl(42)).toBeNull();
  });
  it('rejects absurdly long values', () => {
    expect(httpsUrl(`https://example.com/${'a'.repeat(3000)}`)).toBeNull();
  });
});

describe('installLink', () => {
  it('encodes the manifest URL', () => {
    expect(installLink('https://a.example/m.json?x=1&y=2')).toBe(
      'nexo://install?url=https%3A%2F%2Fa.example%2Fm.json%3Fx%3D1%26y%3D2',
    );
  });
  it('refuses an unsafe URL', () => {
    expect(installLink('javascript:alert(1)')).toBeNull();
  });
});

describe('pickDescription', () => {
  it('prefers the page language', () => {
    expect(pickDescription({ es: 'hola', en: 'hi' }, 'en')).toBe('hi');
  });
  it('falls back to the other language', () => {
    expect(pickDescription({ en: 'hi' }, 'es')).toBe('hi');
    expect(pickDescription({ es: 'hola' }, 'en')).toBe('hola');
  });
  it('treats blank as missing', () => {
    expect(pickDescription({ es: '  ', en: 'hi' }, 'es')).toBe('hi');
  });
  it('is empty when there is nothing', () => {
    expect(pickDescription({}, 'es')).toBe('');
  });
});

describe('formatDate and links', () => {
  it('formats a valid date and ignores an invalid one', () => {
    expect(formatDate('2026-12-16T10:00:00Z', 'en')).toContain('2026');
    expect(formatDate('nope', 'en')).toBe('');
  });
  it('builds a per-language detail link with an encoded id', () => {
    expect(communityDetailHref('es', 'a b&c')).toBe('/comunidad?id=a%20b%26c');
    expect(communityDetailHref('en', 'x')).toBe('/en/community?id=x');
  });
});
