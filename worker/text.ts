import { Fail } from './errors';
import seeds from '../src/data/addons.json';

const SPACE_LIKE = /[\t\n\r\u2028\u2029]/g;
// Control (Cc) and format (Cf) characters cover bidi overrides, zero-widths and the BOM.
const INVISIBLE = /[\p{Cc}\p{Cf}]/gu;

export function cleanText(value: string): string {
  return value
    .normalize('NFKC')
    .replace(SPACE_LIKE, ' ')
    .replace(INVISIBLE, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const textLength = (value: string): number => Array.from(value).length;

const FOLD_DROP = /[\p{P}\p{S}\p{Z}\p{C}]+/gu;

/** NFKC, case-folded, with whitespace and punctuation removed. */
export function foldName(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(FOLD_DROP, '');
}

const SEEDS = seeds as { id: string; name: string }[];
const SEED_IDS = new Set(SEEDS.map((seed) => seed.id.toLowerCase()));
const SEED_NAMES = new Set(SEEDS.map((seed) => foldName(seed.name)));

export const isSeedId = (id: string): boolean => SEED_IDS.has(id.toLowerCase());
export const isSeedName = (name: string): boolean => SEED_NAMES.has(foldName(name));

export const MAX_ID_CHARS = 128;

export function assertValidId(id: string): void {
  if (id.length === 0 || textLength(id) > MAX_ID_CHARS) {
    throw new Fail('MANIFEST_INVALID', 'id must be 1 to 128 characters');
  }
  if (/[\p{Cc}\p{Cf}/]/u.test(id) || id !== id.trim()) {
    throw new Fail('MANIFEST_INVALID', 'id has a control character, "/" or edge whitespace');
  }
}
