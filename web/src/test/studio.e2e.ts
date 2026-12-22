import { expectConnectionNotice } from './connection'
import { tokenColor } from './tokenColor'
import { test, expect, type Locator, type Page } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { voices, records, wav, job } from './fixtures/library'
import type { Job, Submission } from '../shared/api'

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
    if (path === 'favorites') return json({ history_ids: [] })
    if (path === 'library/voices') return json({ voices })
    if (path === 'projects')
      return json({ projects: [{ slug: 'dia-ly', title: 'Địa lý Việt Nam', scene_count: 1 }] })
    if (path === 'history/take-0') return json(records[0])
    if (path === 'history') {
      const voice = url.searchParams.get('voice_id')
      const project = url.searchParams.get('project')
      const items = records
        .map((item, i) => (i === 1 ? { ...item, project_slug: 'dia-ly' } : item))
        .filter((i) => (!voice || i.voice_id === voice) && (!project || i.project_slug === project))
      return json({ items, next_cursor: null, total: items.length })
    }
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
const generate = (page: Page) => page.locator('.composer .btn-primary')
const sample = (page: Page) => page.getByRole('button', { name: 'Phát mẫu Hải Đăng' })
const shot = (page: Page, name: string) =>
  page.screenshot({ path: join(tmpdir(), 'viv-w7-' + name + '.png') })

// A locator click can approach from outside the tooltip and miss the overlapping hit area.
async function clickThroughTip(page: Page, target: Locator, viaLeftEdge = false) {
  const { x, y } = await target.evaluate((button, viaLeftEdge) => {
    const rect = button.getBoundingClientRect()
    return { x: viaLeftEdge ? 80 : rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
  }, viaLeftEdge)
  if (viaLeftEdge) await page.mouse.move(32, y, { steps: 8 })
  await page.mouse.move(x, y, { steps: viaLeftEdge ? 10 : 16 })
  const hit = await target.evaluate(
    (button, { x, y }) => document.elementFromPoint(x, y)?.closest('button') === button,
    { x, y },
  )
  await page.mouse.click(x, y)
  expect(hit, `Click at (${x}, ${y})`).toBe(true)
}

for (const width of [320, 360, 390, 414]) {
  test(`Tooltip không chặn tab Giọng đọc ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await setup(page)
    await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
    const voices = page.getByRole('button', { name: 'Giọng đọc', exact: true })
    await expect(voices).toHaveAttribute('aria-pressed', 'false')
    await page
      .locator('nav')
      .getByLabel(width <= 360 ? 'Hiệu ứng' : 'Công cụ')
      .hover()
    await clickThroughTip(page, voices, true)
    await expect(voices).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.profiles')).toBeVisible()
  })

  test(`Tooltip không chặn hàng điều hướng thứ hai ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await setup(page)
    const nav = page.locator('nav')
    for (const [source, target, route] of [
      ['Tạo giọng', 'Công cụ', 'cong-cu'],
      ['Tạo giọng', 'Mô hình', 'mo-hinh'],
      ['Dự án', 'Cài đặt', 'cai-dat'],
    ]) {
      await page.goto('/studio/#/cong-cu')
      await expect(nav.getByLabel('Công cụ')).toHaveAttribute('aria-current', 'page')
      await nav.getByLabel(source, { exact: true }).hover()
      await clickThroughTip(page, nav.getByLabel(target, { exact: true }))
      await expect(page).toHaveURL(`/studio/#/${route}`)
    }
  })
}

test('phát và đổi bản, bố cục, cuộn, giữ lời và vị trí', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const { sends, errors } = await setup(page)
  await page.locator('textarea').fill('Một ngày mới bắt đầu từ những âm thanh quen thuộc.')
  await sample(page).click()
  await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
  await page.getByRole('button', { name: 'Phát bản tạo Mai Phương' }).click()
  await expect(page.locator('footer small')).toHaveText('Bản tạo')
  await page.locator('footer .btn-primary[aria-label="Tạm dừng"]').click()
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
  const original = await page.evaluate(() => JSON.parse(sessionStorage.getItem('viv.job')!).client_request_id)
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
test('#16 chỉ gửi mô hình khi người dùng đổi', async ({ page }) => {
  const { sends } = await setup(page)
  await page.locator('.selectVoice').filter({ hasText: 'Hải Đăng' }).click()
  await page.getByLabel('Lời đọc').fill('Xin chào')
  await page.getByLabel('Cách đọc và thông số').click()
  const engine = page.getByRole('combobox', { name: 'Mô hình' })
  await expect(engine).toHaveValue('vieneu')
  await engine.selectOption('voxcpm2')
  await shot(page, 'engine')
  await page.keyboard.press('Escape')
  await generate(page).click()
  await expect.poll(() => sends.map((s) => s.overrides)).toEqual([{ engine: 'voxcpm2' }])
})
for (const from of ['thẻ giọng', 'trình phát']) {
  test('#18 phát lại cùng mẫu sau khi mất kết nối từ ' + from, async ({ page }) => {
    const { calls, errors } = await setup(page)
    await page.route('**/v1/assets/prompt0', (route) => route.abort('internetdisconnected'), { times: 1 })
    await sample(page).click()
    await expect(page.locator('footer small')).toContainText('Không mở được tệp âm thanh')
    const play = page.locator('footer .btn-primary')
    await (from === 'thẻ giọng' ? sample(page) : play).click()
    await expect.poll(() => calls.filter((p) => p === 'assets/prompt0')).toHaveLength(1)
    await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
    await expect(play).toHaveAccessibleName('Tạm dừng')
    expect(errors).toEqual([])
  })
}
test('#19 giữ tốc độ theo giọng qua tải lại và xóa khi khôi phục mặc định', async ({ page }) => {
  const { sends } = await setup(page)
  const tempo = page.getByLabel('Tốc độ')
  const choose = (name: string) => page.locator('.selectVoice').filter({ hasText: name }).click()
  await choose('Hải Đăng')
  await page.getByLabel('Lời đọc').fill('Bản nháp')
  await tempo.selectOption('1.15')
  await generate(page).click()
  await expect(page.locator('.notice')).toContainText('2/9')
  await page.reload()
  await expect(page.locator('.notice')).toContainText('2/9')
  await expect(page.getByLabel('Lời đọc')).toHaveValue('Bản nháp')
  await expect(tempo).toHaveValue('1.15')
  expect(sends.map((s) => s.overrides)).toEqual([{ tempo: 1.15 }])
  await choose('Mai Phương')
  await expect(tempo).toHaveValue('1')
  await choose('Hải Đăng')
  await expect(tempo).toHaveValue('1.15')
  await page.getByLabel('Cách đọc và thông số').click()
  await page.getByText('Khôi phục mặc định').click()
  await page.reload()
  await expect(tempo).toHaveValue('1')
})
test('#20 lọc lịch sử theo dự án và giọng, bỏ lọc và loại bản vừa tạo ngoài dự án', async ({ page }) => {
  const { complete } = await setup(page)
  await page.getByLabel('Lời đọc').fill('Bản ngoài dự án')
  await generate(page).click()
  await expect(page.locator('.notice')).toContainText('2/9')
  complete()
  await expect(page.getByLabel('Phát bản vừa tạo')).toBeVisible()
  const project = page.getByLabel('Lọc lịch sử theo dự án')
  const voice = page.getByLabel('Lọc lịch sử theo giọng')
  await expect(project).toBeVisible()
  await project.selectOption({ label: 'Địa lý Việt Nam' })
  await expect(page.locator('.record')).toHaveCount(1)
  await expect(page.locator('.record')).toContainText('Mai Phương')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
  await expect(project).toHaveValue('dia-ly')
  await expect(project).toBeInViewport({ ratio: 1 })
  await shot(page, 'history-mobile')
  await voice.selectOption(voices[0].voice_id)
  await expect(page.getByText('Chưa có bản đọc nào.')).toBeVisible()
  await project.selectOption('')
  await expect(page.locator('.record')).toContainText('Hải Đăng')
  await voice.selectOption('')
  await expect(page.locator('.record')).toHaveCount(records.length)
})
test('#16 xem cách đọc, tạo theo thẻ, tải lại, hoàn thành và hủy', async ({ page }) => {
  const { calls, sends, errors, complete } = await setup(page)
  await page.locator('.selectVoice').filter({ hasText: 'Hải Đăng' }).click()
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
  expect(sends[0].overrides).toEqual({})
  const historyCalls = calls.filter((p) => p === 'history').length
  complete()
  await expect(page.locator('.notice')).toContainText('Đã tạo bản đọc')
  await expect.poll(() => calls.filter((p) => p === 'history').length).toBeGreaterThan(historyCalls)
  await page.getByLabel('Phát bản vừa tạo').click()
  await expect(page.locator('footer small')).toHaveText('Bản tạo')
  await page.getByLabel('Thêm thao tác').first().click()
  await page.getByLabel('Lấy lại lời').click()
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

test('empty composer CTA stays gold and guides', async ({ page }) => {
  const posts: string[] = []
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url())
  })
  await setup(page)
  const cta = generate(page)
  await expect(cta).toHaveAttribute('aria-disabled', 'true')
  await expect(cta).toHaveJSProperty('disabled', false)
  await expect(cta).toHaveCSS('background-color', 'rgb(201, 162, 74)')
  await expect(cta).toHaveCSS('box-shadow', 'none')
  await expect(cta).toHaveCSS('opacity', '1')
  // Playwright's normal click waits for aria-disabled to clear. Exercise a real pointer click.
  await cta.click({ force: true })
  await expect(page.getByLabel('Lời đọc', { exact: true })).toBeFocused()
  await expect(page.locator('.composer').getByRole('status')).toHaveText('Nhập lời đọc trước.')
  expect(posts).toEqual([])
})

test('typing clears the composer hint and enables normal submission', async ({ page }) => {
  const { sends } = await setup(page)
  const cta = generate(page)
  await expect(cta).toHaveAttribute('aria-disabled', 'true')
  await cta.press('Enter')
  const script = page.locator('#script')
  await expect(script).toBeFocused()
  await expect(page.getByText('Nhập lời đọc trước.')).toBeVisible()
  await script.fill('Xin chào')
  await expect(page.getByText('Nhập lời đọc trước.')).toHaveCount(0)
  await expect(cta).toBeEnabled()
  await cta.click()
  await expect(cta).toHaveJSProperty('disabled', true)
  await expect.poll(() => sends).toMatchObject([{ kind: 'speak', text: 'Xin chào' }])
})

test('missing voice guides to search and typing dismisses the hint', async ({ page }) => {
  const { sends } = await setup(page)
  await page.route('**/v1/library/voices*', (r) => r.fulfill({ json: { voices: [] } }))
  await page.reload()
  await page.locator('#script').fill('Xin chào')
  await expect(generate(page)).toHaveAttribute('aria-disabled', 'true')
  await generate(page).press('Enter')
  const search = page.getByRole('searchbox')
  await expect(search).toBeFocused()
  await expect(page.locator('.composer').getByRole('status')).toHaveText('Chọn giọng trước.')
  await search.fill('Mai')
  await expect(page.getByText('Chọn giọng trước.')).toHaveCount(0)
  expect(sends).toHaveLength(0)
})

test('type and strokes follow A7', async ({ page }) => {
  await setup(page)
  await expect(page.locator('html')).toHaveCSS('font-family', /^ui-sans-serif,/)
  const play = page.locator('.voice .listen svg').first()
  await expect(play).toHaveCSS('fill', 'none')
  await expect(play).toHaveCSS('stroke-width', '1.6px')
  await expect(play).toBeVisible()
  const size = await play.evaluate((svg) => {
    const { width, height } = svg.getBoundingClientRect()
    return Math.max(width, height)
  })
  expect(size).toBeLessThanOrEqual(14)

  const quiet = await tokenColor(page, '--border-strong')
  const faint = await tokenColor(page, '--faint')
  await expect(page.locator('label.search')).toHaveCSS('border-color', quiet)
  await expect(page.locator('select.field').first()).toHaveCSS('border-color', quiet)
  await expect(page.locator('header button.tool').first()).toHaveCSS('border-color', quiet)
  await expect(page.locator('.compare-check input').first()).toHaveCSS('border-color', faint)
})

test('voice card actions are faint at rest and foreground on hover and focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await setup(page)
  const card = page.locator('.voice[data-selected=false]').first()
  const actions = card.locator('.actions button')
  await expect(actions).toHaveCount(2)
  const buttons = await actions.all()
  for (const button of buttons) {
    await expect(button).toHaveCSS('opacity', '1')
    await expect(button).toHaveCSS('color', 'rgb(116, 110, 102)')
    await button.hover()
    await expect(button).toHaveCSS('color', 'rgb(242, 240, 236)')
    await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await page.mouse.move(1, 1)
    await expect(button).toHaveCSS('color', 'rgb(116, 110, 102)')
  }
  await card.locator('.selectVoice').focus()
  for (const button of buttons) {
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()
    await expect(button).toHaveCSS('color', 'rgb(242, 240, 236)')
  }
})

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('voice card actions always visible on touch', async ({ page }) => {
    await setup(page)
    const card = page.locator('.voice[data-selected=false]').first()
    await expect(card.locator('.actions button')).toHaveCount(2)
    for (const button of await card.locator('.actions button').all()) {
      await expect(button).toHaveCSS('opacity', '1')
      await expect(button).toHaveCSS('height', '44px')
    }
  })
})

test('favourited heart stays visible', async ({ page }) => {
  await setup(page)
  const card = page.locator('.voice[data-selected=false]').first()
  const heart = card.getByLabel(/^Yêu thích /)
  await card.hover()
  await heart.click()
  await page.getByRole('searchbox').focus()
  await page.mouse.move(1, 1)
  await expect(card.locator('.listen')).toHaveCSS('opacity', '1')
  await expect(heart).toHaveCSS('opacity', '1')
  await expect(heart).toHaveCSS('color', 'rgb(201, 162, 74)')
})

test('rights glyph keeps its label', async ({ page }) => {
  await setup(page)
  for (const [i, name] of ['Chưa xác nhận', 'Thương mại', 'Phi thương mại'].entries()) {
    const shield = page.locator('.voice').filter({ hasText: voices[i].display_name }).getByRole('img', { name })
    await expect(shield).toHaveAttribute('title', name)
    await shield.scrollIntoViewIfNeeded()
    expect(await shield.evaluate((el) => {
      const box = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
    })).toBe(true)
  }
})

test('long names clamp without clipping', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  const name = 'Ở Ỗ Ữ Cô Mai (thử clone ngắn từ Unit 1) dài dài'
  await page.route('**/v1/**', (r) => r.fulfill({ status: 500 }))
  await page.route('**/v1/library/voices*', (r) =>
    r.fulfill({ json: { voices: [{ ...voices[0], display_name: name }] } }),
  )
  await page.goto('/studio/')
  const title = page.locator('.voice strong')
  await expect(title).toHaveAttribute('title', name)
  await page.evaluate(() => document.fonts.ready)
  const metrics = await title.evaluate((el) => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    clipped: el.scrollHeight - el.clientHeight,
    leading: parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize),
  }))
  expect(metrics.overflow).toBeLessThanOrEqual(0)
  expect(metrics.clipped).toBeLessThanOrEqual(2)
  expect(metrics.leading).toBeGreaterThanOrEqual(1.45)
})

test('UP-002 one retry recovers all failed sections', async ({ page }) => {
  const { calls } = await setup(page)
  const down = '**/v1/**'
  const fail = (route: import('@playwright/test').Route) => route.fulfill({ status: 500 })
  await page.route(down, fail)
  await page.reload()
  await expectConnectionNotice(page)
  await expect(page.getByText('Chưa tải được.', { exact: true })).toHaveCount(2)
  const retry = page.getByRole('button', { name: 'Thử lại', exact: true })
  await page.unroute(down, fail)
  calls.length = 0
  await retry.click()
  await expect(page.locator('.voice')).toHaveCount(54)
  await expect(page.locator('.records .record')).toHaveCount(12)
  await expect(retry).toHaveCount(0)
  expect(calls).toEqual(expect.arrayContaining(['jobs', 'library/voices', 'projects', 'favorites', 'history']))
})

test('UP-002 mobile history shares recovery, isolated errors remain local', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await setup(page)
  await page.route('**/v1/history?*', (route) => route.fulfill({ status: 500, json: { detail: 'Lỗi lịch sử.' } }))
  await page.reload()
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
  await expect(page.locator('.records').getByRole('alert')).toContainText('Lỗi lịch sử.')
  await page.route('**/v1/**', (route) => route.abort())
  await page.reload()
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
  await expectConnectionNotice(page)
  await expect(page.locator('.history').getByText('Chưa tải được.')).toBeVisible()
})

test('history menu is keyboard reachable', async ({ page }) => {
  await setup(page)
  const row = page.locator('.record').first()
  await row.getByLabel(/^Yêu thích bản đọc/).focus()
  await page.keyboard.press('Tab')
  await expect(row.getByLabel('Thêm thao tác')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Lấy lại lời')).toBeFocused()
  await expect(page.getByLabel('Mở bản kiểm tra')).toHaveAttribute('href', /review0$/)
  await expect(page.getByText('Tải WAV')).toHaveAttribute('download', 'Hải Đăng.wav')
  await page.keyboard.press('Enter')
  await expect(page.locator('textarea')).toHaveValue(records[0].text!)
  await expect(page.locator('textarea')).toBeFocused()
})

test('A/B checkbox reveals and persists', async ({ page }) => {
  await setup(page)
  const labels = page.locator('.record label')
  await expect(labels.first()).toHaveCSS('opacity', '0')
  await page.locator('.record').first().hover()
  await expect(labels.first()).toHaveCSS('opacity', '1')
  await labels.first().click()
  await expect(labels.first().locator('input')).toBeChecked()
  await expect(labels.first().locator('input')).toHaveCSS('background-color', 'rgb(201, 162, 74)')
  await expect(page.locator('.record').first()).toBeInViewport({ ratio: 1 })
  await page.getByRole('searchbox').focus()
  await page.mouse.move(1, 1)
  for (const label of await labels.all()) await expect(label).toHaveCSS('opacity', '1')
})

test('relative time', async ({ page }) => {
  const now = new Date(2026, 11, 21, 10, 15)
  await page.clock.setFixedTime(now)
  await setup(page)
  const items = [5, 180, 1440, 2880].map((minutes, i) => ({
    ...records[i],
    created_at: new Date(+now - minutes * 60000).toISOString(),
  }))
  await page.route('**/v1/history?*', (r) => r.fulfill({ json: { items, next_cursor: null } }))
  await page.getByLabel('Làm mới lịch sử').click()
  await expect(page.locator('.record time')).toHaveText([
    '5 phút trước',
    '3 giờ trước',
    'Hôm qua 10:15',
    '19/12 10:15',
  ])
  await expect(page.locator('.record time').first()).toHaveAttribute('title', /10:10.*21\/12\/2026/)
})

test('review warning', async ({ page }) => {
  await setup(page)
  const items = [{ ...records[0], needs_review_count: 19 }]
  await page.route('**/v1/history?*', (r) => r.fulfill({ json: { items, next_cursor: null } }))
  await page.getByLabel('Làm mới lịch sử').click()
  const row = page.locator('.record')
  await expect(row.locator('.review-note')).toHaveText('19 câu cần nghe')
  await expect(row.locator('small.warn')).toHaveCount(0)
  expect(await row.locator('.review-note').evaluate((e) => getComputedStyle(e, '::before').width)).toBe('6px')
})

test('player dock', async ({ page }) => {
  await setup(page)
  await expect(page.locator('footer')).toHaveCount(0)
  await page.getByLabel('Phát bản tạo Hải Đăng').click()
  const dock = page.locator('footer')
  for (const light of [false, true]) {
    if (light) await page.getByLabel('Chế độ sáng').click()
    const play = dock.locator('.btn-primary.round')
    await expect(play).toHaveAccessibleName('Tạm dừng')
    await expect(play).toHaveCSS('background-color', light ? 'rgb(172, 130, 38)' : 'rgb(201, 162, 74)')
    const glyph = play.locator('svg')
    await expect(glyph).toHaveCSS('width', '18px')
    await expect(glyph).toHaveCSS('fill', await play.evaluate((el) => getComputedStyle(el).color))
    await expect(dock.locator('strong')).toHaveText('Hải Đăng')
    await expect(dock.locator('.chip')).toHaveText('Bản tạo')
    await expect(dock.locator('.wave canvas').first()).toBeVisible()
    expect(await dock.locator('.wave > div').evaluate((el) => el.clientHeight)).toBeGreaterThanOrEqual(30)
  }
  const bar = page.locator('.record .listen path').first()
  await expect(bar).toHaveCSS('animation-name', 'levels')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(bar).toHaveCSS('animation-name', 'none')
})

test('dock does not cover composer at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await setup(page)
  await page.getByLabel('Lời đọc').fill('Xin chào')
  await page.locator('.voice').first().locator('.listen').click()
  await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
  const dock = await page.locator('footer').boundingBox()
  const button = await generate(page).boundingBox()
  expect(button!.y + button!.height).toBeLessThanOrEqual(dock!.y)
  expect(
    await generate(page).evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return document.elementFromPoint(x + width / 2, y + height / 2)?.closest('button') === el
    }),
  ).toBe(true)
})

test('Lấy lại lời restores the raw script behind the clean preview', async ({ page }) => {
  await setup(page)
  const text = 'Hãy đọc  <en>good morning</en>.'
  await page.route('**/v1/history**', (route) =>
    route.fulfill({
      json: { items: [{ ...records[0], text, text_preview: text }], next_cursor: null, total: 1 },
    }),
  )
  await page.reload()
  const excerpt = page.locator('.record .excerpt')
  await expect(excerpt).toHaveText('Hãy đọc good morning.')
  await expect(excerpt).toHaveAttribute('title', 'Hãy đọc good morning.')
  await page.getByLabel('Thêm thao tác').first().click()
  await page.getByLabel('Lấy lại lời').click()
  await expect(page.locator('#script')).toHaveValue(text)
})

// Sample the rendered background inside the padding, including the composer's gradient.
async function disabledContrast(button: Locator) {
  const image = (await button.screenshot()).toString('base64')
  return button.evaluate(async (el, data) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.drawImage(img, -4, -Math.floor(img.height / 2))
    const bg = ctx.getImageData(0, 0, 1, 1).data
    const style = getComputedStyle(el)
    const fg = style.color.match(/\d+/g)!.map(Number)
    const rgb = fg.map((v, i) => bg[i] + (v - bg[i]) * Number(style.opacity))
    function luminance(channels: ArrayLike<number>) {
      return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
        const c = channels[i] / 255
        return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      }, 0.05)
    }
    const ratio = luminance(rgb) / luminance(bg)
    return Math.max(ratio, 1 / ratio)
  }, image)
}

for (const theme of ['dark', 'light']) {
  test('UP-001 disabled contrast in ' + theme, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('viv.theme', t), theme)
    await setup(page)
    const compare = page.locator('.compare-link')
    await expect(compare).toBeDisabled()
    expect.soft(await disabledContrast(compare)).toBeGreaterThanOrEqual(3)
    await page.getByLabel('Cách đọc và thông số').click()
    const preview = page.getByRole('button', { name: 'Xem cách đọc' })
    await expect(preview).toBeDisabled()
    expect.soft(await disabledContrast(preview)).toBeGreaterThanOrEqual(3)
    await page.keyboard.press('Escape')
    await page.goto('/studio/#/phat-am')
    const trial = page.getByRole('button', { name: 'Xem lời chuẩn hóa' })
    await expect(trial).toBeDisabled()
    await expect(trial).toHaveClass('btn')
    expect(await disabledContrast(trial)).toBeGreaterThanOrEqual(3)
    await expect(trial).toHaveCSS('color', await tokenColor(page, '--faint'))

    // The Effects CTA can be both natively disabled and missing required input.
    await page.route('**/v1/**', (route) =>
      route.fulfill({ json: { jobs: [], items: [], next_cursor: null, controls: {}, chains: [] } }),
    )
    await page.goto('/studio/#/hieu-ung')
    const blocked = page.locator('.btn-primary:disabled[aria-disabled=true]').first()
    await expect(blocked).toHaveCSS('color', await tokenColor(page, '--faint'))
    await expect(blocked).toHaveCSS('background-color', await tokenColor(page, '--field'))
  })
}

for (const theme of ['dark', 'light']) {
  test('UP-008 disabled project filter reads as disabled in ' + theme, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('viv.theme', t), theme)
    await setup(page)
    const project = page.locator('select[name=project]')
    await expect(project).toBeEnabled()
    const enabledColor = await project.evaluate((el) => getComputedStyle(el).color)
    await page.route('**/v1/projects', (route) => route.fulfill({ json: { projects: [] } }))
    await page.reload()
    await expect(page.locator('.voice')).toHaveCount(54)
    await expect(project).toBeDisabled()
    await expect(project).toHaveCSS('color', await tokenColor(page, '--faint'))
    await expect(project).toHaveCSS('border-top-color', await tokenColor(page, '--border'))
    await expect(page.locator('.select-field:has(select[name=project]) > svg')).toHaveCSS(
      'color',
      await tokenColor(page, '--faint'),
    )
    expect(await project.evaluate((el) => getComputedStyle(el).color)).not.toBe(enabledColor)
  })
}

test('UP-006 composer uses the global keyboard outline', async ({ page }) => {
  await setup(page)
  const script = page.getByLabel('Lời đọc', { exact: true })
  await script.focus()
  await expect(script).toHaveCSS('outline-width', '2px')
  await expect(script).toHaveCSS('outline-offset', '2px')
})

test('UP-003 both popovers use FieldSelect', async ({ page }) => {
  await setup(page)
  for (const name of ['Lọc giọng', 'Cách đọc và thông số']) {
    await page.getByRole('button', { name, exact: true }).click()
    const selects = page.locator('.panel .select-field select.field')
    await expect(selects).toHaveCount(3)
    const select = selects.last()
    await expect(select).toHaveCSS('appearance', 'none')
    await expect(select).toHaveCSS('border-top-color', await tokenColor(page, '--border-strong'))
    await select.hover()
    await expect(select).toHaveCSS('border-top-color', await tokenColor(page, '--faint'))
    await page.keyboard.press('Escape')
  }
})

test.describe('UP-005 narrow touch history', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 700 } })
  test('filters stack and titles track selection', async ({ page }) => {
    await setup(page)
    await page.getByRole('button', { name: 'Lịch sử', exact: true }).click()
    const filters = page.locator('.history header select')
    const [a, b] = await filters.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()))
    expect(b.top).toBeGreaterThanOrEqual(a.bottom)
    for (const select of await filters.all()) {
      await expect(select).toHaveAttribute('title', await select.locator('option:checked').innerText())
      await select.selectOption({ index: 1 })
      await expect(select).toHaveAttribute('title', await select.locator('option:checked').innerText())
    }
  })
})
