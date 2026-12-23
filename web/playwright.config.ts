import { defineConfig } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Shards of one run each need their own port, for example STUDIO_TEST_PORT=41974 npm run e2e -- --shard=2/3.
const port = process.env.STUDIO_TEST_PORT ?? '41973'

export default defineConfig({
  testDir: 'src/test',
  testMatch: '**/*.e2e.ts',
  outputDir: join(tmpdir(), 'viv-w7-tests-' + port),
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:' + port,
    launchOptions: { executablePath: process.env.PW_EXECUTABLE },
  },
  webServer: {
    env: { STUDIO_E2E: '1' },
    command: 'npm run preview -- --host 127.0.0.1 --strictPort --port ' + port,
    url: 'http://127.0.0.1:' + port + '/studio/',
  },
})
