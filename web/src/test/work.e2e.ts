import { test, expect } from '@playwright/test'
import { library } from './fixtures/videos'

test('Bốn tab Video, nguồn, bàn phím và tiến độ sau khi tải lại', async ({ page }) => {
  const data = library()
  const source = {
    ref: 'tep:1',
    name: 'mẫu.mp4',
    width: 1920,
    height: 1080,
    duration: 16,
    size: 2097152,
    kind: 'video',
    missing: false,
  }
  const job = {
    id: '3',
    title: 'Đang tải video',
    kind: 'fetch',
    owner: 'fetch:tep:1',
    state: 'running',
    progress: 42,
  }
  await page.route('**/v1/**', (r) => {
    const { pathname, searchParams } = new URL(r.request().url())
    const json = (body: unknown) => r.fulfill({ json: body })
    if (pathname === '/v1/videos-library') return json(data)
    if (pathname === '/v1/work/sources/link')
      return json(r.request().postDataJSON().url.startsWith('http') ? job : source)
    if (pathname === '/v1/work/sources') return json({ ...source, name: searchParams.get('name') })
    if (pathname.startsWith('/v1/work/sources/')) return json(source)
    if (pathname.endsWith('/cancel')) {
      job.state = 'cancelled'
      return json(job)
    }
    if (pathname === '/v1/work/jobs') return json([job])
    if (pathname === '/v1/shelf/clips') return r.fulfill({ status: 404, json: {} })
    return json({ jobs: [], items: [] })
  })
  await page.goto('/studio/#/video')
  const tabs = page.locator('.page-tabs a')
  await expect(tabs).toHaveText(['Kho video', 'Dựng mới', 'Biên tập', 'Kho mẫu'])
  await tabs.nth(1).click()
  await expect(page.getByText('Video mới nói về gì?')).toBeVisible()
  await tabs.nth(3).click()
  await expect(page.getByRole('main', { name: 'Kho mẫu' })).toBeVisible()
  await tabs.nth(2).click()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await button('Chọn trong kho').click()
  await expect(page.locator('.chooser')).toHaveCSS('width', '390px')
  await button('Clip minh họa').click()
  await expect(page.getByText('Chưa có clip nào')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button('Chọn trong kho')).toBeFocused()
  await button('Chọn trong kho').click()
  await page.locator('.chooser .video-card').first().click()
  await button('Dùng tệp này').click()
  await expect(page.locator('.source')).toContainText('mẫu.mp4')
  await button('Đổi').click()
  const chooser = page.waitForEvent('filechooser')
  await button('Chọn tệp').click()
  await (await chooser).setFiles({ name: 'nắng.mp4', mimeType: 'video/mp4', buffer: Buffer.from('a') })
  await expect(page.locator('.source')).toContainText('nắng.mp4')
  await button('Đổi').click()
  await page.locator('.drop').evaluate((el) => {
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(new File(['a'], 'thả.mp4', { type: 'video/mp4' }))
    el.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }))
  })
  await expect(page.locator('.source')).toContainText('thả.mp4')
  await button('Đổi').click()
  await page.getByLabel('Link video').fill('D:/mẫu.mp4')
  await button('Tải về').click()
  await expect(page.locator('.source')).toContainText('mẫu.mp4')
  await button('Đổi').click()
  await page.getByLabel('Link video').fill('https://example.org/sample.mp4')
  await button('Tải về').click()
  await expect(page.locator('progress')).toHaveAttribute('value', '42')
  await page.reload()
  await button('Dừng').click()
  await expect(button('Chọn tệp')).toBeVisible()
  expect(job.state).toBe('cancelled')
  await page.goto('/studio/#/bien-tap?ban=demo')
  await expect(tabs).toHaveCount(0)
  await button('Về Biên tập').click()
  await expect(tabs).toHaveCount(4)
})
