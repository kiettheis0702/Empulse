import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
const fixture = JSON.parse(readFileSync('src/test/fixtures/edit.json', 'utf8'))

test('Bản dài, xung đột khi kéo, mở bản AI và hoàn tác về bản đang làm', async ({ page }) => {
  const segments = Array.from({ length: 200 }, (_, i) => ({
    ...fixture.segments[0],
    index: i + 1,
    transition: 'cut',
    speed: 1,
    start: i * 27,
    end: (i + 1) * 27,
  }))
  const captions = Array.from({ length: 500 }, (_, i) => ({
    t0: i * 10,
    t1: i * 10 + 4,
    words: Array.from({ length: 6 }, (_, j) => ({
      text: 'Chào',
      t0: i * 10 + j * 0.5,
      t1: i * 10 + (j + 1) * 0.5,
    })),
  }))
  const project = {
    fps: 25,
    source: 'tep:1',
    width: 1080,
    height: 1920,
    segments,
    captions,
    sfx_cues: [],
    vfx_cues: [],
    brolls: [],
    callouts: [
      { index: 1, title: 'Của tôi', subtitle: '', style: 'glass-gold', timeline_start: 100, duration: 800 },
    ],
  }
  const doc = {
    base: 'a',
    updated: 1,
    title: 'Bài dài',
    project,
    assets: { 'tep:1': { url: '/preview.mp4', name: 'Bài dài', peaks: [] } },
    missing: [],
    pending: [],
    windows: [],
  }
  const writes: string[] = []
  await page.route('**/v1/**', (r) => {
    const url = new URL(r.request().url())
    if (url.pathname.endsWith('/sessions/1')) {
      if (r.request().method() === 'PUT') {
        const data = r.request().postDataJSON()
        writes.push(data.base)
        if (data.base !== doc.base) return r.fulfill({ status: 409, json: { detail: 'AI' } })
        doc.base = 'c'
        doc.project = data.project
        return r.fulfill({ json: { base: 'c', windows: [] } })
      }
      return r.fulfill({ json: doc })
    }
    return r.fulfill({ json: url.pathname.endsWith('/work/jobs') ? [] : { items: [], jobs: [] } })
  })
  await page.goto('/studio/#/bien-tap?ban=1')
  await expect(page.locator('.film .clip')).toHaveCount(200)
  const clip = page.locator('.text .clip')
  const rect = (await clip.boundingBox())!
  await page.mouse.move(rect.x + 18, rect.y + 10)
  await page.mouse.down()
  doc.base = 'b'
  doc.project.callouts[0].title = 'AI sửa'
  await page.mouse.move(rect.x + 48, rect.y + 10)
  await page.mouse.up()
  const before = await page.evaluate(() => {
    const e = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(e)
    return e.defaultPrevented
  })
  expect(before).toBeTruthy()
  await page.getByText('Xem bản mới').click()
  expect(writes).toContain('a')
  const title = page.getByLabel('Dòng chính')
  await expect(title).toHaveValue('AI sửa')
  await page.keyboard.press('Control+z')
  await expect(title).toHaveValue('Của tôi')
  await page.getByRole('button', { name: 'Phụ đề', exact: true }).click()
  await expect(page.locator('.cue input')).toHaveCount(500)
  await page.locator('.cue input').first().press('s')
  await expect(page.locator('.film .clip')).toHaveCount(200)
  await expect.poll(() => doc.base).toBe('c')
  expect(doc.project.callouts[0].timeline_start).toBeGreaterThan(100)
  expect(doc.project.callouts[0].title).toBe('Của tôi')
  expect(writes).toContain('b')
})

test('Rời Bàn dựng dừng video, tiếng và hủy yêu cầu khung hình', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const running = new Set<HTMLMediaElement>()
    const frames = new Set<number>()
    Object.assign(window, { mediaStats: () => [running.size, frames.size] })
    HTMLMediaElement.prototype.play = async function () {
      running.add(this)
    }
    HTMLMediaElement.prototype.pause = function () {
      running.delete(this)
    }
    HTMLVideoElement.prototype.requestVideoFrameCallback = () => {
      frames.add(12)
      return 12
    }
    HTMLVideoElement.prototype.cancelVideoFrameCallback = (id) => {
      frames.delete(id)
    }
  })
  const doc = {
    base: 'a',
    title: 'Dựng',
    updated: 1,
    windows: [],
    assets: { x: { url: '/clip.mp4', peaks: [] } },
    missing: [],
    pending: [],
    project: {
      source: 'x',
      width: 1080,
      height: 1920,
      segments: [{ ...fixture.segments[0], start: 0, speed: 1 }],
      fps: 25,
      captions: [],
      callouts: [],
      brolls: [],
      vfx_cues: [],
      sfx_cues: [{ time: 0, sfx_id: 'a', gain: 0.35 }],
    },
  }
  await page.route('**/v1/**', (r) => {
    const p = new URL(r.request().url()).pathname
    return r.fulfill({
      json: p.endsWith('/sessions/1')
        ? doc
        : p.endsWith('/shelf')
          ? { sounds: [{ id: 'a', url: '/a.wav', duration: 2 }] }
          : p.endsWith('/work/jobs') || p.endsWith('/sessions')
            ? []
            : { jobs: [], items: [] },
    })
  })
  await page.goto('/studio/#/bien-tap?ban=1')
  const stats = () => page.evaluate(() => (window as unknown as { mediaStats: () => number[] }).mediaStats())
  await page.getByRole('button', { name: 'Phát', exact: true }).click()
  await expect.poll(async () => [...(await stats()), ...errors]).toEqual([2, 1])
  await page.getByRole('button', { name: 'Về Biên tập' }).click()
  await expect.poll(stats).toEqual([0, 0])
})
