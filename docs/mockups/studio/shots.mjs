// node docs/mockups/studio/shots.mjs <playwright package dir> <out dir> [dark|light]
// One theme per process: run dark and light side by side to halve the wait.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const [pkg, out, only] = process.argv.slice(2)
const { chromium } = createRequire(path.resolve(pkg, 'package.json'))('@playwright/test')
const page = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html')).href
fs.mkdirSync(out, { recursive: true })
const wide = [1920, 1080], desk = [1366, 768], tab = [768, 1024], phone = [390, 844], tiny = [320, 640]
const shots = [
  ['video', '', '#/video', [wide, desk, tab, phone, tiny]],
  ['xem', '', '#/video?key=empire-62-hinh-hoc', [wide, desk, tab, phone, tiny]],
  ['xem-ngang', '', '#/video?key=nam-sau-gap-lai', [desk, phone]],
  ['xem-chua-dung', '', '#/video?key=empire-visao-03-ngan-da', [desk]],
  ['chat', '', '#/tro-chuyen', [desk, phone, tiny]],
  ['giong', '', '#/tao-giong', [desk, phone]],
  ['trinh-phat', 'player', '#/tao-giong', [desk, phone]],
  ['tab-cuoi', '', '#/du-an', [phone]],
  ['cong-cu', '', '#/mo-hinh', [desk]],
  ['cai-dat', '', '#/cai-dat', [desk, phone]],
  ['dang-dung', 'building', '#/video', [desk]],
  ['dang-doc', 'loading', '#/video', [desk]],
  ['trong', 'empty', '#/video', [desk, phone]],
  ['loi', 'error', '#/video', [desk]],
  ['mat-tep', 'missing', '#/video?key=thu-bau-troi-xanh', [desk]],
]
const browser = await chromium.launch({ executablePath: process.env.PW_EXECUTABLE })
for (const theme of only ? [only] : ['dark', 'light'])
  for (const [name, state, hash, sizes] of shots)
    for (const [width, height] of sizes) {
      const p = await browser.newPage({ viewport: { width, height } })
      p.on('pageerror', (e) => console.log('ERROR', name, e.message))
      await p.goto(`${page}?theme=${theme}&state=${state}${hash}`)
      await p.waitForTimeout(150)
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) console.log('OVERFLOW', name, width, over)
      const cut = await p.evaluate(() => [...document.querySelectorAll('.rail-item, .btn, .btn-primary, .status-filter button')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim()))
      if (cut.length) console.log('CUT', name, width, cut.join(' | '))
      await p.screenshot({ path: path.join(out, `${name}-${width}-${theme}.png`) })
      await p.close()
    }
await browser.close()
