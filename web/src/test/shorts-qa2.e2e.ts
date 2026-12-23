import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { mockRoot, library } from './fixtures/videos'
import { wav } from './fixtures/library'

const matrix = [0.9, 0.1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]

async function shots(page: Page, label: string) {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    if (label === 'silent' || label === 'no-match') {
      const lines = await page.locator('.shorts .library-empty h2').evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return range.getClientRects().length
      })
      expect(lines).toBe(1)
      await expect(page.locator('.shorts .library-empty p')).toHaveCSS('text-wrap', 'balance')
    }
    if (process.env.SHORTS_QA_DIR)
      await page.screenshot({
        path: resolve(process.env.SHORTS_QA_DIR, 'qa2-' + label + '-' + width + '.png'),
      })
    if (label === 'hint') {
      const hint = await page.getByText(/Kéo khung vàng/).boundingBox()
      const frame = await page.locator('.wide-screen').boundingBox()
      expect(Math.abs(hint!.x + hint!.width - frame!.x - frame!.width)).toBeLessThan(2)
    }
  }
}

async function shorts(page: Page, job?: object, speech = false) {
  const data = {
    title: 'Tam giác đồng dạng',
    duration: 768,
    width: 1920,
    height: 1080,
    source: 'tep:1',
    base: '1',
    clips: [] as object[],
    peaks: [],
    sentences: speech ? [{ t0: 0, t1: 2, text: 'Hai góc bằng nhau.' }] : [],
  }
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const json = (value: unknown) => r.fulfill({ json: value })
    if (path === '/v1/work/jobs') return json(job ? [job] : [])
    if (path.endsWith('/poster')) return r.fulfill({ path: resolve(mockRoot, 'stills/lecture.jpg') })
    if (path.endsWith('/proxy')) return
    if (path.endsWith('/add'))
      data.clips.push({
        title: speech ? 'Hai góc bằng nhau' : 'Đoạn 1',
        id: 'clip-01',
        start: 0,
        end: 30,
        quote: speech ? 'Hai góc bằng nhau.' : '',
        framing_mode: 'manual_focus',
        focus_x: 0.08,
        selected: false,
        warnings: [],
        caption_style: 'clean',
        lut: 'none',
      })
    if (path === '/v1/shelf')
      return json({
        captions: [{ id: 'clean', name: 'Gọn, học thuật' }],
        looks: [
          { id: 'none', name: 'Giữ màu gốc' },
          { id: 'clean', name: 'Sáng, rõ nét', matrix },
        ],
      })
    if (path.startsWith('/v1/edit/shorts')) return json(data)
    return json({ jobs: [], items: [] })
  })
  await page.goto('/studio/#/bien-tap?shorts=one', { waitUntil: 'domcontentloaded' })
}
for (const [state, stage, reason, expected] of [
  ['running', 'Đang chép lời trên máy · 12:30 trên 67:54', '', '18%'],
  ['failed', 'Đang chép lời trên máy', '', 'Không chép được lời. Mở Chi tiết lỗi để xem nguyên nhân.'],
  ['failed', 'Đang đọc sóng âm', '', 'Dừng ở bước «Đang đọc sóng âm».'],
  ['queued', '', 'Đang chờ «Tạo phụ đề» xong.', 'Đang chờ «Tạo phụ đề» xong.'],
]) {
  test('Thẻ việc ' + state + ' ' + stage, async ({ page }) => {
    await shorts(page, {
      state,
      stage,
      reason,
      kind: 'shorts-ingest',
      title: 'Tìm đoạn hay',
      id: '1',
      owner: 'shorts:one',
      progress: state === 'running' ? 18.4 : null,
      log: 'RuntimeError: Lỗi đọc âm thanh',
    })
    await expect(page.locator('.task')).toContainText(expected)
    if (state === 'failed') {
      await page.locator('.task summary').click()
      await expect(page.locator('.task pre')).toContainText('RuntimeError: Lỗi đọc âm thanh')
      await page.locator('.task summary').click()
    }
    await shots(page, state + (stage.includes('sóng') ? '-wave' : ''))
  })
}
for (const [kind, stage, reason, expected] of [
  [
    'fetch',
    'Đang tải video',
    '',
    'Video có thể ở chế độ riêng tư hoặc đã bị xóa. Thử link khác hoặc chọn tệp trên máy.',
  ],
  ['broll-index', 'Đang mở thư mục clip', 'Không mở được thư mục clip. Kiểm tra ổ đĩa rồi thử lại.'],
  ['edit-export', 'Đang xuất bản dựng', 'Chưa cài CapCut trên máy này hoặc chưa mở lần đầu.'],
  ['edit-captions', 'Đang chép lời trên máy', 'Không còn tệp gốc.'],
  ['shorts-ingest', '', '', 'Không thực hiện được việc này.'],
]) {
  test('Lỗi trên thẻ ' + kind, async ({ page }) => {
    await shorts(page, {
      id: '1',
      state: 'failed',
      title: 'Test',
      owner: 'shorts:one',
      kind,
      stage,
      reason,
      log: 'UnexpectedError: raw diagnostics',
    })
    await expect(page.locator('.task .meta')).toHaveText(expected || reason)
    await expect(page.locator('.task pre')).not.toBeVisible()
  })
}
for (const speech of [true, false])
  test('Không có đoạn, có lời = ' + speech, async ({ page }) => {
    await shorts(page, undefined, speech)
    const empty = page.locator('.library-empty')
    await expect(empty).toContainText(speech ? 'Không có đoạn phù hợp' : 'Chưa có đoạn nào')
    if (speech) await expect(empty).toContainText('Thử chủ đề khác ở ô tìm đoạn, hoặc tự chọn đoạn.')
    await expect(page.getByLabel('Tìm đoạn khác')).toBeEnabled({ enabled: speech })
    await expect(page.getByText('Xuất đoạn đã chọn')).toBeDisabled()
    await shots(page, speech ? 'no-match' : 'silent')
    await empty.getByRole('button', { name: 'Tự chọn đoạn' }).click()
    await expect(page.locator('.crop')).toBeVisible()
    await expect(page.locator('.saved')).toHaveText('12:48 · 1 đoạn')
    await expect(page.locator('.part p')).toHaveCount(speech ? 1 : 0)
    await expect(page.locator('.part strong')).toHaveText(speech ? 'Hai góc bằng nhau' : 'Đoạn 1')
    await page.getByRole('checkbox').check()
    await expect(page.getByText('Xuất 1 đoạn')).toBeEnabled()
  })
test('Phụ đề và Màu báo đang tải và chỉ cho chọn khi có dữ liệu', async ({ page }) => {
  await shorts(page)
  let resume!: () => void
  const pending = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/v1/shelf', async (route) => {
    await pending
    await route.fallback()
  })
  const caption = page.getByRole('combobox', { name: 'Phụ đề' })
  const color = page.getByRole('combobox', { name: 'Màu' })
  try {
    await page.getByRole('button', { name: 'Tự chọn đoạn' }).click()
    for (const field of [caption, color]) {
      await expect(field).toBeDisabled()
      await expect(field.locator('option:checked')).toHaveText('Đang tải…')
    }
    await expect(page.getByRole('combobox', { name: 'Lấy hình' })).toBeEnabled()
  } finally {
    resume()
  }
  await expect(caption).toBeEnabled()
  await expect(color).toBeEnabled()
  await expect(caption.locator('option:checked')).toHaveText('Gọn, học thuật')
  await expect(color.locator('option:checked')).toHaveText('Giữ màu gốc')
})
test('Khung dọc dùng ma trận màu sRGB của Bàn dựng', async ({ page }) => {
  await shorts(page)
  await page.getByRole('button', { name: 'Tự chọn đoạn' }).click()
  const preview = page.locator('.framed canvas')
  await expect(preview).toHaveCSS('filter', 'none')
  const color = page.getByRole('combobox', { name: 'Màu' })
  await color.selectOption('clean')
  await expect(page.locator('filter[color-interpolation-filters=sRGB] feColorMatrix')).toHaveAttribute(
    'values',
    matrix.join(' '),
  )
  await expect(preview).toHaveCSS('filter', /#studio-look-clean/)
  await color.selectOption('none')
  await expect(preview).toHaveCSS('filter', 'none')
})
test('Gợi ý kéo thẳng mép phải cả trên điện thoại', async ({ page }) => {
  await shorts(page)
  await page.getByRole('button', { name: 'Tự chọn đoạn' }).click()
  await expect(page.locator('.crop')).toBeVisible()
  await shots(page, 'hint')
})

test('So sánh dùng tên dễ đọc và mở đúng bản vừa lưu', async ({ page }) => {
  const data = library(),
    video = data.items[0],
    key = video.key
  const versions = ['ban-dung-1', 'ban-2', 'empire-nam', 'so-sanh', 'so-sanh-2'].map((name, i) => ({
    ...video.versions[0],
    id: 'm' + i,
    url: '/v1/movie/' + i,
    name: key + '.' + name + '.mp4',
    kind: i >= 3 ? 'So sánh' : 'Video',
    poster: null,
    srt: null,
  }))
  video.versions = versions.slice(0, 4)
  const job = {
    id: 'j',
    owner: 'compare:' + key,
    title: 'Lưu thành video',
    kind: 'compare',
    stage: 'Đang lưu thành video',
    progress: 45,
    state: 'running',
    result: { version: 'm4', key },
  }
  let submitted = false
  await page.route('**/v1/**', (r) => {
    const url = new URL(r.request().url()).pathname
    if (url.startsWith('/v1/videos-library')) return r.fulfill({ json: data })
    if (url.startsWith('/v1/movie')) return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (url.endsWith('/compare')) {
      submitted = true
      return r.fulfill({ json: job })
    }
    if (url === '/v1/work/jobs') return r.fulfill({ json: submitted ? [job] : [] })
    return r.fulfill({ json: { jobs: [], items: [] } })
  })
  await page.goto('/studio/#/video?key=' + key + '&so=1')
  for (const name of ['Bản trái', 'Bản phải'])
    await expect(page.getByLabel(name).locator('option')).toHaveText([
      'Bản dựng 1',
      'Bản 2',
      'empire-nam',
      'So sánh',
    ])
  await page.getByLabel('Lưu thành video').click()
  await expect(page.locator('.task')).toContainText('45%')
  video.versions = versions
  job.state = 'done'
  await expect(page.locator('.work-note')).toContainText('Đã lưu video so sánh.')
  await page.getByText('Xem trong Kho video').click()
  await expect(page).toHaveURL((url) => url.hash === '#/video?key=' + key + '&ban=m4')
  await expect(page.locator('.version[aria-current=true] strong')).toHaveText('So sánh 2')
  await expect(page.locator('.version strong')).toHaveText([
    'Bản dựng 1',
    'Bản 2',
    'empire-nam',
    'So sánh',
    'So sánh 2',
  ])
})
