import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';   // instead of 'vite'


export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss()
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
