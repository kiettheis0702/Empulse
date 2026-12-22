import { expect, type Page } from '@playwright/test'

export async function expectConnectionNotice(page: Page) {
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText('Không kết nối được máy chủ ViVoice.')
  const retry = page.getByRole('button', { name: 'Thử lại', exact: true })
  await expect(retry).toHaveCount(1)
  await expect(retry).toBeVisible()
  await expect(retry).toBeEnabled()
}
