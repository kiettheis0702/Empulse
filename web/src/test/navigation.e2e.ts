import { test, expect } from '@playwright/test'

test('Năm nhóm, liên kết cũ, tham số, mặc định và tab gần nhất', async ({ page }) => {
  await page.route('**/v1/**', (r) => r.fulfill({ status: 404, json: { detail: 'Không tìm thấy' } }))
  await page.goto('/studio/')
  const rail = page.locator('.rail-item')
  await expect(rail).toHaveText(['Trò chuyện', 'Video', 'Giọng đọc', 'Công cụ', 'Cài đặt'])
  await expect(page.locator('.rail [aria-current]')).toHaveText('Trò chuyện')
  await rail.nth(2).click()
  await expect(page).toHaveURL('/studio/#/tao-giong')
  await page.getByRole('link', { name: 'Phát âm' }).click()
  await rail.nth(3).click()
  await expect(page).toHaveURL('/studio/#/cong-cu')
  await rail.nth(2).click()
  await expect(page).toHaveURL('/studio/#/phat-am')
  for (const [id, label, group] of [
    ['tro-chuyen', 'Trò chuyện', 'Trò chuyện'],
    ['abc', 'Trò chuyện', 'Trò chuyện'],
    ['video', 'Kho video', 'Video'],
    ['dung-moi', 'Dựng mới', 'Video'],
    ['bien-tap', 'Biên tập', 'Video'],
    ['kho-mau', 'Kho mẫu', 'Video'],
    ['cai-dat', 'Cài đặt', 'Cài đặt'],
    ['cong-cu', 'Công cụ', 'Công cụ'],
    ['mo-hinh', 'Mô hình', 'Công cụ'],
    ['tao-giong', 'Tạo giọng'],
    ['kho-giong?voice=vy', 'Kho giọng'],
    ['phat-am', 'Phát âm'],
    ['hieu-ung', 'Hiệu ứng'],
    ['long-tieng', 'Lồng tiếng'],
    ['du-an?slug=abc', 'Dự án giọng'],
    ['so-ab?session=123', 'So A/B'],
  ]) {
    await page.goto('/studio/#/' + id)
    await expect(page).toHaveTitle('ViVoice Studio · ' + label)
    await expect(page.locator('.rail [aria-current]')).toHaveText(group ?? 'Giọng đọc')
    await expect(page).toHaveURL('/studio/#/' + id)
    if (id.startsWith('so-ab')) await expect(page.locator('.page-tabs')).not.toContainText('So A/B')
  }
})
