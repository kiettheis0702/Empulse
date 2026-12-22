import { expectConnectionNotice } from './connection'
import { test, expect, type Locator } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { voices, wav } from './fixtures/library'
import { tokenColor } from './tokenColor'

test('Lồng tiếng xác nhận kế hoạch, nghe đúng mốc và lưu quyết định', async ({ page }, info) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const film = info.outputPath('film.webm')
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=c=blue:s=160x120:r=10:d=12',
      '-threads',
      '1',
      '-c:v',
      'libvpx',
      film,
    ],
    { windowsHide: true },
  )
  const media = readFileSync(film)
  const text = 'Mười bốn nhân hai.'
  const cue = {
    cue_id: 'c1',
    script: text,
    actual: [5.125, 6],
    natural_sec: 1.2,
    fitted_sec: 0.96,
    actual_sec: 0.875,
    overrun_ms: 125,
    tempo_used: 1.25,
    flags: ['Nghe lại phép nhân'],
    voice_asr: text,
    mix_asr: 'Bốn mươi chia hai.',
    voice_asset_id: 'voice',
    choice: null,
  }
  const report = {
    assets: { wav: 'voice', mp4: 'film' },
    history_id: 'h1',
    revision: 'v1',
    cues: [cue],
    export_ok: true,
    clipped_cues: ['c1'],
  }
  const posts: unknown[] = []
  await page.route('**/v1/**', (route) => {
    const req = route.request()
    const path = new URL(req.url()).pathname.slice(4)
    const json = (data: unknown) => route.fulfill({ json: data })
    if (path === 'library/voices') return json({ voices })
    if (path === 'uploads') return json({ upload_id: 'file' })
    if (path === 'dub/audit')
      return json({
        ok: true,
        plan_id: 'p1',
        warnings: [],
        errors: [],
        plan: [
          {
            cue_id: 'c1',
            start: 5.125,
            end: 6,
            text,
            available_sec: 0.845,
            action: 'shorten',
            cache_action: 'resynth',
            measured_sec: 1.2,
            reason: 'Không vừa mốc.',
          },
        ],
      })
    if (path === 'jobs') {
      if (req.method() === 'GET') return json({ jobs: [] })
      const body = req.postDataJSON()
      posts.push(body)
      return json({
        ...body,
        job_id: 'j1',
        state: 'done',
        request: body,
        progress: { done: 1, total: 1 },
        result: { history_id: 'h1' },
      })
    }
    if (path === 'history') return json({ items: [] })
    if (path === 'history/h1') return json({ history_id: 'h1' })
    if (path === 'dub/h1/report') return json(report)
    if (path === 'dub/h1/decisions') {
      cue.choice = req.postDataJSON()
      return json(cue.choice)
    }
    if (path === 'assets/voice') return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (path === 'assets/film') {
      const start = Number(req.headers().range?.match(/\d+/)?.[0] || 0)
      return route.fulfill({
        status: 206,
        body: media.subarray(start),
        contentType: 'video/webm',
        headers: {
          'accept-ranges': 'bytes',
          'content-range': 'bytes ' + start + '-' + (media.length - 1) + '/' + media.length,
        },
      })
    }
    return route.fulfill({ status: 404 })
  })
  await page.goto('/studio/#/tao-giong')
  await page.getByRole('link', { name: 'Lồng tiếng', exact: true }).click()
  await page
    .getByLabel('Bảng mốc JSON')
    .setInputFiles({ name: 'one.srt', mimeType: 'text/plain', buffer: Buffer.from(text) })
  await page.getByLabel('Phim MP4').setInputFiles({ name: 'film.mp4', mimeType: 'video/mp4', buffer: media })
  await page.locator('main').getByLabel('Giọng đọc').selectOption(voices[0].voice_id)
  await page.getByRole('button', { name: 'Kiểm tra mốc' }).click()
  await expect(page.getByText('Không vừa mốc.')).toBeVisible()
  const start = page.getByRole('button', { name: 'Bắt đầu lồng tiếng' })
  await expect(start).toBeDisabled()
  expect(posts).toHaveLength(0)
  await page.getByLabel('Tôi xác nhận').check()
  await page.screenshot({ path: info.outputPath('plan.png') })
  await start.click()
  await expect(page.getByText(/Bản nháp bị tràn/)).toBeVisible()
  await expect(page.getByRole('button', { name: /Lời đọc vượt mốc kết thúc 125 ms/ })).toBeVisible()
  expect(posts).toEqual([expect.objectContaining({ kind: 'dub', plan_id: 'p1', confirmed_cues: ['c1'] })])
  await expect(page.getByText(/^Đạt$/)).toHaveCount(0)
  async function checkPosition(element: Locator) {
    await expect
      .poll(() =>
        element.evaluate((e) => {
          const media = e as HTMLMediaElement
          if (media.paused || media.readyState < 2 || media.currentTime <= 0) return false
          media.pause()
          return Math.abs(media.currentTime - 5.125) < 0.7
        }),
      )
      .toBe(true)
  }
  await page.getByRole('button', { name: /Nghe lại phép nhân/ }).click()
  await Promise.all([checkPosition(page.locator('audio')), checkPosition(page.locator('video'))])
  await expect(page.locator('video')).toHaveJSProperty('muted', true)
  await page.getByRole('button', { name: 'Phim', exact: true }).click()
  await checkPosition(page.locator('video'))
  await expect(page.locator('video')).toHaveJSProperty('muted', false)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByLabel('Quyết định c1').selectOption('asr_wrong')
  await page.getByLabel('Ghi chú c1').fill('Máy nhầm')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText('Đã lưu')).toBeVisible()
  await page.screenshot({ path: info.outputPath('report.png') })
  // A late ending in a silent gap must remain visible even without clipping or ASR flags.
  report.clipped_cues = []
  cue.flags = []
  await page.reload()
  await expect(page.getByLabel('Quyết định c1')).toHaveValue('asr_wrong')
  await expect(page.getByLabel('Ghi chú c1')).toHaveValue('Máy nhầm')
  await page.getByRole('button', { name: 'Chế độ sáng' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => !document.documentElement.classList.contains('dark'))
  await page.getByLabel(/Chỉ hiện cảnh báo/).check()
  const late = page.getByRole('button', { name: /Lời đọc vượt mốc kết thúc 125 ms/ })
  await late.scrollIntoViewIfNeeded()
  await expect(late).toBeInViewport()
  await expect(page.getByText(/Bản nháp bị tràn/)).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('mobile.png'), animations: 'disabled' })
  expect(await page.locator('main').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1)
  expect(posts).toHaveLength(1)
})

test('dub groups files and recent reports and guides missing input', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ json: { voices, items: [], jobs: [] } }))
  await page.goto('/studio/#/long-tieng')
  const sections = page.locator('main section.surface')
  await expect(sections).toHaveCount(2)
  const primary = sections.locator('.btn-primary')
  await expect(primary).toHaveText('Kiểm tra mốc')
  await expect(sections.last().getByRole('button', { name: 'Chọn tệp' })).toBeVisible()
  await primary.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Bảng mốc JSON')).toBeFocused()
  await expect(sections.first().getByRole('status')).toContainText('Hãy chọn bảng mốc')
  await page
    .getByLabel('Bảng mốc JSON')
    .setInputFiles({ name: 'a.srt', mimeType: 'text/plain', buffer: Buffer.from('test') })
  await primary.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('main').getByLabel('Giọng đọc')).toBeFocused()
})
test('UP-009 disabled file pickers stop reacting to hover', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ json: { voices, items: [], jobs: [] } }))
  await page.goto('/studio/#/long-tieng')
  const picker = page.locator('.field.file-picker').first()
  await expect(picker).toBeVisible()
  // The fieldset is disabled while a check runs; set it directly to pin the styling.
  await page.locator('fieldset').first().evaluate((el) => ((el as HTMLFieldSetElement).disabled = true))
  await page.mouse.move(0, 0)
  const border = await tokenColor(page, '--border')
  await expect(picker).toHaveCSS('border-top-color', border)
  await picker.hover({ force: true })
  await expect(picker).toHaveCSS('border-top-color', border)
  await expect(picker.locator('svg')).toHaveCSS('color', await tokenColor(page, '--faint'))
  await expect(picker.locator('input[type=file]')).toHaveCSS('cursor', 'not-allowed')
})
test('dubbing offers recovery when the server is down', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ status: 500, json: { detail: 'Không thể kết nối.' } }))
  await page.goto('/studio/#/long-tieng')
  await expectConnectionNotice(page)
})

test('recent dubs omit empty voice metadata and script tags', async ({ page }) => {
  const items = [
    {
      history_id: 'h1',
      created_at: '2026-12-01T16:20:25Z',
      voice_name: ' ',
      voice_id: null,
      text_preview: 'Câu <en>one</en>',
    },
  ]
  await page.route('**/v1/**', (r) => r.fulfill({ json: { voices, items, jobs: [] } }))
  await page.goto('/studio/#/long-tieng')
  const row = page.locator('.dub-record')
  await expect(row.locator('[title]')).toHaveAttribute('title', 'Câu one')
  await expect(row.locator('small')).toHaveText(/^[^·]+$/)
})
