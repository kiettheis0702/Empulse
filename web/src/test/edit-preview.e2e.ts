import { test, expect, type Page } from '@playwright/test'
import { join } from 'node:path'
const bench = '/studio/#/bien-tap?ban=1'
const matrix = [0.9, 0.1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]
const look = { id: 'clean', name: 'Sáng, rõ nét', note: '', matrix }
async function setup(page: Page, pending = false, windows: number[][] = [], landscape = false) {
  const segment = {
    start: 0,
    end: 8,
    speed: 1,
    zoom: 1,
    motion: 'static',
    focus_x: 0.1,
    transition: 'cut',
    transition_duration: 0,
  }
  const project = {
    source: 'x',
    has_audio: true,
    width: landscape ? 1920 : 1080,
    height: landscape ? 1080 : 1920,
    fps: 25,
    lut: 'clean',
    hook_behind_text: '',
    vignette: false,
    music_path: '',
    music_volume: 0.24,
    segments: [segment, { ...segment, start: 8, end: 20 }],
    callouts: [],
    brolls: [],
    vfx_cues: [],
    sfx_cues: [],
    captions: [{ t0: 0, t1: 4, words: [{ text: 'Xin chào', t0: 0, t1: 4 }] }],
  }
  const doc = {
    base: 'a',
    title: 'Bài giảng',
    updated: 1,
    project,
    missing: [],
    pending: pending ? ['x'] : [],
    windows,
    assets: {
      x: {
        name: 'Bài giảng',
        poster: '/poster.jpg',
        url: pending ? '/media/missing' : '/movie.mp4',
        peaks: [],
      },
    },
  }
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/media/missing')) requests.push(r.url())
  })
  await page.route('**/poster.jpg', (r) =>
    r.fulfill({ path: join(process.cwd(), '../docs/mockups/studio/stills/lecture.jpg') }),
  )
  if (process.env.BENCH_SAMPLE)
    await page.route('**/movie.mp4', (r) => r.fulfill({ path: process.env.BENCH_SAMPLE! }))
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const json = (obj: unknown) => r.fulfill({ json: obj })
    if (path.endsWith('/sessions/1')) return json(doc)
    if (path.endsWith('/shelf'))
      return json({ looks: [{ id: 'none', name: 'Giữ màu gốc' }, look], counts: { looks: 1 }, profiles: [] })
    if (path.endsWith('/work/jobs'))
      return json(
        pending
          ? [
              {
                id: 'p',
                kind: 'edit-proxy',
                title: 'Đang chuẩn bị video',
                state: 'running',
                progress: 36,
                stage: 'Đang tạo bản xem thử',
              },
            ]
          : [],
      )
    return json({ items: [], jobs: [] })
  })
  return requests
}
async function shots(page: Page, name: string) {
  if (!process.env.BENCH_SHOTS) return
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    if (width === 390 && name !== '5-pending' && name !== '2-shelf')
      await page.locator(name === '3-freeze' ? '.timeline' : '.props').scrollIntoViewIfNeeded()
    await page.screenshot({
      path: join(process.env.BENCH_SHOTS, name + '-' + width + '.png'),
      animations: 'disabled',
    })
  }
}
test('Báo lỗi nếu bản xem thử biến mất trước khi phát', async ({ page }) => {
  await setup(page)
  await page.route('**/movie.mp4', (r) => r.fulfill({ status: 404 }))
  await page.goto(bench)
  await expect(page.locator('.bench-stage [role=alert]')).toHaveText('Không đọc được bản xem thử.')
})

test('Chờ bản xem thử có ảnh, chưa truy cập media và chưa vẽ chữ', async ({ page }) => {
  const req = await setup(page, true)
  await page.goto(bench)
  await expect(page.locator('.stage-frame')).toContainText('Đang tạo bản xem thử', { timeout: 1500 })
  await expect(page.locator('.stage-frame img')).toBeVisible()
  await expect(page.locator('.stage-frame .caption')).toHaveCount(0)
  await page.getByRole('button', { name: 'Phong cách' }).click()
  await shots(page, '5-pending')
  expect(req).toEqual([])
})
test('Chọn lại sau khi xóa, hướng dẫn khi bỏ chọn', async ({ page }) => {
  await setup(page)
  await page.goto(bench)
  await page.locator('.film .clip').first().click()
  await page.keyboard.press('Delete')
  await expect(page.locator('.film [aria-pressed=true]')).toHaveCount(1, { timeout: 1500 })
  await shots(page, '4-selected')
  await page.keyboard.press('Escape')
  await expect(page.getByText('Bấm một đoạn trên dòng thời gian để chỉnh.')).toBeVisible()
  await shots(page, '4-empty')
})
test('Thanh phóng ở sát phải khi không có cảnh báo', async ({ page }) => {
  await setup(page)
  await page.goto(bench)
  const gap = await page
    .locator('.tl-tools')
    .evaluate(
      (el) => el.getBoundingClientRect().right - el.querySelector('label')!.getBoundingClientRect().right,
    )
  expect(gap).toBeLessThan(20)
})
test('Chỉ dẫn đứng yên theo khoảng đo', async ({ page }) => {
  await setup(page, false, [[2, 8]])
  await page.goto(bench)
  await page.getByText('Hình đứng yên 6 giây ở 0:02').click()
  await expect(page.locator('.transport .clock')).toContainText('0:02,0')
  await shots(page, '3-freeze')
})
test('Ma trận sRGB dùng chung cho khung xem, ô màu và Kho mẫu', async ({ page }) => {
  await setup(page)
  await page.goto(bench)
  await page.getByRole('button', { name: 'Phong cách' }).click()
  await expect(page.locator('filter[color-interpolation-filters=sRGB] feColorMatrix')).toHaveCount(1, {
    timeout: 1500,
  })
  for (const sel of ['.stage-frame > div:first-child', '.look video:last-child']) {
    await expect(page.locator(sel).last()).toHaveCSS('filter', /url\(/)
  }
  await shots(page, '2-looks')
  await page.goto('/studio/#/kho-mau?loai=mau')
  await expect(page.locator('.looks-ab img + img')).toHaveCSS('filter', /url\(/)
  await shots(page, '2-shelf')
})
test('Kiểu dựng có trạng thái tải', async ({ page }) => {
  await setup(page)
  let finish!: () => void
  const gate = new Promise<void>((resolve) => {
    finish = resolve
  })
  await page.route('**/v1/shelf', async (r) => {
    await gate
    await r.fulfill({ json: { profiles: [{ id: 'a', name: 'A' }] } })
  })
  await page.goto('/studio/#/bien-tap')
  const field = page.getByLabel('Kiểu dựng')
  try {
    await expect(field).toBeDisabled({ timeout: 1500 })
    await expect(field).toContainText('Đang tải…')
  } finally {
    finish()
  }
  await expect(field).toBeEnabled()
})

test('Nguồn ngang từ Kho không bị phóng và cắt hai mép trên điện thoại', async ({ page }) => {
  await setup(page, false, [], true)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(bench)
  const rect = await page.locator('.stage-frame').boundingBox()
  expect(rect!.width / rect!.height).toBeCloseTo(16 / 9, 2)
})
