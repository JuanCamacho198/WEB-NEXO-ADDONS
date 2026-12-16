import { rename, rmdir } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Cloudflare answers an unknown URL with the nearest 404.html, so one under /en/
// gives English visitors their own page. Astro only uses that file name for the
// page at the root.
const englishNotFound = {
  name: 'english-not-found',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await rename(new URL('en/404/index.html', dir), new URL('en/404.html', dir));
      await rmdir(new URL('en/404/', dir));
    },
  },
};

export default defineConfig({
  output: 'static',
  site: 'https://nexo-addons.jcamachomolina503.workers.dev',
  integrations: [englishNotFound],
  vite: {
    plugins: [tailwindcss()],
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
