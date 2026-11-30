import { appendFile, copyFile, link, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import base from './astro.config.mjs';
import { prepareCloudflareVideos } from './scripts/cloudflare-videos.mjs';

const file = path => fileURLToPath(new URL(path, import.meta.url));
const emptyPublicDir = file('./.cache/cloudflare-empty-public');
await mkdir(emptyPublicDir, { recursive: true });

async function stagePublicAssets(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (entry.name === 'video') continue;
    const input = join(source, entry.name);
    const output = join(destination, entry.name);
    if (entry.isDirectory()) await stagePublicAssets(input, output);
    if (entry.isFile()) {
      try {
        await link(input, output);
      } catch (error) {
        if (!['EXDEV', 'EPERM', 'EOPNOTSUPP'].includes(error.code)) throw error;
        await copyFile(input, output);
      }
    }
  }
}

export default defineConfig({
  ...base,
  adapter: cloudflare({ imageService: 'passthrough' }),
  image: { endpoint: { entrypoint: file('./src/server/cloudflare-image-disabled.ts') } },
  cacheDir: './.cache/cloudflare-astro/',
  outDir: './.cache/cloudflare-site/',
  publicDir: emptyPublicDir,
  vite: {
    define: { 'import.meta.env.PUBLIC_SITE_HOST': JSON.stringify('cloudflare') },
    resolve: { alias: {
      '../../server/contact.mjs': file('./src/server/contact-cloudflare.mjs'),
    } },
  },
  integrations: [
    ...base.integrations,
    {
      name: 'sandro-cloudflare-video',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          injectRoute({ pattern: '/media/[file].mp4', entrypoint: file('./src/server/cloudflare-videos.ts'), prerender: false });
        },
        'astro:build:done': async ({ dir }) => {
          // The build reuses existing asset bytes until the video blocks are written.
          await stagePublicAssets(file('./public'), fileURLToPath(dir));
          await prepareCloudflareVideos(dir);
          await appendFile(new URL('.assetsignore', dir), '\n_worker.js\n_routes.json\nvideo/\n');
        },
      },
    },
  ],
});
