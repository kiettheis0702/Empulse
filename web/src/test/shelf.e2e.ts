import { expect, test } from '@playwright/test'
import { voices, wav } from './fixtures/library'

test('Kho mẫu tìm theo loại, phát độc quyền, dừng khi rời và mở đúng mẫu', async ({ page }) => {
  const sounds = ['Đánh dấu', 'Chuông', 'Gõ cửa'].map((use, i) => ({
    use,
    name: i === 0 ? 'Lướt nhanh' : use,
    id: String(i),
    duration: 2,
    category: 'Tiếng đồ vật',
    url: '/test/' + i,
  }))
  await page.addInitScript(() => {
    const active = new Set()
    Object.defineProperty(window, 'Audio', {
      value: class {
        play() {
          active.add(this)
          document.body.dataset.active = String(active.size)
          return Promise.resolve()
        }
        pause() {
          active.delete(this)
          document.body.dataset.active = String(active.size)
        }
        removeAttribute() {}
        load() {}
      },
    })
  })
  await page.route('**/v1/**', (r) =>
    r.fulfill({
      json: r.request().url().endsWith('/shelf')
        ? {
            sounds,
            counts: { sounds: 3, templates: 1 },
            templates: [{ name: 'Xe', group: 'Xe', description: 'Đẹp', id: 'auto/xe' }],
          }
        : { jobs: [], items: [] },
    }),
  )
  await page.goto('/studio/#/kho-mau')
  const buttons = page.locator('.sound button')
  await expect(buttons).toHaveCount(3)
  for (const i of [0, 2, 1]) {
    await buttons.nth(i).click()
    await expect(page.locator('body')).toHaveAttribute('data-active', '1')
  }
  const search = page.getByLabel('Tìm trong kho mẫu')
  for (const text of ['DANH DAU', 'đánh dấu', 'luot nhanh', 'Lướt nhanh']) {
    await search.fill(text)
    await expect(buttons).toHaveCount(1)
    await expect(page.locator('.sound p')).toHaveText('Đánh dấu')
  }
  await search.fill('không khớp')
  await page.getByText('Xóa bộ lọc').click()
  await buttons.first().click()
  await page.getByRole('button', { name: /Mẫu video/ }).click()
  await expect(page.locator('body')).toHaveAttribute('data-active', '0')
  await page.getByText('Dựng theo mẫu').click()
  await expect(page).toHaveURL(/dung-moi\?mau-video=auto%2Fxe/)
})

test('Clip hiển thị giờ hôm nay và ngày khi đọc từ hôm trước', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T10:00:00'))
  let indexed = '2026-12-23T09:12:00'
  await page.route('**/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/shelf/clips'))
      return route.fulfill({ json: { items: [], folder: 'Kho', indexed_at: Date.parse(indexed) / 1000 } })
    if (path.endsWith('/shelf')) return route.fulfill({ json: { counts: { clips: 0 }, sounds: [] } })
    if (path.endsWith('/work/jobs')) return route.fulfill({ json: [] })
    return route.fulfill({ json: { items: [], jobs: [] } })
  })
  await page.goto('/studio/#/kho-mau?loai=clip')
  await expect(page.locator('.under')).toContainText('đọc lúc 09:12')
  indexed = '2026-12-21T09:12:00'
  await page.reload()
  await expect(page.locator('.under')).toContainText('đọc ngày 21/12')
})

test('Máy này giữ kết quả và dọn đúng khoảng đã xác nhận', async ({ page }) => {
  const requests: unknown[] = []
  await page.route('**/v1/**', (r) => {
    const { pathname, searchParams } = new URL(r.request().url())
    if (pathname.endsWith('/settings'))
      return r.fulfill({ json: { ports: { studio: 8010, serve: 8010 }, saved_ui: 'next' } })
    if (pathname.endsWith('/cache')) {
      if (r.request().method() === 'POST') requests.push(r.request().postDataJSON())
      return r.fulfill({
        json: {
          total_takes: 5,
          total_bytes: 4096,
          freed_bytes: searchParams.get('days') === '90' ? 1024 : 2048,
        },
      })
    }
    if (pathname.endsWith('/machine'))
      return r.fulfill({
        json: {
          checking: r.request().method() === 'POST',
          result: { rows: [[true, 'CapCut', 'Đã cài bản 10.0']] },
        },
      })
    return r.fulfill({ json: { jobs: [], items: [] } })
  })
  await page.goto('/studio/#/cai-dat')
  await page.getByText('Kiểm tra lại').click()
  await expect(page.getByText('Đã cài bản 10.0')).toBeVisible()
  await expect(page.getByText('Dọn 2 KB')).toBeVisible()
  await page.getByLabel('Chọn', { exact: true }).selectOption('90')
  page.once('dialog', (d) => d.dismiss())
  await page.getByText('Dọn 1 KB').click()
  expect(requests).toEqual([])
  page.once('dialog', (d) => d.accept())
  await page.getByText('Dọn 1 KB').click()
  await expect.poll(() => requests).toEqual([{ days: 90, expected_bytes: 1024 }])
})

test('Nghe âm thanh trong kho dừng giọng đang phát và rời trang thì dừng tiếng', async ({ page }) => {
  await page.route('**/v1/**', (r) => {
    const path = new URL(r.request().url()).pathname
    if (path === '/v1/library/voices') return r.fulfill({ json: { voices } })
    if (path.startsWith('/v1/voices/'))
      return r.fulfill({
        json: {
          ...voices[0],
          tuning: { engine: 'vieneu' },
          verdicts: [],
          mistakes: [],
          projects: [],
          known_issues: [],
        },
      })
    if (path.startsWith('/v1/assets/')) return r.fulfill({ body: wav(), contentType: 'audio/wav' })
    if (path === '/v1/shelf')
      return r.fulfill({
        json: {
          counts: { sounds: 1 },
          sounds: [
            { id: 'tap', category: 'Tiếng đồ vật', use: 'Gõ cửa', duration: 16, url: '/v1/assets/tap' },
          ],
        },
      })
    return r.fulfill({ json: { jobs: [], items: [] } })
  })
  await page.addInitScript(() => {
    const elements = new Set<HTMLMediaElement>()
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      elements.add(this)
      return play.call(this)
    }
    Object.defineProperty(document, 'playingCount', {
      get: () => Array.from(elements).filter((el) => !el.paused).length,
    })
  })
  const count = () => page.evaluate(() => Reflect.get(document, 'playingCount'))
  await page.goto('/studio/#/kho-giong')
  await page
    .getByRole('button', { name: /Hải Đăng/ })
    .first()
    .click()
  await page.getByRole('button', { name: 'Phát Mẫu gốc', exact: true }).click()
  await expect.poll(count).toBe(1)
  await page.goto('/studio/#/kho-mau')
  await expect(page.locator('footer small')).toHaveText('Mẫu gốc')
  await page.locator('.sound button').click()
  await expect(page.locator('footer small')).toHaveCount(0)
  await expect.poll(count).toBe(1)
  await page.goto('/studio/#/bien-tap')
  await expect.poll(count).toBe(0)
})
