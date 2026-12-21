import { test, expect } from '@playwright/test'
test('Mô hình hiển thị hai bảng có trạng thái và nút kiểm tra', async ({ page }) => {
  const models = ['yes', 'unknown'].map((loadable) => ({
    id: loadable,
    label: loadable,
    languages: ['vi'],
    loadable,
    ram_required_gb: 8,
    vram_required_gb: 2,
  }))
  await page.route('**/v1/**', (route) =>
    route.fulfill({ json: { jobs: [], models, resources: { ram_free_gb: 16, ram_total_gb: 32 } } }),
  )
  await page.goto('/studio/#/mo-hinh')
  await expect(page.locator('section.surface table')).toHaveCount(2)
  await expect(page.locator('section .chip')).toHaveText(['Đạt kiểm tra sơ bộ', 'Chưa xác định'])
  await expect(page.locator('.meta').filter({ hasText: 'RAM trống' })).toBeVisible()
  models.length = 0
  await page.locator('button.btn').filter({ hasText: 'Kiểm tra lại' }).click()
  await expect(page.getByText('Chưa có mô hình nào trong danh sách.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kiểm tra lại' })).toBeEnabled()
})

test('Mô hình có thao tác thử lại khi máy chủ lỗi', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Không tải được dữ liệu.' } }),
  )
  await page.goto('/studio/#/mo-hinh')
  await expect(page.getByRole('alert').filter({ hasText: 'Không tải được dữ liệu.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kiểm tra lại' })).toBeEnabled()
})
