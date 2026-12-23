import { test, expect, type Page } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const input = (page: Page) => page.getByRole('textbox', { name: 'Tin nhắn', exact: true })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const assistant = (page: Page) => page.getByRole('button', { name: /^Trợ lý:/ })
const permission = (page: Page) => page.getByRole('button', { name: /^Quyền:/ })
const effort = (page: Page) => page.getByRole('button', { name: /^Mức suy nghĩ:/ })
const choice = (page: Page, name: string) => page.getByRole('menuitemradio', { name, exact: true })
const message = { client_id: 'u', text: 'Làm video về chợ sớm.', attachments: [] }
const question = {
  request_id: 'q',
  questions: [
    {
      question: 'Bạn muốn mở đầu bằng cảnh nào?',
      header: 'Cảnh mở đầu',
      multiSelect: false,
      options: [
        { label: 'Toàn cảnh', description: 'Chợ lên đèn lúc năm giờ sáng.' },
        { label: 'Cận cảnh', description: 'Đôi tay người bán hàng.' },
      ],
    },
  ],
}
const approval = {
  request_id: 'a',
  title: 'Chạy lệnh',
  detail: 'git status',
  reason: 'Bạn đang ở chế độ Hỏi trước.',
  risk: 'low',
  can_remember: true,
}
type Row = [string, object]
async function setup(page: Page, initial: Row[] = [], fail = false) {
  const sent: Record<string, unknown>[] = []
  const answers: object[] = []
  const files: string[] = []
  const conv = {
    id: 'c',
    title: 'Chợ sớm bên sông',
    engine: 'claude',
    mode: 'auto',
    model: null,
    effort: null,
    status: 'idle',
  }
  let stops = 0
  await page.route('**/v1/**', (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname
    const json = (body: unknown, status = 200) => route.fulfill({ json: body, status })
    if (/media\/(gone|busy)$/.test(path)) return json({}, path.endsWith('gone') ? 404 : 500)
    if (path === '/v1/jobs') return json({ jobs: [] })
    if (path.includes('/studio-chat/engines/'))
      return json({
        installed: true,
        signed_in: true,
        models: ['local-model', 'basic', 'plain'],
        efforts: path.endsWith('/claude')
          ? { '': ['low', 'medium', 'high', 'xhigh', 'max'] }
          : path.endsWith('/codex')
            ? { '': ['low', 'high'], 'local-model': ['low', 'high', 'xhigh'], basic: ['low'], plain: [] }
            : { '': [] },
        asks_permission: path.endsWith('/claude'),
      })
    if (path.endsWith('/conversations'))
      return json(req.method() === 'POST' ? { ...conv, id: 'new' } : [conv])
    if (path.endsWith('/messages')) {
      sent.push(req.postDataJSON())
      if (fail && sent.length === 1) return route.abort()
      return json({ turn_id: 't' }, 202)
    }
    if (path.endsWith('/uploads')) {
      const filename = url.searchParams.get('filename')!
      files.push(filename)
      return json({ id: 'id-' + filename, filename, size: req.postDataBuffer()?.length })
    }
    if (path.includes('/answers/')) answers.push(req.postDataJSON())
    if (path.endsWith('/stop')) stops++
    if (req.method() === 'PATCH') return json(Object.assign(conv, req.postDataJSON()))
    return json({ ok: true })
  })
  await page.addInitScript((rows) => {
    class Stream {
      onmessage: ((m: MessageEvent) => void) | null = null
      onopen: (() => void) | null = null
      onerror: (() => void) | null = null
      closed = false
      constructor(url: string) {
        const after = Number(new URL(url, location.href).searchParams.get('after'))
        sessionStorage.setItem('cursor', String(after))
        const history: Row[] = JSON.parse(sessionStorage.rows ?? JSON.stringify(rows))
        const emit = ([type, data]: Row, i: number) =>
          this.onmessage?.(
            new MessageEvent('message', { data: JSON.stringify({ type, data, seq: i + 1, turn_id: 't' }) }),
          )
        window.addEventListener('row', (e) => {
          if (this.closed) return
          const row = (e as CustomEvent<Row>).detail
          history.push(row)
          sessionStorage.rows = JSON.stringify(history)
          emit(row, history.length - 1)
        })
        window.addEventListener('disconnect', () => {
          if (!this.closed) this.onerror?.()
        })
        queueMicrotask(() => {
          if (!this.closed) {
            this.onopen?.()
            history.forEach((row, i) => {
              if (i >= after) emit(row, i)
            })
          }
        })
      }
      close() {
        this.closed = true
      }
    }
    Object.assign(window, { EventSource: Stream })
  }, initial)
  await page.goto('/studio/#/tro-chuyen')
  await expect(input(page)).toBeVisible()
  return { sent, answers, files, stops: () => stops }
}
async function emit(page: Page, ...rows: Row[]) {
  await page.evaluate(
    (rows) => rows.forEach((detail) => window.dispatchEvent(new CustomEvent('row', { detail }))),
    rows,
  )
}
test('đổi trợ lý có xác nhận, mô hình từ CLI và vạch chuyển phiên', async ({ page }, testInfo) => {
  await setup(page)
  const agent = assistant(page)
  const menu = page.getByRole('menu', { name: 'Trợ lý và mô hình' })
  await expect(agent).toHaveAccessibleName('Trợ lý: Claude, mô hình mặc định')
  await agent.click()
  page.once('dialog', (dialog) => dialog.dismiss())
  await choice(page, 'Antigravity').click()
  await expect(agent).toHaveAccessibleName('Trợ lý: Claude, mô hình mặc định')
  await expect(choice(page, 'Claude')).toBeChecked()
  await expect(choice(page, 'Mặc định')).toBeChecked()
  await expect(choice(page, 'Opus')).toBeVisible()
  page.on('dialog', (dialog) => dialog.accept())
  await choice(page, 'Codex').click()
  await expect(agent).toHaveAccessibleName('Trợ lý: Codex, mô hình mặc định')
  await expect(menu).toBeVisible()
  await expect(choice(page, 'Codex')).toBeChecked()
  // Before the first message this is only a setting: keep the suggestions, draw no divider.
  await emit(page, ['notice', { kind: 'engine', engine: 'claude' }])
  await expect(page.getByRole('log')).toContainText('Bạn muốn bắt đầu từ đâu?')
  await expect(page.getByRole('log')).not.toContainText('Từ đây dùng')
  await emit(page, ['turn_start', message], ['turn_end', { status: 'done' }], ['notice', { kind: 'engine', engine: 'codex' }])
  await expect(page.getByRole('log')).toContainText('Từ đây dùng Codex')
  await expect(page.getByRole('log')).not.toContainText('Từ đây dùng Claude')
  await choice(page, 'local-model').click()
  await expect(menu).toHaveCount(0)
  await expect(agent).toHaveText('local-model')
  await agent.click()
  await expect(choice(page, 'local-model')).toBeChecked()
  await choice(page, 'Antigravity').click()
  await expect(agent).toHaveAccessibleName('Trợ lý: Antigravity, mô hình mặc định')
  await expect(choice(page, 'Mặc định')).toBeChecked()
  await expect(button(page, 'Quyền: Tự làm')).toBeDisabled()
  await expect(effort(page)).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByText(/Antigravity có thể tự đọc/)).toBeVisible()
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 820 })
    await page.locator('html').evaluate((el, dark) => el.classList.toggle('dark', dark), width !== 390)
    const box = page.locator('.chat-compose')
    expect(await box.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await box.screenshot({ path: testInfo.outputPath('controls-' + width + '.png') })
  }
})
test('chưa đăng nhập, kiểm tra lại và thiếu CLI', async ({ page }) => {
  await setup(page)
  await page.route('**/engines/claude', (route) =>
    route.fulfill({ json: { installed: true, signed_in: false, models: [], efforts: { '': ['high'] } } }))
  await page.reload()
  await expect(page.getByText('claude auth login')).toBeVisible()
  await expect(button(page, 'Gửi')).toHaveJSProperty('disabled', true)
  await expect(effort(page)).toBeDisabled()
  await assistant(page).click()
  await expect(page.getByRole('group', { name: 'Trợ lý' })).toContainText('Chưa đăng nhập')
  await expect(choice(page, 'Opus')).toBeDisabled()
  await expect(choice(page, 'Mặc định')).toBeDisabled()
  await page.keyboard.press('Escape')
  await page.route('**/engines/claude', (route) =>
    route.fulfill({ json: { installed: false, signed_in: null, models: [] } }))
  await button(page, 'Kiểm tra lại').click()
  await expect(page.getByText(/Chưa cài Claude/)).toBeVisible()
})
test('gửi, đọc chữ dần, trả lời, duyệt, từ chối, tải lại và dừng', async ({ page }) => {
  const api = await setup(page)
  const log = page.getByRole('log')
  await input(page).fill(message.text)
  await input(page).press('Enter')
  await expect.poll(() => api.sent.length).toBe(1)
  const msg = api.sent[0]
  await emit(page, ['notice', { kind: 'queued', ...msg }])
  await expect(log).toContainText('Đang xếp hàng')
  await emit(page, ['turn_start', msg], ['text', { message_id: 'm', text: 'Đang' }])
  await expect(log.getByText('Đang', { exact: true })).toBeVisible()
  await emit(page, ['text', { message_id: 'm', text: 'Đang viết' }], ['question', question])
  await expect(log.getByText(message.text)).toHaveCount(1)
  await expect(log.getByText('Đang', { exact: true })).toHaveCount(0)
  await expect(log.locator(':focus')).toHaveCount(1)
  await page.getByText('Toàn cảnh', { exact: true }).click()
  await button(page, 'Trả lời').click()
  await expect
    .poll(() => api.answers)
    .toEqual([{ answers: { [question.questions[0].question]: 'Toàn cảnh' } }])
  await emit(page, ['answered', { request_id: 'q', ...api.answers[0] }], ['approval', approval])
  await button(page, 'Cho phép').click()
  await expect.poll(() => api.answers[1]).toEqual({ allow: true })
  await emit(
    page,
    ['answered', { request_id: 'a', allow: true }],
    ['approval', { ...approval, request_id: 'b', can_remember: false, detail: 'x'.repeat(2400) + 'HẾT' }],
  )
  await expect(log).toContainText('HẾT')
  await expect(button(page, 'Luôn cho phép trong hội thoại này')).toHaveCount(0)
  await button(page, 'Từ chối').click()
  await expect.poll(() => api.answers[2]).toEqual({ allow: false })
  await emit(page, ['answered', { request_id: 'b', allow: false }])
  await page.reload()
  await expect(log).toContainText('Đang viết')
  await expect(log.getByText(message.text)).toHaveCount(1)
  await button(page, 'Dừng').click()
  await expect.poll(api.stops).toBe(1)
  await emit(page, ['turn_end', { status: 'stopped' }])
  await expect(log).toContainText('Đã dừng')
})
test('Markdown chỉ mở liên kết web khi bấm, giữ HTML thành chữ', async ({ page }) => {
  const requests: string[] = []
  await page.route('https://example.org/**', (r) => {
    requests.push(r.request().url())
    return r.abort()
  })
  const html = '<img src=x onerror=alert(1)>'
  await setup(page, [
    [
      'text',
      {
        message_id: 'm',
        text:
          html +
          '\n\n[x](javascript:alert(2)) [nguồn](https://example.org/) ![ảnh](https://example.org/track)',
      },
    ],
  ])
  const log = page.getByRole('log')
  await expect(log).toContainText(html)
  await expect(log).toContainText('[x](javascript:alert(2))')
  await expect(log.locator('img')).toHaveCount(0)
  await expect(log.locator('a')).toHaveCount(1)
  await expect(log.getByRole('link', { name: 'nguồn' })).toHaveAttribute('target', '_blank')
  await expect(log.locator('a')).toHaveAttribute('rel', 'noopener noreferrer')
  expect(requests).toEqual([])
})
test('giữ bản nháp, bộ gõ, dán ảnh, thả tệp và gửi lại cùng mã', async ({ page }) => {
  const api = await setup(page, [], true)
  await button(page, 'Làm video từ ý tưởng').click()
  await expect(input(page)).not.toHaveValue('')
  await input(page).fill('Ý tưởng')
  await input(page).press('Shift+Enter')
  await input(page).dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.items.add(new File(['a'], 'chợ.png', { type: 'image/png' }))
    document
      .querySelector('textarea')!
      .dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
  })
  await expect(page.getByText('chợ.png')).toBeVisible()
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.items.add(new File(['b'], 'ghi âm.wav'))
    document
      .querySelector('textarea')!
      .dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true }))
  })
  await expect(page.getByText('ghi âm.wav')).toBeVisible()
  expect(api.sent).toHaveLength(0)
  await page.reload()
  await expect(input(page)).toHaveValue('Ý tưởng\n')
  await button(page, 'Gửi').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(input(page)).toHaveValue('Ý tưởng\n')
  await input(page).press('Enter')
  await expect.poll(() => api.sent.length).toBe(2)
  expect(api.sent[1]).toEqual(api.sent[0])
  expect(api.sent[1].attachments).toEqual(['id-chợ.png', 'id-ghi âm.wav'])
  expect(api.sent[1].client_id).toBeTruthy()
  await expect(input(page)).toHaveValue('')
})
test('không kéo xuống khi đang đọc tin cũ, mất kết nối, hạn mức và ngắt', async ({ page }) => {
  await setup(page, [
    ['turn_start', message],
    ['text', { message_id: 'm', text: 'Đoạn văn.\n\n'.repeat(100) }],
  ])
  const log = page.getByRole('log')
  await expect(log).toContainText('Đoạn văn.')
  await log.evaluate((el) => {
    el.scrollTop = 0
  })
  await expect(button(page, 'Tới tin mới nhất')).toBeVisible()
  await emit(
    page,
    ['text', { message_id: 'n', text: 'Kết thúc' }],
    ['notice', { kind: 'rate_limit', resets_at: 1800000000 }],
    ['turn_end', { status: 'interrupted' }],
  )
  expect(await log.evaluate((el) => el.scrollTop)).toBe(0)
  await button(page, 'Tới tin mới nhất').click()
  await expect(log).toContainText('Hết hạn mức')
  await expect(button(page, 'Tiếp tục')).toBeInViewport()
  await page.evaluate(() => window.dispatchEvent(new Event('disconnect')))
  await expect(page.getByText(/Mất kết nối/)).toBeVisible()
})
test('cuộn lên giữa lúc chữ đang chạy không bị kéo về cuối', async ({ page }) => {
  await setup(page, [
    ['turn_start', message],
    ['text', { message_id: 'm', text: 'Đoạn văn.\n\n'.repeat(100) }],
  ])
  const log = page.getByRole('log')
  await expect(log).toContainText('Đoạn văn.')
  // Text grows every frame, as in a fast reply. The reader moves up in the middle of it.
  await log.evaluate(async (el) => {
    for (let i = 0; i < 30; i++) {
      const data = { message_id: 'n', text: 'Dòng mới.\n\n'.repeat(i + 1) }
      window.dispatchEvent(new CustomEvent('row', { detail: ['text', data] }))
      if (i === 10) el.scrollTop = 200
      await new Promise(requestAnimationFrame)
    }
  })
  expect(await log.evaluate((el) => el.scrollTop)).toBe(200)
  await expect(button(page, 'Tới tin mới nhất')).toBeVisible()
})
test('vẫn theo tin mới khi video tải xong và cao thêm', async ({ page }) => {
  await setup(page, [
    ['turn_start', message],
    ['text', { message_id: 'm', text: 'Đoạn văn.\n\n'.repeat(60) }],
  ])
  const log = page.getByRole('log')
  const gap = () => log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)
  await expect(log).toContainText('Đoạn văn.')
  await expect.poll(gap).toBeLessThan(2)
  await page.evaluate(() => {
    // Not the last child: that is the "working" line, which stays below every message.
    ;(document.querySelector('.chat-messages')!.firstElementChild as HTMLElement).style.minHeight = '3000px'
  })
  await expect.poll(gap).toBeLessThan(2)
  await emit(page, ['text', { message_id: 'n', text: 'Kết thúc' }])
  await expect(page.getByText('Kết thúc')).toBeInViewport()
  await expect(button(page, 'Tới tin mới nhất')).toBeHidden()
})
for (const width of [1920, 1366, 768, 390, 320]) {
  test.describe('Khung ' + width, () => {
    test.use({ hasTouch: width <= 390, isMobile: width <= 390 })
    test('bố cục ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 1366 ? 768 : width < 700 ? 844 : 1024 })
      await setup(page)
      const shot = async (state: string) => {
        for (const theme of ['dark', 'light']) {
          await page.mouse.move(1, 1)
          const path = join(tmpdir(), 's5-chat', width + '-' + theme + '-' + state + '.png')
          await page.screenshot({ path, animations: 'disabled' })
          const size = page.viewportSize()!
          if (width < 1024) await page.setViewportSize({ ...size, width: 1100 })
          await button(page, theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối').click()
          if (width < 1024) await page.setViewportSize(size)
        }
      }
      await expect(button(page, 'Tạo giọng đọc')).toBeVisible()
      await shot('empty')
      await emit(
        page,
        ['turn_start', message],
        [
          'text',
          {
            message_id: 'm',
            text: 'Tôi sẽ theo chân người bán hàng từ lúc chợ còn tối đến khi mặt trời lên.',
          },
        ],
        ['tool_start', { tool_id: '1', label: 'Đọc tệp', detail: 'kịch bản.txt' }],
        ['tool_end', { tool_id: '1', ok: true }],
        ['tool_start', { tool_id: '2', label: 'Tra web', detail: 'chợ sớm' }],
        ['tool_end', { tool_id: '2', ok: true }],
        ['text', { message_id: 'n', text: 'Có hai cách mở đầu cho **30 giây** đầu tiên.' }],
        ['question', question],
      )
      await expect(page.getByText('Đã làm 2 bước')).toBeVisible()
      await shot('thread')
      await page.getByText('Đã làm 2 bước').click()
      await expect(page.getByText('Đọc tệp', { exact: true })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (width <= 390) {
        await button(page, 'Danh sách hội thoại').click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await button(page, 'Khung xem video').click()
        await expect(page.getByRole('dialog')).toBeVisible()
      }
    })
  })
}

test('khung xem bên phải, chọn nhiều đáp án, nhập ý khác, ghi nhớ và đăng nhập', async ({ page }) => {
  const api = await setup(page, [
    ['turn_start', message],
    [
      'question',
      {
        request_id: 'many',
        questions: [
          { ...question.questions[0], multiSelect: true },
          { ...question.questions[0], question: 'Bạn muốn quay lúc nào?' },
        ],
      },
    ],
  ])
  await button(page, 'Khung xem video').click()
  await expect(page.getByRole('complementary', { name: 'Khung xem video' })).toBeVisible()
  await button(page, 'Khung xem video').click()
  await page.getByText('Toàn cảnh', { exact: true }).first().click()
  await page.getByText('Cận cảnh', { exact: true }).first().click()
  await expect(button(page, 'Trả lời')).toBeDisabled()
  await page.getByLabel('Ý khác cho câu 2').fill('Bình minh')
  await button(page, 'Trả lời').click()
  await expect
    .poll(() => api.answers[0])
    .toEqual({
      answers: {
        [question.questions[0].question]: 'Toàn cảnh, Cận cảnh',
        'Bạn muốn quay lúc nào?': 'Bình minh',
      },
    })
  await emit(page, ['answered', { request_id: 'many', ...api.answers[0] }], ['approval', approval])
  await button(page, 'Luôn cho phép trong hội thoại này').click()
  await expect.poll(() => api.answers[1]).toEqual({ allow: true, always: true })
  await emit(page, [
    'turn_end',
    { status: 'failed', error: 'Chưa đăng nhập. Chạy claude auth login.', retryable: true },
  ])
  await expect(page.getByRole('log')).toContainText('claude auth login')
  await expect(button(page, 'Cho phép')).toHaveCount(0)
})
test('cấu hình, đổi trang, gắn mốc video và nối lại từ số thứ tự đã lưu', async ({ page }) => {
  const api = await setup(page)
  await assistant(page).click()
  await choice(page, 'Sonnet').click()
  await expect(assistant(page)).toHaveText('Claude Sonnet')
  await permission(page).click()
  await choice(page, 'Hỏi trước').click()
  await expect(permission(page)).toHaveAccessibleName('Quyền: Hỏi trước')
  await input(page).fill('Chữ to quá.')
  await button(page, 'Công cụ').click()
  await expect(input(page)).toHaveCount(0)
  await button(page, 'Trò chuyện').click()
  await expect(input(page)).toHaveValue('Chữ to quá.')
  const ctx = { slug: 'cho-som', scene_id: '3', frame_id: 'frame', at_sec: 23 }
  await page.evaluate((detail) => window.dispatchEvent(new CustomEvent('studio:attach', { detail })), ctx)
  await expect(page.getByText('Cảnh 3 · 0:23')).toBeVisible()
  await input(page).press('Enter')
  await expect.poll(() => api.sent[0]?.context).toEqual(ctx)
  await emit(page, ['turn_start', message], ['text', { message_id: 'm', text: 'Đã đọc' }])
  await page.evaluate(() => window.dispatchEvent(new Event('disconnect')))
  await expect(page.getByText(/Mất kết nối/)).toBeVisible()
  await expect(page.getByText(/Mất kết nối/)).toHaveCount(0)
  expect(await page.evaluate(() => sessionStorage.getItem('cursor'))).toBe('2')
  await expect(page.getByText('Đã đọc', { exact: true })).toHaveCount(1)
})
test('tin đầu gửi lỗi vẫn thuộc hội thoại vừa tạo, không nhân đôi khi tải lại', async ({ page }) => {
  const api = await setup(page, [], true)
  let created = false
  await page.route('**/studio-chat/conversations', (route) => {
    if (route.request().method() === 'POST') created = true
    const conv = {
      id: 'first',
      title: 'Trò chuyện mới',
      mode: 'auto',
      engine: 'claude',
      model: null,
      status: 'idle',
    }
    return route.fulfill({ json: route.request().method() === 'POST' ? conv : created ? [conv] : [] })
  })
  await page.route('**/studio-chat/conversations/first', (route) =>
    route.fulfill({
      json: { id: 'first', title: 'Dựng clip', mode: 'auto', engine: 'claude', model: null, status: 'idle' },
    }),
  )
  await page.reload()
  await input(page).fill('Dựng clip')
  await input(page).press('Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.reload()
  await expect(input(page)).toHaveValue('Dựng clip')
  await button(page, 'Gửi').click()
  await expect.poll(() => api.sent.length).toBe(2)
  expect(api.sent[1]).toEqual(api.sent[0])
})
test('bản dựng cũ đã dọn thì nói rõ, lỗi khác vẫn giữ khung phát', async ({ page }) => {
  const probe = page.waitForResponse((r) => r.url().endsWith('/busy') && r.request().resourceType() === 'fetch')
  await setup(page, [
    ['turn_start', message],
    ['artifact', { id: 'a', kind: 'video', title: 'Bản nháp 1', url: '/v1/videos/a/media/gone' }],
    ['artifact', { id: 'b', kind: 'video', title: 'Bản nháp 2', url: '/v1/videos/a/media/busy' }],
  ])
  await probe
  const log = page.getByRole('log')
  await expect(log.getByText('Tệp này không còn trên máy')).toHaveCount(1)
  await expect(log.getByLabel('Bản nháp 1', { exact: true })).toHaveCount(0)
  await expect(log.getByLabel('Bản nháp 2', { exact: true })).toBeVisible()
})
test('thẻ hết hạn khi trả lời muộn và thẻ tệp chịu được trường mới', async ({ page }) => {
  await setup(page, [
    ['turn_start', message],
    ['artifact', { id: 'a', kind: 'video', title: 'Bản nháp', url: '/v1/videos/a/media/a', extra: 'v2' }],
    ['approval', approval],
  ])
  await page.route('**/answers/*', (route) => route.fulfill({ status: 409, json: { detail: 'Đã đóng' } }))
  await button(page, 'Cho phép').click()
  await expect(page.getByRole('alert')).toContainText('hết hiệu lực')
  await expect(button(page, 'Cho phép')).toBeDisabled()
  await expect(page.getByRole('log')).toContainText('Bản nháp')
})

test('bàn phím chọn trợ lý, mô hình và quyền, Escape trả tiêu điểm', async ({ page }) => {
  await setup(page)
  await expect(button(page, 'Gửi')).toHaveJSProperty('disabled', false)
  await expect(button(page, 'Gửi')).toHaveAttribute('aria-disabled', 'true')
  await expect(button(page, 'Gửi')).toHaveAttribute('title', 'Gửi')
  const agent = assistant(page)
  const press = async (key: string, target: string) => {
    await page.keyboard.press(key)
    await expect(choice(page, target)).toBeFocused()
  }
  await expect(agent).toHaveAttribute('aria-haspopup', 'menu')
  await agent.press('Enter')
  await expect(agent).toHaveAttribute('aria-expanded', 'true')
  await expect(choice(page, 'Claude')).toBeFocused()
  await expect(choice(page, 'Claude')).toHaveCSS('outline-style', 'solid')
  await press('ArrowDown', 'Codex')
  await press('End', 'Antigravity')
  await press('Home', 'Claude')
  await press('ArrowRight', 'Mặc định')
  await press('End', 'Haiku')
  await press('ArrowUp', 'Sonnet')
  await press('ArrowLeft', 'Claude')
  await press('ArrowRight', 'Mặc định')
  await press('ArrowDown', 'Opus')
  await page.keyboard.press('Enter')
  await expect(agent).toHaveText('Claude Opus')
  await expect(agent).toHaveAttribute('aria-expanded', 'false')
  await agent.press('Space')
  await press('ArrowRight', 'Opus')
  await page.keyboard.press('Escape')
  await expect(agent).toBeFocused()
  await agent.press('Enter')
  await press('ArrowDown', 'Codex')
  page.once('dialog', (dialog) => dialog.accept())
  await page.keyboard.press('Enter')
  await expect(agent).toHaveText('Codex')
  await expect(choice(page, 'Codex')).toBeFocused()
  await press('ArrowRight', 'Mặc định')
  await press('ArrowDown', 'local-model')
  await page.keyboard.press('Enter')
  await expect(agent).toHaveText('local-model')
  const mode = permission(page)
  await mode.press('Enter')
  await expect(choice(page, 'Tự làm')).toBeFocused()
  await press('End', 'Chỉ bàn')
  await press('ArrowUp', 'Hỏi trước')
  await page.keyboard.press('Space')
  await expect(mode).toHaveText('Hỏi trước')
  await expect(mode).toHaveAttribute('aria-expanded', 'false')
  await mode.press('Enter')
  await expect(choice(page, 'Hỏi trước')).toBeFocused()
  await expect(choice(page, 'Hỏi trước')).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(mode).toBeFocused()
})

test('chọn mức suy nghĩ bằng bàn phím trước khi tạo hội thoại', async ({ page }) => {
  await setup(page)
  const created: object[] = []
  await page.route('**/studio-chat/conversations', (route) => {
    const req = route.request()
    if (req.method() === 'GET') return route.fulfill({ json: [] })
    created.push(req.postDataJSON())
    return route.fulfill({ json: { id: 'new', title: 'Mới', ...req.postDataJSON() } })
  })
  await page.reload()
  const trigger = effort(page)
  await expect(trigger).toHaveText('Suy nghĩ')
  await expect(trigger).toHaveAttribute('title', 'Mức suy nghĩ: mặc định')
  await trigger.press('Enter')
  await expect(choice(page, 'Mặc định')).toBeFocused()
  await expect(choice(page, 'Mặc định')).toHaveAccessibleDescription('Claude tự chọn mức.')
  await page.keyboard.press('End')
  await expect(choice(page, 'Tối đa')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Space')
  await expect(trigger).toHaveAccessibleName('Mức suy nghĩ: cao')
  await expect(trigger).toHaveAttribute('title', 'Mức suy nghĩ: cao')
  await trigger.press('Enter')
  await expect(choice(page, 'Cao')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await assistant(page).click()
  await choice(page, 'Sonnet').click()
  await expect(trigger).toHaveText('Cao')
  expect(created).toHaveLength(0)
  await input(page).fill('Làm video')
  await input(page).press('Enter')
  await expect
    .poll(() => created)
    .toEqual([{ engine: 'claude', model: 'sonnet', mode: 'auto', effort: 'high' }])
})

test('đổi trợ lý khi chưa gửi cũng trả mức suy nghĩ về mặc định', async ({ page }) => {
  await setup(page)
  await page.route('**/studio-chat/conversations', (route) => route.fulfill({ json: [] }))
  await page.reload()
  await effort(page).click()
  await choice(page, 'Cao').click()
  await assistant(page).click()
  page.once('dialog', (d) => d.accept())
  await choice(page, 'Codex').click()
  await page.keyboard.press('Escape')
  await expect(effort(page)).toHaveText('Suy nghĩ')
})

test('mức suy nghĩ theo mô hình, chỉ xóa mức không hỗ trợ trong cùng lần lưu', async ({ page }) => {
  await setup(page)
  const patches: object[] = []
  page.on('request', (r) => {
    if (r.method() === 'PATCH') patches.push(r.postDataJSON())
  })
  await effort(page).click()
  await choice(page, 'Cao').click()
  await expect(effort(page)).toHaveText('Cao')
  await page.reload()
  await expect(effort(page)).toHaveText('Cao')
  await assistant(page).click()
  page.once('dialog', (d) => d.accept())
  await choice(page, 'Codex').click()
  await expect(choice(page, 'Codex')).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(effort(page)).toHaveText('Suy nghĩ')
  expect(patches.at(-1)).toMatchObject({ engine: 'codex', effort: null })
  await effort(page).click()
  await expect(page.getByRole('menuitemradio')).toHaveCount(3)
  await choice(page, 'Cao').click()
  await assistant(page).click()
  await choice(page, 'local-model').click()
  await expect(effort(page)).toHaveText('Cao')
  await effort(page).click()
  await expect(page.getByRole('menuitemradio')).toHaveCount(4)
  await choice(page, 'Rất cao').click()
  await expect(effort(page)).toHaveText('Rất cao')
  const before = patches.length
  await assistant(page).click()
  await choice(page, 'basic').click()
  await expect(effort(page)).toHaveText('Suy nghĩ')
  expect(patches.slice(before)).toEqual([{ model: 'basic', effort: null }])
  await effort(page).click()
  await choice(page, 'Thấp').click()
  await expect(effort(page)).toHaveText('Thấp')
  await effort(page).click()
  await choice(page, 'Mặc định').click()
  await expect(effort(page)).toHaveText('Suy nghĩ')
  expect(patches.at(-1)).toEqual({ effort: null })
  await assistant(page).click()
  await choice(page, 'plain').click()
  await expect(assistant(page)).toHaveText('plain')
  await expect(effort(page)).toHaveCount(0)
})

test.describe('thanh soạn tin trên màn cảm ứng', () => {
  test.use({ hasTouch: true })
  test('giữ một hàng với tên mô hình dài, kể cả khi xếp hàng', async ({ page }) => {
    const api = await setup(page)
    const model = 'gpt-6.3-codex-' + 'long-name-'.repeat(7)
    await page.route('**/engines/codex', (route) =>
      route.fulfill({
        json: {
          installed: true,
          signed_in: true,
          efforts: { '': ['high'] },
          models: [...Array.from({ length: 50 }, (_, i) => 'model-' + i), model],
        },
      }),
    )
    await page.reload()
    await page.setViewportSize({ width: 320, height: 640 })
    await expect(effort(page)).toBeVisible()
    await expect(effort(page).locator('span')).toBeHidden()
    expect(
      await assistant(page)
        .locator('span')
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true)
    await effort(page).click()
    await choice(page, 'Cao').click()
    await expect(effort(page)).toHaveAttribute('data-set', 'true')
    await assistant(page).click()
    page.once('dialog', (dialog) => dialog.accept())
    await choice(page, 'Codex').click()
    const list = page.getByRole('group', { name: 'Mô hình' })
    await expect(choice(page, model)).toBeEnabled()
    await expect.poll(() => list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    const menu = page.getByRole('menu', { name: 'Trợ lý và mô hình' })
    await expect(menu).toHaveCSS('width', '296px')
    await expect(page.locator('.chat-compose [role=menu]')).toHaveCount(0)
    await expect(page.locator('.chat-compose')).toHaveCSS('overflow-y', 'auto')
    await choice(page, model).click()
    await expect(assistant(page)).toHaveAttribute('title', model)
    await expect(assistant(page).locator('span')).toHaveCSS('text-overflow', 'ellipsis')
    await permission(page).click()
    await choice(page, 'Hỏi trước').click()
    await expect(permission(page)).toHaveText('Hỏi trước')
    async function row(queue: boolean) {
      for (const width of [1366, 390, 320]) {
        await page.setViewportSize({ width, height: width === 320 ? 640 : 768 })
        const box = page.locator('.chat-controls')
        const sizes = await box.locator('.file-picker, .chat-pick:visible, .chat-send').evaluateAll((items) =>
          items.map((el) => {
            const { y, height, width, left, right } = el.getBoundingClientRect()
            return {
              center: y + height / 2,
              height,
              width,
              left,
              right,
              overflow: el.scrollWidth - el.clientWidth,
            }
          }),
        )
        const hidden = queue && width === 320
        expect(sizes).toHaveLength(queue && !hidden ? 6 : 5)
        const centers = sizes.map((s) => s.center)
        expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1)
        expect(sizes.every((s) => s.left >= 0 && s.right <= width && !s.overflow)).toBeTruthy()
        expect(sizes.slice(0, hidden ? 3 : 4).every((s) => s.height >= 44 && s.width >= 44)).toBeTruthy()
        expect(sizes.slice(hidden ? 3 : 4).every((s) => s.height === 40)).toBeTruthy()
        expect(await box.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
        expect(
          await assistant(page)
            .locator('span')
            .evaluate((el) => el.clientWidth > 12 && el.scrollWidth > el.clientWidth),
        ).toBeTruthy()
      }
    }
    await row(false)
    await emit(page, ['turn_start', message])
    await expect(input(page)).toHaveAttribute('placeholder', 'Nhắn tiếp, tin sẽ chờ đến lượt…')
    await expect(button(page, 'Dừng')).toHaveAttribute('title', 'Dừng')
    await expect(assistant(page)).toBeDisabled()
    await expect(permission(page)).toBeDisabled()
    await expect(effort(page)).toBeDisabled()
    await expect(button(page, 'Xếp hàng')).toHaveCount(0)
    await input(page).fill('Làm tiếp')
    await expect(button(page, 'Xếp hàng')).toHaveAttribute('title', 'Xếp hàng')
    await expect(button(page, 'Dừng')).toBeVisible()
    await row(true)
    await button(page, 'Xếp hàng').click()
    await expect.poll(() => api.sent[0]?.text).toBe('Làm tiếp')
  })
})
