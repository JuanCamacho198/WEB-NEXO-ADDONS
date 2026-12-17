interface TurnstileApi {
  render(
    el: HTMLElement,
    options: {
      sitekey: string;
      theme: 'dark';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
    },
  ): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script on first use only. */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('empty'));
    script.onerror = () => reject(new Error('blocked'));
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = null;
    document.querySelector(`script[src="${SCRIPT_URL}"]`)?.remove();
    throw error;
  });
  return loading;
}

export interface Captcha {
  /** The current single-use token, or null when the visitor has not solved it. */
  token(): string | null;
  /** Tokens work once: call after every attempt, successful or not. */
  reset(): void;
  destroy(): void;
}

export async function mountCaptcha(
  container: HTMLElement,
  siteKey: string,
  onChange: () => void,
): Promise<Captcha> {
  const api = await loadTurnstile();
  let current: string | null = null;
  const id = api.render(container, {
    sitekey: siteKey,
    theme: 'dark',
    callback: (token) => {
      current = token;
      onChange();
    },
    'expired-callback': () => {
      current = null;
      onChange();
    },
    'error-callback': () => {
      current = null;
      onChange();
    },
  });
  return {
    token: () => current,
    reset: () => {
      current = null;
      api.reset(id);
    },
    destroy: () => api.remove(id),
  };
}
