// @ts-check
import { defineConfig } from 'astro/config';

// configure-pages provides the full site URL, including any project path.
const pages = process.env.PAGES_URL ? new URL(process.env.PAGES_URL) : undefined;

export default defineConfig({
  devToolbar: { enabled: false },
  site: pages?.origin,
  base: pages ? pages.pathname.replace(/\/?$/, '/') : '/',
});
