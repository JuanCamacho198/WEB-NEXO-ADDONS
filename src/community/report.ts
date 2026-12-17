import type { Api } from '@/community/api';
import { COMMUNITY_LIMITS, type ReportReason } from '@/community/contract';
import { q, qa, setBusy } from '@/community/dom';
import { clearError, showFailure, showMessage } from '@/community/error-box';
import { errorKey } from '@/community/errors';
import type { Tr } from '@/community/strings';
import { mountCaptcha, type Captcha } from '@/community/turnstile';

export function initReport(root: HTMLElement, ctx: { addonId: string; api: Api; tr: Tr }): void {
  const { addonId, api, tr } = ctx;
  const dialog = q<HTMLDialogElement>(root, '[data-report-dialog]');
  const form = q<HTMLFormElement>(dialog, '[data-report-form]');
  const done = q(dialog, '[data-report-done]');
  const note = q<HTMLTextAreaElement>(form, '[data-note]');
  const noteError = q(form, '[data-note-error]');
  const noteCount = q(form, '[data-note-count]');
  const reasonError = q(form, '[data-reason-error]');
  const captchaHost = q(form, '[data-captcha]');
  const captchaError = q(form, '[data-captcha-error]');
  const captchaStatus = q(form, '[data-captcha-status]');
  const errorBox = q(form, '[data-error-box]');
  const send = q<HTMLButtonElement>(form, '[data-report-send]');
  const opener = q(root, '[data-report-open]');

  let captcha: Captcha | null = null;
  let sending = false;

  const updateCount = () => {
    noteCount.textContent = tr('community.counter', {
      n: note.value.length,
      max: COMMUNITY_LIMITS.reportNoteChars,
    });
    noteCount.toggleAttribute('data-over', note.value.length > COMMUNITY_LIMITS.reportNoteChars);
  };

  async function prepareCaptcha(): Promise<void> {
    if (captcha) return;
    const config = await api.config();
    const key = config.ok ? config.data.turnstileSiteKey : null;
    if (!key) {
      showMessage(errorBox, tr(errorKey(config.ok ? 'SUBMISSIONS_DISABLED' : config.error.code)));
      return;
    }
    captchaStatus.textContent = tr('community.captchaLoading');
    try {
      captcha = await mountCaptcha(captchaHost, key, () => {
        if (captcha?.token()) captchaError.hidden = true;
      });
    } catch {
      captchaError.textContent = tr('community.captchaFailed');
      captchaError.hidden = false;
    }
    captchaStatus.textContent = '';
  }

  opener.addEventListener('click', () => {
    clearError(errorBox);
    toggleDone(false);
    dialog.showModal();
    updateCount();
    void prepareCaptcha();
  });

  function toggleDone(isDone: boolean): void {
    form.hidden = isDone;
    done.hidden = !isDone;
  }

  dialog.addEventListener('close', () => {
    opener.focus();
  });
  dialog.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target === dialog || target.closest('[data-report-close]')) dialog.close();
  });
  note.addEventListener('input', () => {
    noteError.hidden = true;
    updateCount();
  });
  form.addEventListener('change', () => (reasonError.hidden = true));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    const reason = qa<HTMLInputElement>(form, 'input[name="reason"]').find((r) => r.checked)?.value;
    const tooLong = note.value.length > COMMUNITY_LIMITS.reportNoteChars;
    const token = captcha?.token() ?? null;
    reasonError.hidden = Boolean(reason);
    if (!reason) reasonError.textContent = tr('community.d.reasonRequired');
    noteError.hidden = !tooLong;
    if (tooLong) {
      noteError.textContent = tr('community.problem.tooLong', {
        max: COMMUNITY_LIMITS.reportNoteChars,
      });
    }
    captchaError.hidden = token !== null;
    if (!token) {
      captchaError.textContent = tr(
        captcha ? 'community.captchaRequired' : 'community.captchaFailed',
      );
    }
    clearError(errorBox);
    if (!reason) return q<HTMLInputElement>(form, 'input[name="reason"]').focus();
    if (tooLong) return note.focus();
    if (!token) return captchaError.focus();

    sending = true;
    setBusy(send, true, tr('community.d.reportSending'));
    const text = note.value.trim();
    const result = await api.report(addonId, {
      reason: reason as ReportReason,
      ...(text ? { note: text } : {}),
      turnstileToken: token,
    });
    captcha?.reset();
    sending = false;
    setBusy(send, false, tr('community.d.reportSend'));
    if (!result.ok) {
      showFailure(errorBox, tr, result.error);
      return errorBox.focus();
    }
    form.reset();
    toggleDone(true);
    q(done, '[data-report-thanks]').focus();
  });
}
