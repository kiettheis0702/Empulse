import { test, expect } from '@playwright/test'
import { voices } from './fixtures/library'
import type { Entry } from '../api/lexicon'

test('từ điển dự án, thử câu, tác động và xác nhận xóa', async ({ page }, testInfo) => {
  const entries: Entry[] = []
  const writes: string[] = []
  await page.route('**/v1/**', async (route) => {
    const req = route.request()
    const path = new URL(req.url()).pathname.slice(4)
    const json = (data: unknown) => route.fulfill({ json: data })
    if (req.method() !== 'GET') writes.push(path)
    if (path === 'library/voices') return json({ voices })
    if (path === 'jobs') return json({ jobs: [] })
    if (path === 'lexicon' && req.method() === 'GET') return json({ version: 1, entries })
    if (path === 'lexicon/impact') {
      const { project, entry } = req.postDataJSON()
      expect(project).toBe('demo')
      expect(entry.scope).toBe('project:demo')
      return json({
        total: 2,
        affected: [{ index: 0, scene_id: 's1', before: 'Sao sáng.', after: 'Trăng sáng.' }],
      })
    }
    if (path === 'lexicon') {
      const entry = { ...req.postDataJSON(), id: 'abc' }
      entries.push(entry)
      return json(entry)
    }
    if (path === 'lexicon/abc') {
      if (req.method() === 'PUT') {
        entries[0] = req.postDataJSON()
        return json(entries[0])
      }
      return json(entries.pop())
    }
    if (path === 'text/preview') {
      expect(req.postDataJSON()).toEqual({ voice: voices[0].voice_id, text: 'Sao sáng.', project: 'demo' })
      return json({
        normalized: 'Trăng sáng.',
        chunks: [],
        applied: [{ entry_id: 'abc', before: 'Sao', after: 'trăng' }],
      })
    }
    return route.fulfill({ status: 404, json: { detail: 'Không tìm thấy.' } })
  })
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.goto('/studio/#/phat-am')
  await expect(page.getByRole('navigation').getByLabel('Phát âm')).toHaveAttribute('aria-current', 'page')
  await click('Thêm mục từ')
  await page.getByLabel('Từ hoặc cụm từ').fill('Sao')
  await page.getByLabel('Đọc thành').fill('trăng')
  await page.getByRole('combobox', { name: 'Phạm vi', exact: true }).selectOption('project')
  await page.getByLabel('Mã dự án áp dụng').fill('demo')
  await click('Xem tác động')
  await expect(page.getByRole('status')).toContainText('Sau · Trăng sáng.')
  await page.screenshot({ path: testInfo.outputPath('editor.png') })
  await click('Lưu mục từ')
  await expect(page.getByRole('table')).toContainText('trăng')
  await page.getByLabel('Lọc phạm vi').selectOption('global')
  await expect(page.getByText('Không có mục từ thuộc phạm vi này.')).toBeVisible()
  await page.getByLabel('Lọc phạm vi').selectOption('project')
  await page.getByLabel('Lời cần thử').fill('Sao sáng.')
  await click('Xem lời chuẩn hóa')
  await expect(page.getByRole('status')).toContainText('Trăng sáng.')
  await expect(page.getByRole('status')).toContainText('Sao · Dự án demo')
  await page.screenshot({ path: testInfo.outputPath('trial.png') })
  await click('Chế độ sáng')
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await page.locator('main').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
  await page.screenshot({ path: testInfo.outputPath('mobile.png') })
  await click('Sửa Sao')
  await page.getByLabel('Đọc thành').fill('gió')
  await click('Lưu mục từ')
  await expect(page.getByRole('table')).toContainText('gió')
  page.once('dialog', (d) => d.dismiss())
  await click('Xóa Sao')
  await expect(page.getByRole('table')).toBeVisible()
  page.once('dialog', (d) => d.accept())
  await click('Xóa Sao')
  await expect(page.getByRole('table')).toHaveCount(0)
  expect(writes).toEqual(['lexicon/impact', 'lexicon', 'text/preview', 'lexicon/abc', 'lexicon/abc'])
})
