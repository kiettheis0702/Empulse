import { test, expect, type Page } from '@playwright/test'
import { join } from 'node:path'

const source = {
  ref: 'video:x',
  name: 'Một năm sau.mp4',
  poster: '/lecture.jpg',
  kind: 'video',
  width: 1920,
  height: 1080,
  duration: 8,
  missing: false,
}
const words = [{ text: 'Xin chào', t0: 3, t1: 4 }]
const cue = { t0: 3, t1: 4, words }
const job = {
  id: 'a',
  kind: 'edit-captions',
  state: 'running',
  title: 'Đang chép lời trên máy',
  stage: '',
  progress: null,
}
async function setup(page: Page, audio = true) {
  await page.route('**/lecture.jpg', (r) =>
    r.fulfill({ path: join(process.cwd(), '../docs/mockups/studio/stills/lecture.jpg') }),
  )
  if (process.env.BENCH_SAMPLE)
    await page.route('**/movie.mp4', (r) => r.fulfill({ path: process.env.BENCH_SAMPLE! }))
  const segment = {
    index: 1,
    start: 0,
    end: 8,
    source: null,
    speed: 1,
    transition: 'cut',
    transition_duration: 0,
    focus_x: 0.5,
    zoom: 1,
    motion: 'static',
  }
  const project = {
    source: 'video:x',
    has_audio: audio,
    segments: [segment],
    width: 1080,
    height: 1920,
    fps: 25,
    captions: [],
    sfx_cues: [],
    callouts: [],
    brolls: [],
    vfx_cues: [],
    caption_style: 'tiktok-pop',
  }
  const doc = {
    project,
    base: 'a',
    assets: { 'video:x': { url: '/movie.mp4', name: source.name, peaks: [] } },
    missing: [],
    pending: [],
    windows: [],
    title: 'Một năm sau',
    updated: 1,
  }
  const state = { jobs: [] as object[], offline: false, failExport: false, polls: 0, received: project }
  await page.route('**/v1/**', (r) => {
    const url = new URL(r.request().url()),
      p = url.pathname
    const json = (data: unknown) => r.fulfill({ json: data })
    if (p.endsWith('/sessions/1')) {
      if (r.request().method() === 'PUT') {
        state.received = r.request().postDataJSON().project
        return json({ base: 'a', windows: [] })
      }
      if (url.searchParams.has('known')) {
        state.polls++
        if (state.offline) return r.abort()
      }
      return json(doc)
    }
    if (p.endsWith('/export') && state.failExport)
      return r.fulfill({ status: 422, json: { detail: 'Lỗi xuất riêng' } })
    if (p.endsWith('/captions')) {
      state.jobs = [job]
      return json(job)
    }
    if (p.includes('/transcript/')) return json({ 'video:x': [cue] })
    if (p.endsWith('/work/jobs')) return json(state.jobs)
    if (p.endsWith('/sessions')) return json([])
    if (p.endsWith('/shelf'))
      return json({
        captions: [{ id: 'tiktok-pop', name: 'Từ đang đọc nảy sáng' }],
        profiles: [{ id: 'empire-edu', name: 'Giáo dục, rõ và gọn' }],
      })
    if (p.includes('/sources/')) return json(p.endsWith('/link') ? { ...source, ref: 'tep:t' } : source)
    return json({ items: [], jobs: [] })
  })
  return state
}
async function shots(page: Page, tag: string) {
  const dest = process.env.BENCH_SHOTS
  if (!dest) return
  if (process.env.BENCH_SAMPLE && tag !== '3-kho')
    await page
      .locator('.stage-frame video')
      .first()
      .evaluate(async (el: HTMLVideoElement) => {
        if (el.readyState < 2)
          await new Promise<void>((resolve) =>
            el.addEventListener('loadeddata', () => resolve(), { once: true }),
          )
      })
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    if (tag.startsWith('4-')) await page.locator('.props').scrollIntoViewIfNeeded()
    await page.screenshot({ path: join(dest, tag + '-' + width + '.png'), animations: 'disabled' })
  }
  await page.setViewportSize({ width: 1366, height: 768 })
}
const bench = '/studio/#/bien-tap?ban=1'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

test('Các thanh kéo của đoạn phim có tên cho trình đọc màn hình', async ({ page }) => {
  await setup(page)
  await page.goto(bench)
  await expect(page.getByRole('slider', { name: 'Tốc độ' })).toHaveValue('1')
  await expect(page.getByRole('slider', { name: 'Phóng to' })).toHaveValue('100')
  await expect(page.getByRole('slider', { name: 'Khung lấy hình, trái sang phải' })).toBeVisible()
})

test('Kho video giữ khung ngang và tắt các bước làm sẵn, giữ lựa chọn tay khi đổi nguồn', async ({
  page,
}) => {
  await setup(page)
  await page.goto('/studio/#/bien-tap?tep=video:x')
  await expect(page.locator('.source')).toBeVisible()
  await expect(page.locator('fieldset :checked')).toHaveCount(0, { timeout: 1500 })
  await expect(button(page, 'Ngang 16:9')).toHaveAttribute('aria-pressed', 'true')
  await shots(page, '3-kho')
  await page.getByRole('checkbox').first().check()
  await page.getByRole('checkbox').first().uncheck()
  await button(page, 'Đổi').click()
  await page.getByLabel('Link video').fill('video.mp4')
  await button(page, 'Tải về').click()
  await expect(page.locator('.source')).toBeVisible()
  await expect(page.locator('fieldset :checked')).toHaveCount(2)
  await expect(page.getByRole('checkbox').first()).not.toBeChecked()
})

test('Phụ đề dùng thời gian nguồn ánh xạ sang các đoạn còn lại và hoàn tác được', async ({ page }) => {
  const state = await setup(page)
  await page.goto(bench)
  await button(page, 'Phụ đề').click()
  await expect(page.getByText('Bản dựng này chưa có phụ đề.')).toBeVisible({ timeout: 1500 })
  await shots(page, '4-trong')
  await button(page, 'Tạo phụ đề').click()
  await expect(page.locator('.task')).toBeVisible()
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('s')
  await page.keyboard.press('Delete')
  await expect(page.locator('.film .clip')).toHaveCount(1)
  state.jobs = [{ ...job, state: 'done', result: { token: 'test' } }]
  await expect(page.getByLabel('Phụ đề lúc 0:02')).toHaveValue('Xin chào')
  await button(page, 'Hoàn tác').click()
  await expect(button(page, 'Tạo phụ đề')).toBeVisible()
  await expect(page.locator('.clock').last()).toContainText('0:07,0')
})
test('Video không có tiếng khóa chép lời', async ({ page }) => {
  await setup(page, false)
  await page.goto(bench)
  await button(page, 'Phụ đề').click()
  await expect(button(page, 'Tạo phụ đề')).toBeDisabled({ timeout: 1500 })
  await expect(page.getByText('Video này không có tiếng.')).toBeVisible()
  await shots(page, '4-khong-tieng')
})
for (const [format, message] of [
  ['capcut', 'Đã chuyển sang CapCut. Mở CapCut để làm tiếp.'],
  ['xml', 'Đã xuất tệp Premiere.'],
  ['fcpxml', 'Đã xuất tệp DaVinci Resolve.'],
  ['srt', 'Đã xuất phụ đề.'],
]) {
  test('Thông báo xuất ' + format, async ({ page }) => {
    const state = await setup(page)
    state.jobs = [
      {
        ...job,
        state: 'done',
        kind: 'edit-export',
        result: format === 'capcut' ? { installed: true } : { url: '/file.' + format },
      },
    ]
    await page.goto(bench)
    await expect(page.locator('.work-note')).toContainText(message, { timeout: 1500 })
    if (format !== 'capcut') await expect(page.getByText('Tải về')).toBeVisible()
    await shots(page, '6-' + format)
  })
}
test('Tiến độ dựng từng đoạn', async ({ page }) => {
  const state = await setup(page)
  state.jobs = [
    {
      ...job,
      kind: 'edit-render',
      title: 'Đang dựng video',
      stage: 'Cắt và dựng từng đoạn',
      progress: 25,
    },
  ]
  await page.goto(bench)
  await expect(page.locator('progress')).toHaveAttribute('value', '25')
  await expect(page.locator('.task .meta')).toHaveText(
    'Cắt và dựng từng đoạn. Bạn có thể rời trang, việc vẫn chạy.',
  )
  await shots(page, '5-dung')
})
test('Dựng hỏng chỉ hiện tên bước, nhật ký nằm trong Chi tiết lỗi', async ({ page }) => {
  const state = await setup(page)
  const failed = {
    ...job,
    kind: 'edit-render',
    state: 'failed',
    title: 'Đang dựng video',
    stage: 'Vẽ hình',
    log: 'RuntimeError: FFmpeg',
  }
  state.jobs = [failed]
  await page.goto(bench)
  const card = page.locator('.task')
  await expect(card.locator('strong')).toHaveText('Dựng video')
  await expect(card.locator('.meta')).toHaveText('Dừng ở bước «Vẽ hình».')
  await expect(card.locator('pre')).not.toBeVisible()
  await shots(page, 'render-failed')
  await card.locator('summary').click()
  await expect(card.locator('pre')).toHaveText(failed.log)
  failed.stage += '. Bạn có thể rời trang, việc vẫn chạy.'
  await page.reload()
  await expect(card.locator('.meta')).toHaveText('Dừng ở bước «Vẽ hình».')
})
test('Lỗi hỏi phiên tự hết khi kết nối lại và không xóa lỗi xuất', async ({ page }) => {
  const state = await setup(page)
  await page.goto(bench)
  await page.locator('.bench').waitFor()
  state.offline = true
  await expect(page.getByText(/Không kết nối được với ViVoice/)).toBeVisible()
  state.offline = false
  await expect(page.getByText(/Không kết nối được với ViVoice/)).toHaveCount(0)
  state.failExport = true
  await button(page, 'Mở bằng app khác').click()
  await page.getByRole('menuitem', { name: /Premiere/ }).click()
  await expect(page.getByText('Lỗi xuất riêng')).toBeVisible()
  const polls = state.polls
  await expect.poll(() => state.polls).toBeGreaterThan(polls)
  await expect(page.getByText('Lỗi xuất riêng')).toBeVisible()
})
