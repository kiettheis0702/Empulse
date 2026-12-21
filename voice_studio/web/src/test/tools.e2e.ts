import { expectConnectionNotice } from './connection'
import { tokenColor } from './tokenColor'
import { test, expect, type Page } from '@playwright/test'
import { wav } from './fixtures/library'

async function setup(page: Page) {
  const sends: Record<string, unknown>[] = []
  let state = 'running'
  let uploads = 0
  await page.route('**/v1/**', (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname.slice(4)
    const respond = (json: unknown) => route.fulfill({ json })
    if (path === 'models') {
      const model = {
        configured: true,
        files_present: true,
        loadable: 'yes',
        reason: 'Đủ tệp và mở được thư viện. Chưa thử nạp trọng số.',
        languages: ['vi', 'en'],
        supports_instructions: true,
        ram_required_gb: 8,
        vram_required_gb: 6,
        resources_ok: true,
        voice_conditions: 'Cần mẫu giọng. Chỉ dùng LoRA đã qua kiểm tra.',
      }
      return respond({
        resources: { ram_free_gb: 16, ram_total_gb: 32, vram_free_gb: 7.5, vram_total_gb: 12 },
        models: [
          { ...model, id: 'voxcpm2', label: 'VoxCPM2' },
          {
            ...model,
            id: 'vieneu',
            label: 'VieNeu v3 Turbo',
            files_present: false,
            loadable: 'no',
            languages: ['vi'],
            supports_instructions: false,
            reason: 'Thiếu tệp mô hình trên máy.',
            voice_conditions: 'Kiểm tra giấy phép của từng mẫu.',
          },
        ],
        rights_notice: 'Chỉ đăng kênh khi đã xác nhận quyền dùng giọng.',
      })
    }
    if (path === 'uploads') {
      expect(req.headers()['content-type']).toContain('multipart/form-data')
      return respond({ upload_id: String(++uploads).repeat(32) + '.wav' })
    }
    if (path === 'tools/pool-speakers')
      return respond({
        speakers: [
          { speaker_id: 'vi:mai', minutes: 12, clip_count: 95, license_note: 'Chỉ dùng nội bộ.' },
        ],
      })
    if (path === 'jobs' && req.method() === 'GET') return respond({ jobs: [] })
    if (path === 'jobs') {
      sends.push(req.postDataJSON())
      state = 'running'
    }
    if (path.endsWith('/cancel')) state = 'cancelled'
    const body = sends.at(-1)
    if (path.startsWith('jobs') && body)
      return respond({
        job_id: 'job' + sends.length,
        kind: body.kind,
        client_request_id: body.client_request_id,
        request: body,
        state,
        stage: 'speaker',
        progress: { done: 2, total: 5 },
        result:
          state === 'done'
            ? body.kind === 'clone_check'
              ? {
                  method: 'ECAPA',
                  rows: [
                    {
                      role: 'clone',
                      window_mean: 0.82,
                      n_windows: 4,
                      full_clip: 0.75,
                      f0_median_hz: null,
                    },
                  ],
                }
              : {
                  asset_id: 'a_123',
                  kept_minutes: 8.25,
                  discarded_minutes: 1.5,
                  total_minutes: 9,
                  target_clips: 82,
                  english_replay_clips: 11,
                  reasons: [{ reason: 'Khác người nói', seconds: 90 }],
                }
            : null,
      })
    return route.fulfill({ status: 404, json: { detail: 'Không tìm thấy' } })
  })
  return {
    sends,
    finish: () => {
      state = 'done'
    },
  }
}

test('Nhãn Công cụ nằm trọn trong màn hình khi thanh điều hướng xuống dòng', async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/studio/#/cong-cu')
  const selector = 'nav [data-tip="Công cụ"]'
  await page.locator(selector).hover()
  await page.evaluate(() => document.fonts.ready)

  // Playwright locators cannot measure the generated ::after box directly.
  const cdp = await page.context().newCDPSession(page)
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { node } = await cdp.send('DOM.describeNode', { nodeId })
  const tip = node.pseudoElements?.find((el) => el.pseudoType === 'after')
  expect(tip).toBeDefined()
  const { model } = await cdp.send('DOM.getBoxModel', { backendNodeId: tip!.backendNodeId })
  const [left, top, right, , , bottom] = model.border
  expect(left).toBeGreaterThanOrEqual(0)
  expect(right).toBeLessThanOrEqual(390)
  expect(top).toBeGreaterThanOrEqual(0)
  expect(bottom).toBeLessThanOrEqual(844)
})

test('Mô hình phân biệt kiểm tra sơ bộ và tệp thiếu mà không tạo việc', async ({ page }, info) => {
  const { sends } = await setup(page)
  await page.goto('/studio/#/mo-hinh')
  await expect(page.getByText('Đạt kiểm tra sơ bộ')).toBeVisible()
  await expect(page.getByText('Thiếu tệp mô hình trên máy.')).toBeVisible()
  await expect(page.getByText('7,5 / 12 GiB')).toBeVisible()
  await page.getByRole('button', { name: 'Kiểm tra lại' }).click()
  await expect(page.getByRole('table')).toHaveCount(2)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: info.outputPath('models.png') })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Chế độ sáng' }).click()
  await page.mouse.move(0, 0)
  expect(await page.locator('nav').evaluate((el) => getComputedStyle(el, '::before').content)).toBe(
    'none',
  )
  await page.screenshot({ path: info.outputPath('models-mobile.png') })
  expect(await page.locator('main').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  expect(sends).toHaveLength(0)
})

test('Tải tệp, theo dõi qua tải lại, xem số phút và hủy việc từ kho', async ({ page }, info) => {
  const { sends, finish } = await setup(page)
  await page.goto('/studio/#/mo-hinh')
  await page.getByRole('button', { name: 'Công cụ' }).click()
  await page.getByLabel('Tên người nói').fill('Mai')
  await page
    .getByLabel('Tệp ghi âm')
    .setInputFiles({ name: 'mai.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByRole('button', { name: 'Tạo gói ZIP' }).click()
  await expect(page.getByText('Lọc người nói · 2/5')).toBeVisible()
  expect(sends[0]).toMatchObject({ kind: 'lora_prep', upload_ids: ['1'.repeat(32) + '.wav'] })
  await page.reload()
  await expect(page.getByText('Lọc người nói · 2/5')).toBeVisible()
  finish()
  await expect(page.getByText('Giữ 8,25 phút')).toBeVisible()
  await expect(page.getByText('Bỏ 1,5 phút')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tải ZIP' })).toHaveAttribute(
    'href',
    '/v1/tools/assets/a_123',
  )
  await page.screenshot({ path: info.outputPath('tools.png') })
  await page.getByLabel('Tên người nói').fill('Mai')
  await page.getByLabel('Nguồn dữ liệu').selectOption('pool')
  await page.getByLabel('Người nói trong kho').selectOption('vi:mai')
  await page.getByRole('button', { name: 'Tạo gói ZIP' }).click()
  await page.getByRole('button', { name: 'Hủy việc' }).click()
  await expect(page.getByText('Đã hủy')).toBeVisible()
  expect(sends).toHaveLength(2)
  expect(sends[1]).toMatchObject({ kind: 'lora_pool', pool_speaker_id: 'vi:mai' })
})

test('Kiểm giọng bằng hai tệp WAV, hiển thị kết quả ECAPA', async ({ page }, info) => {
  const { sends, finish } = await setup(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/studio/#/cong-cu')
  await page.getByRole('link', { name: 'Kiểm giọng sao chép' }).click()
  await page
    .getByLabel('Bản sao cần kiểm')
    .setInputFiles({ name: 'clone.wav', mimeType: 'audio/wav', buffer: wav() })
  await page
    .getByLabel('Mẫu giọng thật giữ riêng')
    .setInputFiles({ name: 'real.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByRole('button', { name: 'Kiểm tra giọng' }).click()
  await expect(page.getByRole('button', { name: 'Hủy việc' })).toBeVisible()
  finish()
  await expect(page.getByText('Cả đoạn 0,75')).toBeVisible()
  expect(sends[0]).toMatchObject({
    kind: 'clone_check',
    clone_id: '1'.repeat(32) + '.wav',
    heldout_ids: ['2'.repeat(32) + '.wav'],
  })
  await page.screenshot({ path: info.outputPath('clone-mobile.png') })
  expect(await page.locator('main').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test('Công cụ nhóm biểu mẫu và kết quả, hướng dẫn nhập khi còn trống', async ({ page }) => {
  await setup(page)
  await page.goto('/studio/#/cong-cu')
  await expect(page.locator('main .surface')).toHaveCount(2)
  const submit = page.locator('form .btn-primary')
  await expect(submit).toHaveText('Tạo gói ZIP')
  await expect(submit).toHaveAttribute('aria-disabled', 'true')
  await page.locator('section .btn').click()
  await expect(page.getByLabel('Tên người nói')).toBeFocused()
})

test('Công cụ có thao tác thử lại khi máy chủ lỗi', async ({ page }) => {
  await page.route('**/v1/**', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Không tải được dữ liệu.' } }),
  )
  await page.goto('/studio/#/cong-cu')
  await expectConnectionNotice(page)
  await page.locator('select[name=mode]').selectOption('pool')
  await expect(page.getByText('Chưa tải được.', { exact: true })).toHaveCount(2)
  await expectConnectionNotice(page)
})

test('Lỗi theo dõi việc tạo giọng không khóa biểu mẫu công cụ', async ({ page }) => {
  await setup(page)
  await page.addInitScript(() =>
    sessionStorage.setItem('viv.job', JSON.stringify({ job_id: 'old', client_request_id: 'old' })),
  )
  await page.route('**/v1/jobs/old', (route) =>
    route.fulfill({ status: 500, json: { detail: 'Lỗi theo dõi.' } }),
  )
  await page.goto('/studio/#/cong-cu')
  await expect(page.getByRole('alert')).toContainText('Mất kết nối khi theo dõi việc.')
  await page.getByLabel('Tên người nói').fill('Mai')
  await page
    .getByLabel('Tệp ghi âm')
    .setInputFiles({ name: 'mai.wav', mimeType: 'audio/wav', buffer: wav() })
  await expect(page.getByRole('button', { name: 'Tạo gói ZIP' })).toBeEnabled()
})

test('text, number and textarea fields share resting, hover and focus outlines', async ({ page }) => {
  await setup(page)
  await page.goto('/studio/#/cong-cu')
  await page.locator('select[name=mode]').selectOption('urls')
  for (const selector of ['input[name=speaker]', 'input[name=minutes]', 'textarea[name=urls]']) {
    const field = page.locator(selector)
    await page.mouse.move(1, 1)
    await expect(field).toHaveCSS('border-color', await tokenColor(page, '--border-strong'))
    await field.hover()
    await expect(field).toHaveCSS('border-color', await tokenColor(page, '--faint'))
    await field.focus()
    await expect(field).toHaveCSS('outline-style', 'solid')
    await expect(field).toHaveCSS('outline-color', await tokenColor(page, '--gold'))
    await field.blur()
  }
})
