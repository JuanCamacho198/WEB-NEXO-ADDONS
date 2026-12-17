import type { Api } from '@/community/api';
import type { CommunityAddon } from '@/community/contract';
import { focusStage, q, setBusy, toggle } from '@/community/dom';
import { clearError, showFailure, showMessage } from '@/community/error-box';
import {
  bindFields,
  readFields,
  showProblems,
  updateCounters,
  writeFields,
} from '@/community/fields';
import { fieldsFromServer, toDetails, validate } from '@/community/form';
import type { Tr } from '@/community/strings';

export interface ManageContext {
  addon: CommunityAddon;
  api: Api;
  tr: Tr;
  onUpdated: (addon: CommunityAddon) => void;
  onWithdrawn: () => void;
}

/** The author's panel. The manage key lives only in the input; it is never stored or logged. */
export function initManage(root: HTMLElement, ctx: ManageContext) {
  const { api, tr } = ctx;
  let addon = ctx.addon;
  const panel = q(root, '[data-manage]');
  const key = q<HTMLInputElement>(panel, '[data-key]');
  const keyError = q(panel, '#mg-key-error');
  const editForm = q<HTMLFormElement>(panel, '[data-edit-form]');
  const editError = q(panel, '#mg-edit-error');
  const save = q<HTMLButtonElement>(panel, '[data-edit-save]');
  const withdrawPanel = q(panel, '[data-withdraw-panel]');
  const withdrawError = q(panel, '#mg-withdraw-error');
  const confirm = q<HTMLButtonElement>(panel, '[data-withdraw-confirm]');
  const status = q(panel, '[data-manage-status]');
  let busy = false;

  function requireKey(): string | null {
    clearError(keyError);
    status.textContent = '';
    const value = key.value.trim();
    if (value) return value;
    showMessage(keyError, tr('community.m.keyRequired'));
    key.focus();
    return null;
  }

  function fillForm(): void {
    writeFields(editForm, {
      author: addon.author,
      license: addon.license,
      descriptionEs: addon.description.es ?? '',
      descriptionEn: addon.description.en ?? '',
      category: addon.category,
      languages: [...addon.languages],
    });
    updateCounters(editForm, tr);
  }

  bindFields(editForm, () => updateCounters(editForm, tr));
  key.addEventListener('input', () => clearError(keyError));

  q(panel, '[data-edit-open]').addEventListener('click', () => {
    if (!requireKey()) return;
    toggle(withdrawPanel, false);
    fillForm();
    toggle(editForm, true);
    q<HTMLInputElement>(editForm, '[data-field="author"]').focus();
  });

  q(panel, '[data-withdraw-open]').addEventListener('click', () => {
    if (!requireKey()) return;
    toggle(editForm, false);
    clearError(withdrawError);
    toggle(withdrawPanel, true);
    focusStage(q(withdrawPanel, '[data-withdraw-title]'));
  });

  q(panel, '[data-withdraw-cancel]').addEventListener('click', () => {
    toggle(withdrawPanel, false);
    q(panel, '[data-withdraw-open]').focus();
  });

  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const secret = requireKey();
    if (!secret) return;
    clearError(editError);
    const options = { licenseRequired: true };
    const values = readFields(editForm);
    const problems = validate(values, options);
    if (Object.keys(problems).length > 0) return showProblems(editForm, problems, tr)?.focus();
    busy = true;
    setBusy(save, true, tr('community.m.saving'));
    const result = await api.update(addon.id, secret, toDetails(values, options));
    busy = false;
    setBusy(save, false, tr('community.m.save'));
    if (result.ok) {
      addon = result.data.addon;
      ctx.onUpdated(addon);
      status.textContent = tr('community.m.saved');
      return status.focus();
    }
    showFailure(editError, tr, result.error);
    if (result.error.code === 'MANAGE_KEY_INVALID') return key.focus();
    if (result.error.code === 'FIELDS_INVALID') {
      const first = showProblems(editForm, fieldsFromServer(result.error.fields), tr);
      if (first) return first.focus();
    }
    editError.focus();
  });

  confirm.addEventListener('click', async () => {
    if (busy) return;
    const secret = requireKey();
    if (!secret) return;
    clearError(withdrawError);
    busy = true;
    setBusy(confirm, true, tr('community.m.withdrawing'));
    const result = await api.remove(addon.id, secret);
    busy = false;
    setBusy(confirm, false, tr('community.m.confirmYes'));
    if (result.ok) {
      key.value = '';
      return ctx.onWithdrawn();
    }
    showFailure(withdrawError, tr, result.error);
    if (result.error.code === 'MANAGE_KEY_INVALID') return key.focus();
    withdrawError.focus();
  });

  return {
    setAddon(next: CommunityAddon) {
      addon = next;
    },
  };
}
