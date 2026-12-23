import { expect, test } from '@playwright/test'
import { records, voices } from './fixtures/library'

test('yêu thích bản đọc lưu trên máy chủ, tải lại và báo lỗi khi bỏ chưa được', async ({ page }) => {
  let ids: string[] = []
  let fail = true
  await page.route('**/v1/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    const json = (value: unknown) => route.fulfill({ json: value })
    if (path === '/v1/library/voices') return json({ voices })
    if (path === '/v1/jobs') return json({ jobs: [] })
    if (path === '/v1/history') return json({ items: records.slice(0, 2), next_cursor: null, total: 2 })
    if (path === '/v1/favorites') return json({ history_ids: ids })
    if (path === '/v1/favorites/' + records[0].history_id) {
      if (route.request().method() === 'PUT') ids = [records[0].history_id]
      else if (route.request().method() === 'DELETE') {
        if (fail) return route.fulfill({ status: 503 })
        ids = []
      }
      return json({ history_ids: ids })
    }
    await route.fulfill({ status: 404 })
  })
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/studio/#/tao-giong')
  const buttons = page.getByRole('button', { name: /Yêu thích bản đọc/ })
  await buttons.first().click()
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'false')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
  await buttons.first().click()
  await expect(page.getByText(/Chưa lưu được lựa chọn yêu thích/)).toBeVisible()
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  fail = false
  await buttons.first().press('Space')
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'false')
  expect(ids).toEqual([])
})
