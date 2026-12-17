import { spines } from '@/components/spines';
import { categoryIcons, iconPaths } from '@/components/icons';
import { createApi } from '@/community/api';
import type { CommunityAddon } from '@/community/contract';
import { bindCopyButtons, focusStage, q, qa, setLink, toggle } from '@/community/dom';
import { initManage } from '@/community/manage';
import { initReport } from '@/community/report';
import {
  formatDate,
  formatLanguages,
  httpsUrl,
  installLink,
  pickDescription,
} from '@/community/safe';
import { loadStrings, type Tr } from '@/community/strings';
import type { Locale } from '@/community/safe';

const SVG_NS = 'http://www.w3.org/2000/svg';
const allBands = [...new Set(Object.values(spines).map((entry) => entry.band))];
type State = 'loading' | 'missing' | 'error' | 'withdrawn' | 'ready';

function drawIcon(host: HTMLElement, addon: CommunityAddon): void {
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [name, value] of Object.entries({
    viewBox: '0 0 24 24',
    class: 'h-6 w-6 md:h-10 md:w-10',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.8',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  })) {
    svg.setAttribute(name, value);
  }
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', iconPaths[categoryIcons[addon.category] ?? 'book']);
  svg.append(path);
  host.replaceChildren(svg);
}

function fillFacts(root: HTMLElement, addon: CommunityAddon, tr: Tr, locale: Locale): void {
  const labels = {
    es: tr('catalog.filter.langEs'),
    en: tr('catalog.filter.langEn'),
    multi: tr('catalog.filter.langMulti'),
  };
  const facts: Record<string, string> = {
    category: tr(`catalog.cat.${addon.category}`),
    languages: formatLanguages(addon.languages, labels, locale),
    version: addon.version,
    license: addon.license,
    published: formatDate(addon.publishedAt, locale),
    updated: formatDate(addon.updatedAt, locale),
    checked: formatDate(addon.lastCheckedAt, locale),
  };
  for (const [key, value] of Object.entries(facts)) {
    const dd = q(root, `[data-fact="${key}"]`);
    dd.textContent = value;
    (dd.parentElement as HTMLElement).hidden = value === '';
  }
}

export function initCommunityPage(): void {
  const root = document.querySelector<HTMLElement>('[data-detail-root]');
  if (!root) return;
  const { tr, locale } = loadStrings();
  const api = createApi();
  const id = new URLSearchParams(location.search).get('id')?.trim() ?? '';
  const states = qa(root, '[data-state]');
  let manage: ReturnType<typeof initManage> | null = null;

  // The language switch lives in the nav; it must keep the addon.
  for (const link of qa<HTMLAnchorElement>(document, 'a[hreflang]')) {
    if (link.hostname === location.hostname) link.search = location.search;
  }

  function show(state: State, focus = false): void {
    for (const el of states) el.hidden = el.dataset.state !== state;
    if (!focus) return;
    const stage = q(root!, `[data-state="${state}"]`);
    focusStage(state === 'ready' ? q(stage, '[data-name]') : q(stage, 'h1'));
  }

  function render(addon: CommunityAddon): void {
    const { spine, band } = spines[addon.category] ?? spines.independientes;
    const spineEl = q(root!, '[data-spine]');
    spineEl.className = `flex flex-col items-center rounded-sm py-2.5 md:row-span-2 md:py-4 ${spine}`;
    for (const el of qa(spineEl, '[data-band]')) {
      el.classList.remove(...allBands);
      el.classList.add(band);
    }
    drawIcon(q(root!, '[data-icon]'), addon);

    q(root!, '[data-name]').textContent = addon.name;
    q(root!, '[data-crumb-name]').textContent = addon.name;
    toggle(q(root!, '[data-crumb]'), true);
    document.title = `${addon.name} — ${root!.dataset.siteName ?? ''}`;
    const author = q(root!, '[data-author]');
    author.textContent = tr('catalog.author', { author: addon.author });
    author.hidden = !addon.author || addon.author === addon.name;
    q(root!, '[data-description]').textContent = pickDescription(addon.description, locale);
    fillFacts(root!, addon, tr, locale);

    const link = installLink(addon.installUrl);
    toggle(q(root!, '[data-install]'), link !== null);
    if (link) {
      setLink(q<HTMLAnchorElement>(root!, '[data-install-link]'), link);
      q(root!, '[data-install-url]').textContent = addon.installUrl;
    }
    toggle(q(root!, '[data-config]'), addon.configurationRequired);
    setLink(q<HTMLAnchorElement>(root!, '[data-config-link]'), httpsUrl(addon.configureUrl));
  }

  async function load(): Promise<void> {
    show('loading');
    if (!id) return show('missing', true);
    const result = await api.get(id);
    if (!result.ok) return show(result.error.code === 'NOT_FOUND' ? 'missing' : 'error', true);
    render(result.data);
    manage?.setAddon(result.data);
    show('ready', true);
    if (manage) return;
    initReport(root!, { addonId: result.data.id, api, tr });
    manage = initManage(root!, {
      addon: result.data,
      api,
      tr,
      onUpdated: render,
      onWithdrawn: () => {
        document.title = root!.dataset.siteName ?? document.title;
        toggle(q(root!, '[data-crumb]'), false);
        show('withdrawn', true);
      },
    });
  }

  bindCopyButtons(root, tr('detail.copied'), tr('copy.failed'));
  q(root, '[data-retry]').addEventListener('click', () => void load());
  void load();
}
