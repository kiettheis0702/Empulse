import { test, expect } from '@playwright/test'
import { wav } from './fixtures/library'

const scene = {
  id: 's1',
  title: 'Cảnh đầu',
  text: 'Lời',
  mode: 've',
  seconds: 3,
  note: '',
  review: 'pending',
  emphasis: '',
}
const session = {
  slug: 'demo',
  title: 'Bài thử',
  base: 'first',
  source: 'hash',
  voice: '',
  brief: { target_duration_sec: 45 },
  scenes: [scene],
  revisions: [],
  notes: [],
}
test('AI đang sửa vẫn gõ được, xung đột giữ cả kịch bản dài khi tải lại', async ({ page }) => {
  let patches = 0
  await page.route('**/v1/**', (r) => {
    const req = r.request()
    if (req.method() === 'PATCH') {
      patches++
      expect(req.postDataJSON().base).toBe('first')
      return r.fulfill({ status: 409, json: { detail: 'AI vừa sửa' } })
    }
    const path = new URL(req.url()).pathname
    return r.fulfill({
      json: path.endsWith('/demo')
        ? { ...session, busy: true, base: patches ? 'new' : 'first' }
        : path.endsWith('/work/jobs')
          ? []
          : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo')
  await expect(page.getByText('AI đang sửa dự án này.')).toBeVisible()
  const text = 'Đề '.repeat(26000)
  const input = page.getByRole('textbox', { name: 'Lời đọc', exact: true })
  await input.fill(text)
  expect(await page.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBeTruthy()
  await expect(page.locator('.work-note[role=status]')).toContainText('AI vừa sửa')
  await expect(input).toHaveValue(text)
  await page.reload()
  await expect(input).toHaveValue(text)
  await expect(page.getByRole('status')).toContainText('AI vừa sửa')
  await input.fill('Tiếp tục gõ khi chưa xử lý xung đột')
  await expect(page.getByRole('status')).toContainText('AI vừa sửa')
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('create.pending.demo')!).base)).toBe('first')
  await page.getByRole('button', { name: 'Xem bản mới' }).click()
  await expect(input).toHaveValue('Lời')
  expect(await page.evaluate(() => sessionStorage.getItem('create.pending.demo'))).toBeNull()
  await expect(page.locator('.work-note')).not.toContainText('AI vừa sửa')
})

test('Mẫu đã chọn, đổi cảnh, kéo bằng bàn phím, xóa và hoàn tác', async ({ page }) => {
  let data = session
  await page.route('**/v1/**', (r) => {
    const req = r.request()
    const path = new URL(req.url()).pathname
    const json = (json: unknown) => r.fulfill({ json })
    if (path.endsWith('/shelf')) return json({ templates: [{ id: 'kinetic/dan-koe', name: 'Chuyển động' }] })
    if (path.endsWith('/sessions') && req.method() === 'POST') {
      expect(req.postDataJSON().template).toBe('kinetic/dan-koe')
      return json(data)
    }
    if (path.endsWith('/demo')) {
      if (req.method() === 'PATCH') data = { ...data, ...req.postDataJSON() }
      return json(data)
    }
    return json(path.endsWith('/work/jobs') || path.endsWith('/sessions') ? [] : { jobs: [], voices: [] })
  })
  await page.goto('/studio/#/dung-moi?mau-video=kinetic%2Fdan-koe')
  await expect(page.getByLabel('Phong cách hình')).toHaveValue('kinetic/dan-koe')
  await page.getByText('Tự viết').click()
  await page.getByText('Thêm cảnh').click()
  await page.getByLabel('Tên cảnh').fill('Ghi nhớ')
  await page.getByRole('textbox', { name: 'Lời đọc', exact: true }).fill('Chữ đang gõ')
  await page.getByText('1. Cảnh đầu').click()
  await page.getByText('2. Ghi nhớ').click()
  await expect(page.getByRole('textbox', { name: 'Lời đọc', exact: true })).toHaveValue('Chữ đang gõ')
  await page.keyboard.press('Alt+ArrowUp')
  await expect(page.getByText('1. Ghi nhớ')).toBeVisible()
  await page.getByText('Xóa cảnh', { exact: true }).click()
  await page.getByText('Xác nhận xóa cảnh').click()
  await page.getByText('Hoàn tác').click()
  await expect(page.getByRole('textbox', { name: 'Lời đọc', exact: true })).toHaveValue('Chữ đang gõ')
})

test('Dựng lại kiểm chi phí và bỏ duyệt cũ khi kế hoạch đổi', async ({ page }) => {
  let count = 0
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    if (path.endsWith('/check'))
      return r.fulfill({
        json: {
          digest: String(++count),
          scenes: ['s1'],
          openings: ['Lời'],
          calls: [{ provider: 'Higgsfield', stage: 'video', model: 'demo', scene_id: 's1' }],
          qa: { ok: true },
        },
      })
    return r.fulfill({
      json: path.endsWith('/sessions/demo') ? session : path.endsWith('/work/jobs') ? [] : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&buoc=dung')
  const consent = page.getByRole('checkbox', { name: /đồng ý trả phí/ })
  await consent.check()
  await expect(page.getByText('Dựng bản cuối')).toBeEnabled()
  await page.getByText('Tính lại').click()
  await expect(consent).not.toBeChecked()
  await expect(page.getByText('Dựng bản cuối')).toBeDisabled()
})

test('Lấy kịch bản gốc sau khi đổi ngoài Studio và giữ cảnh', async ({ page }) => {
  let changed = true
  await page.route('**/v1/**', async (r) => {
    const path = new URL(r.request().url()).pathname
    if (path.endsWith('/reimport')) changed = false
    return r.fulfill({
      json: path.includes('create/sessions/demo')
        ? {
            ...session,
            changed,
            latest: 'new',
            scenes: [scene, { ...scene, id: 's2', text: changed ? 'Bản sửa' : 'Bản gốc' }],
          }
        : path.endsWith('work/jobs')
          ? []
          : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&canh=s2')
  await page.getByText('Lấy kịch bản mới').click({ timeout: 3000 })
  await expect(page.getByRole('textbox', { name: 'Lời đọc' })).toHaveValue('Bản gốc')
  await expect(page).toHaveURL(/canh=s2/)
})

test('Kiểm tra báo thiếu RAM rồi tự thử lại, nhiều lỗi và lỗi không có báo cáo', async ({ page }) => {
  let n = 0
  await page.route('**/v1/**', async (r) => {
    const path = new URL(r.request().url()).pathname
    if (path.endsWith('/check')) {
      n++
      if (n === 1) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        return r.fulfill({ json: { waiting_ram: 6.25 } })
      }
      const qa =
        n === 2
          ? {
              ok: false,
              issues: ['Cảnh 4: Chữ tràn khung.', 'Cảnh 5: Chữ đè hình.'],
              scene: 4,
              issue: 'Chữ tràn khung.',
              overlap: false,
              frames: [{ url: '/demo.jpg' }],
            }
          : { ok: false, unreadable: true, output: 'Dòng log bí mật' }
      return r.fulfill({ json: { digest: 'd', calls: [], openings: ['Lời'], scenes: ['s1'], qa } })
    }
    return r.fulfill({
      json: path.endsWith('/sessions/demo') ? session : path.endsWith('/work/jobs') ? [] : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&buoc=dung')
  await expect(page.getByText('Đang kiểm tra trước khi dựng…')).toBeVisible()
  await expect(page.getByText('Chờ đủ 8 GB RAM trống. Đang còn 6,25 GB.')).toBeVisible()
  await expect(page.getByText('Cảnh 4: Chữ tràn khung. Còn 1 chỗ khác.')).toBeVisible({ timeout: 6500 })
  await page.getByText('Xem ảnh lỗi').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Ảnh lỗi ở cảnh 4')
  await page.keyboard.press('Escape')
  await page.getByText('Kiểm lại').click()
  await expect(page.getByText('Không kiểm được hình.')).toBeVisible()
  await expect(page.getByText('Dòng log bí mật')).not.toBeVisible()
  await page.getByText('Chi tiết lỗi').click()
  await expect(page.getByText('Dòng log bí mật')).toBeVisible()
})

test('Tên cảnh và chữ nhấn giữ nguyên xuống dòng, tab và khoảng trắng khi lưu', async ({ page }) => {
  const title = '  23 người.\nTrùng sinh nhật?\t '
  const emphasis = '  Thứ nhất\nThứ hai\t '
  let data = { ...session, scenes: [{ ...scene, title, emphasis }] }
  await page.route('**/v1/**', (r) => {
    const req = r.request(),
      path = new URL(req.url()).pathname
    if (req.method() === 'PATCH') data = { ...data, ...req.postDataJSON() }
    return r.fulfill({
      json: path.endsWith('/sessions/demo')
        ? data
        : path.endsWith('/work/jobs')
          ? []
          : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo')
  const field = page.getByRole('textbox', { name: 'Tên cảnh' })
  await expect(field).toHaveValue(title)
  await expect(page.locator('.scene-row strong').last()).toHaveText('1. 23 người. Trùng sinh nhật?')
  const height = await field.evaluate((el) => el.clientHeight)
  await field.press('Control+Home')
  await field.press('Enter')
  await expect.poll(() => field.evaluate((el) => el.clientHeight)).toBeGreaterThan(height)
  await field.blur()
  await expect.poll(() => data.scenes[0].title).toBe('\n' + title)
  await page.reload()
  await expect(field).toHaveValue('\n' + title)
  await expect(page.getByRole('textbox', { name: 'Chữ cần nhấn' })).toHaveValue(emphasis)
})

test('Thiếu hình lần đầu chọn Bản thử và tách cảnh chưa dựng khỏi lỗi thật', async ({ page }) => {
  let partial = false
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const qa = partial
      ? {
          ok: false,
          missing: false,
          missing_scenes: [3, 5],
          scene: 4,
          issue: 'Chữ tràn khung.',
          issues: ['Lỗi thật'],
        }
      : {
          ok: false,
          missing: true,
          missing_scenes: [1, 2, 3, 4, 5],
          issues: [],
        }
    return r.fulfill({
      json: path.endsWith('/check')
        ? {
            digest: 'd',
            scenes: ['a', 'b', 'c', 'd', 'e'],
            openings: ['Lời'],
            calls: [],
            qa,
          }
        : path.endsWith('/sessions/demo')
          ? session
          : path.endsWith('/work/jobs')
            ? []
            : { jobs: [], voices: [] },
    })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&buoc=dung')
  const row = page.locator('.check-row').filter({ hasText: 'Chữ và vùng an toàn' })
  await expect(row.locator('p')).toHaveText('Kiểm được sau khi dựng bản thử lần đầu.')
  await expect(row.locator('.state-wait')).toHaveCount(1)
  await expect(row.getByText('Nhờ AI sửa')).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /Bản thử/ })).toBeChecked()
  await page.getByRole('radio', { name: /Bản cuối/ }).check()
  partial = true
  await row.getByText('Kiểm lại').click()
  await expect(row.locator('p')).toHaveText(
    'Cảnh 4: Chữ tràn khung. Cảnh 3 và 5 chưa dựng nên chưa kiểm được.',
  )
  await expect(row.getByText('Nhờ AI sửa')).toBeVisible()
  await expect(page.getByRole('radio', { name: /Bản cuối/ })).toBeChecked()
})

test('Kết quả một cảnh trỏ tới đúng phiên bản Kho và báo mạng Edge', async ({ page }) => {
  const name = 'demo.scene-s1.preview.mp4'
  const render = {
    job_id: '77',
    state: 'done',
    preview: true,
    scenes: ['s1'],
    finished_at: new Date(2026, 1, 1, 10, 58).getTime() / 1000,
    artifact: {
      id: 'artifact-id',
      library_id: 'version-1',
      title: name,
      url: '/v1/videos/demo/media/artifact-id',
    },
  }
  const item = {
    key: 'group',
    title: 'Video thử',
    slug: 'demo',
    status: 'done',
    channel: 'Video',
    versions: ['demo.mp4', name].map((file, i) => ({
      id: 'version-' + i,
      name: file,
      url: '/v1/videos-library/media/version-' + i,
      kind: i ? 'Bản thử' : 'Video',
      duration: 1,
      width: 540,
      height: 960,
      updated: 1,
      size_mb: 1,
    })),
  }
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const json = (json: unknown) => r.fulfill({ json })
    if (path.endsWith('/check'))
      return json({
        digest: 'd',
        calls: [],
        openings: ['Lời'],
        scenes: ['s1'],
        edge: true,
        external: true,
        qa: { ok: true },
      })
    if (path.endsWith('/sessions/demo')) return json({ ...session, built: true, trial: true })
    if (path.endsWith('/videos/demo')) return json({ jobs: [render] })
    if (path.endsWith('/videos-library/refresh')) return json({ items: [], refreshing: true })
    if (path.endsWith('/videos-library')) return json({ items: [item], refreshing: false })
    if (path.startsWith('/v1/videos-library/media/')) return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    return json(path.endsWith('/work/jobs') ? [] : { jobs: [] })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&buoc=dung')
  await expect(page.locator('.steps')).toContainText('Có bản thử')
  await expect(page.getByRole('status')).toContainText('Đã dựng xong bản thử cảnh 1 lúc 10:58.')
  await expect(page.getByText('Không tốn phí. Giọng đọc Edge cần có mạng, hình dựng trên máy.')).toBeVisible()
  await page.getByRole('button', { name: 'Xem trong Kho video' }).click()
  await expect(page).toHaveURL(/video\?key=group&ban=version-1/, { timeout: 10000 })
  await expect(page.locator('dialog.viewer video')).toHaveAttribute('src', item.versions[1].url)
})

test('Giọng Edge thử lại, mô tả lỗi ngắn và log chỉ trong chi tiết', async ({ page }) => {
  const retry = 'Dịch vụ giọng Edge chưa trả lời, đang thử lại lần 2 trên 4.'
  const stopped =
    'Dịch vụ giọng Edge không trả lời. Đợi vài phút rồi thử lại, hoặc chọn giọng chạy trên máy trong Kịch bản.'
  const render = {
    job_id: '88',
    state: 'running',
    reason: retry,
    preview: true,
    step: 1,
    log: '',
  }
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const json = (json: unknown) => r.fulfill({ json })
    if (path.endsWith('/check'))
      return json({
        digest: 'd',
        calls: [],
        openings: ['Lời'],
        scenes: ['s1'],
        edge: true,
        qa: { ok: true },
      })
    if (path.endsWith('/sessions/demo')) return json(session)
    if (path.endsWith('/videos/demo')) return json({ jobs: [render] })
    return json(path.endsWith('/work/jobs') ? [] : { jobs: [] })
  })
  await page.goto('/studio/#/dung-moi?du-an=demo&buoc=dung')
  await expect(page.locator('.task .meta')).toHaveText(retry)
  Object.assign(render, {
    state: 'failed',
    reason: stopped,
    log: 'edge-tts failed after 4 attempts: NoAudioReceived',
  })
  await expect(page.locator('.task .meta')).toHaveText(stopped)
  await expect(page.getByText(/NoAudioReceived/)).not.toBeVisible()
  await page.getByText('Chi tiết lỗi').click()
  await expect(page.getByText(/NoAudioReceived/)).toBeVisible()
})
