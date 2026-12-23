import { expectConnectionNotice } from './connection'
import { test, expect } from '@playwright/test'
test('Cài đặt tách lựa chọn giao diện và dịch vụ trên máy', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.request().url().endsWith('/shelf/machine')
      ? route.fulfill({ json: { checking: false, result: null } })
      : route.request().url().includes('/shelf/cache')
        ? route.fulfill({ json: { total_bytes: 0, total_takes: 0, freed_bytes: 0 } })
        : route.fulfill({
            json: {
              jobs: [],
              saved_ui: 'next',
              ports: { ui: 8010, serve: 8010, studio: 8010 },
              service: 'online',
              port: 8010,
              data_root: 'Ở Ỗ Ữ ' + 'KhoGiọng'.repeat(20),
            },
          }),
  )
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('/studio/#/cai-dat')
  await expect(page.locator('main section.surface')).toHaveCount(5)
  await page.getByRole('button', { name: 'Sáng', exact: true }).click()
  await page.reload()
  await expect(page.locator('[data-theme=light]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('radio', { name: 'ViVoice Studio' })).toBeChecked()
  await expect(page.locator('dd.meta[data-online=true]')).toContainText('Đang chạy')
  expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
})

test('Cài đặt có thao tác thử lại khi máy chủ lỗi', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Không tải được dữ liệu.' } }),
  )
  await page.goto('/studio/#/cai-dat')
  await expectConnectionNotice(page)
})
