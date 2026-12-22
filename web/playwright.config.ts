import { defineConfig } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export default defineConfig({
  testDir: 'src/test',
  testMatch: '**/*.e2e.ts',
  outputDir: join(tmpdir(), 'viv-w7-tests'),
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:41973',
    launchOptions: { executablePath: process.env.PW_EXECUTABLE },
  },
  webServer: {
    env: { STUDIO_E2E: '1' },
    command: 'npm run preview -- --host 127.0.0.1 --port 41973 --strictPort',
    url: 'http://127.0.0.1:41973/studio/',
  },
})
