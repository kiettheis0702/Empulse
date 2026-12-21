import { test, expect } from '@playwright/test'
test('Cài đặt tách lựa chọn giao diện và dịch vụ trên máy', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({
      json: {
        jobs: [],
        saved_ui: 'next',
        ports: { ui: 7865, serve: 8010, studio: 7866 },
        service: 'online',
        port: 8010,
        data_root: 'Ở Ỗ Ữ ' + 'KhoGiọng'.repeat(20),
      },
    }),
  )
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('/studio/#/cai-dat')
  await expect(page.locator('main section.surface')).toHaveCount(2)
  await expect(page.getByRole('radio', { name: 'ViVoice Studio' })).toBeChecked()
  await expect(page.locator('dd.meta[data-online=true]')).toContainText('Đang chạy')
  expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
})

test('Cài đặt có thao tác thử lại khi máy chủ lỗi', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Không tải được dữ liệu.' } }),
  )
  await page.goto('/studio/#/cai-dat')
  await expect(page.getByRole('alert').filter({ hasText: 'Không tải được dữ liệu.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeEnabled()
})
