"""Quality bench: build a project with several templates and let Gemini score the visuals against tramai.net references."""
from __future__ import annotations

import json
import copy
import hashlib
import re
import tempfile
import time
from datetime import datetime, timezone
from uuid import uuid4
from dataclasses import dataclass
from pathlib import Path

from . import judge
from .build import build

ROOT = Path(__file__).resolve().parent.parent
REF_DIR = ROOT / "output" / "reference"
BENCH_DIR = ROOT / "output" / "bench"

# tramai.net sample video per template group (downloaded to output/reference/<id>.mp4)
REF_BY_GROUP = {
    "news": "jmtRTzCkomQ", "realestate": "jmtRTzCkomQ", "auto": "jmtRTzCkomQ", "beauty": "jmtRTzCkomQ",
    "tech": "XSErAHIO3dU", "finance": "kQtG7dhvjRQ", "sports": "XSErAHIO3dU", "geo": "XSErAHIO3dU",
    "entertainment": "AHHqgsILDio", "cinematic": "AHHqgsILDio", "podcast": "AHHqgsILDio", "mindful": "AHHqgsILDio",
    "travel": "yfTvxZbuzHg", "health": "yfTvxZbuzHg", "education": "yfTvxZbuzHg",
    "whiteboard": "CptuxfOQE78", "compare": "s-lb7yYL6_Y", "story": "jrm2kktPfdk",
}

VISUAL_PROMPT = (
    "Bạn là giám khảo thiết kế video ngắn. File 1 là video CHUẨN, file 2 là video cần chấm. "
    "BỎ QUA hoàn toàn giọng đọc, nhạc, nội dung lời; chỉ chấm PHẦN HÌNH: bố cục và khoảng trắng, hệ thống chữ (cỡ, phân cấp, hai màu), "
    "cách dùng ảnh/đồ hoạ, màu sắc, chuyển động (kiểu, tốc độ, mượt), nhịp xuất hiện các khối theo lời, phụ đề (kiểu, vị trí, tô từ khoá), "
    "sự tinh gọn (không rối, không chi tiết thừa), cảm giác chuyên nghiệp tổng thể.\n"
    "Dòng ĐẦU TIÊN phải đúng định dạng: SCORE: <số từ 1 đến 10, cho phép .5>/10 (file 1 = 10).\n"
    "Sau đó: 3 điểm file 2 đã làm tốt; rồi tối đa 5 khác biệt còn lại so với file 1, mỗi khác biệt kèm cách sửa cụ thể có số đo (rem/px/giây/%). "
    "Tiếng Việt, gạch đầu dòng, ngắn."
)


@dataclass
class BenchResult:
    template: str
    reference: str
    mp4: Path
    score: float | None
    notes: str


def parse_score(text: str) -> float | None:
    m = re.search(r"SCORE:\s*([0-9]+(?:[.,][0-9])?)\s*/\s*10", text)
    if not m:
        m = re.search(r"([0-9]+(?:[.,][0-9])?)\s*/\s*10", text)
    value = float(m.group(1).replace(",", ".")) if m else None
    return value if value is not None and 1 <= value <= 10 else None


def _sha256(path: Path) -> str | None:
    if not path.is_file():
        return None
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def _write_json(path: Path, data: dict) -> None:
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    temp.replace(path)


def reference_for(template: str, ref_map: dict[str, str] | None = None) -> Path:
    group = template.split("/")[0]
    rid = (ref_map or {}).get(template) or (ref_map or {}).get(group) or REF_BY_GROUP.get(group, "jmtRTzCkomQ")
    return REF_DIR / f"{rid}.mp4"


def bench(templates: list[str], project_json: Path, preview: bool = False, ref_map: dict[str, str] | None = None,
          pause: float = 20.0, log=print, voice: dict | None = None, render_only: bool = False,
          judge_model: str | None = None) -> list[BenchResult]:
    BENCH_DIR.mkdir(parents=True, exist_ok=True)
    run_id = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + uuid4().hex[:6]
    run_dir = BENCH_DIR / 'runs' / run_id
    run_dir.mkdir(parents=True)
    index_path = BENCH_DIR / 'results.json'
    summary = json.loads(index_path.read_text(encoding='utf-8')) if index_path.exists() else {}
    base = json.loads(project_json.read_text(encoding="utf-8"))
    results: list[BenchResult] = []
    manifest = {'run_id':run_id, 'project':str(project_json.resolve()), 'project_sha256':_sha256(project_json),
                'preview':preview, 'render_only':render_only, 'judge_model':judge_model,
                'prompt':VISUAL_PROMPT, 'results':{}}
    for i, tpl in enumerate(templates):
        safe = tpl.replace("/", "-")
        data = copy.deepcopy(base)
        data["template"] = tpl
        data["slug"] = f"bench-{safe}-{run_id}"
        if voice:
            data["voice"] = {**data.get('voice', {}), **voice}
        with tempfile.NamedTemporaryFile(mode='w', suffix='.json', prefix='bench-',
                                         dir=project_json.parent, encoding='utf-8', delete=False) as f:
            json.dump(data, f, ensure_ascii=False)
            tmp = Path(f.name)
        inputs = {str(p.relative_to(ROOT)):_sha256(p) for p in
                  [ROOT/'templates'/tpl/'template.html', ROOT/'templates'/tpl/'template.json',
                   ROOT/'templates'/'_shared'/'base.css', ROOT/'templates'/'_shared'/'runtime.js']}
        entry = {'score':None, 'status':'building', 'run_id':run_id, 'template_inputs':inputs,
                 'render_project':data, 'reference':reference_for(tpl, ref_map).stem}
        manifest['results'][tpl] = entry
        log(f"\n=== [{i + 1}/{len(templates)}] {tpl} ===")
        try:
            res = build(tmp, preview=preview, log=lambda m: None)
        except Exception as exc:  # noqa: BLE001
            log(f"  build lỗi: {exc}")
            results.append(BenchResult(tpl, "", Path(), None, f"build error: {exc}"))
            entry.update(status='build_error', notes=str(exc))
            summary[tpl] = entry
            _write_json(run_dir/'manifest.json', manifest)
            _write_json(index_path, summary)
            continue
        finally:
            tmp.unlink(missing_ok=True)
        ref = reference_for(tpl, ref_map)
        try:
            text = 'Chưa chấm (--render-only).' if render_only else judge.ask([
                {"text": VISUAL_PROMPT}, {"text": "File 1 (chuẩn):"}, judge._part(ref),
                {"text": "File 2 (cần chấm):"}, judge._part(res.mp4)], **({'model':judge_model} if judge_model else {}))
        except (judge.JudgeError, OSError) as exc:
            text = f"judge error: {exc}"
        score = parse_score(text)
        log(f"  {tpl}: {score if score is not None else '?'}/10  (ref {ref.stem})")
        results.append(BenchResult(tpl, ref.stem, res.mp4, score, text))
        report = f"# {tpl} vs {ref.stem}\n\nRun: {run_id}\n\n{text}\n"
        (run_dir / f"{safe}.md").write_text(report, encoding='utf-8')
        (BENCH_DIR / f"{safe}.md").write_text(report, encoding='utf-8')
        build_report = ROOT/'work'/data['slug']/'build.json'
        entry.update(score=score, status='rendered' if render_only else ('scored' if score is not None else 'judge_error'),
                     judge_model=getattr(text,'model',judge_model),
                     reference=ref.stem, reference_sha256=_sha256(ref), mp4=str(res.mp4),
                     mp4_sha256=_sha256(res.mp4), notes=text,
                     build=json.loads(build_report.read_text(encoding='utf-8')) if build_report.exists() else None)
        summary[tpl] = entry
        _write_json(run_dir/'manifest.json', manifest)
        _write_json(index_path, summary)
        if not render_only and i + 1 < len(templates):
            time.sleep(pause)
    return results
