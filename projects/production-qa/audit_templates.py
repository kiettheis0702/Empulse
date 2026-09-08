"""Offline layout audit of every declared template/kind. No TTS or remote assets.

Synthetic word timing is used only to exercise visual states, not assess voice sync.
Run from the repo: .venv/Scripts/python projects/production-qa/audit_templates.py
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.assets import MediaAsset
from vidgen.compose import compose_scene, list_templates
from vidgen.render import launch_browser
from vidgen.spec import parse_project
from vidgen.timing import fallback_words, scene_timeline
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

GEOMETRY = r"""() => {
  const W = innerWidth, H = innerHeight;
  const leaves = [], issues = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const visible = el => {
    let opacity = 1;
    for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      opacity *= Number(s.opacity);
    }
    return opacity > .45;
  };
  let node;
  while (node = walker.nextNode()) {
    const el = node.parentElement, text = node.textContent.trim();
    if (!text || !el || el.closest('script,style,svg') || !visible(el)) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const rec = {text: text.slice(0,90), cls: el.className,
        x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1)};
      leaves.push(rec);
      if (r.left < -2 || r.right > W+2 || r.top < -2 || r.bottom > H+2) issues.push(rec);
    }
  }
  return {visibleText: leaves.map(r=>r.text).join(' '), outside: issues,
    brokenImages: [...document.images].filter(i=> !i.complete || !i.naturalWidth).map(i=>i.src)};
}"""


def local_media(block, root):
    if not block or not block.get('path'):
        return None
    path = (root / block['path']).resolve()
    if not path.is_file():
        return None
    return MediaAsset(path=path, kind='video' if path.suffix.lower() in ('.mp4', '.webm') else 'image',
                      credit=block.get('credit', ''), source='path', caption=block.get('caption', ''))


def run(groups=None, kinds=None):
    out = ROOT / 'work' / 'production-qa' / 'templates'
    out.mkdir(parents=True, exist_ok=True)
    basepath = ROOT / 'projects' / 'showcase-kinds' / 'project.json'
    base = json.loads(basepath.read_text(encoding='utf-8'))
    records = []
    snapshots = []
    with sync_playwright() as pw:
        browser = launch_browser(pw)
        context = browser.new_context(viewport={'width':1080, 'height':1920},
                                      device_scale_factor=.4, locale='vi-VN')
        context.route('https://**/*', lambda route: route.abort())
        context.route('http://**/*', lambda route: route.abort())
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for name, meta in list_templates():
            if groups and name.split('/')[0] not in groups:
                continue
            data = copy.deepcopy(base)
            data['template'] = name
            data['slug'] = 'audit-' + name.replace('/', '-')
            data['scenes'] = [s for s in data['scenes'] if s['kind'] in meta.get('kinds', [])
                              and (not kinds or s['kind'] in kinds)]
            if not data['scenes']:
                continue
            project = parse_project(data, basepath.parent)
            timing = scene_timeline([(s.id, fallback_words(s.narration, 12), 12)
                                     for s in project.scenes], lead_in=.3, tail=.7)
            template_hash = hashlib.sha256((ROOT/'templates'/name/'template.html').read_bytes()).hexdigest()
            for scene, t in zip(project.scenes, timing):
                errors.clear()
                html = out / name.replace('/', '-') / f'{scene.id}.html'
                media = local_media(scene.image, project.root)
                gallery = [m for b in scene.images if (m := local_media(b, project.root))]
                compose_scene(project, scene, t, media, timing[-1].end, html, gallery=gallery)
                rec = {'template':name, 'scene':scene.id, 'kind':scene.kind, 'template_sha256':template_hash,
                       'errors':[], 'states':[]}
                try:
                    page.goto(html.as_uri())
                    page.wait_for_function('window.__vgReady === true', timeout=15000)
                    for sec in (1.0, 6.5, 11.8):
                        page.evaluate('t=>window.__seek(t)', sec)
                        state = page.evaluate(GEOMETRY)
                        rec['states'].append({'at':sec, **state})
                    if scene.id in ('hook','compare','gallery','map','formula') or any(s['outside'] or s['brokenImages'] for s in rec['states']):
                        snap = html.with_suffix('.jpg')
                        page.screenshot(path=str(snap), type='jpeg', quality=80)
                        rec['snapshot'] = str(snap.relative_to(ROOT))
                        if scene.id == 'hook': snapshots.append((name,snap))
                except Exception as exc:
                    rec['errors'].append(str(exc))
                rec['errors'].extend(errors)
                records.append(rec)
            count = sum(r['template']==name for r in records)
            print(f'{name}: {count} scene states checked', flush=True)
        context.close()
        browser.close()
    suffix = '-'.join(groups or ['all'])
    report = {'timing':'synthetic; layout only', 'templates':len(set(r['template'] for r in records)),
              'scenes':len(records), 'records':records}
    (out/f'report-{suffix}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    for i in range(0,len(snapshots),9):
        chunk=snapshots[i:i+9]
        sheet=Image.new('RGB',(3*240, ((len(chunk)+2)//3)*458),'#dddddd')
        d=ImageDraw.Draw(sheet)
        for j,(name,snap) in enumerate(chunk):
            im=Image.open(snap).convert('RGB'); im.thumbnail((240,426))
            x=(j%3)*240; y=(j//3)*458
            sheet.paste(im,(x,y+30)); d.text((x+5,y+7),name,fill='black')
        sheet.save(out/f'contact-{suffix}-{i//9+1}.jpg',quality=90)
    bad=[r for r in records if r['errors'] or any(s['outside'] or s['brokenImages'] for s in r['states'])]
    print(json.dumps({'templates':report['templates'],'scenes':len(records),'needs_review':len(bad),
                      'report':str(out/f'report-{suffix}.json')},ensure_ascii=False),flush=True)


if __name__ == '__main__':
    ap=argparse.ArgumentParser(); ap.add_argument('--groups',nargs='*'); ap.add_argument('--kinds',nargs='*')
    args=ap.parse_args(); run(args.groups,args.kinds)
