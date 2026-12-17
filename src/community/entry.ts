import type { AddonCategory, AddonLang } from '@/data/addons';
import { categoryIcons, iconPaths } from '@/components/icons';
import { spines } from '@/components/spines';
import type { CommunityAddon } from '@/community/contract';
import { q } from '@/community/dom';
import {
  communityDetailHref,
  formatDate,
  formatLanguages,
  pickDescription,
} from '@/community/safe';
import type { Locale } from '@/community/safe';
import type { Tr } from '@/community/strings';

export type EntryAddon = Pick<
  CommunityAddon,
  'name' | 'author' | 'description' | 'category' | 'languages' | 'resources' | 'catalogNames'
> & { id?: string; updatedAt: string };

const SVG_NS = 'http://www.w3.org/2000/svg';

function drawIcon(host: HTMLElement, category: AddonCategory): void {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'h-6 w-6');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', iconPaths[categoryIcons[category] ?? 'book']);
  svg.append(path);
  host.replaceChildren(svg);
}

/**
 * Builds a catalog entry from the `<template>` that mirrors CatalogEntry. Every
 * string is written with textContent or setAttribute, never as markup.
 * Without `id` the entry is a preview: the title is not a link.
 */
export function buildEntry(
  template: HTMLTemplateElement,
  addon: EntryAddon,
  ctx: { tr: Tr; locale: Locale },
): HTMLLIElement {
  const { tr, locale } = ctx;
  const li = (template.content.cloneNode(true) as DocumentFragment).querySelector('li')!;
  const category = spines[addon.category] ?? spines.independientes;
  const categoryLabel = tr(`catalog.cat.${addon.category}`);
  const description = pickDescription(addon.description, locale);
  const langLabels: Record<AddonLang, string> = {
    es: tr('catalog.filter.langEs'),
    en: tr('catalog.filter.langEn'),
    multi: tr('catalog.filter.langMulti'),
  };

  li.dataset.name = addon.name;
  li.dataset.search = [
    addon.name,
    addon.author,
    ...addon.catalogNames,
    categoryLabel,
    description,
  ].join(' ');
  li.dataset.cat = addon.category;
  li.dataset.langs = addon.languages.join(',');
  li.dataset.resources = addon.resources.join(',');
  li.dataset.updated = addon.updatedAt;

  const spine = q(li, '[data-e-spine]');
  spine.classList.add(...category.spine.split(' '));
  for (const band of li.querySelectorAll('[data-e-band]')) band.classList.add(category.band);
  drawIcon(q(li, '[data-e-icon]'), addon.category);

  const link = q<HTMLAnchorElement>(li, '[data-e-link]');
  link.textContent = addon.name;
  if (addon.id) link.setAttribute('href', communityDetailHref(locale, addon.id));
  else {
    const title = document.createElement('span');
    title.textContent = addon.name;
    link.replaceWith(title);
  }

  const author = q(li, '[data-e-author]');
  if (addon.author && addon.author !== addon.name) {
    author.textContent = tr('catalog.author', { author: addon.author });
  } else author.hidden = true;

  q(li, '[data-e-description]').textContent = description;
  q(li, '[data-e-category]').textContent = categoryLabel;
  q(li, '[data-e-languages]').textContent = formatLanguages(addon.languages, langLabels, locale);
  q(li, '[data-e-details]').hidden = !addon.resources.includes('meta');
  const updated = formatDate(addon.updatedAt, locale);
  const updatedEl = q(li, '[data-e-updated]');
  if (updated) updatedEl.textContent = tr('catalog.updatedOn', { date: updated });
  else q(li, '[data-e-updated-row]').hidden = true;
  return li;
}
