import type { AddonCategory, AddonLang } from '@/data/addons';
import type { SubmissionField } from '@/community/contract';
import { q, qa } from '@/community/dom';
import {
  emptyValues,
  problemKey,
  toggleLanguage,
  type FormValues,
  type Problems,
} from '@/community/form';
import type { Tr } from '@/community/strings';

const textFields = ['author', 'license', 'descriptionEs', 'descriptionEn'] as const;

const controlsOf = (root: ParentNode, field: SubmissionField): HTMLElement[] => {
  switch (field) {
    case 'description':
      return qa(root, '[data-field="descriptionEs"], [data-field="descriptionEn"]');
    case 'languages':
      return qa(root, '[data-field="languages"] input');
    default:
      return qa(root, `[data-field="${field}"]`);
  }
};

const errorOf = (root: ParentNode, field: SubmissionField) =>
  q(root, `[data-error-for="${field}"]`);

export function readFields(root: ParentNode): FormValues {
  const values = emptyValues();
  for (const name of textFields) {
    values[name] = q<HTMLInputElement>(root, `[data-field="${name}"]`).value;
  }
  values.category = q<HTMLSelectElement>(root, '[data-field="category"]').value as
    AddonCategory | '';
  values.languages = qa<HTMLInputElement>(root, '[data-field="languages"] input:checked').map(
    (input) => input.value as AddonLang,
  );
  return values;
}

export function writeFields(root: ParentNode, values: FormValues): void {
  for (const name of textFields) {
    q<HTMLInputElement>(root, `[data-field="${name}"]`).value = values[name];
  }
  q<HTMLSelectElement>(root, '[data-field="category"]').value = values.category;
  for (const input of qa<HTMLInputElement>(root, '[data-field="languages"] input')) {
    input.checked = values.languages.includes(input.value as AddonLang);
  }
  updateCounters(root);
}

export function clearProblem(root: ParentNode, field: SubmissionField): void {
  const error = errorOf(root, field);
  error.textContent = '';
  error.hidden = true;
  for (const control of controlsOf(root, field)) control.removeAttribute('aria-invalid');
}

export function clearProblems(root: ParentNode): void {
  for (const field of ['author', 'license', 'description', 'category', 'languages'] as const) {
    clearProblem(root, field);
  }
}

/** Marks every problem and returns the first control, in page order, so the caller can focus it. */
export function showProblems(root: ParentNode, problems: Problems, tr: Tr): HTMLElement | null {
  clearProblems(root);
  let first: HTMLElement | null = null;
  const fields = qa(root, '[data-error-for]').map((el) => el.dataset.errorFor as SubmissionField);
  for (const field of fields) {
    const problem = problems[field];
    if (!problem) continue;
    const key = problemKey(field, problem);
    const error = errorOf(root, field);
    error.textContent = tr(key, problem.kind === 'tooLong' ? { max: problem.max } : undefined);
    error.hidden = false;
    const controls = controlsOf(root, field).filter((c) => c.getClientRects().length > 0);
    for (const control of controls) control.setAttribute('aria-invalid', 'true');
    first ??= controls[0] ?? null;
  }
  return first;
}

export function updateCounters(root: ParentNode, tr?: Tr): void {
  for (const counter of qa(root, '[data-counter-for]')) {
    const input = q<HTMLInputElement>(root, `[data-field="${counter.dataset.counterFor}"]`);
    const max = Number(counter.dataset.max);
    const text = tr
      ? tr('community.counter', { n: input.value.length, max })
      : (counter.dataset.pattern ?? '')
          .replace('{{n}}', String(input.value.length))
          .replace('{{max}}', String(max));
    if (counter.textContent !== text) counter.textContent = text;
    counter.toggleAttribute('data-over', input.value.length > max);
  }
}

/** Live counters, the `multi` rule for languages, and clearing a field's error once it is edited. */
export function bindFields(root: ParentNode, onChange: () => void): void {
  const field = (el: Element) => el.closest<HTMLElement>('[data-field]')?.dataset.field;
  root.addEventListener('input', (event) => {
    const name = field(event.target as Element);
    if (name === 'author' || name === 'license') clearProblem(root, name);
    if (name === 'descriptionEs' || name === 'descriptionEn') clearProblem(root, 'description');
    if (name === 'category') clearProblem(root, 'category');
    updateCounters(root);
    onChange();
  });
  root.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement;
    if (field(target) === 'languages') {
      const inputs = qa<HTMLInputElement>(root, '[data-field="languages"] input');
      const checked = inputs.filter((i) => i.checked).map((i) => i.value as AddonLang);
      const next = toggleLanguage(
        checked.filter((l) => l !== target.value),
        target.value as AddonLang,
        target.checked,
      );
      for (const input of inputs) input.checked = next.includes(input.value as AddonLang);
      clearProblem(root, 'languages');
    }
    if (field(target) === 'category') clearProblem(root, 'category');
    onChange();
  });
}
