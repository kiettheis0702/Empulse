import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { job, records, voices, wav } from './fixtures/library'

async function setup(page: Page) {
  const jobs: string[] = []
  const assets: string[] = []
  const comparisons: string[][] = []
  const sends: unknown[] = []
  let blind = true
  let choice: unknown = null
  await page.addInitScript(() => {
    const connect = GainNode.prototype.connect
    GainNode.prototype.connect = function (this: GainNode, ...args: unknown[]) {
      document.documentElement.dataset.gain = String(this.gain.value)
      return Reflect.apply(connect, this, args)
    } as typeof connect
  })
  await page.route('**/v1/**', async (route) => {
    const req = route.request()
    const path = new URL(req.url()).pathname.slice(4)
    const json = (obj: unknown) => route.fulfill({ json: obj })
    if (path === 'library/voices') return json({ voices })
    if (path.endsWith('/config'))
      return json({ engine: 'vieneu', style_preset: 'studio', pause_scale: 1, tempo: 1 })
    if (path === 'history') return json({ items: records, total: records.length, next_cursor: null })
    if (path === 'jobs') {
      jobs.push(req.method())
      if (req.method() === 'GET') return json({ jobs: [] })
      const request = req.postDataJSON()
      sends.push(request)
      return json({
        ...job,
        client_request_id: request.client_request_id,
        state: 'done',
        result: { history_id: 'take-1' },
      })
    }
    if (path.startsWith('assets/')) {
      assets.push(path)
      return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    }
    if (path === 'compare') {
      const body = req.postDataJSON()
      if (body.voices) return json({ needs_creation: true, history_ids: ['take-0', null] })
      comparisons.push(body.history_ids)
    }
    if (path.endsWith('/visibility')) blind = req.postDataJSON().blind
    if (path.endsWith('/choice')) choice = req.postDataJSON()
    if (path.startsWith('compare'))
      return json({
        session_id: 'session1',
        blind,
        choice,
        scope: null,
        items: ['A', 'B'].map((label, i) => ({
          label,
          voice_name: blind ? null : voices[1 - i].display_name,
          asset_id: 'take' + (1 - i),
          gain_db: i ? 0 : -6,
          lufs: i ? -22 : -16,
          duration_sec: 16,
        })),
      })
    return route.fulfill({ status: 404, json: { detail: 'Không tìm thấy' } })
  })
  await page.goto('/studio/')
  await expect(page.locator('.record').first()).toBeVisible()
  await expect.poll(() => jobs.length).toBe(1)
  return { jobs, assets, comparisons, sends }
}

test('So A/B từ lịch sử giữ vị trí, mức nghe và ánh xạ, không gọi hàng đợi', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const { jobs, assets, comparisons, sends } = await setup(page)
  jobs.length = 0
  await page.locator('.record').first().hover()
  await page.getByLabel('So A/B · Hải Đăng').check()
  await page.getByLabel('So A/B · Mai Phương').check()
  await page.getByRole('button', { name: 'So A/B (2/2)' }).click()
  await expect(page.getByText('Hiện tên giọng')).toBeVisible()
  expect(comparisons).toEqual([['take-0', 'take-1']])
  await expect(page.getByText('Mai Phương')).toHaveCount(0)
  await page.keyboard.press('a')
  await expect(page.getByLabel('Tạm dừng bản A')).toBeVisible()
  expect(assets.at(-1)).toBe('assets/take1')
  expect(Number(await page.locator('html').getAttribute('data-gain'))).toBeCloseTo(10 ** (-6 / 20), 5)
  await page.keyboard.press('Space')
  await expect(page.getByLabel('Phát bản A')).toBeVisible()
  await page.getByLabel('Vị trí phát').fill('5')
  await page.keyboard.press('b')
  await expect(page.getByLabel('Tạm dừng bản B')).toBeVisible()
  await expect(page.locator('.clock')).toContainText('0:05')
  await expect(page.locator('audio')).toHaveCount(1)
  expect(await page.locator('audio').evaluate((e) => (e as HTMLAudioElement).playbackRate)).toBe(1)
  expect(assets.at(-1)).toBe('assets/take0')
  await expect(page.locator('html')).toHaveAttribute('data-gain', '1')
  expect(jobs).toEqual([])
  await page.getByText('Chọn bản B').click()
  await page.getByLabel('Lý do chọn').fill('Rõ dấu hơn')
  await page.getByText('Lưu lựa chọn').click()
  await expect(page.getByText('Đã lưu bản B.')).toBeVisible()
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 768 })
    await expect(page.locator('main')).toBeVisible()
    expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
    await page.screenshot({ path: join(tmpdir(), 'b2-' + width + '.png') })
  }
  await page.reload()
  await expect(page.getByText('Đã lưu bản B.')).toBeVisible()
  await expect(page.getByText('Mai Phương')).toHaveCount(0)
  await page.getByText('Hiện tên giọng').click()
  await expect(page.locator('article').first()).toContainText('Mai Phương')
  await page.getByLabel('Phát bản A').click()
  await expect(page.getByLabel('Tạm dừng bản A')).toBeVisible()
  expect(assets.at(-1)).toBe('assets/take1')
  await page.getByText('Ẩn tên giọng').click()
  await expect(page.getByText('Mai Phương')).toHaveCount(0)
  expect(sends).toEqual([])
})

test('So A/B từ ô soạn chỉ tạo bản thiếu sau xác nhận', async ({ page }) => {
  const { sends, comparisons } = await setup(page)
  await page.getByLabel('Lời đọc').fill('Chào bạn')
  await page.locator('.composer').getByRole('button', { name: 'So A/B' }).click()
  await page.getByLabel('So với').selectOption('test-voice-0')
  await page.getByText('Tìm bản có sẵn').click()
  const confirm = page.getByRole('button', { name: 'Xác nhận tạo 1 bản' })
  await expect(confirm).toBeEnabled()
  expect(sends).toEqual([])
  await confirm.click()
  await expect(page.getByText('Hiện tên giọng')).toBeVisible()
  expect(sends).toEqual([expect.objectContaining({ kind: 'speak', voice: 'test-voice-0', text: 'Chào bạn' })])
  expect(comparisons).toEqual([['take-0', 'take-1']])
})

test('comparison offers a route to the composer and one primary choice action in session', async ({
  page,
}) => {
  await setup(page)
  await page.goto('/studio/#/so-ab')
  const main = page.getByRole('main')
  await expect(main.locator('section.surface .btn-primary')).toHaveAttribute('href', '#/tao-giong')
  await main.getByRole('link', { name: 'Về Tạo giọng' }).click()
  await expect(page.getByLabel('Lời đọc')).toBeVisible()
  await page.goto('/studio/#/so-ab?session=session1')
  await expect(main.locator('article.surface')).toHaveCount(2)
  await expect(main.locator('.btn-primary')).toHaveText('Lưu lựa chọn')
  await main.getByRole('button', { name: 'Chọn bản B' }).click()
  await expect(main.locator('article[data-selected=true]')).toHaveAccessibleName('Bản B')
})
test('comparison offers recovery when the server is down', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ status: 500, json: { detail: 'Không thể kết nối.' } }))
  await page.goto('/studio/#/so-ab')
  const main = page.getByRole('main')
  await expect(main.getByRole('alert')).toContainText('Không thể kết nối.')
  await expect(main.getByRole('button', { name: 'Thử lại' })).toBeVisible()
})
