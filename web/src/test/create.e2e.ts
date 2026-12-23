import { test, expect } from '@playwright/test'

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
