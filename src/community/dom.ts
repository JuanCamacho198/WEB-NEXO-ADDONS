export function q<T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

export function qa<T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T[] {
  return [...root.querySelectorAll<T>(selector)];
}

export function setText(root: ParentNode, selector: string, text: string): void {
  q(root, selector).textContent = text;
}

/** Shows or hides one element or several; never touches text. */
export function toggle(el: HTMLElement | HTMLElement[], visible: boolean): void {
  for (const item of Array.isArray(el) ? el : [el]) item.hidden = !visible;
}

export function setBusy(button: HTMLButtonElement, busy: boolean, label: string): void {
  button.disabled = busy;
  button.setAttribute('aria-busy', String(busy));
  q(button, '[data-label]').textContent = label;
}

/** Moves focus to an element that is not normally focusable, such as a heading. */
export function focusStage(el: HTMLElement): void {
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus();
}

export function setLink(a: HTMLAnchorElement, href: string | null): void {
  if (href === null) a.removeAttribute('href');
  else a.setAttribute('href', href);
  a.hidden = href === null;
}

/** Copies text; falls back to the older command when the clipboard API is refused. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
}

/** Wires every `[data-copy-from]` button under `root`: it copies the text of the element it names. */
export function bindCopyButtons(root: ParentNode, copiedText: string, failedText: string): void {
  for (const button of qa<HTMLButtonElement>(root, '[data-copy-from]')) {
    const status = q(button.parentElement ?? root, '[data-copy-status]');
    let reset: ReturnType<typeof setTimeout> | undefined;
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copyFrom ?? '');
      const copied = await copyText(source?.textContent ?? '');
      clearTimeout(reset);
      button.toggleAttribute('data-copied', copied);
      status.textContent = copied ? copiedText : failedText;
      reset = setTimeout(() => {
        button.removeAttribute('data-copied');
        status.textContent = '';
      }, 3000);
    });
  }
}
