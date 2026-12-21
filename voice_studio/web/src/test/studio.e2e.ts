import { test, expect, type Page } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { voices, records, wav, job } from './fixtures/library'
import type { Job, Submission } from '../api'

async function setup(page: Page, offline = false) {
  const calls: string[] = []
  const sends: Submission[] = []
  let current: Job | undefined
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/v1/**', async (route) => {
    const url = new URL(route.request().url())
    const path = url.pathname.slice(4)
    calls.push(path)
    const json = (body: unknown) => route.fulfill({ json: body })
    if (path === 'library/voices') return json({ voices })
    if (path === 'history/take-0') return json(records[0])
    if (path === 'history')
      return json({
        items: records.filter(
          (i) => !url.searchParams.get('voice_id') || i.voice_id === url.searchParams.get('voice_id'),
        ),
        next_cursor: null,
        total: records.length,
      })
    if (path.startsWith('assets/')) return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (path.endsWith('/config'))
      return json({
        engine: 'vieneu',
        voice_id: path.split('/')[1],
        pause_scale: 0.45,
        style_preset: 'studio',
        candidates_per_chunk: 2,
        enable_asr_rerank: true,
        tempo: 1,
        source: {},
      })
    if (path === 'text/preview') return json({ normalized: 'hai mươi', chunks: [] })
    if (path === 'jobs' && !offline) {
      if (route.request().method() === 'GET')
        return json({ jobs: current?.state === 'running' ? [current] : [] })
      const request = route.request().postDataJSON()
      sends.push(request)
      current = { ...job, request, client_request_id: request.client_request_id }
      return route.fulfill({ status: 202, json: current })
    }
    if (path === 'jobs/test-job/pause' && current) current.state = 'paused'
    if (path === 'jobs/test-job/resume' && current) current.state = 'running'
    if (path === 'jobs/test-job/cancel' && current) current.state = 'cancelled'
    if (path.startsWith('jobs/test-job') && current) return json(current)
    return route.fulfill({ status: 404, json: { detail: 'Không tìm thấy' } })
  })
  await page.goto('/studio/')
  await expect(page.locator('.voice')).toHaveCount(54)
  await page.evaluate(() => document.fonts.ready)
  return {
    calls,
    sends,
    errors,
    complete() {
      if (current) {
        current.state = 'done'
        current.result = { history_id: 'take-0' }
      }
    },
  }
}
const generate = (page: Page) => page.locator('.composer .primary')
const sample = (page: Page) => page.getByRole('button', { name: 'Phát mẫu Hải Đăng' })
const shot = (page: Page, name: string) =>
  page.screenshot({ path: join(tmpdir(), 'viv-w7-' + name + '.png') })
test('phát và đổi bản, bố cục, cuộn, giữ lời và vị trí', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const { sends, errors } = await setup(page)
  await page.locator('textarea').fill('Một ngày mới bắt đầu từ những âm thanh quen thuộc.')
  await sample(page).click()
  await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
  await page.getByRole('button', { name: 'Phát bản tạo Mai Phương' }).click()
  await expect(page.locator('footer small')).toHaveText('Bản tạo')
  await page.locator('footer .primary[aria-label="Tạm dừng"]').click()
  await page.getByLabel('Vị trí phát').fill('5')
  await expect(page.locator('.clock')).toContainText('0:05')
  await expect(page.locator('audio')).toHaveCount(1)
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    for (const zoom of [1, 1.25]) {
      await page.setViewportSize({ width: Math.floor(width / zoom), height: Math.floor(height / zoom) })
      await page.locator('.profiles').evaluate((e) => (e.scrollTop = 0))
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      if (zoom === 1) await shot(page, String(width))
      const overflow = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            'html,main,header,.controls,.composer,.profiles,.records,footer,.voice,.record',
          ),
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.className),
      )
      expect(overflow, width + ' at ' + zoom).toEqual([])
      await page.locator('.profiles').evaluate((e) => (e.scrollTop = e.scrollHeight))
      await expect(page.locator('.voice').last().locator('.listen')).toBeInViewport({ ratio: 1 })
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
  await expect(page.locator('.clock')).toContainText('0:05')
  await page.getByRole('button', { name: 'Giọng đọc' }).click()
  await expect(page.locator('textarea')).toHaveValue(/Một ngày/)
  await page.getByRole('button', { name: 'Chế độ sáng' }).click()
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.locator('.profiles').evaluate((e) => (e.scrollTop = 0))
  await page.waitForFunction(() => document.getAnimations().length === 0)
  await page.locator('.wave canvas').first().waitFor()
  await shot(page, 'light')
  expect(sends).toHaveLength(0)
  expect(errors).toEqual([])
})
test('tìm giọng, quyền, yêu thích và khóa khi chưa có API', async ({ page }) => {
  await setup(page, true)
  const search = page.getByRole('searchbox')
  await search.fill('hai dang')
  await expect(page.locator('.voice')).toHaveCount(1)
  await page.getByLabel('Yêu thích Hải Đăng').click()
  await search.fill('giong thu 54')
  await expect(page.locator('.voice')).toContainText('Ngừng dùng')
  await page.reload()
  await page.getByLabel('Chỉ hiện yêu thích').click()
  await expect(page.locator('.voice')).toHaveCount(1)
  await page.getByLabel('Lọc giọng').click()
  await page.getByLabel('Quyền sử dụng').selectOption({ label: 'Thương mại' })
  await expect(page.locator('.voice')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.locator('textarea').fill('Xin chào')
  await expect(generate(page)).toBeDisabled()
  await expect(page.locator('.notice')).toContainText('Chưa kết nối')
})
test('không gửi lại việc khi mất phản hồi trước lúc lưu mã', async ({ page }) => {
  const { sends } = await setup(page)
  await page.route('**/v1/jobs', async (route) => {
    await route.abort()
  })
  await page.locator('textarea').fill('Giữ lại yêu cầu')
  await generate(page).click()
  await expect(page.locator('.notice')).toContainText('Mất kết nối')
  const original = await page.evaluate(
    () => JSON.parse(sessionStorage.getItem('viv.job')!).client_request_id,
  )
  await page.unroute('**/v1/jobs')
  await page.route('**/v1/jobs?active=true*', (route) =>
    route.fulfill({ json: { jobs: [{ ...job, client_request_id: original }] } }),
  )
  await page.reload()
  await expect(page.locator('.notice')).toContainText('2/9')
  expect(sends).toHaveLength(0)
})
test('khi chỉ POST trả 404, khóa tạo và cho phép kiểm tra lại', async ({ page }) => {
  await setup(page)
  await page.route('**/v1/jobs', (route) =>
    route.fulfill({ status: 404, json: { detail: 'Không tìm thấy' } }),
  )
  await page.locator('textarea').fill('Thử giọng')
  await generate(page).click()
  await expect(page.locator('.notice')).toContainText('chưa sẵn sàng')
  await expect(generate(page)).toBeDisabled()
})
test('xem cách đọc, tạo, tải lại, hoàn thành và hủy', async ({ page }) => {
  const { calls, sends, errors, complete } = await setup(page)
  await page.locator('textarea').fill('20')
  await page.getByLabel('Cách đọc và thông số').click()
  await page.getByText('Xem cách đọc').click()
  await expect(page.getByText('hai mươi')).toBeVisible()
  await page.keyboard.press('Escape')
  await generate(page).click()
  await expect(page.locator('.notice')).toContainText('2/9')
  await expect(generate(page)).toBeDisabled()
  await page.reload()
  await expect(page.locator('.notice')).toContainText('2/9')
  expect(sends).toHaveLength(1)
  expect(sends[0].overrides).toEqual({ engine: 'vieneu' })
  const historyCalls = calls.filter((p) => p === 'history').length
  complete()
  await expect(page.locator('.notice')).toContainText('Đã tạo bản đọc')
  await expect.poll(() => calls.filter((p) => p === 'history').length).toBeGreaterThan(historyCalls)
  await page.getByLabel('Phát bản vừa tạo').click()
  await expect(page.locator('footer small')).toHaveText('Bản tạo')
  await page.getByLabel('Lấy lại lời').first().click()
  await expect(page.locator('textarea')).toHaveValue(records[0].text!)
  await generate(page).click()
  await page.locator('.job').getByRole('button', { name: 'Tạm dừng' }).click()
  await expect(page.locator('.notice')).toContainText('Đã tạm dừng')
  await page.locator('.notice').getByRole('button', { name: 'Tiếp tục' }).click()
  await expect(page.locator('.notice')).toContainText('Đang tạo giọng')
  await page.locator('.job').getByRole('button', { name: 'Hủy' }).click()
  await expect(page.locator('.notice')).toContainText('Đã hủy')
  expect(sends[0].client_request_id).not.toBe(sends[1].client_request_id)
  expect(errors).toEqual([])
})
