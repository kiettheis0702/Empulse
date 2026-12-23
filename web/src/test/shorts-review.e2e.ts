import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { mockRoot } from './fixtures/videos'

const path = '/v1/edit/shorts/one'
const route = '/studio/#/bien-tap?shorts=one&doan=clip-02'
const note = '.work-note[role=status]'
const field = 'Tên đoạn'
async function evidence(page: Page, name: string) {
  const dir = process.env.SHORTS_QA_DIR
  if (!dir) return
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: resolve(dir, 'qa1-' + name + '-' + width + '.png') })
  }
}
async function setup(page: Page, portrait = false) {
  const clip = {
    id: 'clip-01',
    title: 'Đo cột đèn',
    start: 72,
    end: 118,
    focus_x: 0.5,
    quote: 'Các em nhìn cột đèn ngoài sân trường.',
    selected: true,
    framing_mode: 'auto_focus',
    warnings: [],
    caption_style: 'clean',
    lut: 'none',
  }
  const data = {
    source: 'tep:1',
    title: 'Bài giảng tam giác đồng dạng',
    base: '1',
    duration: 768,
    width: portrait ? 1080 : 1920,
    height: portrait ? 1920 : 1080,
    peaks: [],
    sentences: [],
    clips: [
      clip,
      {
        ...clip,
        id: 'clip-02',
        start: 214,
        end: 262,
        title: 'Vì sao hai bóng nắng luôn cùng tỉ lệ?',
        quote: 'Tia nắng chiếu xuống gần như song song.',
      },
    ],
  }
  const job = {
    id: '1',
    kind: 'shorts-export',
    owner: 'shorts:one',
    state: 'running',
    result: { clips: { 'clip-01': 'ready', 'clip-02': 'failed' }, keys: { 'clip-01': 'one-clip-01' } },
  }
  const control = { data, job, submitted: false, polls: 0, block: undefined as Promise<void> | undefined }
  await page.route('**/v1/**', async (r) => {
    const req = r.request()
    const { pathname, searchParams } = new URL(req.url())
    const json = (body: unknown) => r.fulfill({ json: body })
    if (pathname === '/v1/work/jobs') return json(control.submitted ? [job] : [])
    if (pathname.endsWith('/export')) {
      control.submitted = true
      return json(job)
    }
    if (pathname.endsWith('/poster')) return r.fulfill({ path: resolve(mockRoot, 'stills/lecture.jpg') })
    if (pathname.endsWith('/proxy')) return
    if (pathname.endsWith('/focus')) return json({ focus: [{ time: 0, x: 0.33 }] })
    if (pathname === '/v1/shelf')
      return json({
        captions: [{ id: 'clean', name: 'Gọn, học thuật' }],
        looks: [{ id: 'none', name: 'Giữ màu gốc' }],
      })
    if (pathname === path) {
      if (req.method() === 'PATCH') {
        const body = req.postDataJSON()
        if (body.base !== data.base) return r.fulfill({ status: 409, json: {} })
        for (const patch of body.patches)
          Object.assign(
            data.clips.find((c) => c.id === patch.id)!,
            patch,
          )
        data.base = String(+data.base + 1)
      } else if (searchParams.has('base')) {
        control.polls++
        const snapshot = structuredClone(data)
        if (control.block) {
          await control.block
          return json(snapshot)
        }
        if (searchParams.get('base') === data.base) return json({ unchanged: true })
      }
      return json(data)
    }
    return json({ jobs: [], items: [] })
  })
  await page.goto(route, { waitUntil: 'domcontentloaded' })
  await expect(page.getByLabel(field)).toHaveValue(data.clips[1].title)
  return control
}
test('Hỏi lại phiên và giữ đoạn đang chọn', async ({ page }) => {
  const { data } = await setup(page)
  data.base = '2'
  data.clips[1].title = 'Tên trong Trò chuyện'
  await expect(page.getByLabel(field)).toHaveValue(data.clips[1].title)
  await expect(page.locator(note)).toHaveCount(0)
})
test('Phản hồi cũ đến sau khi lưu và trang ẩn', async ({ page }) => {
  const control = await setup(page)
  let release!: () => void
  control.block = new Promise<void>((r) => {
    release = r
  })
  await expect.poll(() => control.polls).toBe(1)
  await page.getByLabel(field).fill('Đã sửa')
  await expect.poll(() => control.data.base).toBe('2')
  await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, value: true }))
  release()
  await page.waitForTimeout(3100)
  expect(control.polls).toBe(1)
  await expect(page.getByLabel(field)).toHaveValue('Đã sửa')
  await expect(page.locator(note)).toHaveCount(0)
})
test('Khi đang gõ, hỏi lại không thay chữ trước lần lưu đầu tiên', async ({ page }) => {
  const control = await setup(page)
  const input = page.getByLabel(field)
  const typed = 'Bản đang sửa'
  await input.fill(typed)
  control.data.base = '2'
  control.data.clips[1].title = 'Bản từ Trò chuyện'
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.locator(note)).toContainText('AI vừa sửa phiên này trong Trò chuyện.')
  await expect(input).toHaveValue(typed)
  await page.getByText('Xem bản mới').click()
  await expect(input).toHaveValue(control.data.clips[1].title)
  await expect(page.locator(note)).toHaveCount(0)
})
test('409 chỉ thay bản đang gõ khi bấm Xem bản mới', async ({ page }) => {
  const { data } = await setup(page)
  data.base = '2'
  data.clips[1].title = 'Tên trong Trò chuyện'
  await page.getByLabel(field).fill('Bản đang gõ')
  await expect(page.locator(note)).toContainText('AI vừa sửa phiên này trong Trò chuyện.')
  await expect(page.getByLabel(field)).toHaveValue('Bản đang gõ')
  await evidence(page, 'conflict')
  await page.getByText('Xem bản mới').click()
  await expect(page.getByLabel(field)).toHaveValue(data.clips[1].title)
  await expect(page.locator(note)).toHaveCount(0)
})
test('Bấm khung không đổi, kéo từ điểm đo và bấm hình để lấy khung', async ({ page }) => {
  await setup(page)
  const box = page.locator('.crop')
  const mode = page.getByRole('combobox', { name: 'Lấy hình' })
  await expect(box).toHaveAttribute('aria-valuenow', '33')
  await box.click()
  await expect(mode).toHaveValue('auto_focus')
  const rect = (await box.boundingBox())!
  await page.mouse.move(rect.x + 30, rect.y + 30)
  await page.mouse.down()
  await page.mouse.move(rect.x + 40, rect.y + 30, { steps: 3 })
  await page.mouse.up()
  await expect(mode).toHaveValue('manual_focus')
  expect(Number(await box.getAttribute('aria-valuenow'))).toBeLessThan(40)
  await mode.selectOption('auto_focus')
  await page.locator('.wide-screen').click({ position: { x: 5, y: 10 } })
  await expect(mode).toHaveValue('manual_focus')
  await expect(box).toHaveAttribute('aria-valuenow', '0')
  await mode.selectOption('keep_board_blur')
  await expect(page.getByText(/Kéo khung vàng/)).toHaveCount(0)
})
test('Video dọc không nhắc kéo', async ({ page }) => {
  await setup(page, true)
  await expect(page.getByText(/Kéo khung vàng/)).toHaveCount(0)
})
for (const partial of [true, false])
  test('Kết quả xuất mới và đường đến kho ' + partial, async ({ page }) => {
    const { job } = await setup(page)
    if (!partial) {
      job.result.clips['clip-02'] = 'ready'
      Object.assign(job.result.keys, { 'clip-02': 'one-clip-02' })
    }
    await page.getByText('Xuất 2 đoạn').click()
    await page.getByText('Dừng').waitFor()
    job.state = 'done'
    await expect(page.locator(note)).toContainText(
      partial ? 'Đã xuất 1 đoạn, 1 đoạn lỗi.' : 'Đã xuất 2 đoạn.',
    )
    await evidence(page, partial ? 'partial' : 'export')
    await page.getByText('Xem trong Kho video').click()
    await expect(page).toHaveURL(partial ? /#\/video\?key=one-clip-01$/ : /#\/video$/)
    await expect(page.locator('.library')).toBeVisible()
    await page.goto(route, { waitUntil: 'domcontentloaded' })
    await expect(page.getByLabel(field)).toBeVisible()
    await expect(page.locator(note)).toHaveCount(0)
  })
