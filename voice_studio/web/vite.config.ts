import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/studio/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'notices',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'THIRD_PARTY.txt',
          source: readFileSync('THIRD_PARTY.md'),
        })
      },
    },
  ],
  build: { outDir: 'dist' },
  server: { proxy: { '/v1': 'http://127.0.0.1:7866', '/bank': 'http://127.0.0.1:7866' } },
})
