import { test, expect } from '@playwright/test'
import { voices, job } from './fixtures/library'

test('QA17 nhận việc từ cửa sổ khác sau khi hàng đợi rỗng', async ({ page }) => {
  let submitted = false
  let interrupted = false
  const text = 'Đọc từ cửa sổ thứ hai'
  await page.route('**/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/retry')) {
      interrupted = false
      return route.fulfill({ json: job })
    }
    if (path.endsWith('/jobs/test-job')) return route.fulfill({ json: job })
    if (path.endsWith('/jobs'))
      return route.fulfill({
        json: {
          jobs: submitted
            ? [
                {
                  ...job,
                  state: interrupted ? 'interrupted' : 'running',
                  stage: null,
                  request: { ...job.request, text },
                },
              ]
            : [],
        },
      })
    if (path.endsWith('/history'))
      return route.fulfill({
        json: { items: [], total: 0, next_cursor: null },
      })
    if (path.endsWith('/config'))
      return route.fulfill({
        json: {
          engine: 'vieneu',
          tempo: 1,
          pause_scale: 1,
          candidates_per_chunk: 2,
          style_preset: 'studio',
          source: {},
        },
      })
    return route.fulfill({ json: { voices } })
  })
  const ready = page.waitForResponse((r) => r.url().includes('jobs?active=true'))
  await page.goto('/studio/#/tao-giong')
  await (await ready).finished()
  await expect(page.locator('.voice').first()).toBeVisible()
  await expect(page.locator('.job')).toHaveCount(0)
  submitted = true
  await expect(page.locator('.job')).toContainText(text, { timeout: 5200 })
  interrupted = true
  await page.reload()
  await page.locator('.job').getByRole('button', { name: 'Chạy lại' }).click()
  await expect(page.locator('.notice')).toContainText('Đang tạo giọng')
  expect(interrupted).toBe(false)
})

test('Cài đặt lưu qua tải lại, hiển thị GPU và cổng', async ({ page }, info) => {
  let mode = 'gradio'
  await page.route('**/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/settings')) {
      if (route.request().method() === 'POST') mode = route.request().postDataJSON().ui
      return route.fulfill({
        json: {
          ui: mode,
          saved_ui: mode,
          environment: false,
          port: 7898,
          ports: { ui: mode === 'next' ? 8010 : 7865, studio: 8010, serve: 8010 },
          data_root: 'Kho thử',
          service: 'online',
          queue_length: 2,
          gpu_holder: { pid: 123, label: 'Đọc thử' },
        },
      })
    }
    return route.fulfill({ json: { jobs: [], voices } })
  })
  await page.goto('/studio/#/cai-dat')
  await expect(page.getByRole('radio', { name: 'Gradio' })).toBeChecked()
  await page.getByRole('radio', { name: 'ViVoice Studio' }).click()
  await expect(page.getByText('Đã lưu lựa chọn.')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'ViVoice Studio' })).toBeChecked()
  await expect(page.getByText('Đọc thử · PID 123')).toBeVisible()
  await expect(page.getByText(/Đang chạy · 7898/)).toBeVisible()
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 768 })
    expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBeTruthy()
    await page.screenshot({
      path: info.outputPath('b8-settings-' + width + '.png'),
    })
  }
})
