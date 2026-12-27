import { defineConfig } from 'cf/config';

/**
 * Hosting on Cloudflare Workers. There is no Worker script: only the files of
 * the build, which are free to serve. The workflows pass the build folder to
 * `cf deploy`. Response headers are in `public/_headers`.
 */
export default defineConfig({
  worker: {
    // The production address is <name>.<account subdomain>.workers.dev.
    name: 'boekie',
    compatibilityDate: '2026-12-17',
    assets: { notFoundHandling: 'single-page-application' },
    workersDev: true,
    previewUrls: true,
  },
});
