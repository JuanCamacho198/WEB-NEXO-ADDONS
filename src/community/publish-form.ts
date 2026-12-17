import type { Api } from '@/community/api';
import type { CheckResponse, PublishResponse } from '@/community/contract';
import { q, setBusy, toggle } from '@/community/dom';
import { clearError, showFailure, showMessage } from '@/community/error-box';
import { buildEntry } from '@/community/entry';
import {
  bindFields,
  clearProblems,
  readFields,
  showProblems,
  updateCounters,
  writeFields,
} from '@/community/fields';
import {
  emptyValues,
  fieldsFromServer,
  prefillDescription,
  toDetails,
  validate,
  type Problems,
} from '@/community/form';
import type { Tr } from '@/community/strings';
import type { Locale } from '@/community/safe';
import { mountCaptcha, type Captcha } from '@/community/turnstile';

export interface PublishFormContext {
  root: HTMLElement;
  tr: Tr;
  locale: Locale;
  api: Api;
  onPublished: (response: PublishResponse) => void;
}

/** The part of the page after a successful check: details, preview, consent, captcha, publish. */
export function createPublishForm({ root, tr, locale, api, onPublished }: PublishFormContext) {
  const form = q<HTMLFormElement>(root, '[data-publish-form]');
  const button = q<HTMLButtonElement>(form, '[data-publish-button]');
  const consent = q<HTMLInputElement>(form, '[data-responsibility]');
  const consentError = q(form, '[data-resp-error]');
  const captchaHost = q(form, '[data-captcha]');
  const captchaError = q(form, '[data-captcha-error]');
  const captchaStatus = q(form, '[data-captcha-status]');
  const errorBox = q(form, '[data-error-box]');
  const previewList = q(form, '[data-preview-list]');
  const template = q<HTMLTemplateElement>(document, 'template[data-community-entry]');

  let checked: { url: string; data: CheckResponse } | null = null;
  let captcha: Captcha | null = null;
  let siteKey = '';
  let submitting = false;
  let lastUrl: string | null = null;

  const licenseRequired = () => !checked?.data.manifest.nexo?.license;

  function renderPreview(): void {
    if (!checked) return;
    const values = readFields(form);
    const { manifest } = checked.data;
    const entry = buildEntry(
      template,
      {
        name: manifest.name,
        author: values.author.trim(),
        description: { es: values.descriptionEs, en: values.descriptionEn },
        category: values.category || 'independientes',
        languages: values.languages,
        resources: manifest.resources.map((r) => r.name),
        catalogNames: manifest.catalogs.map((c) => c.name),
        updatedAt: new Date().toISOString(),
      },
      { tr, locale },
    );
    previewList.replaceChildren(entry);
  }

  async function mountCaptchaOnce(): Promise<void> {
    if (captcha) return;
    captchaStatus.textContent = tr('community.captchaLoading');
    try {
      captcha = await mountCaptcha(captchaHost, siteKey, () => {
        if (captcha?.token()) captchaError.hidden = true;
      });
    } catch {
      captchaError.textContent = tr('community.captchaFailed');
      captchaError.hidden = false;
    }
    captchaStatus.textContent = '';
  }

  function open(data: CheckResponse, url: string, key: string): void {
    const sameAddon = lastUrl === url;
    lastUrl = url;
    checked = { url, data };
    siteKey = key;
    const { nexo, description } = data.manifest;
    const hasLicense = Boolean(nexo?.license);
    toggle(q(form, '[data-wrap="license"]'), !hasLicense);
    if (!sameAddon) {
      writeFields(form, { ...emptyValues(), ...prefillDescription(description, locale) });
      consent.checked = false;
      clearProblems(form);
      clearError(errorBox);
      consentError.hidden = true;
    }
    updateCounters(form, tr);
    renderPreview();
    void mountCaptchaOnce();
  }

  function close(): void {
    checked = null;
    captcha?.destroy();
    captcha = null;
    captchaHost.replaceChildren();
  }

  function focusFirst(problems: Problems, consentMissing: boolean, captchaMissing: boolean) {
    const field = showProblems(form, problems, tr);
    if (field) return field.focus();
    if (consentMissing) return consent.focus();
    if (captchaMissing) captchaError.focus();
  }

  bindFields(form, () => {
    updateCounters(form, tr);
    renderPreview();
  });
  consent.addEventListener('change', () => (consentError.hidden = true));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!checked || submitting) return;
    const required = licenseRequired();
    const values = readFields(form);
    const problems = validate(values, { licenseRequired: required });
    const token = captcha?.token() ?? null;
    consentError.hidden = consent.checked;
    if (!consent.checked) consentError.textContent = tr('community.responsibilityRequired');
    captchaError.hidden = token !== null;
    if (!token)
      captchaError.textContent = tr(
        captcha ? 'community.captchaRequired' : 'community.captchaFailed',
      );
    clearError(errorBox);
    if (Object.keys(problems).length > 0 || !consent.checked || !token) {
      focusFirst(problems, !consent.checked, !token);
      return;
    }

    submitting = true;
    setBusy(button, true, tr('community.publishing'));
    const result = await api.publish({
      url: checked.url,
      details: toDetails(values, { licenseRequired: required }),
      turnstileToken: token,
      acceptedResponsibility: true,
    });
    captcha?.reset();
    submitting = false;
    setBusy(button, false, tr('community.publish'));

    if (result.ok) return onPublished(result.data);
    showFailure(errorBox, tr, result.error);
    if (result.error.code === 'FIELDS_INVALID') {
      const first = showProblems(form, fieldsFromServer(result.error.fields), tr);
      if (first) return first.focus();
    }
    errorBox.focus();
  });

  return { open, close, showMessage: (text: string) => showMessage(errorBox, text) };
}
