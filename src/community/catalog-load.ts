import { createApi } from '@/community/api';
import { buildEntry } from '@/community/entry';
import { q, toggle } from '@/community/dom';
import { loadStrings } from '@/community/strings';

export function initCatalogCommunity(): void {
  const root = document.querySelector<HTMLElement>('[data-catalog-root]');
  const section = root?.querySelector<HTMLElement>('[data-community-api]');
  if (!root || !section) return;

  const { tr, locale } = loadStrings();
  const api = createApi();
  const template = q<HTMLTemplateElement>(root, 'template[data-community-entry]');
  const list = q(section, '[data-community-list]');
  const status = q(section, '[data-community-status]');
  const retry = q(section, '[data-community-retry]');
  const submit = q(section, '[data-community-submit]');
  let loaded = false;
  status.tabIndex = -1;

  function say(key: 'catalogLoading' | 'catalogFailed' | 'catalogEmpty' | null): void {
    toggle(status, key !== null);
    if (key === 'catalogLoading') status.textContent = tr('community.catalogLoading');
    if (key === 'catalogFailed') status.textContent = tr('community.catalogFailed');
    if (key === 'catalogEmpty') status.textContent = tr('catalog.communityEmptySub');
    toggle(retry, key === 'catalogFailed');
    toggle(submit, key === 'catalogEmpty');
  }

  async function load(): Promise<void> {
    if (loaded) return;
    say('catalogLoading');
    const result = await api.list();
    if (!result.ok) return say('catalogFailed');
    loaded = true;
    const entries = result.data.flatMap((addon) => {
      try {
        return [buildEntry(template, addon, { tr, locale })];
      } catch {
        return [];
      }
    });
    list.replaceChildren(...entries);
    say(entries.length === 0 ? 'catalogEmpty' : null);
    root!.dispatchEvent(new CustomEvent('catalog:entries', { detail: entries }));
  }

  retry.addEventListener('click', () => {
    void load().then(() => (status.hidden ? q(root, '[data-count]') : status).focus());
  });
  void load();
}
