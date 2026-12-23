// node docs/mockups/studio/shots.mjs <playwright package dir> <out dir> [dark|light] [name prefix]
// One theme per process: run dark and light side by side to halve the wait.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const [pkg, out, only, part] = process.argv.slice(2)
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
  ['chat-go', '&chat=typing', '#/tro-chuyen', [desk, phone]],
  ['chat-tep', '&chat=files', '#/tro-chuyen', [desk, tiny]],
  ['chat-chay', '&chat=running', '#/tro-chuyen', [desk, phone]],
  ['chat-codex', '&chat=codex', '#/tro-chuyen', [desk, tiny]],
  ['chat-dang-nhap', '&chat=login&open=tro-ly', '#/tro-chuyen', [desk]],
  ['chat-tro-ly', '&open=tro-ly', '#/tro-chuyen', [desk, phone, tiny]],
  ['chat-suy-nghi', '&open=suy-nghi&effort=high', '#/tro-chuyen', [desk, phone, tiny]],
  ['chat-muc', '&chat=codex&effort=xhigh', '#/tro-chuyen', [desk, phone, tiny]],
  ['chat-antigravity', '&chat=antigravity', '#/tro-chuyen', [desk, phone]],
  ['chat-quyen', '&open=quyen', '#/tro-chuyen', [desk, phone, tiny]],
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
  ['so-sanh', '', '#/video?key=2k10-mot-nam-sau&so=1', [desk, phone]],
  ['moi', '', '#/dung-moi', [wide, desk, tab, phone, tiny]],
  ['moi-mau', '&start=mau', '#/dung-moi', [desk, phone]],
  ['moi-trong', 'empty', '#/dung-moi', [desk]],
  ['moi-dang-doc', 'loading', '#/dung-moi', [desk]],
  ['moi-loi', 'failed&start=mau', '#/dung-moi', [desk]],
  ['kich-ban', '', '#/dung-moi?du-an=1', [wide, desk, tab, phone, tiny]],
  ['kich-ban-muc-tieu', '&scene=-1', '#/dung-moi?du-an=1', [desk]],
  ['kich-ban-chua-hinh', '&scene=3', '#/dung-moi?du-an=1', [desk]],
  ['nhap', 'stale', '#/dung-moi?du-an=1&buoc=nhap', [wide, desk, tab, phone]],
  ['nhap-dang-dung', 'running', '#/dung-moi?du-an=1&buoc=nhap', [desk]],
  ['nhap-trong', 'empty', '#/dung-moi?du-an=1&buoc=nhap', [desk]],
  ['dung', '', '#/dung-moi?du-an=1&buoc=dung', [wide, desk, phone]],
  ['dung-dang-chay', 'running', '#/dung-moi?du-an=1&buoc=dung', [desk]],
  ['dung-loi', 'failed', '#/dung-moi?du-an=1&buoc=dung', [desk, phone]],
  ['bien-tap', '', '#/bien-tap', [wide, desk, tab, phone, tiny]],
  ['bien-tap-chua-chon', '&source=', '#/bien-tap', [desk, phone]],
  ['bien-tap-dang-tai', 'running', '#/bien-tap', [desk]],
  ['bien-tap-shorts', '&edit=shorts', '#/bien-tap', [desk]],
  ['bien-tap-ghep', '&edit=ghep', '#/bien-tap', [desk, phone]],
  ['ban-dung', '', '#/bien-tap?ban=1', [wide, desk, tab, phone, tiny]],
  ['ban-dung-phu-de', 'stale&panel=phu-de&safe=1', '#/bien-tap?ban=1', [desk]],
  ['ban-dung-phong-cach', '&panel=phong-cach&menu=xuat', '#/bien-tap?ban=1', [desk]],
  ['ban-dung-doan', 'running&clip=film-1&menu=them', '#/bien-tap?ban=1', [desk]],
  ['shorts', '&part=1', '#/bien-tap?shorts=1', [wide, desk, tab, phone]],
  ['dung-chua-ve', 'undrawn', '#/dung-moi?du-an=1&buoc=dung', [desk, phone]],
  ['dung-tinh-phi', 'paid', '#/dung-moi?du-an=1&buoc=dung', [desk, phone]],
  ['dung-anh-loi', 'failed&dialog=loi', '#/dung-moi?du-an=1&buoc=dung', [desk, phone]],
  ['kich-ban-web', '&pic=web', '#/dung-moi?du-an=1', [desk]],
  ['kich-ban-ai', '&pic=ai', '#/dung-moi?du-an=1', [desk, phone]],
  ['chon-tep', '&source=&dialog=kho', '#/bien-tap', [desk, phone]],
  ['ban-dung-mat-tep', 'missing', '#/bien-tap?ban=1', [desk]],
  ['ban-dung-xong', 'done', '#/bien-tap?ban=1', [desk, phone]],
  ['kho-am-thanh', 'playing', '#/kho-mau', [wide, desk, phone, tiny]],
  ['kho-nhac', '&shelf=nhac', '#/kho-mau', [desk]],
  ['kho-phu-de', '&shelf=phu-de', '#/kho-mau', [desk, phone]],
  ['kho-mau-sac', '&shelf=mau', '#/kho-mau', [desk]],
  ['kho-clip', '&shelf=clip', '#/kho-mau', [desk]],
  ['kho-clip-trong', 'empty&shelf=clip', '#/kho-mau', [desk]],
  ['kho-mau-video', '&shelf=mau-video', '#/kho-mau', [desk, phone]],
]
const browser = await chromium.launch({ executablePath: process.env.PW_EXECUTABLE })
const jobs = []
for (const theme of only ? [only] : ['dark', 'light'])
  for (const [name, state, hash, sizes] of shots.filter(([n]) => !part || part.split(',').some((q) => n.startsWith(q))))
    for (const [width, height] of sizes) jobs.push([theme, name, state, hash, width, height])
// Four pages at a time.
await Promise.all(
  [0, 1, 2, 3].map(async () => {
    for (let job; (job = jobs.shift()); ) {
      const [theme, name, state, hash, width, height] = job
      const p = await browser.newPage({ viewport: { width, height } })
      p.on('pageerror', (e) => console.log('ERROR', name, e.message))
      await p.goto(`${page}?theme=${theme}&state=${state}${hash}`)
      await p.waitForTimeout(150)
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) console.log('OVERFLOW', name, width, over)
      const cut = await p.evaluate(() => [...document.querySelectorAll('.rail-item, .btn, .btn-primary, .status-filter button, .segments button, .steps button')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim()))
      if (cut.length) console.log('CUT', name, width, cut.join(' | '))
      await p.screenshot({ path: path.join(out, `${name}-${width}-${theme}.png`) })
      await p.close()
    }
  }),
)
await browser.close()
