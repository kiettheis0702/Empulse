import { test, expect } from '@playwright/test'
import { library } from './fixtures/videos'
import { wav } from './fixtures/library'

test('Lỗi từng bên, đổi bản khi phát, tắt cả hai khi rời trang', async ({ page }) => {
  const data = library()
  const [a, b, c] = data.items[0].versions
  const key = data.items[0].key
  let missing = true
  await page.route('**/v1/**', (r) => {
    const url = new URL(r.request().url()).pathname
    if (url === '/v1/videos-library') return r.fulfill({ json: data })
    if (url === '/v1/work/jobs') return r.fulfill({ json: [] })
    if (url === b.url && missing) return r.fulfill({ status: 404 })
    if (url === c.url) return r.fulfill({ body: 'bad', contentType: 'video/mp4' })
    if ([a.url, b.url].includes(url)) return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    return r.fulfill({ json: { jobs: [], items: [] } })
  })
  await page.goto('/studio/#/video?key=' + key)
  await page.getByRole('button', { name: 'So sánh', exact: true }).click()
  const right = page.getByLabel('Bản phải')
  await expect(page.locator('.duel-pair > div').nth(1)).toContainText('Không còn tệp')
  await right.selectOption(c.id)
  await expect(page.locator('.lost')).toHaveText('Không phát được bản này ở đây.')
  missing = false
  await right.selectOption(a.id)
  await page.getByLabel('Phát cả hai').click()
  const playing = () =>
    page.locator('.duel video').evaluateAll((els) => els.every((e) => !(e as HTMLVideoElement).paused))
  await expect.poll(playing).toBeTruthy()
  await right.selectOption(b.id)
  await expect.poll(playing).toBeTruthy()
  await page.getByRole('button', { name: 'Phải', exact: true }).click()
  await expect(page.locator('.duel video').last()).toHaveJSProperty('muted', false)
  const old = await page.locator('.duel video').elementHandles()
  await page.getByLabel('Về Kho video').click()
  await expect(page.locator('.viewer')).toBeVisible()
  for (const handle of old) expect(await handle.evaluate((v) => (v as HTMLVideoElement).paused)).toBeTruthy()
})
test('90 phút, kéo khung, khóa theo điểm đo, giữ chữ khi 409 và chỉ thử lại đoạn lỗi', async ({ page }) => {
  const clip = {
    id: 'clip-01',
    start: 3600,
    end: 3636,
    title: 'Bài giảng',
    selected: true,
    focus_x: 0.5,
    framing_mode: 'auto_focus',
    warnings: [],
    status: 'failed',
  }
  const data = {
    width: 1440,
    height: 1080,
    source: 'tep:1',
    duration: 5400,
    base: '1',
    title: 'Toán',
    clips: [clip, { ...clip, id: 'clip-02', status: 'ready' }],
    peaks: Array(21600).fill(0.3),
    sentences: Array.from({ length: 1500 }, (_, i) => ({ t0: i * 3.6, t1: i * 3.6 + 3, text: 'Câu ' + i })),
  }
  let conflict = false
  let ids: string[] = []
  await page.route('**/v1/**', (r) => {
    const req = r.request()
    const url = new URL(req.url()).pathname
    if (url === '/v1/work/jobs') return r.fulfill({ json: [] })
    if (url.endsWith('/export')) {
      ids = req.postDataJSON().ids
      return r.fulfill({ json: { owner: 'shorts:1', kind: 'shorts-export' } })
    }
    if (url.endsWith('/focus')) return r.fulfill({ json: { focus: [{ time: 3600, x: 0.33 }] } })
    if (url === '/v1/edit/shorts/1') {
      if (req.method() === 'PATCH') {
        if (conflict) return r.fulfill({ status: 409, json: {} })
        Object.assign(clip, req.postDataJSON().patches[0])
      }
      return r.fulfill({ json: data })
    }
    return r.fulfill({ json: { items: [], jobs: [] } })
  })
  await page.goto('/studio/#/bien-tap?shorts=1')
  await expect(page.locator('.said button')).toHaveCount(14)
  const box = page.locator('.crop')
  await expect(box).toHaveAttribute('aria-valuenow', '33')
  await box.press('ArrowRight')
  await expect(box).toHaveAttribute('aria-valuenow', '33')
  const size = await box.boundingBox()
  expect(size!.width / size!.height).toBeCloseTo(9 / 16, 2)
  await page.getByText('Xuất lỗi · Thử lại').click()
  await expect.poll(() => ids).toEqual(['clip-01'])
  await page.getByRole('combobox', { name: 'Lấy hình' }).selectOption('manual_focus')
  await box.press('ArrowRight')
  await expect(box).toHaveAttribute('aria-valuenow', '51')
  const r = await box.boundingBox()
  await page.mouse.move(r!.x + 10, r!.y + 10)
  await page.mouse.down()
  await page.mouse.move(r!.x + 80, r!.y + 10, { steps: 20 })
  await page.mouse.up()
  expect(Number(await box.getAttribute('aria-valuenow'))).toBeGreaterThan(51)
  await page.locator('.cutter').evaluate((el) => (el.scrollTop = el.scrollHeight))
  await expect(page.locator('.said button').last()).toBeInViewport()
  conflict = true
  await page.getByLabel('Tên đoạn').fill('Giữ chữ')
  await expect(page.getByText('AI vừa sửa phiên này.')).toBeVisible()
  await expect(page.getByLabel('Tên đoạn')).toHaveValue('Giữ chữ')
})

test('So sánh MP4 24 và 30 fps sau một phút, bản ngắn dừng ở khung cuối', async ({ page }, info) => {
  test.skip(
    process.env.STUDIO_LONG_MEDIA !== '1',
    'STUDIO_LONG_MEDIA=1 chạy với FFmpeg và Chromium hỗ trợ H.264',
  )
  test.setTimeout(95000)
  const { execFileSync } = await import('node:child_process')
  const { readFileSync } = await import('node:fs')
  const data = library()
  const [a, b] = data.items[0].versions
  const files = new Map<string, string>()
  for (const [v, fps, duration] of [
    [a, 24, 62],
    [b, 30, 65],
  ] as const) {
    const file = info.outputPath(fps + '.mp4')
    v.duration = duration
    files.set(v.url, file)
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-nostdin',
      '-f',
      'lavfi',
      '-i',
      'testsrc2=size=160x90:rate=' + fps + ':duration=' + duration,
      '-f',
      'lavfi',
      '-i',
      'sine=duration=' + duration,
      '-threads',
      '2',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-movflags',
      'faststart',
      '-c:a',
      'aac',
      file,
    ])
  }
  await page.route('**/v1/**', (r) => {
    const url = new URL(r.request().url()).pathname
    if (url === '/v1/videos-library') return r.fulfill({ json: data })
    if (url === '/v1/work/jobs') return r.fulfill({ json: [] })
    if (files.has(url)) {
      const file = readFileSync(files.get(url)!)
      const offset = Number(
        r
          .request()
          .headers()
          .range?.match(/^bytes=(\d+)/)?.[1] ?? 0,
      )
      return r.fulfill({
        status: 206,
        headers: {
          'accept-ranges': 'bytes',
          'content-range': 'bytes ' + offset + '-' + (file.length - 1) + '/' + file.length,
        },
        body: file.subarray(offset),
        contentType: 'video/mp4',
      })
    }
    return r.fulfill({ json: { jobs: [], items: [] } })
  })
  await page.goto('/studio/#/video?key=' + data.items[0].key + '&so=1')
  await page.getByLabel('Phát cả hai').click()
  const videos = page.locator('.duel video')
  const times = () => videos.evaluateAll((els) => els.map((el) => (el as HTMLVideoElement).currentTime))
  await expect
    .poll(async () => (await times())[1], { timeout: 75000, intervals: [200] })
    .toBeGreaterThanOrEqual(60)
  const [x, y] = await times()
  console.log('24/30 fps', x, y, 's, lệch', Math.abs(x - y) * 1000, 'ms')
  expect(Math.abs(x - y)).toBeLessThan(0.08)
  await expect.poll(async () => (await times())[1]).toBeGreaterThan(62.5)
  await expect(videos.first()).toHaveJSProperty('paused', true)
  expect((await times())[0]).toBeCloseTo(62, 1)
})
