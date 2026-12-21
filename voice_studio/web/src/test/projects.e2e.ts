import { test, expect } from '@playwright/test'
import { voices, wav } from './fixtures/library'

test('Mở dự án, nghe và sửa lời trước khi chạy đúng kế hoạch', async ({ page }, info) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const title = '62 công thức hình học'
  const slug = 'empire-62-hinh-hoc'
  const scenes = Array.from({ length: 71 }, (_, i) => {
    const text = [
      'Diện tích hình vuông bằng cạnh nhân cạnh.',
      'Đáy nhân chiều cao rồi chia hai.',
      'Lấy trung bình cộng hai chiều cao.',
    ][i % 3]
    return {
      id: 's' + i,
      narration: text,
      subtitle: i ? '' : 'Diện tích hình vuông',
      start: i * 3,
      end: i * 3 + 3,
      lines: [
        {
          text,
          normalized: text,
          asr: text,
          line_id: 'l_' + i,
          action: 'reuse',
          reason: 'Giữ bản đọc hiện có.',
          start: i * 3,
          end: i * 3 + 2.5,
          natural: 2.4,
          fitted: 2.5,
          needs_review: i === 5,
          marked: false,
          flags: [],
          pinned: false,
          stale: false,
          take_id: 't_first',
          asset_id: 'a_' + i,
        },
      ],
    }
  })
  const data = {
    slug,
    title,
    revision: 'abc',
    plan_id: 'p1',
    voice: voices[0].voice_id,
    scenes,
    counts: { reuse: 71 },
  }
  const posts: string[] = []
  let submitted: Record<string, unknown> | undefined
  await page.route('**/v1/**', (route) => {
    const req = route.request()
    const p = new URL(req.url()).pathname.slice(4)
    const json = (body: unknown) => route.fulfill({ json: body })
    if (req.method() !== 'GET') posts.push(p)
    if (p === 'library/voices') return json({ voices })
    if (p === 'jobs') {
      if (req.method() === 'GET') return json({ jobs: [] })
      submitted = req.postDataJSON()
      return json({
        ...submitted,
        request: submitted,
        job_id: 'job1',
        state: 'running',
        progress: { done: 0, total: 1 },
      })
    }
    if (p === 'jobs/job1')
      return json({ job_id: 'job1', request: submitted, state: 'running', progress: { done: 0, total: 1 } })
    if (p === 'projects') return json({ projects: [{ slug, title, scene_count: 71 }] })
    if (p === 'projects/' + slug) return json(data)
    if (p === 'takes')
      return json({
        takes: [{ take_id: 't_first', voice_id: 'Hải Đăng', duration_sec: 2.4, assets: { wav: 'a_0' } }],
      })
    if (p === 'pins' || p === 'pins/undo') {
      scenes[0].lines[0].pinned = p === 'pins'
      return json({})
    }
    if (p.endsWith('/review')) {
      const { line_id, marked } = req.postDataJSON()
      scenes.find((s) => s.lines[0].line_id === line_id)!.lines[0].marked = marked
      return json({ marked })
    }
    if (p.includes('/assets/')) return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (p.endsWith('/plan') || p.endsWith('/save')) {
      const { edits } = req.postDataJSON()
      const result = p.endsWith('/plan') ? structuredClone(data) : data
      if (edits.s0) {
        Object.assign(result.scenes[0], edits.s0)
        if (edits.s0.narration) {
          result.scenes[0].lines[0].action = 'resynth'
          Object.assign(result.counts, { reuse: 70, resynth: 1 })
          result.plan_id = 'p2'
        }
      }
      return json(result)
    }
    return route.fulfill({ status: 404 })
  })
  await page.goto('/studio/#/du-an?slug=' + slug)
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  const btn = (name: string) => page.getByRole('button', { name, exact: true })
  await btn('Khóa theo hình').click()
  await btn('Ghim bản 1').click()
  await btn('Hoàn tác ghim').click()
  await expect(btn('Hoàn tác ghim')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('project.png') })
  await page.keyboard.press('n')
  await expect(page.getByRole('textbox', { name: 'Lời đọc · Cảnh 6', exact: true })).toBeVisible()
  await page.keyboard.press('m')
  await expect(btn('Đã đánh dấu')).toBeVisible()
  await page.locator('#clip-0-0').click()
  await btn('Lặp lại').click()
  await expect(btn('Lặp lại')).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Chữ hiển thị').fill('Hình vuông')
  await btn('Lưu').click()
  await expect(btn('Lưu')).toBeDisabled()
  await expect.poll(() => posts.filter((p) => p.endsWith('/save')).length).toBe(1)
  await page.getByRole('textbox', { name: 'Lời đọc · Cảnh 1', exact: true }).fill('Lời mới.')
  await expect(btn('Tạo lại 1 câu')).toBeDisabled()
  expect(posts).not.toContain('jobs')
  await btn('Lưu').click()
  await btn('Tạo lại 1 câu').click()
  await expect.poll(() => submitted).toMatchObject({ kind: 'project', locked: true, plan_id: 'p2', slug })
  await btn('Chế độ sáng').click()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.projects')).toBeVisible()
  expect(await page.locator('.projects').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('mobile.png') })
  await btn('Dự án').last().click()
  await page.getByRole('link', { name: /62 công/ }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
})

test('project directory groups rows and clears an empty search at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const title = 'Ở Ỗ Ữ Cô Mai (thử clone ngắn từ Unit 1) dài dài'
  await page.route('**/v1/**', (r) =>
    r.fulfill({
      json: { jobs: [], projects: [{ title, slug: 'vieneu-rust-ab-20261220', scene_count: 71 }] },
    }),
  )
  await page.goto('/studio/#/du-an')
  const main = page.getByRole('main')
  const row = main.locator('section.surface a.row')
  await expect(row.locator('.item-title')).toHaveText(title)
  expect(await main.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await main.locator('.field input').fill('abcxyz')
  await main.getByRole('button', { name: 'Bỏ lọc' }).click()
  await expect(row).toBeVisible()
})
test('project directory offers recovery when the server is down', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ status: 500, json: { detail: 'Không thể kết nối.' } }))
  await page.goto('/studio/#/du-an')
  const main = page.getByRole('main')
  await expect(main.getByRole('alert')).toContainText('Không thể kết nối.')
  await expect(main.getByRole('button', { name: 'Thử lại' })).toBeVisible()
})
