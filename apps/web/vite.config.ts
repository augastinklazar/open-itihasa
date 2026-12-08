import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

const isSingleFile = process.env.VITE_SINGLEFILE === '1';
const base = isSingleFile ? './' : (process.env.VITE_BASE ?? '/open-itihasa/');

/**
 * Copies dist/index.html to dist/404.html on build for GitHub Pages SPA fallback.
 */
function copy404Plugin(): Plugin {
  return {
    name: 'open-itihasa-copy-404',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexFile = path.join(distDir, 'index.html');
      const fallbackFile = path.join(distDir, '404.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

export default defineConfig({
  base,
  plugins: [
    svelte(),
    ...(isSingleFile
      ? [viteSingleFile()]
      : [
          VitePWA({
            base,
            scope: base,
            registerType: 'autoUpdate',
            includeAssets: [
              '.nojekyll',
              '.well-known/assetlinks.json',
              'icons/icon.svg',
            ],
            manifest: {
              name: 'Open Itihasa — NCERT History Lab',
              short_name: 'Open Itihasa',
              description:
                'Offline-first interactive NCERT History laboratory for Classes 6 to 12.',
              start_url: base,
              scope: base,
              display: 'standalone',
              background_color: '#FBF7EE',
              theme_color: '#1B365D',
              lang: 'en',
              categories: ['education', 'history'],
              icons: [
                {
                  src: 'icons/icon.svg',
                  sizes: 'any',
                  type: 'image/svg+xml',
                  purpose: 'any maskable',
                },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,svg,ico,woff2}'],
              navigateFallback: `${base}index.html`,
              navigateFallbackDenylist: [/^\/.*\/admin\//],
              runtimeCaching: [
                {
                  urlPattern: ({ url }) => /\/content\/.*/.test(url.pathname),
                  handler: 'StaleWhileRevalidate',
                  options: {
                    cacheName: 'open-itihasa-content',
                    expiration: {
                      maxEntries: 1000,
                      maxAgeSeconds: 60 * 60 * 24 * 30,
                    },
                  },
                },
                {
                  urlPattern: ({ url }) => /\/maps\/.*/.test(url.pathname),
                  handler: 'CacheFirst',
                  options: {
                    cacheName: 'open-itihasa-maps',
                    expiration: {
                      maxEntries: 40,
                      maxAgeSeconds: 60 * 60 * 24 * 90,
                    },
                  },
                },
                {
                  urlPattern: ({ url }) => /\/media\/.*/.test(url.pathname),
                  handler: 'CacheFirst',
                  options: {
                    cacheName: 'open-itihasa-media',
                    expiration: {
                      maxEntries: 250,
                      maxAgeSeconds: 60 * 60 * 24 * 90,
                    },
                  },
                },
              ],
            },
          }),
          copy404Plugin(),
        ]),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: isSingleFile
      ? undefined
      : {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/inkjs')) return 'vendor-ink';
              if (
                id.includes('node_modules/d3-geo') ||
                id.includes('node_modules/topojson-client')
              ) {
                return 'vendor-geo';
              }
              if (id.includes('node_modules/qrcode')) return 'vendor-qr';
              if (id.includes('node_modules/dexie')) return 'vendor-db';
              // Keep textbook components & micro-games in lazy/dedicated chunks
              if (id.includes('/src/textbook/') && id.endsWith('.svelte')) {
                const name = path.basename(id, '.svelte').toLowerCase();
                return `textbook-${name}`;
              }
              if (
                (id.includes('/src/games/mechanics/') || id.includes('/src/games/')) &&
                id.endsWith('.svelte')
              ) {
                const name = path.basename(id, '.svelte').toLowerCase();
                return `game-${name}`;
              }
              return undefined;
            },
          },
        },
  },
});
