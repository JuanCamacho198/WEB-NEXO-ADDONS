import { q } from '@/community/dom';
import { errorKey, type ApiFailure } from '@/community/errors';
import type { Tr } from '@/community/strings';

export function clearError(box: HTMLElement): void {
  box.hidden = true;
  q(box, '[data-error-message]').textContent = '';
  q(box, '[data-error-detail]').hidden = true;
}

export function showMessage(box: HTMLElement, message: string, detail?: string): void {
  q(box, '[data-error-message]').textContent = message;
  const detailRow = q(box, '[data-error-detail]');
  detailRow.hidden = !detail;
  q(box, '[data-error-detail-text]').textContent = detail ?? '';
  box.hidden = false;
}

/** The message says what is wrong and how to fix it; the technical detail goes below, in mono. */
export function showFailure(box: HTMLElement, tr: Tr, failure: ApiFailure): void {
  showMessage(box, tr(errorKey(failure.code)), failure.detail);
}
