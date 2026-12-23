import { expectConnectionNotice } from './connection'
import { test, expect, type Page } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { voices, job, wav } from './fixtures/library'
import type { Voice } from '../shared/api'

async function setup(page: Page, loseResponse = false) {
  const list = structuredClone(voices)
  const writes: Record<string, unknown>[] = []
  const requests: Record<string, unknown>[] = []
  let state = 'running'
  await page.route('**/v1/**', (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname.slice(4)
    const json = (data: unknown) => route.fulfill({ json: data })
    if (path === 'library/voices') return json({ voices: list })
    if (path.startsWith('voices/')) {
      const v = list.find((v) => v.voice_id === path.split('/')[1])!
      if (request.method() === 'PATCH') {
        const patch = request.postDataJSON()
        writes.push(patch)
        v.status = patch.status as Voice['status']
        Object.assign(v.rights, patch.rights)
        return json(v)
      }
      return json({
        ...v,
        tuning: { engine: 'vieneu', steps: 24, candidates: 2 },
        samples: [{ ...v.samples[0], shared_from: 'co-mai' }],
        verdicts: [{ verdict: 'dat', note: 'Âm cuối rõ' }],
        projects: ['bai-giang'],
        known_issues: [],
        mistakes: [{ expected: 'trừ', heard: 'cộng', count: 2 }],
      })
    }
    if (path.startsWith('assets/')) return route.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (path === 'uploads') {
      expect(request.headers()['content-type']).toContain('multipart/form-data')
      return json({ upload_id: 'upload.wav', duration_sec: 8 })
    }
    if (path === 'jobs' && request.method() === 'GET') {
      return json({
        jobs:
          !new URL(request.url()).search && requests.length
            ? [
                {
                  ...job,
                  kind: 'enroll',
                  client_request_id: requests[0].client_request_id,
                  request: requests[0],
                },
              ]
            : [],
      })
    }
    if (path === 'jobs') {
      requests.push(request.postDataJSON())
      if (loseResponse) return route.abort()
    }
    if (path.endsWith('/cancel')) state = 'cancelled'
    if (path.startsWith('jobs'))
      return json({
        ...job,
        state,
        request: requests[0],
        progress: { done: 2, total: 5 },
        result: state === 'done' ? { voice_id: 'test-voice-1' } : null,
      })
    return route.fulfill({ status: 404 })
  })
  await page.goto('/studio/#/kho-giong')
  await expect(page.getByRole('main', { name: 'Kho giọng' })).toBeVisible()
  return {
    writes,
    requests,
    finish: () => {
      state = 'done'
    },
  }
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
test('bỏ lọc và mở lần lượt 55 hồ sơ, gồm giọng ngừng dùng', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await setup(page)
  await page.getByLabel('Lọc trạng thái').selectOption('all')
  const rows = page.locator('main button[aria-pressed]')
  await expect(rows).toHaveCount(55)
  for (let i = 0; i < 55; i++) {
    const row = rows.nth(i)
    const title = await row.locator('strong').innerText()
    await row.click()
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
  }
})

test('tìm lại việc lưu khi mất phản hồi, không gửi lần thứ hai', async ({ page }) => {
  const { requests } = await setup(page, true)
  await button(page, 'Thêm giọng').click()
  await page
    .getByLabel('Tệp giọng mẫu')
    .setInputFiles({ name: 'mai.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByLabel('Tên hiển thị').fill('Mai Anh')
  await button(page, 'Lưu giọng mới').click()
  await expect(page.getByText(/2\/5 bước/)).toBeVisible()
  expect(requests).toHaveLength(1)
})

test('tìm giọng, phát mẫu chung, xác nhận đổi thẻ và đọc lại sau khi tải lại', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const { writes, requests } = await setup(page)
  await page.getByLabel('Tìm giọng').fill('hai dang')
  await page.getByRole('button', { name: /Hải Đăng/ }).click()
  await expect(page.getByText('Dùng chung với co-mai')).toBeVisible()
  await expect(page.getByText('Âm cuối rõ')).toBeVisible()
  await expect(page.getByText('bai-giang')).toBeVisible()
  await expect(page.getByText(/nghe thành/)).toContainText('2 lần')
  await page.getByLabel('Tìm giọng').clear()
  await button(page, 'Phát Mẫu gốc').click()
  await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
  await page.screenshot({ path: join(tmpdir(), 'viv-b3-desktop.png') })
  expect(requests).toHaveLength(0)
  await button(page, 'Trạng thái và quyền').click()
  await page.getByRole('dialog').getByLabel('Trạng thái').selectOption('retired')
  await expect(page.getByText(/ẩn khỏi danh sách/)).toBeVisible()
  await button(page, 'Hủy').click()
  expect(writes).toHaveLength(0)
  await button(page, 'Trạng thái và quyền').click()
  await page.getByRole('dialog').getByLabel('Trạng thái').selectOption('approved')
  await page.getByLabel('Quyền sử dụng').selectOption('internal')
  await button(page, 'Xác nhận lưu').click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(writes).toEqual([
    { confirm: true, status: 'approved', rights: { commercial_ok: false, internal_only: true } },
  ])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Hải Đăng' })).toBeVisible()
  await expect(page.getByText('Đã duyệt · Chỉ thử nội bộ')).toBeVisible()
  await button(page, 'Chế độ sáng').click()
  for (const width of [1920, 1366, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 768 })
    await expect(page.getByText('Dùng chung với co-mai')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    if (width === 390) await page.screenshot({ path: join(tmpdir(), 'viv-b3-mobile.png') })
  }
})

for (const cancel of [true, false])
  test(cancel ? 'hủy lưu sau khi tải lại' : 'lưu giọng mới không đổi giọng đang dùng', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 })
    const { requests, finish } = await setup(page)
    await page.evaluate(() => sessionStorage.setItem('viv.voice', 'chosen'))
    await button(page, 'Thêm giọng').click()
    await page
      .getByLabel('Tệp giọng mẫu')
      .setInputFiles({ name: 'mai.wav', mimeType: 'audio/wav', buffer: wav() })
    await expect(page.getByText(/mai.wav · 8 giây/)).toBeVisible()
    await page.getByLabel('Tên hiển thị').fill('Mai Anh')
    await page.getByLabel('Lời mẫu').fill('Xin chào')
    await page.screenshot({ path: join(tmpdir(), 'viv-b3-enroll.png') })
    await button(page, 'Lưu giọng mới').click()
    await expect(page.getByText(/2\/5 bước/)).toBeVisible()
    expect(requests[0]).toMatchObject({
      voice_id: 'mai-anh',
      kind: 'enroll',
      upload_id: 'upload.wav',
      transcript: 'Xin chào',
    })
    if (cancel) {
      await page.reload()
      await button(page, 'Hủy lưu giọng').click()
      await expect(page.getByText('Đã hủy lưu giọng.')).toBeVisible()
    } else {
      finish()
      await button(page, 'Xem hồ sơ').click()
      await expect(page.getByRole('heading', { name: 'Mai Phương' })).toBeVisible()
    }
    expect(requests).toHaveLength(1)
    expect(await page.evaluate(() => sessionStorage.getItem('viv.voice'))).toBe('chosen')
  })

test('voice bank pairs a selected row with five detail sections', async ({ page }) => {
  await setup(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('button', { name: 'Thêm giọng', exact: true })).toHaveClass(/\bbtn-primary\b/)
  await expect(main.locator('.row[data-selected=true] .item-title')).toBeVisible()
  await expect(main.locator('.avatar')).toHaveCount(0)
  await expect(main.locator('section.surface h3.item-title')).toHaveCount(5)
  await page.setViewportSize({ width: 320, height: 720 })
  await expect(main.locator('.row .item-title').filter({ hasText: 'Nguyễn Thị' })).toHaveAttribute(
    'title',
    voices[6].display_name,
  )
  expect(await main.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})
test('UP-009 voice sample picker looks disabled while uploading', async ({ page }) => {
  await setup(page)
  await button(page, 'Thêm giọng').click()
  const input = page.getByLabel('Tệp giọng mẫu')
  const picker = page.locator('input[name=file] + .btn')
  const rest = await picker.evaluate((el) => getComputedStyle(el).backgroundColor)
  await input.evaluate((el) => ((el as HTMLInputElement).disabled = true))
  await picker.hover()
  await expect(picker).toHaveCSS('background-color', rest)
  await expect(picker).toHaveCSS('cursor', 'not-allowed')
  const faint = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--faint)'
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  })
  await expect(picker).toHaveCSS('color', faint)
})
test('voice bank offers recovery when the server is down', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ status: 500, json: { detail: 'Không thể kết nối.' } }))
  await page.goto('/studio/#/kho-giong')
  await expectConnectionNotice(page)
})
