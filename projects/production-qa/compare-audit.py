"""Offline compare-stage QA. Composes with sample timestamps; never calls TTS or media APIs."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.assets import MediaAsset
from vidgen.compose import compose_scene, load_meta
from vidgen.render import launch_browser
from vidgen.spec import parse_project
from vidgen.timing import fallback_words, scene_timeline

STAGE = {
    'left': {'name': 'SSD', 'label': 'TỐC ĐỘ', 'tagline': 'Nhanh và yên tĩnh', 'icon': 'cpu', 'chips': ['Không cơ học', 'Gọn nhẹ']},
    'right': {'name': 'HDD', 'label': 'DUNG LƯỢNG', 'tagline': 'Lưu trữ tiết kiệm', 'icon': 'hard-drive', 'chips': ['Ổ đĩa quay', 'Giá dễ tiếp cận']},
}
NARRATION = 'SSD phản hồi nhanh khi bạn mở ứng dụng và làm nhiều việc. HDD dành nhiều dung lượng cho ảnh, video và những tệp cần lưu lâu. Hãy chọn theo nhu cầu thực tế của bạn.'


def cases():
    return [
        {'id': 'hook', 'kind': 'hook', 'title': 'SSD hay HDD: chọn ổ nào?', 'subtitle': 'Cùng lưu dữ liệu. Khác cách sử dụng.'},
        {'id': 'compare', 'kind': 'compare', 'title': 'Trải nghiệm mỗi ngày', 'left': {'name': 'SSD', 'points': ['Mở ứng dụng nhanh', 'Không có bộ phận quay', 'Giá cao hơn theo dung lượng']}, 'right': {'name': 'HDD', 'points': ['Kho ảnh và video lớn', 'Chi phí lưu trữ thấp', 'Có tiếng cơ học khi chạy']}, 'verdict': 'Chọn theo việc bạn làm nhiều nhất'},
        {'id': 'points', 'kind': 'points', 'title': 'Trước khi chọn mua', 'points': ['Kiểm tra cổng kết nối', 'Ước lượng dung lượng cần dùng', 'Đặt ngân sách phù hợp', 'Luôn có một bản sao lưu']},
        {'id': 'points-left', 'kind': 'points', 'title': 'Khi bạn ưu tiên tốc độ', 'side': 'left', 'points': ['Mở ứng dụng thường xuyên', 'Di chuyển máy mỗi ngày', 'Cần không gian yên tĩnh']},
        {'id': 'stat', 'kind': 'stat', 'title': 'Dung lượng tham khảo', 'value': '1 TB', 'label': 'Dành cho tài liệu và ảnh', 'desc': 'Cân nhắc nhu cầu lưu trữ thực tế.'},
        {'id': 'stat-zero', 'kind': 'stat', 'title': 'Bộ phận chuyển động', 'left': {'value': 0, 'label': 'Bộ phận quay'}, 'right': {'value': 1, 'label': 'Cụm đĩa quay'}},
        {'id': 'quote', 'kind': 'quote', 'title': 'Nguyên tắc chọn mua', 'quote': 'Ổ phù hợp nhất là ổ đáp ứng đúng công việc mỗi ngày, trong mức ngân sách mà bạn cảm thấy thoải mái.', 'author': 'Gợi ý lựa chọn'},
        {'id': 'image', 'kind': 'image', 'title': 'Không gian làm việc', 'caption': 'Ảnh minh họa dùng để kiểm tra bố cục và khung ảnh.'},
        {'id': 'image-pair', 'kind': 'image', 'title': 'Hai nhu cầu lưu trữ', 'caption': 'Cân bằng tốc độ và dung lượng.'},
        {'id': 'image-none', 'kind': 'image', 'title': 'Khi chưa có ảnh', 'caption': 'Vẫn giữ nội dung dễ đọc, không để khung ảnh rỗng.'},
        {'id': 'outro', 'kind': 'outro', 'title': 'Chọn theo nhu cầu của bạn', 'line': 'Bạn ưu tiên tốc độ hay dung lượng?', 'cta': 'Theo dõi để hiểu công nghệ dễ hơn'},
        {'id': 'ranking', 'kind': 'ranking', 'title': 'Bốn tiêu chí cần cân nhắc', 'items': [{'name': 'Tương thích với máy', 'note': 'Kiểm tra cổng kết nối', 'value': '01'}, {'name': 'Dung lượng cần dùng', 'note': 'Tính cả dữ liệu sắp tới', 'value': '02'}, {'name': 'Tốc độ công việc', 'note': 'Theo ứng dụng thường dùng', 'value': '03'}, {'name': 'Ngân sách của bạn', 'note': 'Để dành cho bản sao lưu', 'value': '04'}]},
        {'id': 'table', 'kind': 'table', 'title': 'Danh sách kiểm tra', 'rows': [['Cổng kết nối', 'Đã kiểm tra'], ['Dung lượng', 'Đủ nhu cầu'], ['Ngân sách', 'Đã tính'], ['Bảo hành', 'Rõ điều kiện'], ['Sao lưu', 'Có phương án']], 'note': 'Kiểm tra trước khi mua.'},
        {'id': 'table-pair', 'kind': 'table', 'title': 'Hai cách lưu dữ liệu', 'rows': [['Cấu tạo', 'Chip nhớ', 'Đĩa từ'], ['Tiếng động', 'Yên tĩnh', 'Có cơ học'], ['Kích thước', 'Gọn nhẹ', 'Lớn hơn'], ['Ứng dụng', 'Chạy nhanh', 'Kho dữ liệu'], ['Lựa chọn', 'Theo nhu cầu', 'Theo nhu cầu']]},
        {'id': 'cards', 'kind': 'cards', 'title': 'Đánh đổi cần biết', 'cards': [{'title': 'Khởi động nhanh', 'text': 'Hợp hệ điều hành', 'value': 'SSD'}, {'title': 'Kho lưu trữ', 'text': 'Hợp ảnh và video', 'value': 'HDD'}, {'title': 'Yên tĩnh', 'text': 'Không có đĩa quay'}, {'title': 'Tiết kiệm', 'text': 'Chi phí theo dung lượng'}]},
        {'id': 'steps', 'kind': 'steps', 'title': 'Cách dữ liệu được đọc', 'left': {'steps': ['Yêu cầu từ máy', 'Truy cập chip nhớ', 'Trả dữ liệu']}, 'right': {'steps': ['Yêu cầu từ máy', 'Đầu đọc tìm đĩa', 'Trả dữ liệu']}},
        {'id': 'steps-detail', 'kind': 'steps', 'title': 'Ba bước chọn ổ', 'steps': [{'title': 'Kiểm tra', 'text': 'Xác định cổng kết nối'}, {'title': 'Ước lượng', 'text': 'Tính dung lượng cần dùng'}, {'title': 'Quyết định', 'text': 'Chọn theo ngân sách'}]},
        {'id': 'focus-phrase', 'kind': 'compare', 'title': 'Tập trung theo lời đọc', 'left': {'points': ['Phản hồi nhanh']}, 'right': {'points': ['Nhiều dung lượng']}, 'focus': [{'t': 0, 'side': 'both'}, {'phrase': 'SSD phản hồi', 'side': 'left'}, {'phrase': 'HDD dành', 'side': 'right'}, {'phrase': 'cụm không tồn tại', 'side': 'left'}, {'phrase': 'Hãy chọn', 'side': 'both'}]},
    ]


def compose_cases(directory: Path, template: str, *, stage=True, aspect='9:16', mascot=None):
    scenes = [{**s, 'narration': NARRATION, 'emphasis': ['nhu cầu thực tế']} for s in cases()]
    p = parse_project({'title': 'SSD và HDD', 'slug': 'compare-audit', 'template': template,
                       'aspect': aspect, 'stage': STAGE if stage else {}, 'scenes': scenes}, ROOT)
    timeline = scene_timeline([(s.id, fallback_words(s.narration, 11.6), 11.6) for s in p.scenes], lead_in=.2, tail=.2, max_chars=36)
    media_root = ROOT/'projects/showcase-kinds/media'
    media = [MediaAsset(path=media_root/f'photo{i}.jpg', kind='image', source='local QA fixture', credit='Ảnh kiểm tra bố cục', caption=f'Ảnh minh họa {i}') for i in [1, 2]]
    result = []
    for scene, timing in zip(p.scenes, timeline):
        image = media[0] if scene.id == 'image' else None
        gallery = media if scene.id == 'image-pair' else []
        path = directory/f'{scene.id}.html'
        compose_scene(p, scene, timing, image, timeline[-1].end, path, gallery=gallery, mascot=mascot)
        result.append((scene, path))
    return p, result


CHECK_JS = '''() => {
 const rect = e => {const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,r:r.right};};
 const shown = e => {let p=e; while(p && p!==document){const c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;p=p.parentElement;}return true;};
 const sub=document.querySelector('.vg-cue.on'), mascot=document.querySelector('.vg-mascot'), targets=[...document.querySelectorAll('.card,.shared-panel,.bubble,#under')].filter(shown);
 const overlap=(a,b)=>a&&b&&a.x<b.r&&a.r>b.x&&a.y<b.b&&a.b>b.y;
 const clips=targets.filter(e=>e.matches('.card,.shared-panel') && (e.scrollHeight>e.clientHeight+2 || e.scrollWidth>e.clientWidth+2)).map(e=>({cls:e.className,scroll:e.scrollHeight,client:e.clientHeight}));
 const sr=sub?rect(sub):null, mr=mascot?rect(mascot):null;
 return {clips, overlap:targets.filter(e=>overlap(rect(e),sr)).map(e=>e.className), mascotOverlap:overlap(sr,mr), mascot:!!mascot,
   sides:[...document.querySelectorAll('.side')].map(e=>({opacity:getComputedStyle(e).opacity,rect:rect(e)})),
   images:[...document.images].map(i=>({src:i.src,ok:i.complete&&i.naturalWidth>0})),
   outside:targets.filter(e=>{let r=rect(e); return r.x < -1||r.y < -1||r.r>VG.render.width+1||r.b>VG.render.height+1}).map(e=>e.className),
   text:document.body.innerText, sub:sr, mascotRect:mr};
}'''


def main():
    ap=argparse.ArgumentParser();ap.add_argument('--mascot', type=Path);ap.add_argument('--quick', action='store_true');ap.add_argument('--aspect', default='9:16');args=ap.parse_args()
    out=ROOT/'work/production-qa'/('compare' if args.aspect=='9:16' else 'compare-'+args.aspect.replace(':','-')); out.mkdir(parents=True, exist_ok=True)
    from playwright.sync_api import sync_playwright
    report=[]
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        for tone in ('light','dark'):
            for mode in ('stage','generic','mascot'):
                if mode=='mascot' and not args.mascot: continue
                mascot={name: args.mascot for name in ['neutral','point','think','idea','happy']} if mode=='mascot' else None
                dest=out/f'{tone}-{mode}'
                project, scenes=compose_cases(dest, f'compare/duo-{tone}', stage=mode!='generic', mascot=mascot, aspect=args.aspect)
                ctx=browser.new_context(viewport={'width':project.width,'height':project.height})
                for scene, html in scenes:
                    page=ctx.new_page(); errors=[];page.on('pageerror', lambda e:errors.append(str(e)))
                    page.goto(html.as_uri());page.wait_for_function('window.__vgReady === true')
                    for t in ([.6, 3, 8, 11.8] if not args.quick else [8]):
                        page.evaluate('t=>window.__seek(t)', t)
                        result=page.evaluate(CHECK_JS)
                        result.update(template=tone, mode=mode, scene=scene.id, t=t, errors=list(errors))
                        report.append(result)
                        page.screenshot(path=str(dest/f'{scene.id}-{t}.png'))
                    page.close()
                ctx.close()
        browser.close()
    path=out/'report.json';path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    failures=[{k:r[k] for k in ['template','mode','scene','t','errors','clips','overlap','mascotOverlap','outside']} for r in report if r['errors'] or r['clips'] or r['overlap'] or r['mascotOverlap'] or r['outside'] or any(not im['ok'] for im in r['images'])]
    print(json.dumps({'frames':len(report),'failures':failures,'report':str(path)},ensure_ascii=False,indent=2))


if __name__=='__main__': main()
