"""Scaffold a ready-to-build `Vidempire` project (`vidgen scaffold`) for autonomous motion video creation."""
from __future__ import annotations

import json
from pathlib import Path

from .spec import slugify

ROOT = Path(__file__).resolve().parent.parent
MODES = ("bespoke", "casio", "empire", "simulation", "kinetic", "vox", "cinema")

BESPOKE_FILM_STARTER = """/* {title} — Visual-First Bespoke Film (`window.BF`).
 * Quy tắc giữ chân người xem: Sân khấu tối + 1 vật thể 3D-shaded phát sáng làm trung tâm + tối đa 12–18 từ trên màn hình.
 * Biến đổi góc máy / trạng thái vật thể mỗi 2–3 giây theo thời gian toàn cục `T`.
 */
BF.film({{
  theme: 'midnight-stage',

  build(F, stg) {{
    const S = F.S, E = F.E;
    const spot = F.fx.spotlight(stg.root);
    const pt = F.fx.particles(stg.root, {{ count: 28 }});
    const world = F.world3D(stg.root, {{ perspective: 1250 }});
    const punch = F.hud.punchPill(stg.root);

    // Beat 1: Hook — Shaded 3D Mind Silhouette + Clock (enter: 'cut' so Frame 0 thumbnail is immediately striking!)
    const bHook = F.beat(world.plane({{ z: 0 }}).el, {{ start: 0, end: E('hook'), enter: 'cut', exit: 'whip-left' }});
    F.type.kicker(bHook.el, 'GÓC NHÌN MỚI', {{ x: 68, y: 158 }});
    const hHook = F.type.slam(bHook.el, '*{title}*', {{ x: 68, y: 236, w: 840, size: 58, t0: -0.25 }});
    const st1 = F.svgStage(bHook.el);
    const mind = F.actors.mindHead(st1, {{ x: 470, y: 920, scale: 1.05 }});
    const clock = F.actors.clock3D(st1, {{ x: 785, y: 600, r: 78 }});

    // Beat 2: Mechanism — Twin 3D Glowing Pillars
    const bDemo = F.beat(world.plane({{ z: 20 }}).el, {{ start: S('ui-demo'), end: E('ui-demo'), enter: 'whip-left', exit: 'fade-out' }});
    F.type.kicker(bDemo.el, 'SO SÁNH TRỰC QUAN', {{ x: 68, y: 158 }});
    const hDemo = F.type.slam(bDemo.el, 'Khác biệt *nhìn thấy ngay*', {{ x: 68, y: 236, w: 840, size: 56, t0: S('ui-demo') + 0.06 }});
    const st2 = F.svgStage(bDemo.el);
    const pillars = F.actors.pillarPair(st2, {{
      x: 500, y: 1220,
      left: {{ label: 'CÁCH CŨ', val: '1.0×', ratio: 0.42, shader: 'metal', color: '#94a3b8' }},
      right: {{ label: 'TRỰC QUAN', val: '2.2×', ratio: 0.92, shader: 'crimson', color: '#facc15' }},
    }});

    // Beat 3: Impact — Giant 85% Ring Gauge
    const bProof = F.beat(world.plane({{ z: -15 }}).el, {{ start: S('collage-proof'), end: E('collage-proof'), enter: 'zoom-in', exit: 'fade-out' }});
    F.type.kicker(bProof.el, 'TÁC ĐỘNG THỊ GIÁC', {{ x: 68, y: 158 }});
    const hProof = F.type.slam(bProof.el, 'Tập trung *1 vật thể*', {{ x: 68, y: 236, w: 840, size: 56, t0: S('collage-proof') + 0.06 }});
    const st3 = F.svgStage(bProof.el);
    const gauge = F.actors.ringGauge(st3, {{ x: 500, y: 900, r: 210, sub: 'GIỮ CHÂN' }});

    // Beat 4: Outro — Animated Pen Checkmark Pad
    const bOutro = F.beat(world.plane({{ z: 0 }}).el, {{ start: S('outro'), end: E('outro') + 0.5, enter: 'fade-up', exit: 'cut' }});
    F.type.kicker(bOutro.el, 'CHỐT HẠ', {{ x: 68, y: 158 }});
    const hOutro = F.type.slam(bOutro.el, 'Ít chữ • *Giàu chuyển động*', {{ x: 68, y: 236, w: 840, size: 56, t0: S('outro') + 0.06 }});
    const st4 = F.svgStage(bOutro.el);
    const pad = F.actors.penPad(st4, {{ x: 500, y: 930 }});

    const fx = F.transitions(stg.root, [
      {{ t: E('hook'), type: 'whip', color: 'rgba(56,189,248,0.65)', dur: 0.30 }},
      {{ t: E('ui-demo'), type: 'flash', color: '#ffffff', dur: 0.24 }},
    ]);

    return {{ spot, pt, world, punch, beats: [bHook, bDemo, bProof, bOutro], hHook, mind, clock, hDemo, pillars, hProof, gauge, hOutro, pad, fx }};
  }},

  frame(F, s, T) {{
    const S = F.S, E = F.E;
    s.beats.forEach((b) => b.update(T));
    s.fx.update(T);

    if (T < E('hook')) {{
      s.hHook.update(T);
      s.mind.update(T, {{ overload: 1, closed: 0 }});
      s.clock.update(T, 2 + T * 0.4, 0.5);
      s.pt.update(T, {{ mode: 'orbit', cx: 470, cy: 840, radius: 210, color: '#fb7185', alpha: 0.7 }});
      s.punch.set(T, 'Mở màn bằng hình khối sống động', 0.35, '#facc15');
    }} else if (T < E('ui-demo')) {{
      s.hDemo.update(T);
      s.pillars.update(F.expoOut((T - S('ui-demo') - 0.15) / 0.95));
      s.pt.update(T, {{ mode: 'embers', cx: 640, cy: 1180, radius: 140, color: '#facc15', alpha: 0.65 }});
      s.punch.set(T, 'So sánh trực tiếp không cần đọc dài', S('ui-demo') + 0.3, '#38bdf8');
    }} else if (T < E('collage-proof')) {{
      s.hProof.update(T);
      const pct = 85 * F.expoOut((T - S('collage-proof') - 0.15) / 1.0);
      s.gauge.update(T, pct, true);
      s.pt.update(T, {{ mode: 'orbit', cx: 500, cy: 900, radius: 260, color: '#facc15', alpha: 0.55 }});
      s.punch.set(T, 'Một tâm điểm phát sáng duy nhất', S('collage-proof') + 0.3, '#facc15');
    }} else {{
      s.hOutro.update(T);
      const wp = F.expoOut((T - S('outro') - 0.2) / 0.8);
      const cp = F.expoOut((T - S('outro') - 0.9) / 0.5);
      s.pad.update(wp, cp);
      s.pt.update(T, {{ mode: 'orbit', cx: 500, cy: 930, radius: 240, color: '#34d399', alpha: 0.5, burstT: S('outro') + 0.95, burstColor: '#34d399' }});
      s.punch.set(T, 'Sẵn sàng cho mọi chủ đề', S('outro') + 0.3, '#34d399');
    }}

    s.spot.keyframes(T, [
      {{ t: 0, x: 480, y: 880, r: 480, color: '244, 63, 94', alpha: 0.22 }},
      {{ t: S('ui-demo'), x: 600, y: 960, r: 520, color: '56, 189, 248', alpha: 0.24 }},
      {{ t: S('collage-proof'), x: 500, y: 900, r: 500, color: '250, 204, 21', alpha: 0.22 }},
      {{ t: S('outro'), x: 500, y: 930, r: 500, color: '16, 185, 129', alpha: 0.22 }},
    ]);

    s.world.camera(T, [
      {{ t: 0, x: 0, y: 0, z: 0, scale: 0.98 }},
      {{ t: E('hook') * 0.55, x: -10, y: -20, z: 55, scale: 1.08 }},
      {{ t: S('ui-demo'), x: 0, y: 0, z: 0, scale: 1.0, ease: 'expo' }},
      {{ t: S('collage-proof'), x: 0, y: -10, z: 35, scale: 1.04, ease: 'expo' }},
      {{ t: S('outro'), x: 0, y: 0, z: 0, scale: 1.0 }},
    ]);
  }},
}});
"""

EMPIRE_VISUAL_STARTER = """/* {title} — continuous motion stage (EK + MK simulation kit).
 * State is a pure function of global video time T; cameraRig clips zoom safely inside y=580..1190.
 */
EK.visual({{
  build(K) {{
    const cam = K.cameraRig({{ x: 45, y: 585, w: 990, h: 600 }});
    const ax = K.axes({{
      x: 150, y: 660, w: 760, h: 420,
      xDomain: [0, 10], yDomain: [0, 100],
      xLabel: 'Thời gian', yLabel: 'Giá trị',
    }}, cam.world);
    const curve = ax.plot((x) => x * x, {{
      color: K.C.gold, width: 7,
      readoutFmt: (x, y) => `x=${{x.toFixed(1)}} → ${{Math.round(y)}}`,
      pillBg: K.C.card,
    }});
    return {{ cam, ax, curve }};
  }},

  frame(K, s, T, t) {{
    const S = K.sceneStart;
    // Smooth progressive plot across hook -> explain, then zoom into peak at answer
    const drawP = K.at(T, 0.95, S('answer'));
    s.curve.update(Math.max(0.08, drawP), 1);
    s.cam.keyframes(T, [
      {{ t: 0, x: 540, y: 885, zoom: 1.0 }},
      {{ t: S('explain') + 0.8, x: 580, y: 860, zoom: 1.12 }},
      {{ t: S('answer') + 0.8, x: 760, y: 740, zoom: 1.25 }},
      {{ t: S('outro'), x: 540, y: 885, zoom: 1.0 }},
    ]);
  }},
}});
"""

SIMULATION_CUSTOM_HTML = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<style>
  :root {{ --vg-sub-bottom: 13%; --vg-sub-accent: #38bdf8; --vg-sub-weight: 800; }}
  body {{ background: #070b14; color: #f8fafc; }}
  .head {{ position: absolute; left: 7rem; right: 13rem; top: 16rem; z-index: 5; }}
  .kicker {{ font-size: 2rem; font-weight: 800; letter-spacing: .18em; color: #38bdf8; text-transform: uppercase; }}
  .title {{ font-size: 5.8rem; font-weight: 900; line-height: 1.12; margin: 1.2rem 0 0; }}
  .title .w {{ display: inline-block; animation: rise .42s cubic-bezier(.7,0,.2,1) both; }}
  .title .w.em {{ color: #38bdf8; }}
  @keyframes rise {{ from {{ opacity: 0; transform: translateY(2rem); }} to {{ opacity: 1; transform: none; }} }}
</style>
</head>
<body>
<div class="head">
  <div class="kicker" id="kicker"></div>
  <h1 class="title" id="title"></h1>
</div>
<script src="{{{{PROJECT}}}}/stage.js"></script>
</body>
</html>
"""

SIMULATION_STAGE_JS = """/* Shared continuous simulation stage across all `creative` scenes in this project. */
(function () {
  const S = VG.scene, P = VG.project, D = S.data || {}, T = VG.timing;
  document.getElementById('kicker').textContent = D.kicker || (P.brand && P.brand.kicker) || 'SIMULATION';
  const h = VG.wordSpans(document.getElementById('title'), D.title || P.title, { start: 0.1, step: 0.04 });
  VG.twoTone(h, 0.35);

  const svg = MK.createStage(document.body);
  const cam = MK.cameraRig(svg, { x: 40, y: 460, w: 1000, h: 980, cy: 950 });
  const graph = MK.flowGraph(cam.world, [
    { id: 'in', x: 540, y: 660, label: 'Ý tưởng / Chủ đề', w: 340, color: '#38bdf8' },
    { id: 'code', x: 540, y: 920, label: 'Motion Engine (MK)', w: 360, color: '#facc15' },
    { id: 'mp4', x: 540, y: 1180, label: 'Video 9:16 Sắc Nét', w: 340, color: '#34d399' },
  ], [
    { from: 'in', to: 'code', color: '#38bdf8' },
    { from: 'code', to: 'mp4', color: '#facc15' },
  ]);

  VG.addSeek((t) => {
    const GT = (T.start || 0) + t;
    const tot = Math.max(1, T.total || T.duration);
    graph.update(GT, MK.clamp(GT / (tot * 0.45) + 0.35, 0, 1), 0.65);
    cam.focus(540, 920, 1 + 0.06 * Math.sin(GT * 0.5));
  });
})();
"""


def scaffold_project(slug_or_title: str, *, mode: str = "bespoke", title: str | None = None,
                     projects_root: Path | None = None) -> Path:
    if mode not in MODES:
        raise ValueError(f"mode '{mode}' không hợp lệ (chọn trong {MODES})")
    clean_slug = slugify(slug_or_title)
    display_title = (title or slug_or_title).strip()
    root = (projects_root or (ROOT / "projects")) / clean_slug
    if root.exists() and any(root.iterdir()):
        raise FileExistsError(f"Thư mục project đã tồn tại: {root}")
    root.mkdir(parents=True, exist_ok=True)

    storyboard = (
        f"# STORYBOARD — {display_title} ({mode})\n\n"
        "| Cảnh | Lời đọc (cụm mốc) | Vật thể đang thấy | Thay đổi nhìn được | Kiến thức / Ý rút ra |\n"
        "|---|---|---|---|---|\n"
        "| hook | câu hỏi mở màn | sân khấu 3D / UI mở đầu | gõ tìm kiếm + click con trỏ | tạo tò mò ngay lập tức |\n"
        "| thân | cơ chế / dẫn chứng | UI mockup / collage / đồ thị | chuyển cảnh whip + highlight | giải thích trực quan |\n"
        "| outro | chốt kết luận | dòng chữ mask + giấy ghi chú | xuất hiện mượt theo câu | 1 thông điệp nhớ ngay |\n"
    )
    if mode == "casio":
        storyboard = (f"{display_title} · Casio fx-580VN X\n"
                      "Mỗi cảnh ghi phép tính, số liệu, đáp án đối chiếu và lời đọc trong project.json.\n"
                      "Đánh số phím từ 1 để nối từng thao tác với cụm từ trong sync.\n")
    (root / "STORYBOARD.txt").write_text(storyboard, encoding="utf-8")

    if mode == "bespoke":
        proj = {
            "title": display_title,
            "slug": clean_slug,
            "template": "bespoke",
            "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%"},
            "sfx": "rich",
            "brand": {"name": "BESPOKE STUDIO", "theme": "dark-glass"},
            "scenes": [
                {"id": "hook", "kind": "hook", "headline": f"*{display_title}* nhìn từ góc độ mới",
                 "sfx_cues": [{"type": "key", "t": 0.35}, {"type": "click", "t": 1.15}],
                 "narration": f"{display_title}. Điều gì xảy ra khi câu chuyện được kể tự do không gò bó khuôn mẫu?"},
                {"id": "ui-demo", "kind": "ui-demo", "title": "Trải nghiệm giao diện trực quan",
                 "sfx_cues": [{"type": "pop", "t": 0.3}, {"type": "pop", "t": 1.15}],
                 "narration": "Từ cửa sổ trình duyệt tới luồng tin nhắn trực tiếp, mọi chi tiết bật lên đúng nhịp lời thoại."},
                {"id": "collage-proof", "kind": "collage-proof", "title": "Đa chất liệu kể chuyện",
                 "sfx_cues": [{"type": "paper", "t": 0.25}, {"type": "ding", "t": 0.9}],
                 "narration": "Kết hợp bài báo cắt dán, điểm nhấn bút dạ quang và con số chuyển động giữ trọn sự tập trung."},
                {"id": "outro", "kind": "outro", "title": "Sẵn sàng cho mọi chủ đề",
                 "sfx_cues": [{"type": "paper", "t": 0.3}],
                 "narration": "Chỉ cần đưa nội dung vào, bộ lõi sẽ tự đạo diễn hình ảnh phù hợp nhất cho video của bạn."},
            ],
        }
        (root / "film.js").write_text(BESPOKE_FILM_STARTER.format(title=display_title), encoding="utf-8")
    elif mode == "casio":
        example = ROOT / "projects" / "casio-fx580"
        demo = json.loads((example / "project.json").read_text(encoding="utf-8"))
        proj = {
            "slug": clean_slug, "title": display_title, "template": "bespoke",
            "stage": {"calculator": "fx-580VN X", "magnifier": True},
            "voice": {"provider": "edge", "name": "vi-VN-NamMinhNeural", "rate": "+10%",
                      "pitch": "+0Hz", "continuous": False},
            "music": demo["music"], "sfx": False, "casio_labels": demo["casio_labels"],
            "scenes": [s for s in demo["scenes"] if s["kind"] == "casio"][:3],
        }
        (root / "film.js").write_bytes((example / "film.js").read_bytes())
    elif mode == "empire":
        proj = {
            "title": display_title,
            "slug": clean_slug,
            "template": "empire/vi-sao",
            "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%"},
            "sfx": "rich",
            "brand": {"series": "VÌ SAO?", "episode": "#01", "theme": "navy", "source": "Sách giáo khoa / Nguồn chuẩn"},
            "scenes": [
                {"id": "hook", "kind": "hook", "cover": display_title.upper(), "title": display_title,
                 "narration": f"{display_title} Hãy nhìn sự thay đổi ngay trên đường biểu diễn này."},
                {"id": "predict", "kind": "predict", "title": "Theo bạn tăng kiểu nào?",
                 "options": ["A. Tăng đều từng bước", "B. Tăng vọt gấp bội"], "answer": 1, "answer_at": "tăng vọt",
                 "narration": "Theo bạn giá trị sẽ tăng đều từng bước hay tăng vọt gấp bội? Đáp án đúng là tăng vọt."},
                {"id": "explain", "kind": "explain", "title": "Cơ chế phía sau", "pill": "Nhân liên tiếp theo bậc hai",
                 "narration": "Mỗi khi đầu vào nhân đôi, kết quả không chỉ gấp hai mà nhân lên theo bình phương."},
                {"id": "answer", "kind": "answer", "title": "Quy luật cần nhớ", "takeaway": "Tăng bậc hai vượt xa tăng tuyến tính",
                 "narration": "Chỉ sau vài bước nhỏ, đường cong bậc hai đã bỏ xa đường thẳng ban đầu."},
                {"id": "outro", "kind": "outro", "title": "Thử giải thích lại nhé!", "cta": "Follow EMPIRE",
                 "narration": "Bạn gặp quy luật tăng vọt này ở đâu ngoài đời thực? Bình luận và theo dõi Empire nhé."},
            ],
        }
        (root / "visual.js").write_text(EMPIRE_VISUAL_STARTER.format(title=display_title), encoding="utf-8")
    elif mode == "simulation":
        proj = {
            "title": display_title,
            "slug": clean_slug,
            "template": "creative",
            "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%"},
            "sfx": "rich",
            "brand": {"name": "MOTION LAB", "kicker": "CODE FILM"},
            "scenes": [
                {"id": "hook", "kind": "hook", "title": display_title,
                 "narration": f"{display_title} Cùng quan sát luồng hoạt động từng bước trên sân khấu chuyển động."},
                {"id": "flow", "kind": "points", "title": "Luồng xử lý liên tục",
                 "narration": "Dữ liệu đi từ ý tưởng đầu vào qua bộ dựng chuyển động rồi xuất thành khung hình sắc nét."},
                {"id": "outro", "kind": "outro", "title": "Sẵn sàng xuất bản",
                 "narration": "Mọi khung hình đều là hàm toán học theo thời gian nên tua bất kỳ đâu vẫn khớp tuyệt đối."},
            ],
        }
        (root / "stage.js").write_text(SIMULATION_STAGE_JS, encoding="utf-8")
        custom_dir = root / "custom"
        custom_dir.mkdir(exist_ok=True)
        for s in proj["scenes"]:
            (custom_dir / f"{s['id']}.html").write_text(SIMULATION_CUSTOM_HTML, encoding="utf-8")
    else:
        tpl_map = {"kinetic": "kinetic/dan-koe", "vox": "explainer/vox-grid", "cinema": "cinema/higgsfield-reel"}
        proj = {
            "title": display_title,
            "slug": clean_slug,
            "template": tpl_map[mode],
            "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%"},
            "sfx": "rich",
            "brand": {"name": "CREATOR STUDIO", "kicker": mode.upper()},
            "hook_variants": [
                {"id": "cau-hoi", "title": f"Vì sao {display_title.lower()}?",
                 "narration": f"Vì sao {display_title.lower()} lại tạo ra khác biệt lớn đến vậy?"}
            ],
            "scenes": [
                {"id": "hook", "kind": "hook", "title": display_title, "subtitle": "Ba góc nhìn cốt lõi trong 30 giây.",
                 "narration": f"{display_title}. Đây là ba điểm quan trọng nhất bạn cần nắm rõ ngay hôm nay."},
                {"id": "points", "kind": "points", "title": "Ba nguyên tắc chính",
                 "points": ["Tập trung vào một nghịch lý mở đầu", "Mỗi câu đi kèm một chuyển động rõ", "Chốt lại bằng con số kiểm chứng"],
                 "narration": "Thứ nhất là mở đầu bằng nghịch lý. Thứ hai là mỗi câu gắn với một chuyển động. Thứ ba là chốt bằng con số thực tế."},
                {"id": "stat", "kind": "stat", "value": "3 bước", "label": "Quy trình áp dụng ngay",
                 "desc": "Ngắn gọn, trực quan và giữ chân người xem tới giây cuối.",
                 "narration": "Chỉ với ba bước gọn gàng, thông điệp của bạn trở nên sắc nét và dễ nhớ hơn hẳn."},
                {"id": "outro", "kind": "outro", "title": "Lưu lại để áp dụng", "cta": "Theo dõi kênh",
                 "narration": "Hãy lưu lại video này và theo dõi kênh để xem phần tiếp theo nhé."},
            ],
        }

    pfile = root / "project.json"
    pfile.write_text(json.dumps(proj, ensure_ascii=False, indent=2), encoding="utf-8")
    return pfile
