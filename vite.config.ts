import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';   // instead of 'vite'
import { PAGE_META } from './src/constants/page-meta.ts';
import { withPageMeta } from './src/lib/utils/page-html.ts';

const pageMetaHtml = (): Plugin => ({
  name: 'page-meta-html',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const index = bundle['index.html'];
    if (index?.type !== 'asset') this.error('index.html is missing from the build');
    for (const [page, meta] of Object.entries(PAGE_META)) {
      this.emitFile({ type: 'asset', fileName: `${page}.html`, source: withPageMeta(String(index.source), meta) });
    }
  },
});


export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    pageMetaHtml(),
  ],
  css: {
    transformer: 'lightningcss',
    lightningcss: {
      visitor: {
        Length: ({ unit, value }) => (unit === 'px' ? { unit: 'rem', value: value / 16 } : undefined),
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setUpTests.ts'
  }
})
