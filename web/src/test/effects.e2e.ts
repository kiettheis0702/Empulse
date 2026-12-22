import { expectConnectionNotice } from './connection'
import { test, expect } from '@playwright/test'
import { records, wav, job } from './fixtures/library'

test('hậu kỳ từ lịch sử, nghe cùng độ lớn, xác nhận sắc thái và hoàn tác', async ({ page }, info) => {
  const sends: { kind: string; confirmed?: boolean }[] = []
  const controls = {
    gain: ['Âm lượng', { db: ['Mức chỉnh', -24, 18, 0.5, 3, 'dB'] }],
    limiter: ['Giới hạn đỉnh', { db: ['Trần', -12, 0, 0.1, -1, 'dB'] }],
  }
  const chains: { chain_id: string; steps: { type: string; params: { db: number } }[] }[] = []
  const text = 'Má bảo mãi, mạ đã về.'
  const stats = { f0_mean_hz: 166, f0_range_st: 4, energy_db: -23, syl_per_sec: 4 }
  const heard: string[] = []
  await page.route('**/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname.slice(4)
    const json = (json: unknown) => route.fulfill({ json })
    const post = route.request().method() === 'POST'
    if (path === 'history')
      return json({
        items: [
          {
            ...records[0],
            job_label: 'Bài đọc',
            voice_id: null,
            voice_name: null,
            // As in the API, the preview is a prefix of the full text.
            text: '<vi>' + text + '</vi>',
            text_preview: '<vi>' + text + '</vi>',
          },
        ],
        next_cursor: null,
      })
    if (path === 'effects' && !post) return json({ controls, chains })
    if (path === 'effects') {
      chains.push({ ...route.request().postDataJSON(), chain_id: 'preset' })
      return json(chains[0])
    }
    if (path === 'effects/take-0') return json({ result: null })
    if (path.endsWith('/prosody'))
      return json({
        lines: [
          {
            index: 0,
            text,
            style: 'energetic',
            version: 'ver',
            reason: 'Nhấn rõ hơn',
            current: stats,
            reference: { ...stats, energy_db: -16 },
          },
        ],
      })
    if (path.includes('/listen/')) {
      heard.push(path)
      return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    }
    if (path === 'jobs' && !post) return json({ jobs: [] })
    if (path === 'jobs') {
      sends.push(route.request().postDataJSON())
      return json({ ...job, job_id: 'j' + sends.length })
    }
    if (path.startsWith('jobs/')) {
      const fx = path === 'jobs/j1'
      return json({
        ...job,
        state: 'done',
        result: {
          history_id: fx ? 'render' : 'line',
          index: 0,
          comparison: { assets: fx ? ['dry', 'wet'] : ['old', 'new'], lufs: [-19, -19.1] },
          ...(fx
            ? {
                name: 'Giọng ấm',
                take: {
                  assets: { wav: 'final' },
                  qa: { voice_over_music_db: 4, audio_flags: [{ detail: 'Nhạc lớn', start_sec: 1 }] },
                },
              }
            : {}),
        },
      })
    }
    return route.abort()
  })
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/studio/#/hieu-ung')
  await expect(page.locator('#fx-source')).toHaveAttribute('title', new RegExp('^' + text + ' .* · Bài đọc$'))
  await expect(page.locator('#fx-source option:checked')).toHaveText(new RegExp('^' + text + ' · '))
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click({ timeout: 4000 })
  await expect(page.getByRole('link', { name: 'Hiệu ứng' })).toHaveAttribute('aria-current', 'page')
  await page.getByLabel('Tên bộ hiệu ứng').fill('Giọng ấm')
  await click('Thêm bước')
  await page.getByLabel('Mức chỉnh bước 1').press('ArrowRight')
  await page.getByLabel('Hiệu ứng cần thêm').selectOption('limiter')
  await click('Thêm bước')
  await click('Đưa bước 2 lên')
  await click('Thêm bước')
  await click('Xóa bước 3')
  await click('Lưu bộ')
  await click('Áp lên bản gốc')
  await expect(page.getByText(/Nhạc lớn/)).toBeVisible()
  expect(chains[0].steps).toEqual([
    { type: 'limiter', params: { db: -1 } },
    { type: 'gain', params: { db: 3.5 } },
  ])
  await click('A · Tắt hiệu ứng')
  await expect.poll(() => heard).toContain('effects/render/listen/dry')
  await click('B · Bật hiệu ứng')
  await expect.poll(() => heard).toContain('effects/render/listen/wet')
  await click('Phân tích bản gốc')
  await expect(page.getByText('Nhấn rõ hơn')).toBeVisible()
  await page.screenshot({ path: info.outputPath('effects.png') })
  page.once('dialog', (d) => d.dismiss())
  await click('Tạo lại · Sôi nổi')
  expect(sends.map((s) => s.kind)).toEqual(['effects'])
  page.once('dialog', (d) => d.accept())
  await click('Tạo lại · Sôi nổi')
  await click('Chọn câu mới')
  await expect.poll(() => heard).toContain('effects/line/listen/new')
  await click('Hoàn tác')
  await expect.poll(() => heard).toContain('effects/line/listen/old')
  expect(sends.map((s) => s.kind)).toEqual(['effects', 'prosody'])
  expect(sends[1]).toMatchObject({ confirmed: true, index: 0, version: 'ver', style: 'energetic' })
  await click('Chế độ sáng')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [
    [375, 812],
    [812, 375],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    expect(
      await page.locator('main').evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1)
  }
})

test('Hiệu ứng chia bốn vùng và dẫn tới tạo giọng khi chưa có WAV', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({
      json: { jobs: [], items: [], next_cursor: null, controls: { gain: ['Âm lượng', {}] }, chains: [] },
    }),
  )
  await page.goto('/studio/#/hieu-ung')
  await expect(page.locator('section.surface')).toHaveCount(4)
  await expect(page.locator('.btn-primary')).toHaveText('Áp lên bản gốc')
  await expect(page.locator('.btn-primary')).toBeDisabled()
  await expect(page.locator('main').getByRole('link', { name: 'Tạo giọng' })).toHaveAttribute('href', '#/tao-giong')
})

test('Hiệu ứng có thao tác thử lại khi máy chủ lỗi', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Không tải được dữ liệu.' } }),
  )
  await page.goto('/studio/#/hieu-ung')
  await expectConnectionNotice(page)
})

test('UP-004 effects title keeps the whole script beyond the preview', async ({ page }) => {
  const full = 'Mẹ số một kể chuyện cho các con nghe. '.repeat(8) + 'Câu cuối cùng còn nguyên.'
  const item = { ...records[0], voice_name: 'Quốc Huy Pro', text: full, text_preview: full.slice(0, 180) }
  await page.route('**/v1/**', (r) =>
    r.fulfill({ json: { jobs: [], items: [item], next_cursor: null, chains: [], controls: {}, result: null } }),
  )
  await page.goto('/studio/#/hieu-ung')
  await expect(page.locator('#fx-source option:checked')).toHaveAttribute('title', /Câu cuối cùng còn nguyên\./)
  await expect(page.locator('#fx-source')).toHaveAttribute('title', /Câu cuối cùng còn nguyên\./)
})

test('UP-004 effects options lead with voice, short excerpt and time', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  const item = {
    ...records[0],
    voice_name: 'VieNeu · Hải Đăng (Nam)',
    job_label: 'speak-123456',
    text_preview: '<vi>Xin chào</vi> '.repeat(12),
  }
  await page.route('**/v1/**', (r) =>
    r.fulfill({ json: { jobs: [], items: [item], next_cursor: 'more', chains: [], controls: {}, result: null } }),
  )
  await page.goto('/studio/#/hieu-ung')
  const option = page.locator('#fx-source option:checked')
  await expect(option).toHaveText(/^Hải Đăng · Xin chào.{1,45}… · .*\d\d:\d\d/)
  await expect(option).toHaveAttribute('title', /VieNeu · Hải Đăng .*speak-123456/)
  expect(await page.locator('#fx-source').evaluate((el) => el.clientWidth)).toBeGreaterThan(200)
})
