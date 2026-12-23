import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { library, mockRoot } from './fixtures/videos'
import { voices, wav } from './fixtures/library'

async function setup(page: Page, state = '') {
  const data = library(state)
  const calls: string[] = []
  const missing = new Set<string>()
  const rows: { id: string; title: string; engine: string; mode: string }[] = []
  await page.addInitScript(() => {
    Object.assign(window, {
      EventSource: class {
        close() {}
      },
    })
  })
  await page.route('**/v1/**', (r) => {
    const req = r.request()
    const { pathname, search } = new URL(req.url())
    const path = pathname.slice(4)
    calls.push(req.method() + ' ' + pathname + search)
    const json = (body: unknown) => r.fulfill({ json: body })
    if (path === 'videos-library' || path === 'videos-library/refresh') return json(data)
    if (path.startsWith('videos-library/media/')) {
      const id = path.split('/')[2]
      if (path.endsWith('/reveal')) return json({ ok: true })
      if (path.endsWith('/srt'))
        return r.fulfill({
          body: '1\r\n00:00:01,000 --> 00:00:05,100\r\nXin chào\r\n',
          contentType: 'application/x-subrip',
        })
      if (path.endsWith('/poster'))
        return r.fulfill({
          path: resolve(mockRoot, 'posters', Buffer.from(id, 'hex').toString().replace(/-\d+$/, '') + '.jpg'),
        })
      if (missing.has(id)) return r.fulfill({ status: 404 })
      return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    }
    if (path === 'studio-chat/conversations') {
      if (req.method() === 'GET') return json(rows)
      const row = { id: String(rows.length + 1), title: 'Trò chuyện mới', ...req.postDataJSON() }
      rows.unshift(row)
      return json(row)
    }
    if (path === 'settings')
      return json({
        ports: { ui: 8010, serve: 8010, studio: 8010 },
        saved_ui: 'next',
        service: 'online',
        data_root: 'test',
      })
    if (path === 'library/voices') return json({ voices })
    if (path.startsWith('assets/')) return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (path.endsWith('/config'))
      return json({ engine: 'vieneu', pause_scale: 0.45, style_preset: 'studio', tempo: 1 })
    return json({
      jobs: [],
      history_ids: [],
      projects: [],
      items: [],
      total: 0,
      installed: true,
      signed_in: true,
      models: [],
    })
  })
  return { data, calls, missing }
}

test('Tìm, lọc và tải lại kho 200 video, khôi phục tiêu điểm', async ({ page }) => {
  const { data } = await setup(page)
  const first = data.items[0]
  while (data.items.length < 200)
    data.items.push({
      ...first,
      key: 'clone-' + data.items.length,
      title: 'Bản khác',
      versions: [],
      status: 'todo',
    })
  await page.goto('/studio/#/video')
  await expect(page.locator('.video-card')).toHaveCount(200)
  await expect(page.locator('.video-card img').first()).toHaveAttribute('loading', 'lazy')
  await page.locator('.video-card').last().scrollIntoViewIfNeeded()
  await page.getByLabel('Tìm video').fill('BAU TROI')
  await page.locator('#channel').selectOption(first.channel)
  await page.locator('#sort').selectOption('name')
  await page.locator('[data-status=done]').click()
  await page.reload()
  await expect(page.locator('[data-status=""] span')).toHaveText('200')
  await expect(page.locator('#sort')).toHaveValue('name')
  await expect(page.locator('#channel')).toHaveValue(first.channel)
  const card = page.locator('.video-card')
  await expect(card).toHaveCount(1)
  await card.click()
  await expect(page.locator('.viewer')).toHaveCSS('width', '416px')
  await page.keyboard.press('Escape')
  await expect(card).toBeFocused()
  await page.locator('#video-search').fill('THU-BAU')
  await expect(card).toHaveCount(1)
  await page.locator('#video-search').fill('zzzz')
  await page.getByText('Xóa bộ lọc').click()
  await expect(card).toHaveCount(200)
})

test('Phụ đề, tải và mở đúng bản, tệp mất không khóa bản khác', async ({ page }) => {
  const { calls, missing, data } = await setup(page)
  const [first, trial, third] = data.items[0].versions
  missing.add(trial.id)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect
    .poll(() => page.locator('video').evaluate((v) => (v as HTMLVideoElement).textTracks[0]?.cues?.length))
    .toBe(1)
  await page.getByLabel('Phụ đề', { exact: true }).click()
  await expect
    .poll(() => page.locator('video').evaluate((v) => (v as HTMLVideoElement).textTracks[0].mode))
    .toBe('disabled')
  // Browser-managed downloads bypass page.route. Capture targets without leaving the fixture.
  await page.evaluate(() => {
    HTMLAnchorElement.prototype.click = function () {
      sessionStorage.setItem('download', this.getAttribute('href')!)
    }
  })
  const download = () => page.evaluate(() => sessionStorage.getItem('download'))
  await page.getByText('Tải SRT').click()
  await expect.poll(download).toBe(first.srt)
  await page.locator('.versions summary').click()
  await page.locator('[data-version="1"]').click()
  await expect(page.locator('.viewer-missing')).toContainText('Không còn tệp')
  await expect(page.getByText('Tải MP4')).toBeDisabled()
  await page.locator('[data-version="2"]').click()
  await expect(page.locator('video')).toHaveAttribute('src', third.url)
  await expect(page.getByText('Tải SRT')).toBeDisabled()
  await page.getByText('Mở thư mục').click()
  await page.getByText('Tải MP4').click()
  await expect.poll(() => calls).toContain('POST ' + third.url + '/reveal')
  await expect.poll(download).toBe(third.url + '?download=1')
  missing.add(third.id)
  await page.getByText('Tải MP4').click()
  await expect(page.locator('.viewer-missing')).toBeVisible()
  await dialog.getByLabel('Đóng', { exact: true }).click()
  await expect(page.locator('.video-card').first()).toBeFocused()
  await expect(page.locator('.video-card').first()).toHaveAttribute('data-missing', 'false')
})

test('Bản không phát được vẫn tải được, lỗi thao tác hiện ngay trong trang', async ({ page }) => {
  const { data } = await setup(page)
  const [first] = data.items[0].versions
  page.on('dialog', () => {
    throw new Error('Không dùng hộp thoại của trình duyệt')
  })
  await page.route('**' + first.url, (r) => r.fulfill({ body: 'hỏng', contentType: 'video/mp4' }))
  await page.route('**/reveal', (r) =>
    r.fulfill({ status: 503, json: { detail: 'Không mở được File Explorer.' } }),
  )
  await page.route('**/studio-chat/conversations', (r) =>
    r.request().method() === 'POST'
      ? r.fulfill({ status: 503, json: { detail: 'Chưa tạo được hội thoại.' } })
      : r.fallback(),
  )
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const viewer = page.locator('.viewer')
  await expect(viewer.locator('.viewer-missing')).toContainText('Không phát được bản này')
  await expect(page.locator('.video-card').first()).toHaveAttribute('data-missing', 'false')
  await expect(viewer.getByText('Tải MP4')).toBeEnabled()
  await viewer.getByText('Mở thư mục').click()
  await expect(viewer.locator('p[role=alert]')).toHaveText('Không mở được File Explorer.')
  await viewer.getByText('Chat để sửa').click()
  await expect(viewer.locator('p[role=alert]')).toHaveText('Chưa tạo được hội thoại.')
  await page.getByText('Video mới', { exact: true }).click()
  await expect(page).toHaveURL('/studio/#/dung-moi')
})

test('Đổi cỡ cửa sổ và đổi bản giữ nguyên lúc phát, tiếng và phụ đề', async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width: 1100, height: 800 })
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const state = () =>
    page.locator('video').evaluate((v) => {
      const film = v as HTMLVideoElement
      return { muted: film.muted, paused: film.paused, caption: film.textTracks[0]?.mode }
    })
  await expect(page.getByLabel('Phụ đề', { exact: true })).toBeEnabled()
  await page.getByLabel('Phụ đề', { exact: true }).click()
  await page.getByLabel('Tắt tiếng').click()
  await page.locator('.big-play').click()
  await page.locator('video').evaluate((v) => v.setAttribute('data-same', 'yes'))
  for (const width of [1099, 1100]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator('.viewer')).toHaveCSS('position', width < 1100 ? 'fixed' : 'static')
    await expect(page.locator('video')).toHaveAttribute('data-same', 'yes')
    expect(await state()).toEqual({ muted: true, paused: false, caption: 'disabled' })
  }
  await page.locator('.versions summary').click()
  await page.locator('[data-version="1"]').click()
  await expect(page.getByLabel('Bật tiếng')).toBeVisible()
  await page.locator('[data-version="0"]').click()
  await expect(page.locator('track')).toHaveCount(1)
  await page.locator('.big-play').click()
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 0.1)
  await expect(page.getByLabel('Phụ đề', { exact: true })).toHaveAttribute('aria-pressed', 'false')
  expect(await state()).toEqual({ muted: true, paused: false, caption: 'disabled' })
  await page.getByLabel('Phụ đề', { exact: true }).click()
  expect((await state()).caption).toBe('showing')
})

test('Toàn màn hình qua mốc hẹp không bị khung xem che', async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width: 1350, height: 800 })
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const modal = () => page.locator('.viewer').evaluate((e) => e.matches(':modal'))
  await page.getByLabel('Toàn màn hình').click()
  await page.waitForFunction(() => !!document.fullscreenElement)
  // Playwright cannot resize a full-screen window, so change the page width directly.
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 900, height: 800, deviceScaleFactor: 1, mobile: false })
  await page.waitForFunction(() => innerWidth === 900)
  await page.waitForTimeout(100)
  expect(await modal()).toBe(false)
  await page.evaluate(() => document.exitFullscreen())
  await expect.poll(modal).toBe(true)
})

test('Ảnh bìa hoặc phụ đề hỏng không khóa video', async ({ page }) => {
  const { data } = await setup(page)
  const [first] = data.items[0].versions
  let down = true
  await page.route('**' + first.poster, (r) => (down ? r.abort('connectionreset') : r.fallback()))
  await page.route('**' + first.srt, (r) => (down ? r.fulfill({ status: 404 }) : r.fallback()))
  await page.goto('/studio/#/video')
  const card = page.locator('.video-card').first()
  await expect(card.locator('img')).toHaveCount(0)
  await expect(card).toHaveAttribute('data-missing', 'false')
  await card.click()
  await expect(page.locator('.big-play')).toBeVisible()
  await expect(page.getByText('Tải MP4')).toBeEnabled()
  const captions = page.getByLabel('Phụ đề', { exact: true })
  await expect(captions).toBeDisabled()
  await expect(captions).toHaveAttribute('aria-pressed', 'false')
  await page.getByText('Tải SRT').click()
  await expect(page.locator('.viewer p[role=alert]')).toHaveText('Không còn tệp phụ đề trên máy.')
  // The file comes back at the same address.
  const reread = () => page.evaluate(() => window.dispatchEvent(new Event('focus')))
  down = false
  await reread()
  await expect(captions).toBeEnabled()
  await expect(card.locator('img')).toHaveCount(1)
  await expect(page.locator('.viewer p[role=alert]')).toHaveCount(0)
  // The list drops the file, then has it again.
  const url = first.srt
  first.srt = null
  await reread()
  await expect(page.getByText('Tải SRT')).toBeDisabled()
  await expect(captions).toBeDisabled()
  first.srt = url
  await reread()
  await expect(captions).toBeEnabled()
  await expect(captions).toHaveAttribute('title', 'Phụ đề')
})

test('Phụ đề sửa lại được đọc ngay trong khung đang mở, tệp ghi dở không báo bật', async ({ page }) => {
  const { data } = await setup(page)
  const [first] = data.items[0].versions
  const url = first.srt!
  let text = '1\n00:00:00,000 --> 00:00:09,000\nCâu cũ\n'
  await page.route((u) => u.pathname === url, (r) => r.fulfill({ body: text }))
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const reread = () => page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const shown = () =>
    page.evaluate(() => {
      const el = document.querySelector('video')
      const track = el?.textTracks[0]
      return [track?.mode, (track?.cues?.[0] as VTTCue | undefined)?.text]
    })
  await expect.poll(shown).toEqual(['showing', 'Câu cũ'])
  await page.locator('video').evaluate((el) => el.setAttribute('data-same', ''))
  text = text.replace('cũ', 'mới')
  first.srt = url + '?v=2'
  await reread()
  await expect.poll(shown).toEqual(['showing', 'Câu mới'])
  await expect(page.locator('video[data-same]')).toHaveCount(1)
  text = '1\n00:00:00,000 --> \nĐang viết\n'
  first.srt = url + '?v=3'
  await reread()
  const captions = page.getByLabel('Phụ đề', { exact: true })
  await expect(captions).toBeDisabled()
  await expect(captions).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText('Tải SRT')).toBeEnabled()
})

test('Tệp video trở lại đúng chỗ thì xem được sau khi đọc lại kho', async ({ page }) => {
  const { data, missing } = await setup(page)
  const [first] = data.items[0].versions
  missing.add(first.id)
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  await expect(page.locator('.viewer-missing')).toBeVisible()
  missing.delete(first.id)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.locator('video')).toBeVisible()
  await expect
    .poll(() => page.locator('video').evaluate((el: HTMLVideoElement) => el.textTracks[0]?.mode))
    .toBe('showing')
  await expect(page.locator('.video-card').first()).toHaveAttribute('data-missing', 'false')
})

test('Back đóng khung xem, đóng khung không thêm lịch sử, thông số vừa màn hẹp', async ({ page }) => {
  await setup(page)
  await page.goto('/studio/#/cai-dat')
  await page.locator('[data-group=video]').click()
  const viewer = page.locator('.viewer')
  await page.locator('.video-card').first().click()
  await expect(viewer).toBeVisible()
  await page.goBack()
  await expect(viewer).toHaveCount(0)
  await page.locator('.video-card').first().click()
  await page.locator('.video-card').nth(1).click()
  await page.locator('[data-status=done]').click()
  await page.locator('[data-close]').dblclick()
  await expect(viewer).toHaveCount(0)
  await expect(page).toHaveURL(/#\/video\?status=done$/)
  await page.goBack()
  await expect(page).toHaveURL(/#\/cai-dat$/)
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.goto('/studio/#/video?key=thu-bau-troi-xanh')
  const body = page.locator('.viewer-body')
  await expect(body).toBeVisible()
  expect(await body.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  await page.locator('[data-close]').click()
  await expect(viewer).toHaveCount(0)
  await expect(page).toHaveURL(/#\/video$/)
})

test('Mở video dừng giọng, phát giọng dừng video, quay lại còn lời', async ({ page }) => {
  await setup(page)
  await page.goto('/studio/#/tao-giong')
  await page.locator('#script').fill('Giữ lời')
  await page.getByLabel('Phát mẫu Hải Đăng').click()
  await expect(page.locator('footer .round')).toHaveAccessibleName('Tạm dừng')
  await page.locator('[data-group=video]').click()
  await page.locator('.video-card').first().click()
  await expect(page.locator('footer .round')).toHaveAccessibleName('Phát')
  await page.locator('.big-play').click()
  await expect(page.locator('.transport button').first()).toHaveAccessibleName('Tạm dừng')
  await page.locator('footer .round').click()
  await expect(page.locator('.transport button').first()).toHaveAccessibleName('Phát')
  await page.locator('[data-group=giong-doc]').click()
  await expect(page.locator('#script')).toHaveValue('Giữ lời')
})

test('Hai thao tác chat giữ nháp, dùng tên tệp khi không có slug và không gửi', async ({ page }) => {
  const { calls, data } = await setup(page)
  const first = data.items[0]
  first.slug = null
  const todo = data.items.find((v) => v.status === 'todo')!
  await page.goto('/studio/')
  const input = page.locator('#chat-input')
  await input.fill('Nháp')
  for (const [key, action, prefix] of [
    [first.key, 'Chat để sửa', 'Sửa video “' + first.title + '” (' + first.versions[0].name + '): '],
    [todo.key, 'Chat để dựng', 'Dựng video “' + todo.title + '” (projects/' + todo.slug + '): '],
  ]) {
    await page.goto('/studio/#/video?key=' + key)
    await page.getByText(action, { exact: true }).click()
    await expect(input).toHaveValue(prefix + 'Nháp')
    await expect(input).toBeFocused()
    expect(await input.evaluate((e) => (e as HTMLTextAreaElement).selectionStart)).toBe(prefix.length + 4)
    await input.fill('Nháp')
  }
  expect(calls.filter((c) => c === 'POST /v1/studio-chat/conversations')).toHaveLength(2)
  expect(calls.some((c) => c.endsWith('/messages'))).toBe(false)
})

test('Hỏi lại sau 3 và 10 giây, chấm đang dựng ngoài kho, giữ danh sách cũ khi lỗi', async ({ page }) => {
  const { data, calls } = await setup(page, 'loading')
  const reads = () => calls.filter((c) => c === 'GET /v1/videos-library').length
  await page.clock.install()
  const answered = page.waitForResponse((r) => r.url().endsWith('/videos-library'))
  await page.goto('/studio/#/video')
  await answered
  await expect(page.locator('.skeleton.video-thumb')).toHaveCount(14)
  const initial = reads()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    // React Query reads this one before each scheduled read.
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.fastForward(6000)
  expect(reads()).toBe(initial)
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    Reflect.deleteProperty(document, 'visibilityState')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(reads).toBe(initial + 1)
  Object.assign(data, library('building'))
  await page.clock.fastForward(3000)
  await expect(page.locator('.thumb-progress')).toHaveCount(1)
  await page.locator('[data-group=cai-dat]').click()
  await expect(page.locator('[data-group=video]')).toHaveAccessibleName('Video, đang dựng 1 video')
  Object.assign(data, library(), { error: 'Đọc lỗi' })
  await page.clock.fastForward(10000)
  await expect(page.locator('[data-group=video]')).toHaveAttribute('data-busy', 'false')
  const before = reads()
  await page.clock.fastForward(15000)
  expect(reads()).toBe(before)
  await page.locator('[data-group=video]').click()
  await expect(page.locator('.library-note')).toContainText('Đọc lỗi')
  await expect(page.locator('.video-card')).toHaveCount(data.items.length)
  Object.assign(data, library('empty'))
  await page.getByText('Thử lại').click()
  await expect(page.getByText('Chưa có video nào')).toBeVisible()
  expect(calls).toContain('POST /v1/videos-library/refresh')
})

test('Kho video mở đúng bản, đổi tham số, giữ lựa chọn tay và xóa ban khi đổi video', async ({ page }) => {
  const { data } = await setup(page)
  const item = data.items.find((v) => v.versions.length >= 3)!
  const other = data.items.find((v) => v.key !== item.key)!
  const [a, b, c] = item.versions
  const open = (id: string) => page.goto('/studio/#/video?key=' + item.key + '&ban=' + id)
  const video = page.locator('dialog.viewer video')
  await open(b.id)
  await expect(video).toHaveAttribute('src', b.url)
  await open('missing')
  await expect(video).toHaveAttribute('src', a.url)
  await open(c.id)
  await expect(video).toHaveAttribute('src', c.url)
  await page.locator('.viewer [data-version="0"]').click()
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(video).toHaveAttribute('src', a.url)
  await page.locator('.video-card[data-key="' + other.key + '"]').click()
  await expect(page).not.toHaveURL(/[?&]ban=/)
})
