"""Author the comparison release and QA against existing Edge timing; no TTS/API calls."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.compose import compose_scene
from vidgen.spec import load_project
from vidgen.timing import Cue, SceneTiming, Word
from vidgen.render import launch_browser

DIR = ROOT/'projects/max-cong-nghe-ssd-hdd'


def author():
    p = json.loads((DIR/'project.json').read_text(encoding='utf-8'))
    p['slug'] = 'release-cong-nghe-ssd-hdd'
    p.pop('theme', None)
    p['stage'] = {
        'left': {'name': 'Ổ cứng cơ', 'label': 'HDD', 'icon': 'hard-drive', 'tagline': 'Dữ liệu trên đĩa từ', 'chips': ['Đĩa quay', 'Đầu đọc cơ học']},
        'right': {'name': 'Ổ thể rắn', 'label': 'SSD', 'icon': 'cpu', 'tagline': 'Dữ liệu trên chip nhớ', 'chips': ['Chip flash', 'Không phần cơ']},
    }
    p['mascot'] = {'poses': {'neutral': '../../assets/mascot/explainer/neutral.png', 'point': '../../assets/mascot/explainer/point.png'}}
    by_id = {s['id']: s for s in p['scenes']}
    by_id['hook']['focus'] = 'both'
    for sid in ('inside', 'response', 'sound'):
        by_id[sid]['left']['name'] = 'Ổ cứng cơ'
        by_id[sid]['right']['name'] = 'Ổ thể rắn'
    by_id['inside'].pop('verdict', None)
    by_id['sound'].pop('verdict', None)
    by_id['response']['focus'] = [{'t': 0, 'side': 'right'}, {'phrase': 'tùy phần cứng', 'side': 'both'}]
    by_id['sound']['focus'] = [{'t': 0, 'side': 'both'}, {'phrase': 'Đĩa quay', 'side': 'left'}, {'phrase': 'Bản thân ổ thể rắn', 'side': 'right'}]
    by_id['tradeoff']['focus'] = [{'phrase': 'Ổ cứng cơ', 'side': 'left'}, {'phrase': 'Còn ổ thể rắn', 'side': 'right'}, {'phrase': 'Đây là hai ưu tiên', 'side': 'both'}]
    by_id['tradeoff']['cards'][0]['side'] = 'left'
    by_id['tradeoff']['cards'][1]['side'] = 'right'
    by_id['outro'].update(focus='both', left_cta='Đĩa từ + đầu đọc', right_cta='Chip nhớ flash', line='Loại nào cũng cần sao lưu.')
    target = DIR/'production-v2.json'
    if target.exists():
        existing = json.loads(target.read_text(encoding='utf-8'))
        if existing.get('mascot'): p['mascot'] = existing['mascot']
    target.write_text(json.dumps(p, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    for tone in ('light', 'dark'):
        meta_path = ROOT/f'templates/compare/duo-{tone}/template.json'
        meta = json.loads(meta_path.read_text(encoding='utf-8'))
        meta['fields']['focus'] = 'auto | left | right | both | [{phrase: cụm từ được đọc, side: left|right|both}] hoặc [{t: giây, side}]'
        meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    return target


def qa(mascot=None, dark=False):
    project_path = DIR/'production-v2.json'
    original = json.loads((DIR/'project.json').read_text(encoding='utf-8'))
    new = json.loads(project_path.read_text(encoding='utf-8'))
    assert new['voice'] == original['voice']
    assert [s['narration'] for s in new['scenes']] == [s['narration'] for s in original['scenes']]
    project = load_project(project_path)
    if dark: project.template = 'compare/duo-dark'
    module_spec = importlib.util.spec_from_file_location('compare_audit', ROOT/'projects/production-qa/compare-audit.py')
    audit = importlib.util.module_from_spec(module_spec); module_spec.loader.exec_module(audit)
    out = ROOT/'work/production-qa'/('compare-release-dark' if dark else 'compare-release');out.mkdir(parents=True,exist_ok=True)
    poses = None
    if mascot:
        poses = {'neutral': mascot, 'point': mascot}
    elif new.get('mascot', {}).get('poses'):
        poses = {k:(DIR/v).resolve() for k,v in new['mascot']['poses'].items()}
    from playwright.sync_api import sync_playwright
    results=[]
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        ctx=browser.new_context(viewport={'width':1080,'height':1920})
        for scene in project.scenes:
            source=(ROOT/f'work/max-cong-nghe-ssd-hdd/scenes/{scene.id}.html').read_text(encoding='utf-8')
            t=json.loads(re.search(r'window\.__TIMING=(.*?);window\.__MEDIA=',source).group(1))
            timing=SceneTiming(id=scene.id,start=t['start'],duration=t['duration'],voice_offset=t['voice_offset'],voice_duration=t['voice_duration'],words=[Word(**w) for w in t['words']],cues=[Cue(t0=c['t0'],t1=c['t1'],words=[Word(**w) for w in c['words']]) for c in t['cues']],envelope=t['envelope'])
            html=out/f'{scene.id}.html';compose_scene(project,scene,timing,None,t['total'],html,mascot=poses)
            page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(html.as_uri());page.wait_for_function('window.__vgReady === true')
            for at in [.6, 2.9, 5.9, round(t['duration']-.25,2)]:
                page.evaluate('t=>window.__seek(t)',at)
                result=page.evaluate(audit.CHECK_JS)
                result.update(scene=scene.id,time=at,errors=errors,focus=[x['opacity'] for x in result['sides']])
                result['phraseTimes']=page.evaluate('phrases=>phrases.map(phrase=>({phrase,t:VG.timeOf(phrase)}))',[e['phrase'] for e in scene.data.get('focus',[]) if isinstance(e,dict) and e.get('phrase')])
                page.screenshot(path=str(out/f'{scene.id}-{at}.png'));results.append(result)
            page.close()
        ctx.close();browser.close()
    failures=[{k:r[k] for k in ('scene','time','errors','clips','overlap','mascotOverlap','outside')} for r in results if r['errors'] or r['clips'] or r['overlap'] or r['mascotOverlap'] or r['outside'] or any(x['t'] is None for x in r['phraseTimes'])]
    report={'voice_unchanged':True,'narration_unchanged':True,'frames':len(results),'failures':failures,'results':results}
    (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:report[k] for k in ('voice_unchanged','narration_unchanged','frames','failures')},ensure_ascii=False,indent=2))


def contact():
    from PIL import Image, ImageDraw, ImageFont
    sheet=Image.new('RGB',(1280,1190),'#e6e8eb');draw=ImageDraw.Draw(sheet)
    font=ImageFont.truetype(str(ROOT/'templates/_shared/fonts/BeVietnamPro-Medium.ttf'),17)
    selected=[('hook-2.9.png','Mở đầu · cả hai'),('inside-2.9.png','Cấu tạo · ổ cứng cơ'),('inside-5.9.png','Cấu tạo · ổ thể rắn'),('tradeoff-5.9.png','Hai ưu tiên')]
    for row,folder in enumerate(['compare-release','compare-release-dark']):
        for col,(name,label) in enumerate(selected):
            im=Image.open(ROOT/f'work/production-qa/{folder}/{name}').convert('RGB').resize((320,569),Image.Resampling.LANCZOS)
            sheet.paste(im,(col*320,row*595));draw.text((col*320+8,row*595+572),label,font=font,fill='#17202e')
    sheet.save(ROOT/'work/production-qa/compare-release/contact.jpg',quality=92)


if __name__=='__main__':
    args=argparse.ArgumentParser();args.add_argument('--qa-only',action='store_true');args.add_argument('--mascot',type=Path);opts=args.parse_args()
    if not opts.qa_only: author()
    qa(opts.mascot)
    qa(opts.mascot,dark=True)
    contact()
