import { createApi } from '@/community/api';
import type { CheckResponse, ConfigResponse } from '@/community/contract';
import { bindCopyButtons, focusStage, q, setBusy, setLink, toggle } from '@/community/dom';
import { clearError, showFailure, showMessage } from '@/community/error-box';
import { createPublishForm } from '@/community/publish-form';
import { communityDetailHref, httpsUrl } from '@/community/safe';
import { loadStrings } from '@/community/strings';

export function initPublish(): void {
  const root = document.querySelector<HTMLElement>('[data-publish-root]');
  if (!root) return;
  const { tr, locale } = loadStrings();
  const api = createApi();

  const fallback = q(root, '[data-fallback]');
  const app = q(root, '[data-app]');
  const checkForm = q<HTMLFormElement>(root, '[data-check-form]');
  const url = q<HTMLInputElement>(root, '[data-url]');
  const urlError = q(root, '#pub-url-error');
  const checkButton = q<HTMLButtonElement>(root, '[data-check-button]');
  const busy = q(root, '[data-busy-status]');
  const result = q(root, '[data-result]');
  const done = q(root, '[data-done]');
  const otherWay = q(root, '[data-other-way]');
  const unavailable = q(fallback, '[data-fallback-unavailable]');

  toggle(q(fallback, '[data-fallback-nojs]'), false);
  toggle(fallback, false);
  toggle(app, true);

  let config: ConfigResponse | null = null;
  let checked: { url: string; data: CheckResponse } | null = null;

  const form = createPublishForm({
    root,
    tr,
    locale,
    api,
    onPublished(response) {
      form.close();
      toggle([checkForm, result, otherWay], false);
      setLink(
        q<HTMLAnchorElement>(done, '[data-done-link]'),
        communityDetailHref(locale, response.addon.id),
      );
      q(done, '[data-manage-key]').textContent = response.manageKey;
      toggle(done, true);
      focusStage(q(done, '#pub-done-title'));
    },
  });
  bindCopyButtons(done, tr('community.keyCopied'), tr('copy.failed'));

  const configReady = api.config().then((response) => {
    config = response.ok ? response.data : null;
    if (!config?.submissionsEnabled || !config.turnstileSiteKey) showUnavailable(false);
  });

  function showUnavailable(focus: boolean): void {
    form.close();
    toggle([app, otherWay], false);
    toggle(fallback, true);
    toggle(unavailable, true);
    if (focus) focusStage(unavailable);
  }

  function invalidate(): void {
    if (!checked) return;
    checked = null;
    form.close();
    toggle(result, false);
    checkButton.className = checkButton.dataset.solid ?? '';
  }

  function validUrl(): string | null {
    const raw = url.value.trim();
    if (!raw) {
      showMessage(urlError, tr('community.urlRequired'));
      return null;
    }
    const safe = httpsUrl(raw);
    if (!safe) {
      showMessage(urlError, tr('community.err.URL_INVALID'));
      return null;
    }
    return raw;
  }

  url.addEventListener('input', () => {
    clearError(urlError);
    url.removeAttribute('aria-invalid');
    if (checked && url.value.trim() !== checked.url) invalidate();
  });

  checkForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (checkButton.disabled) return;
    clearError(urlError);
    url.removeAttribute('aria-invalid');
    const target = validUrl();
    if (!target) {
      url.setAttribute('aria-invalid', 'true');
      return url.focus();
    }
    setBusy(checkButton, true, tr('community.checking'));
    busy.textContent = tr('community.checkingStatus');
    await configReady;
    if (!config?.submissionsEnabled || !config.turnstileSiteKey) {
      setBusy(checkButton, false, tr('community.check'));
      busy.textContent = '';
      return showUnavailable(true);
    }
    invalidate();
    const response = await api.check(target);
    setBusy(checkButton, false, tr('community.check'));
    busy.textContent = '';
    if (!response.ok) {
      if (response.error.code === 'SUBMISSIONS_DISABLED') return showUnavailable(true);
      showFailure(urlError, tr, response.error);
      url.setAttribute('aria-invalid', 'true');
      return url.focus();
    }
    checked = { url: target, data: response.data };
    renderResult(response.data, target);
  });

  function renderResult(data: CheckResponse, target: string): void {
    const { manifest, sampleTitles, probed } = data;
    q(result, '[data-fact="name"]').textContent = manifest.name;
    q(result, '[data-fact="version"]').textContent = manifest.version;
    const license = manifest.nexo?.license;
    q(result, '[data-fact="license"]').textContent = license ?? '';
    toggle(q(result, '[data-fact-license-row]'), Boolean(license));
    const titles = sampleTitles.slice(0, 3).map((title) => `«${title}»`);
    q(result, '[data-proof]').textContent =
      probed && titles.length > 0
        ? tr('community.proof', { titles: titles.join(', ') })
        : tr('community.proofNone');
    form.open(data, target, config?.turnstileSiteKey ?? '');
    checkButton.className = checkButton.dataset.ghost ?? '';
    toggle(result, true);
    focusStage(q(result, '#pub-result-title'));
  }
}
