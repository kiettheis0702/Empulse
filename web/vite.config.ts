import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Git can retain CRLF inputs when switching from a checkout predating .gitattributes.
const normalizeLF = (text: string) => text.replace(/\r\n/g, '\n')

export default defineConfig({
  base: '/studio/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'studio-text-assets',
      transformIndexHtml: { order: 'pre', handler: normalizeLF },
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'THIRD_PARTY.txt',
          source: normalizeLF(readFileSync('THIRD_PARTY.md', 'utf8')),
        })
      },
    },
  ],
  build: { outDir: process.env.STUDIO_TEST_DIST || 'dist' },
  server: { proxy: { '/v1': 'http://127.0.0.1:8010', '/bank': 'http://127.0.0.1:8010' } },
})
