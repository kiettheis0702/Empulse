"""Download, synthesize, normalize, and verify royalty-free (CC0 / MIT) video editing assets:
- 73 curated studio SFX across 8 editing categories -> `assets/sfx/<category>/*.wav` (48 kHz, 16-bit stereo PCM)
- `assets/sfx/manifest.json` + `assets/sfx/audition.html` (interactive browser soundboard)
- 6 industry-standard 33x33x33 3D Color Grading LUTs -> `assets/luts/*.cube`
- 5 visual overlays & safe-zone guides -> `assets/overlays/*`
- `assets/presets/editing-profiles.json`
"""
from __future__ import annotations

import concurrent.futures
import json
import math
import re
import subprocess
import tempfile
import urllib.request
import wave
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "assets" / "sfx"
LUTS_DIR = ROOT / "assets" / "luts"
OVERLAYS_DIR = ROOT / "assets" / "overlays"
PRESETS_DIR = ROOT / "assets" / "presets"

WOVEN_RAW = "https://raw.githubusercontent.com/woven-video/woven-sfx/main/sounds"
UISFX_RAW = "https://raw.githubusercontent.com/romainsimon/uisfx/main/packages/uisfx/sounds"
SOUNDCN_RAW = "https://raw.githubusercontent.com/kapishdima/soundcn/main/assets"
REMOTION_CDN = "https://remotion.media"

SFX_NAMES_VI = {
    "card-slide-1": "Trượt thẻ lên bàn",
    "card-slide-2": "Trượt thẻ tiếp",
    "cloth-swoosh": "Vải khẽ phất",
    "swipe-cinematic": "Lướt mượt",
    "swipe-organic": "Lướt nhẹ",
    "swipe-studio": "Lướt gọn",
    "whip-snap": "Quất vun vút",
    "whoosh-deep": "Gió ù sâu",
    "whoosh-fast": "Lướt nhanh",
    "whoosh-swish-large": "Lướt ngang dài",
    "bass-drop": "Cú rơi trầm",
    "bass-impact": "Dậm mạnh",
    "bell-hit-heavy": "Chuông trầm",
    "double-hit-hook": "Hai nhịp trống",
    "explosion-cinematic": "Tiếng nổ lớn",
    "punch-heavy": "Va đập mạnh",
    "soft-hit-heavy": "Nhịp trầm êm",
    "sub-boom-cinema": "Tiếng rền sâu",
    "thud-dull": "Rơi bịch",
    "wood-hit-medium": "Gõ mặt bàn",
    "reverse-shimmer-swell": "Âm ngân hút ngược",
    "riser-cinema-2s": "Căng thẳng dâng dần",
    "riser-short-1s": "Cao trào ngắn",
    "sci-fi-powerup": "Nạp năng lượng",
    "suckback-vacuum": "Hút mạnh rồi ngắt",
    "click-mechanical": "Bấm phím cơ",
    "click-mouse-1": "Nhấp chuột",
    "click-mouse-2": "Nhấp chuột đanh",
    "drop-bubble": "Giọt nước",
    "pluck-soft": "Bật nhẹ",
    "pop-hand": "Bật chữ",
    "pop-message": "Tin nhắn đến",
    "pop-organic": "Búng tay",
    "pop-rubber": "Nảy như cao su",
    "snap-glass": "Kính ngân trong",
    "snap-studio": "Bật từng dòng",
    "switch-toggle": "Bật công tắc",
    "cash-register-coins": "Máy tính tiền",
    "coins-drop": "Đồng xu rơi",
    "confirm-bright": "Chuông nhận thưởng",
    "ding-airplane": "Chuông máy bay",
    "ding-elevator": "Chuông thang máy",
    "ding-notification": "Chuông báo tin",
    "reveal-cinematic": "Hợp âm bừng sáng",
    "reveal-glass": "Pha lê ngân",
    "reveal-zen": "Chuông thiền",
    "shimmer-aha": "Chợt hiểu ra",
    "success-studio": "Đáp án đúng",
    "book-flip-1": "Lật trang sách",
    "book-flip-2": "Lật trang tiếp",
    "book-open": "Mở sách",
    "camera-analog-film": "Máy ảnh phim",
    "camera-burst-paparazzi": "Chụp liên tiếp",
    "camera-flash-charge": "Nạp đèn flash",
    "camera-shutter": "Bấm máy ảnh",
    "card-place": "Đặt ảnh xuống",
    "page-turn-crisp": "Lật giấy giòn",
    "typing-burst": "Gõ vài phím",
    "typing-realistic": "Gõ bàn phím",
    "beep-censor": "Bíp ngắn",
    "clock-countdown-3s": "Đếm ngược ba giây",
    "error-buzzer-clean": "Còi báo sai",
    "heartbeat-suspense": "Tim đập hồi hộp",
    "question-curious": "Âm hỏi tò mò",
    "tick-single": "Một tiếng tích",
    "warning-alert": "Chuông cảnh báo",
    "crowd-applause-short": "Vỗ tay reo mừng",
    "dj-scratch": "Tua đĩa ngược",
    "gasp-surprise": "Ồ lên bất ngờ",
    "glitch-digital": "Nhiễu chớp nhoáng",
    "glitch-logo": "Nhiễu điện tử",
    "record-scratch": "Kéo kim đĩa",
    "tape-stop-brake": "Băng chậm rồi dừng"
}

# (id, category, source_type, url_or_dsp_key, license_str, source_label, default_gain, tags, use_case_vi)
REMOTE_SFX_SPECS: list[tuple[str, str, str, str, str, str, float, list[str], str]] = [
    # 1. transitions (10)
    ("whoosh-fast", "transitions", "url", f"{WOVEN_RAW}/fast-whoosh.wav", "CC0-1.0", "woven-video/woven-sfx", 0.38,
     ["whoosh", "fast", "cut", "whip", "transition"], "Chuyển cảnh nhanh, whip-pan, đổi góc máy hoặc nhảy B-roll tốc độ cao"),
    ("whoosh-deep", "transitions", "url", f"{WOVEN_RAW}/deep-whoosh.wav", "CC0-1.0", "woven-video/woven-sfx", 0.42,
     ["whoosh", "deep", "cinematic", "transition"], "Chuyển chương lớn, zoom sâu vào vật thể hoặc mở B-roll điện ảnh"),
    ("whoosh-swish-large", "transitions", "url", f"{WOVEN_RAW}/swish-whoosh-large.wav", "CC0-1.0", "woven-video/woven-sfx", 0.36,
     ["swish", "whoosh", "slide", "transition"], "Lướt thẻ thông tin lớn, slide ngang/dọc giữa hai cảnh"),
    ("whip-snap", "transitions", "url", f"{REMOTION_CDN}/whip.wav", "MIT", "remotion-dev/@remotion/sfx", 0.34,
     ["whip", "snap", "fast-cut", "hook"], "Cú quất nhanh cho fast-cut hoặc phóng to đột ngột (crash zoom)"),
    ("swipe-cinematic", "transitions", "url", f"{UISFX_RAW}/cinematic/swipe.mp3", "CC0-1.0", "romainsimon/uisfx (cinematic)", 0.35,
     ["swipe", "cinematic", "smooth", "card"], "Lướt mượt kiểu phim tài liệu / Vox khi đẩy biểu đồ vào khung"),
    ("swipe-studio", "transitions", "url", f"{UISFX_RAW}/studio/swipe.mp3", "CC0-1.0", "romainsimon/uisfx (studio)", 0.34,
     ["swipe", "clean", "ui", "slide"], "Lướt sạch, gọn cho lower-third hoặc tiêu đề phụ"),
    ("swipe-organic", "transitions", "url", f"{UISFX_RAW}/organic/swipe.mp3", "CC0-1.0", "romainsimon/uisfx (organic)", 0.35,
     ["swipe", "organic", "warm", "edu"], "Tiếng lướt tự nhiên, ấm, hợp video giáo dục / kể chuyện"),
    ("card-slide-1", "transitions", "url", f"{SOUNDCN_RAW}/kenney_casino-audio/card-slide-1.ogg", "CC0-1.0", "Kenney CC0 (casino-audio)", 0.32,
     ["card", "slide", "paper", "infographic"], "Trượt thẻ so sánh A/B hoặc flashcard kiến thức lên bàn"),
    ("card-slide-2", "transitions", "url", f"{SOUNDCN_RAW}/kenney_casino-audio/card-slide-3.ogg", "CC0-1.0", "Kenney CC0 (casino-audio)", 0.32,
     ["card", "slide", " quick", "deck"], "Trượt thẻ phụ nối tiếp trong chuỗi liệt kê 3 ý"),
    ("cloth-swoosh", "transitions", "url", f"{SOUNDCN_RAW}/kenney_rpg-audio/cloth1.ogg", "CC0-1.0", "Kenney CC0 (rpg-audio)", 0.30,
     ["cloth", "foley", "movement", "subtle"], "Foley chuyển động nhân vật / mascot nhẹ nhàng, không gắt tai"),

    # 2. impacts (8 remote + 2 dsp = 10)
    ("bass-impact", "impacts", "url", f"{WOVEN_RAW}/bass-impact.wav", "CC0-1.0", "woven-video/woven-sfx", 0.45,
     ["impact", "bass", "hook", "hit"], "Cú dậm mở màn 0.0s giữ chân người xem hoặc đóng dấu con số gây sốc"),
    ("bass-drop", "impacts", "url", f"{WOVEN_RAW}/base-drop.wav", "CC0-1.0", "woven-video/woven-sfx", 0.42,
     ["bass", "drop", "sub", "climax"], "Cú rơi trầm sau câu hỏi mở đầu hoặc khi lật ngược vấn đề"),
    ("thud-dull", "impacts", "url", f"{WOVEN_RAW}/dull-thud.wav", "CC0-1.0", "woven-video/woven-sfx", 0.38,
     ["thud", "matte", "stamp", "card-land"], "Tiếng đáp chắc gọn khi khối hình / thẻ lớn rơi xuống sân khấu"),
    ("explosion-cinematic", "impacts", "url", f"{WOVEN_RAW}/explosion.wav", "CC0-1.0", "woven-video/woven-sfx", 0.30,
     ["explosion", "boom", "vfx", "dramatic"], "Hiệu ứng nổ lớn cho B-roll hành động / VFX Higgsfield / ẩn dụ bùng nổ"),
    ("punch-heavy", "impacts", "url", f"{SOUNDCN_RAW}/kenney_impact-sounds/impactPunch_heavy_000.ogg", "CC0-1.0", "Kenney CC0 (impact-sounds)", 0.36,
     ["punch", "hit", "versus", "compare"], "Cú va chạm mạnh cho cảnh đối đầu A vs B"),
    ("soft-hit-heavy", "impacts", "url", f"{SOUNDCN_RAW}/kenney_impact-sounds/impactSoft_heavy_000.ogg", "CC0-1.0", "Kenney CC0 (impact-sounds)", 0.38,
     ["soft-hit", "thump", "clean", "emphasis"], "Nhấn trọng âm trầm ấm không chói tai khi đổi luận điểm"),
    ("wood-hit-medium", "impacts", "url", f"{SOUNDCN_RAW}/kenney_impact-sounds/impactWood_medium_000.ogg", "CC0-1.0", "Kenney CC0 (impact-sounds)", 0.34,
     ["wood", "knock", "foley", "physics"], "Tiếng gõ vật lý chân thực (minh hoạ gỗ, bàn học, thí nghiệm cơ học)"),
    ("bell-hit-heavy", "impacts", "url", f"{SOUNDCN_RAW}/kenney_impact-sounds/impactBell_heavy_000.ogg", "CC0-1.0", "Kenney CC0 (impact-sounds)", 0.30,
     ["bell", "gong", "dramatic", "round"], "Tiếng chuông trầm báo hiệu bắt đầu thử thách hoặc hết hiệp"),

    # 3. risers (1 remote + 4 dsp = 5)
    ("sci-fi-powerup", "risers", "url", f"{SOUNDCN_RAW}/kenney_digital-audio/powerUp7.ogg", "CC0-1.0", "Kenney CC0 (digital-audio)", 0.28,
     ["riser", "tech", "charge", "up"], "Nạp năng lượng / tăng tốc số liệu công nghệ"),

    # 4. pops_clicks (12)
    ("pop-hand", "pops_clicks", "url", f"{WOVEN_RAW}/pop-hand.wav", "CC0-1.0", "woven-video/woven-sfx", 0.36,
     ["pop", "organic", "bubble", "keyword"], "Tiếng pop tự nhiên nhất để bật từ khoá vàng, sticker, icon nhỏ"),
    ("pop-message", "pops_clicks", "url", f"{WOVEN_RAW}/message-pop-reply.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["pop", "chat", "bubble", "social"], "Hiện bong bóng bình luận TikTok, tin nhắn, trích dẫn câu hỏi"),
    ("pop-rubber", "pops_clicks", "url", f"{UISFX_RAW}/rubber/drop.mp3", "CC0-1.0", "romainsimon/uisfx (rubber)", 0.34,
     ["pop", "bouncy", "elastic", "spring"], "Hiệu ứng nảy đàn hồi (spring overshoot) cho hình minh hoạ"),
    ("pop-organic", "pops_clicks", "url", f"{UISFX_RAW}/organic/snap.mp3", "CC0-1.0", "romainsimon/uisfx (organic)", 0.34,
     ["snap", "finger", "organic", "cue"], "Tiếng búng/tách tự nhiên đồng bộ nhịp chuyển trạng thái"),
    ("snap-glass", "pops_clicks", "url", f"{UISFX_RAW}/glass/snap.mp3", "CC0-1.0", "romainsimon/uisfx (glass)", 0.32,
     ["glass", "crisp", "highlight", "modern"], "Nhấn sáng thanh lịch trên giao diện kính mờ (glassmorphism)"),
    ("snap-studio", "pops_clicks", "url", f"{UISFX_RAW}/studio/snap.mp3", "CC0-1.0", "romainsimon/uisfx (studio)", 0.32,
     ["snap", "clean", "bullet", "list"], "Bật từng dòng bullet point 1-2-3 gọn gàng"),
    ("click-mouse-1", "pops_clicks", "url", f"{WOVEN_RAW}/mouse-click-1.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["click", "mouse", "demo", "ui"], "Click chuột thật cho video quay màn hình / product demo"),
    ("click-mouse-2", "pops_clicks", "url", f"{WOVEN_RAW}/mouse-click-2.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["click", "crisp", "pointer", "ui"], "Click chuột sắc nét cho thao tác bấm nút CTA / Subscribe"),
    ("click-mechanical", "pops_clicks", "url", f"{UISFX_RAW}/mechanical/press.mp3", "CC0-1.0", "romainsimon/uisfx (mechanical)", 0.30,
     ["mechanical", "key", "tactile", "tech"], "Phím bấm cơ học đầm tay khi khoá thông số / chọn đáp án"),
    ("switch-toggle", "pops_clicks", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/switch_002.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.30,
     ["switch", "toggle", "before-after", "mode"], "Bật công tắc Trước / Sau (Before / After) hoặc Đúng / Sai"),
    ("pluck-soft", "pops_clicks", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/pluck_001.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.32,
     ["pluck", "warm", "label", "callout"], "Nhãn chú thích (label / mũi tên chỉ dẫn) hiện ra êm tai"),
    ("drop-bubble", "pops_clicks", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/drop_002.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.32,
     ["drop", "water", "bubble", "science"], "Tiếng giọt / bong bóng hợp chủ đề hoá học, chất lỏng, lực đẩy Ác-si-mét"),

    # 5. dings_reveals (10 remote + 1 dsp = 11)
    ("ding-notification", "dings_reveals", "url", f"{WOVEN_RAW}/notification-ding.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["ding", "bell", "answer", "key-point"], "Chuông sáng rõ chốt đáp án hoặc ý quan trọng nhất video"),
    ("ding-airplane", "dings_reveals", "url", f"{WOVEN_RAW}/airplane-ding.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["ding", "warm", "chime", "attention"], "Chuông trầm ấm kiểu khoang máy bay gây chú ý nhẹ nhàng"),
    ("ding-elevator", "dings_reveals", "url", f"{WOVEN_RAW}/elevator-ding.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["ding", "classic", "arrive", "step"], "Chuông báo hoàn thành bước giải hoặc mở kết luận"),
    ("reveal-cinematic", "dings_reveals", "url", f"{UISFX_RAW}/cinematic/achievement.mp3", "CC0-1.0", "romainsimon/uisfx (cinematic)", 0.36,
     ["reveal", "cinematic", "chord", "outro"], "Hợp âm mở sáng sang trọng khi lộ diện quy luật khoa học / kết bài"),
    ("reveal-glass", "dings_reveals", "url", f"{UISFX_RAW}/glass/achievement.mp3", "CC0-1.0", "romainsimon/uisfx (glass)", 0.34,
     ["reveal", "glass", "sparkle", "insight"], "Âm vang pha lê trong trẻo cho khoảnh khắc phát hiện thú vị"),
    ("reveal-zen", "dings_reveals", "url", f"{UISFX_RAW}/zen/complete.mp3", "CC0-1.0", "romainsimon/uisfx (zen)", 0.34,
     ["reveal", "calm", "mindful", "takeaway"], "Chuông thiền êm dịu cho bài học sâu lắng / Dan Koe / triết lý"),
    ("success-studio", "dings_reveals", "url", f"{UISFX_RAW}/studio/success.mp3", "CC0-1.0", "romainsimon/uisfx (studio)", 0.34,
     ["success", "correct", "quiz", "check"], "Báo hiệu đáp án ĐÚNG trong câu hỏi trắc nghiệm TikTok"),
    ("confirm-bright", "dings_reveals", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/confirmation_002.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.30,
     ["confirm", "positive", "upbeat", "badge"], "Mở huy hiệu công thức cần nhớ / mẹo thi cử"),
    ("cash-register-coins", "dings_reveals", "url", f"{WOVEN_RAW}/money-chalking.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["money", "cash", "finance", "value"], "Tiếng tiền / tính toán giá trị cho chủ đề tài chính, kinh tế, bài toán lãi suất"),
    ("coins-drop", "dings_reveals", "url", f"{WOVEN_RAW}/several-coins.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["coins", "foley", "probability", "math"], "Tiếng đồng xu thật (rất hợp bài toán xác suất tung đồng xu, kinh tế)"),

    # 6. foley_editorial (11)
    ("typing-realistic", "foley_editorial", "url", f"{WOVEN_RAW}/keyboard-typing-realistic.wav", "CC0-1.0", "woven-video/woven-sfx", 0.30,
     ["typing", "keyboard", "text-reveal", "documentary"], "Gõ bàn phím thật khi chạy chữ tiêu đề báo chí, công thức hoặc số liệu"),
    ("typing-burst", "foley_editorial", "url", f"{UISFX_RAW}/mechanical/typing.mp3", "CC0-1.0", "romainsimon/uisfx (mechanical)", 0.28,
     ["typing", "short", "code", "label"], "Cụm gõ phím ngắn 0.4s cho nhãn chú thích hiện nhanh"),
    ("page-turn-crisp", "foley_editorial", "url", f"{REMOTION_CDN}/page-turn.wav", "MIT", "remotion-dev/@remotion/sfx", 0.35,
     ["page-turn", "paper", "chapter", "edu"], "Lật trang giấy sắc nét cho video giáo dục, lịch sử, sách giáo khoa"),
    ("book-flip-1", "foley_editorial", "url", f"{SOUNDCN_RAW}/kenney_rpg-audio/bookFlip1.ogg", "CC0-1.0", "Kenney CC0 (rpg-audio)", 0.34,
     ["book", "flip", "study", "school"], "Lật trang vở / sách tham khảo tự nhiên"),
    ("book-flip-2", "foley_editorial", "url", f"{SOUNDCN_RAW}/kenney_rpg-audio/bookFlip2.ogg", "CC0-1.0", "Kenney CC0 (rpg-audio)", 0.34,
     ["book", "flip", "paper", "whiteboard"], "Lật sang ví dụ tiếp theo trên nền giấy sáng"),
    ("book-open", "foley_editorial", "url", f"{SOUNDCN_RAW}/kenney_rpg-audio/bookOpen.ogg", "CC0-1.0", "Kenney CC0 (rpg-audio)", 0.34,
     ["book", "open", "intro", "lesson"], "Mở sách bắt đầu phần liên hệ kiến thức phổ thông"),
    ("card-place", "foley_editorial", "url", f"{SOUNDCN_RAW}/kenney_casino-audio/card-place-1.ogg", "CC0-1.0", "Kenney CC0 (casino-audio)", 0.32,
     ["card", "place", "photo", "evidence"], "Đặt tấm ảnh bằng chứng / trích nguồn bài báo xuống mặt bàn"),
    ("camera-shutter", "foley_editorial", "url", f"{WOVEN_RAW}/camera-shutter-1-shot.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["camera", "shutter", "freeze-frame", "screenshot"], "Chụp đóng băng khung hình (freeze-frame) để khoanh tròn phân tích"),
    ("camera-burst-paparazzi", "foley_editorial", "url", f"{WOVEN_RAW}/camera-shutter-8-shots.wav", "CC0-1.0", "woven-video/woven-sfx", 0.28,
     ["camera", "burst", "montage", "fast-photos"], "Chụp liên thanh khi chạy chuỗi 4-5 bức ảnh minh chứng liên tiếp"),
    ("camera-flash-charge", "foley_editorial", "url", f"{WOVEN_RAW}/camera-flash.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["camera", "flash", "white-flash", "transition"], "Tiếng đèn flash máy ảnh ăn khớp hoàn hảo với hiệu ứng chớp trắng chuyển cảnh"),
    ("camera-analog-film", "foley_editorial", "url", f"{WOVEN_RAW}/camera-analog.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["film", "analog", "vintage", "history"], "Tiếng máy ảnh phim cổ điển cho tư liệu lịch sử / địa lý"),

    # 7. tension_quiz (5 remote + 2 dsp = 7)
    ("tick-single", "tension_quiz", "url", f"{WOVEN_RAW}/tick-sound.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["tick", "clock", "beat", "step"], "Một nhịp tích tắc đơn lẻ đếm từng bước 3 - 2 - 1"),
    ("question-curious", "tension_quiz", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/question_001.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.32,
     ["question", "curious", "why", "hook"], "Âm hỏi gợi tò mò khi đặt câu hỏi 'Vì sao...?'"),
    ("error-buzzer-clean", "tension_quiz", "url", f"{UISFX_RAW}/studio/error.mp3", "CC0-1.0", "romainsimon/uisfx (studio)", 0.34,
     ["wrong", "error", "myth", "debunk"], "Báo hiệu lầm tưởng phổ biến (Myth / Sai lầm nhiều người mắc)"),
    ("warning-alert", "tension_quiz", "url", f"{UISFX_RAW}/cinematic/warning.mp3", "CC0-1.0", "romainsimon/uisfx (cinematic)", 0.34,
     ["warning", "alert", "caution", "exam-trap"], "Cảnh báo bẫy hay sai trong bài thi / lưu ý quan trọng"),
    ("beep-censor", "tension_quiz", "url", f"{WOVEN_RAW}/beep-short.wav", "CC0-1.0", "woven-video/woven-sfx", 0.28,
     ["beep", "signal", "timer-end", "cut"], "Tiếng bíp ngắn kết thúc đếm giờ hoặc ngắt nhịp hài hước"),

    # 8. glitches_hooks (6 remote + 1 dsp = 7)
    ("glitch-logo", "glitches_hooks", "url", f"{WOVEN_RAW}/glitch-logo.wav", "CC0-1.0", "woven-video/woven-sfx", 0.32,
     ["glitch", "digital", "cyber", "pattern-interrupt"], "Nhiễu số ngắn phá sự đơn điệu giữa video công nghệ / AI"),
    ("glitch-digital", "glitches_hooks", "url", f"{SOUNDCN_RAW}/kenney_interface-sounds/glitch_001.ogg", "CC0-1.0", "Kenney CC0 (interface-sounds)", 0.30,
     ["glitch", "micro", "cut", "tech"], "Micro-glitch 0.15s cho cú giật khung hoặc đổi cảnh số liệu"),
    ("record-scratch", "glitches_hooks", "url", f"{WOVEN_RAW}/record-scratch.wav", "CC0-1.0", "woven-video/woven-sfx", 0.36,
     ["record-scratch", "stop", "wait-what", "hook"], "Tiếng kéo kim đĩa than dừng nhạc đột ngột ('Khoan đã! Tưởng đúng mà sai!')"),
    ("dj-scratch", "glitches_hooks", "url", f"{WOVEN_RAW}/dj-scratch.wav", "CC0-1.0", "woven-video/woven-sfx", 0.34,
     ["rewind", "scratch", "flashback", "twist"], "Tua ngược về đầu câu chuyện / lật kèo bất ngờ"),
    ("crowd-applause-short", "glitches_hooks", "url", f"{WOVEN_RAW}/cheers-and-applause.wav", "CC0-1.0", "woven-video/woven-sfx", 0.26,
     ["applause", "cheer", "celebrate", "win"], "Tiếng reo vui ngắn khi giải xong bài toán khó"),
    ("gasp-surprise", "glitches_hooks", "url", f"{WOVEN_RAW}/female-gasp.wav", "CC0-1.0", "woven-video/woven-sfx", 0.30,
     ["gasp", "shock", "surprise", "ugc"], "Tiếng sửng sốt nhẹ tạo điểm nhấn cảm xúc cho clip kể chuyện / UGC"),
]

DSP_SFX_SPECS: list[tuple[str, str, float, list[str], str]] = [
    ("sub-boom-cinema", "impacts", 0.44, ["sub", "boom", "trailer", "hook"],
     "Sub-bass 45Hz kiểu trailer điện ảnh tạo độ dày cho giây đầu tiên (nghe cực rõ trên tai nghe/loa điện thoại)"),
    ("double-hit-hook", "impacts", 0.40, ["double-hit", "flam", "hook", "energetic"],
     "Cú trống kép 'thịch-THỊCH' mở màn video tốc độ cao giữ tỷ lệ xem 3 giây đầu"),
    ("riser-short-1s", "risers", 0.34, ["riser", "short", "buildup", "pre-cut"],
     "Riser 1.2 giây đẩy cao trào ngay trước khi tung đáp án hoặc chuyển sang cảnh chính"),
    ("riser-cinema-2s", "risers", 0.36, ["riser", "long", "cinematic", "climax"],
     "Riser điện ảnh 2.4 giây xây dựng căng thẳng trước kết luận bất ngờ nhất video"),
    ("reverse-shimmer-swell", "risers", 0.34, ["reverse", "swell", "airy", "smooth-cut"],
     "Hiệu ứng hút ngược ánh sáng mượt mà dẫn vào cảnh giải thích trực quan"),
    ("suckback-vacuum", "risers", 0.38, ["suckback", "vacuum", "pre-drop", "silence-trick"],
     "Tiếng hút chân không 0.55s ngắt nhạc nền trước 0.2s im lặng tuyệt đối rồi tung câu chốt (kỹ thuật viral TikTok)"),
    ("shimmer-aha", "dings_reveals", 0.36, ["shimmer", "aha", "magic", "eureka"],
     "Hợp âm lấp lánh khoảnh khắc 'À thì ra là vậy!' cho video giáo dục Empire"),
    ("clock-countdown-3s", "tension_quiz", 0.32, ["clock", "countdown", "quiz", "ticking"],
     "Đồng hồ đếm ngược 3 giây stereo chuẩn nhịp 120 BPM cho phần đố người xem bình luận"),
    ("heartbeat-suspense", "tension_quiz", 0.38, ["heartbeat", "pulse", "suspense", "hook"],
     "Nhịp tim trầm tạo hồi hộp khi đặt tình huống nguy kịch / nghịch lý"),
    ("tape-stop-brake", "glitches_hooks", 0.36, ["tape-stop", "brake", "pitch-down", "interrupt"],
     "Hiệu ứng phanh băng từ tụt cao độ dùng để bẻ gãy suy nghĩ thông thường của người xem"),
]


def _write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    stereo = np.stack([left, right], axis=-1)
    peak = float(np.max(np.abs(stereo))) or 1.0
    target_amp = 10 ** (-3.0 / 20.0)  # -3 dBFS true peak headroom
    stereo = np.clip(stereo * (target_amp / peak), -1.0, 1.0)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def _synth_dsp_sfx(sfx_id: str, out_path: Path, sr: int = 48000) -> None:
    rng = np.random.default_rng(abs(hash(sfx_id)) % (2**32))
    if sfx_id == "sub-boom-cinema":
        dur = 1.75
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        freq = 42.0 + 78.0 * np.exp(-9.0 * t)
        phase = 2 * np.pi * np.cumsum(freq) / sr
        sub = np.sin(phase) * np.exp(-2.3 * t)
        harm = 0.35 * np.sin(2 * phase + 0.3) * np.exp(-4.5 * t)
        punch = 0.45 * rng.normal(0, 1, t.size) * np.exp(-38.0 * t)
        fade = np.minimum(1.0, t / 0.006) * np.clip((dur - t) / 0.35, 0.0, 1.0)
        sigL = (sub + harm + punch) * fade
        sigR = (sub + 0.32 * np.sin(2 * phase - 0.3) * np.exp(-4.5 * t) + 0.9 * punch) * fade
        _write_stereo_wav(out_path, sigL, sigR, sr)

    elif sfx_id == "double-hit-hook":
        dur = 0.85
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        def hit(t0: float, f0: float, amp: float) -> np.ndarray:
            dt = np.maximum(0.0, t - t0)
            mask = (t >= t0).astype(float)
            ph = 2 * np.pi * np.cumsum((f0 + 95 * np.exp(-24 * dt)) * mask) / sr
            body = np.sin(ph) * np.exp(-11.0 * dt)
            click = 0.4 * np.sin(2 * np.pi * 1100 * dt) * np.exp(-90.0 * dt)
            return amp * mask * (body + click) * np.minimum(1.0, dt / 0.003)
        sigL = hit(0.0, 68.0, 0.55) + hit(0.13, 52.0, 1.0)
        sigR = hit(0.002, 68.0, 0.52) + hit(0.13, 52.0, 1.0)
        _write_stereo_wav(out_path, sigL, sigR, sr)

    elif sfx_id in ("riser-short-1s", "riser-cinema-2s"):
        dur = 1.20 if sfx_id == "riser-short-1s" else 2.40
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        u = t / dur
        env = (u ** 2.6) * np.clip((dur - t) / 0.045, 0.0, 1.0)
        f_sweep = 160.0 * (14.0 ** u)
        phL = 2 * np.pi * np.cumsum(f_sweep) / sr
        phR = 2 * np.pi * np.cumsum(f_sweep * 1.008) / sr
        # Filtered noise via FFT band sweep approximation + harmonic shimmer
        noiseL = rng.normal(0, 1, n)
        noiseR = rng.normal(0, 1, n)
        # Running exponential smoothing whose cutoff opens up over time
        yL = np.zeros(n)
        yR = np.zeros(n)
        for i in range(1, n):
            alpha = 0.04 + 0.55 * (u[i] ** 2)
            yL[i] = (1 - alpha) * yL[i - 1] + alpha * noiseL[i]
            yR[i] = (1 - alpha) * yR[i - 1] + alpha * noiseR[i]
        toneL = 0.45 * np.sin(phL) + 0.25 * np.sin(1.5 * phL)
        toneR = 0.45 * np.sin(phR) + 0.25 * np.sin(1.5 * phR + 0.7)
        _write_stereo_wav(out_path, (0.65 * yL + toneL) * env, (0.65 * yR + toneR) * env, sr)

    elif sfx_id == "reverse-shimmer-swell":
        dur = 1.40
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        u = t / dur
        env = (u ** 3.1) * np.clip((dur - t) / 0.05, 0.0, 1.0)
        freqs = [523.25, 659.25, 783.99, 1046.5, 1567.98]  # C5 major9 airy shimmer
        sigL = sum(0.22 * np.sin(2 * np.pi * (f * (0.996 + 0.008 * u)) * t + i) for i, f in enumerate(freqs))
        sigR = sum(0.22 * np.sin(2 * np.pi * (f * (1.004 - 0.006 * u)) * t + i * 1.7) for i, f in enumerate(freqs))
        airL = 0.28 * rng.normal(0, 1, n)
        airR = 0.28 * rng.normal(0, 1, n)
        _write_stereo_wav(out_path, (sigL + airL) * env, (sigR + airR) * env, sr)

    elif sfx_id == "suckback-vacuum":
        dur = 0.55
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        u = t / dur
        # Exponential crescendo that cuts off razor-sharply in the final 12ms
        env = (u ** 3.8) * np.clip((dur - t) / 0.012, 0.0, 1.0)
        f_sweep = 90.0 + 1600.0 * (u ** 3.2)
        ph = 2 * np.pi * np.cumsum(f_sweep) / sr
        whooshL = 0.55 * rng.normal(0, 1, n) + 0.55 * np.sin(ph)
        whooshR = 0.55 * rng.normal(0, 1, n) + 0.55 * np.sin(ph + 0.5)
        _write_stereo_wav(out_path, whooshL * env, whooshR * env, sr)

    elif sfx_id == "shimmer-aha":
        dur = 1.35
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        notes = [(0.00, 587.33), (0.045, 880.00), (0.09, 1108.73), (0.135, 1760.00)]  # D major bright sparkle
        sigL = np.zeros(n)
        sigR = np.zeros(n)
        for idx, (t0, f) in enumerate(notes):
            dt = np.maximum(0.0, t - t0)
            m = (t >= t0).astype(float) * np.minimum(1.0, dt / 0.006)
            tone = (np.sin(2 * np.pi * f * dt) + 0.35 * np.sin(2 * np.pi * 2 * f * dt)) * np.exp(-3.4 * dt)
            pan = 0.35 + 0.2 * idx
            sigL += m * tone * (1.0 - 0.3 * pan)
            sigR += m * tone * (0.7 + 0.3 * pan)
        fade_out = np.clip((dur - t) / 0.25, 0.0, 1.0)
        _write_stereo_wav(out_path, sigL * fade_out, sigR * fade_out, sr)

    elif sfx_id == "clock-countdown-3s":
        dur = 3.0
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        sigL = np.zeros(n)
        sigR = np.zeros(n)
        # 6 ticks at 0.5s intervals (120 BPM), alternating stereo tick / tock
        for i in range(6):
            t0 = i * 0.5 + 0.02
            dt = np.maximum(0.0, t - t0)
            m = (t >= t0).astype(float)
            f_main = 1950.0 if i % 2 == 0 else 1420.0
            tick = (0.7 * np.sin(2 * np.pi * f_main * dt) * np.exp(-75.0 * dt)
                    + 0.35 * np.sin(2 * np.pi * (f_main * 2.4) * dt) * np.exp(-120.0 * dt))
            if i % 2 == 0:
                sigL += m * tick * 1.0
                sigR += m * tick * 0.65
            else:
                sigL += m * tick * 0.65
                sigR += m * tick * 1.0
        _write_stereo_wav(out_path, sigL, sigR, sr)

    elif sfx_id == "heartbeat-suspense":
        dur = 2.0
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        sig = np.zeros(n)
        for beat_t, f0, amp in [(0.05, 56.0, 0.85), (0.31, 48.0, 1.0), (1.05, 56.0, 0.85), (1.31, 48.0, 1.0)]:
            dt = np.maximum(0.0, t - beat_t)
            m = (t >= beat_t).astype(float) * np.minimum(1.0, dt / 0.008)
            ph = 2 * np.pi * np.cumsum((f0 + 30.0 * np.exp(-20.0 * dt)) * (t >= beat_t)) / sr
            sig += amp * m * np.sin(ph) * np.exp(-9.5 * dt)
        _write_stereo_wav(out_path, sig, sig, sr)

    elif sfx_id == "tape-stop-brake":
        dur = 0.65
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        u = t / dur
        f_drop = 480.0 * ((1.0 - 0.92 * (u ** 1.7)) ** 2) + 28.0
        ph = 2 * np.pi * np.cumsum(f_drop) / sr
        saw_approx = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
        env = np.minimum(1.0, t / 0.008) * np.clip((dur - t) / 0.12, 0.0, 1.0)
        _write_stereo_wav(out_path, saw_approx * env, saw_approx * env * 0.96, sr)
    else:
        raise ValueError(f"Unknown DSP SFX: {sfx_id}")


_VOL_MEAN = re.compile(r"mean_volume:\s*([-\d.]+)")
_VOL_MAX = re.compile(r"max_volume:\s*([-\d.]+)")


def _normalize_and_probe(raw_file: Path, out_wav: Path) -> dict[str, float]:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    # First measure peak so we normalize cleanly to -3.0 dBFS without pumping noise floor
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(raw_file), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    max_m = _VOL_MAX.search(proc.stderr)
    peak_in = float(max_m.group(1)) if max_m else -3.0
    gain_db = max(-18.0, min(18.0, -3.0 - peak_in))
    af = f"highpass=f=22,volume={gain_db:.2f}dB,alimiter=limit=0.72"
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", str(raw_file),
         "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
        check=True,
    )
    return _probe_wav(out_wav)


def _probe_wav(wav_path: Path) -> dict[str, float]:
    with wave.open(str(wav_path), "rb") as wf:
        frames = wf.getnframes()
        sr = wf.getframerate()
        dur = round(frames / float(sr), 3)
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav_path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    mean_m = _VOL_MEAN.search(proc.stderr)
    max_m = _VOL_MAX.search(proc.stderr)
    return {
        "duration": dur,
        "mean_db": round(float(mean_m.group(1)), 1) if mean_m else -24.0,
        "peak_db": round(float(max_m.group(1)), 1) if max_m else -3.0,
    }


def _fetch_one_remote(spec: tuple[str, str, str, str, str, str, float, list[str], str]) -> dict[str, Any]:
    sfx_id, category, _, url, lic, src_repo, default_gain, tags, use_case_vi = spec
    out_wav = SFX_DIR / category / f"{sfx_id}.wav"
    if not (out_wav.is_file() and out_wav.stat().st_size > 1000):
        suffix = Path(url.split("?")[0]).suffix or ".wav"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (vidgen-edit-studio)"})
        with urllib.request.urlopen(req, timeout=30) as resp:  # noqa: S310
            data = resp.read()
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(data)
            tmp_path = Path(tmp.name)
        try:
            stats = _normalize_and_probe(tmp_path, out_wav)
        finally:
            tmp_path.unlink(missing_ok=True)
    else:
        stats = _probe_wav(out_wav)
    return {
        "id": sfx_id,
        "name_vi": SFX_NAMES_VI[sfx_id],
        "category": category,
        "path": f"assets/sfx/{category}/{sfx_id}.wav",
        "rel_to_sfx": f"{category}/{sfx_id}.wav",
        "duration": stats["duration"],
        "peak_db": stats["peak_db"],
        "mean_db": stats["mean_db"],
        "default_gain": default_gain,
        "tags": tags,
        "use_case_vi": use_case_vi,
        "license": lic,
        "source": src_repo,
        "origin_url": url,
    }


def build_sfx_library() -> list[dict[str, Any]]:
    print(f"[1/4] Tải & chuẩn hoá {len(REMOTE_SFX_SPECS)} SFX CC0/MIT + tổng hợp {len(DSP_SFX_SPECS)} Studio DSP SFX ...")
    entries: list[dict[str, Any]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = {pool.submit(_fetch_one_remote, sp): sp[0] for sp in REMOTE_SFX_SPECS}
        for fut in concurrent.futures.as_completed(futs):
            sid = futs[fut]
            entries.append(fut.result())

    for sfx_id, category, default_gain, tags, use_case_vi in DSP_SFX_SPECS:
        out_wav = SFX_DIR / category / f"{sfx_id}.wav"
        if not (out_wav.is_file() and out_wav.stat().st_size > 1000):
            _synth_dsp_sfx(sfx_id, out_wav)
        stats = _probe_wav(out_wav)
        entries.append({
            "id": sfx_id,
            "name_vi": SFX_NAMES_VI[sfx_id],
            "category": category,
            "path": f"assets/sfx/{category}/{sfx_id}.wav",
            "rel_to_sfx": f"{category}/{sfx_id}.wav",
            "duration": stats["duration"],
            "peak_db": stats["peak_db"],
            "mean_db": stats["mean_db"],
            "default_gain": default_gain,
            "tags": tags,
            "use_case_vi": use_case_vi,
            "license": "CC0-1.0",
            "source": "edit_studio procedural stereo DSP (48 kHz)",
            "origin_url": "local://edit_studio/dsp",
        })

    cat_order = [
        "transitions", "impacts", "risers", "pops_clicks",
        "dings_reveals", "foley_editorial", "tension_quiz", "glitches_hooks",
    ]
    entries.sort(key=lambda e: (cat_order.index(e["category"]) if e["category"] in cat_order else 99, e["id"]))
    manifest = {
        "version": "1.0.0",
        "sample_rate": 48000,
        "channels": 2,
        "format": "pcm_s16le",
        "peak_target_dbfs": -3.0,
        "count": len(entries),
        "categories": {
            "transitions": "Chuyển cảnh, lướt thẻ, whip-pan, B-roll cutaways",
            "impacts": "Cú dậm mở màn 0-2s (Hook), nhấn số liệu lớn, va chạm A vs B",
            "risers": "Đẩy cao trào, hút chân không (vacuum suckback) trước khi tung đáp án",
            "pops_clicks": "Bật từ khoá vàng, bullet point, icon, nhãn chú thích, click chuột",
            "dings_reveals": "Đáp án đúng, khoảnh khắc 'Aha!', chốt bài học, đồng xu / tài chính",
            "foley_editorial": "Gõ phím, lật trang sách, đặt thẻ bằng chứng, chụp đóng băng khung hình",
            "tension_quiz": "Đồng hồ đếm ngược 3s, nhịp tim hồi hộp, câu hỏi gợi mở, báo bẫy sai lầm",
            "glitches_hooks": "Kéo đĩa than dừng nhạc, phanh băng từ, micro-glitch phá nhịp lướt",
        },
        "sounds": entries,
    }
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    (SFX_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    _write_sfx_audition_html(manifest)
    _write_sfx_readme(manifest)
    return entries


def _write_sfx_audition_html(manifest: dict[str, Any]) -> None:
    data_json = json.dumps(manifest, ensure_ascii=False)
    html = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kho SFX Edit Video ({manifest['count']} âm thanh 48kHz CC0)</title>
<style>
  :root {{ --bg:#0b0f17; --card:#131a27; --border:#233047; --txt:#f1f5f9; --muted:#94a3b8; --acc:#f59e0b; }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:var(--bg); color:var(--txt); padding:28px; }}
  header {{ max-width:1280px; margin:0 auto 22px; }}
  h1 {{ margin:0 0 8px; font-size:24px; }}
  .sub {{ color:var(--muted); font-size:14px; margin-bottom:16px; }}
  .controls {{ display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px; }}
  input[type=search] {{ flex:1; min-width:240px; padding:10px 14px; border-radius:10px; border:1px solid var(--border); background:var(--card); color:var(--txt); font-size:14px; }}
  .pill {{ padding:8px 14px; border-radius:999px; border:1px solid var(--border); background:var(--card); color:var(--muted); cursor:pointer; font-size:13px; }}
  .pill.active {{ background:var(--acc); color:#0b0f17; border-color:var(--acc); font-weight:700; }}
  .grid {{ max-width:1280px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fill,minmax(310px,1fr)); gap:14px; }}
  .card {{ background:var(--card); border:1px solid var(--border); border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:8px; }}
  .top {{ display:flex; justify-content:space-between; align-items:center; gap:8px; }}
  .id {{ font-weight:700; font-size:15px; color:#fff; font-family:Consolas,monospace; }}
  .meta {{ font-size:12px; color:var(--muted); }}
  .desc {{ font-size:13px; line-height:1.45; color:#cbd5e1; }}
  .tags {{ display:flex; flex-wrap:wrap; gap:5px; }}
  .tag {{ font-size:11px; padding:2px 8px; border-radius:6px; background:#1e293b; color:#cbd5e1; }}
  .actions {{ display:flex; gap:8px; margin-top:auto; padding-top:6px; }}
  button.play {{ flex:1; padding:8px 12px; border-radius:8px; border:none; background:var(--acc); color:#0b0f17; font-weight:700; cursor:pointer; }}
  button.copy {{ padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:#0f172a; color:var(--txt); cursor:pointer; font-size:12px; }}
</style>
</head>
<body>
<header>
  <h1>Kho SFX Edit Video — {manifest['count']} Sound Effects (48 kHz Stereo WAV, CC0 / MIT)</h1>
  <div class="sub">Bấm <b>Nghe thử</b> để nghe trực tiếp, hoặc <b>Copy ID</b> để đưa vào <code>edit_studio</code> / <code>project.json</code> / CapCut.</div>
  <div class="controls">
    <input id="q" type="search" placeholder="Tìm theo tên, tag hoặc tình huống dựng (vd: hook, whoosh, sách, đáp án, đếm ngược)...">
    <div id="cats" style="display:flex;gap:6px;flex-wrap:wrap;"></div>
  </div>
</header>
<main class="grid" id="grid"></main>
<script>
const MANIFEST = {data_json};
let activeCat = 'all';
let currentAudio = null;
const catsEl = document.getElementById('cats');
const gridEl = document.getElementById('grid');
const qEl = document.getElementById('q');

function renderPills() {{
  const items = [['all', 'Tất cả (' + MANIFEST.count + ')'], ...Object.entries(MANIFEST.categories).map(([k]) => [k, k])];
  catsEl.innerHTML = '';
  for (const [k, label] of items) {{
    const b = document.createElement('button');
    b.className = 'pill' + (activeCat === k ? ' active' : '');
    b.textContent = label;
    b.onclick = () => {{ activeCat = k; renderPills(); renderGrid(); }};
    catsEl.appendChild(b);
  }}
}}

function playSound(rel) {{
  if (currentAudio) {{ currentAudio.pause(); currentAudio = null; }}
  currentAudio = new Audio(rel);
  currentAudio.play();
}}

function renderGrid() {{
  const kw = qEl.value.trim().toLowerCase();
  const list = MANIFEST.sounds.filter(s => {{
    if (activeCat !== 'all' && s.category !== activeCat) return false;
    if (!kw) return true;
    return s.id.includes(kw) || s.category.includes(kw) || s.use_case_vi.toLowerCase().includes(kw) || s.tags.some(t => t.includes(kw));
  }});
  gridEl.innerHTML = '';
  for (const s of list) {{
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `
      <div class="top">
        <span class="id">${{s.id}}</span>
        <span class="meta">${{s.duration.toFixed(2)}}s · gain ${{s.default_gain}} · ${{s.license}}</span>
      </div>
      <div class="desc">${{s.use_case_vi}}</div>
      <div class="tags">${{s.tags.map(t => `<span class="tag">#${{t}}</span>`).join('')}}</div>
      <div class="actions">
        <button class="play">▶ Nghe thử</button>
        <button class="copy">Copy Cue</button>
      </div>`;
    c.querySelector('.play').onclick = () => playSound(s.rel_to_sfx);
    c.querySelector('.copy').onclick = (ev) => {{
      navigator.clipboard.writeText(JSON.stringify({{sfx: s.id, volume: s.default_gain}}));
      ev.target.textContent = 'Đã copy!';
      setTimeout(() => ev.target.textContent = 'Copy Cue', 1200);
    }};
    gridEl.appendChild(c);
  }}
}}
qEl.oninput = renderGrid;
renderPills();
renderGrid();
</script>
</body>
</html>
"""
    (SFX_DIR / "audition.html").write_text(html, encoding="utf-8")


def _write_sfx_readme(manifest: dict[str, Any]) -> None:
    lines = [
        f"# Kho Sound Effects Edit Video ({manifest['count']} file WAV 48 kHz Stereo)",
        "",
        "Toàn bộ file âm thanh đã được chuẩn hoá về **48,000 Hz, 16-bit Stereo PCM (`.wav`)**, đỉnh âm lượng `-3.0 dBFS` (không rè/vỡ tiếng khi trộn dưới giọng đọc `-14..-16 LUFS`).",
        "",
        "- Mở nhanh bảng nghe thử trực quan trên trình duyệt: `assets/sfx/audition.html`",
        "- Tra cứu bằng code / AI agent: `assets/sfx/manifest.json`",
        "- Giấy phép: 100% **CC0 1.0 Universal (Public Domain)** và **MIT** (không dính bản quyền YouTube / TikTok / thương mại).",
        "",
        "## Danh mục 8 nhóm dựng video",
        "",
    ]
    for cat, desc in manifest["categories"].items():
        items = [s for s in manifest["sounds"] if s["category"] == cat]
        lines.append(f"### `{cat}/` ({len(items)} âm thanh) — {desc}")
        lines.append("")
        lines.append("| ID | Thời lượng | Gain gợi ý | Công dụng dựng thực tế | Nguồn & Giấy phép |")
        lines.append("|---|---:|---:|---|---|")
        for s in items:
            lines.append(
                f"| `{s['id']}` | `{s['duration']:.2f}s` | `{s['default_gain']}` | {s['use_case_vi']} | {s['source']} (`{s['license']}`) |"
            )
        lines.append("")
    (SFX_DIR / "README.md").write_text("\n".join(lines), encoding="utf-8")


def _write_cube_lut(path: Path, title: str, fn, size: int = 33) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    grid = np.linspace(0.0, 1.0, size, dtype=np.float64)
    # .cube specification iterates R fastest, then G, then B
    b, g, r = np.meshgrid(grid, grid, grid, indexing="ij")
    ro, go, bo = fn(r, g, b)
    ro = np.clip(ro, 0.0, 1.0).ravel()
    go = np.clip(go, 0.0, 1.0).ravel()
    bo = np.clip(bo, 0.0, 1.0).ravel()
    lines = [
        f'TITLE "{title}"',
        f"LUT_3D_SIZE {size}",
        "DOMAIN_MIN 0.0 0.0 0.0",
        "DOMAIN_MAX 1.0 1.0 1.0",
    ]
    lines.extend(f"{rv:.6f} {gv:.6f} {bv:.6f}" for rv, gv, bv in zip(ro, go, bo))
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def _scurve(x: np.ndarray, strength: float = 0.18) -> np.ndarray:
    return np.clip(x - strength * np.sin(2.0 * np.pi * x) / (2.0 * np.pi), 0.0, 1.0)


def build_luts() -> list[Path]:
    print("[2/4] Sinh 6 bộ 3D Color Grading LUT chuẩn 33x33x33 (.cube) cho FFmpeg / CapCut / Premiere / Resolve ...")
    LUTS_DIR.mkdir(parents=True, exist_ok=True)
    specs = {
        "clean-crisp-edu": (
            "Clean Crisp Edu",
            "Tương phản trong trẻo, giữ màu da tự nhiên, làm sạch vùng trắng cho talking-head & giáo dục",
            lambda r, g, b: (
                _scurve(r, 0.14) * 1.01,
                _scurve(g, 0.14),
                _scurve(b, 0.14) * 1.015,
            ),
        ),
        "cinema-teal-orange": (
            "Cinema Teal & Orange",
            "Tách nền lạnh xanh teal ở vùng tối và giữ da/ánh sáng ấm áp kiểu điện ảnh Higgsfield",
            lambda r, g, b: (
                np.clip(_scurve(r, 0.22) + 0.045 * (0.299 * r + 0.587 * g + 0.114 * b) - 0.02 * (1.0 - (0.299 * r + 0.587 * g + 0.114 * b)), 0, 1),
                np.clip(_scurve(g, 0.20) + 0.008 * (1.0 - np.abs(2 * (0.299 * r + 0.587 * g + 0.114 * b) - 1.0)), 0, 1),
                np.clip(_scurve(b, 0.20) + 0.052 * (1.0 - (0.299 * r + 0.587 * g + 0.114 * b)) - 0.032 * (0.299 * r + 0.587 * g + 0.114 * b), 0, 1),
            ),
        ),
        "kodak-warm-film": (
            "Kodak Vision3 Warm Film",
            "Nâng đen mờ (matte blacks), highlight vàng ấm, giảm gắt kỹ thuật số cho kể chuyện & lịch sử",
            lambda r, g, b: (
                0.022 + 0.955 * (_scurve(r, 0.18) ** 0.95),
                0.018 + 0.945 * (_scurve(g, 0.18) ** 0.98),
                0.025 + 0.905 * (_scurve(b, 0.16) ** 1.05),
            ),
        ),
        "moody-dan-koe": (
            "Moody Editorial Dark",
            "Giảm bão hoà 35%, nền than sâu, tương phản bạc sắc nét cho video triết lý / công nghệ / bình luận",
            lambda r, g, b: (
                0.65 * _scurve(r, 0.28) + 0.35 * _scurve(0.299 * r + 0.587 * g + 0.114 * b, 0.28),
                0.65 * _scurve(g, 0.28) + 0.35 * _scurve(0.299 * r + 0.587 * g + 0.114 * b, 0.28),
                0.68 * _scurve(b, 0.28) + 0.35 * _scurve(0.299 * r + 0.587 * g + 0.114 * b, 0.28) * 1.03,
            ),
        ),
        "vibrant-tiktok-pop": (
            "Vibrant TikTok OLED Pop",
            "Tăng độ tươi màu thông minh (vibrance) và độ nét micro-contrast giúp clip quay điện thoại bắt mắt trên màn OLED",
            lambda r, g, b: _vibrance_pop(r, g, b),
        ),
        "vintage-halation-soft": (
            "Vintage Halation Soft",
            "Màu phim hoài cổ dịu mắt, highlight kem ấm cho vlog / tư liệu / hồi ức",
            lambda r, g, b: (
                0.035 + 0.93 * (r ** 0.92),
                0.028 + 0.92 * (g ** 0.96),
                0.040 + 0.86 * (b ** 1.06),
            ),
        ),
    }
    created: list[Path] = []
    readme = [
        "# Bộ 3D Color Grading LUTs (`.cube` 33×33×33)",
        "",
        "Dùng trực tiếp trong:",
        "- `edit_studio`: `--lut cinema-teal-orange`",
        "- `FFmpeg`: `-vf lut3d=file='assets/luts/cinema-teal-orange.cube'`",
        "- **CapCut Desktop**: *Adjustment -> LUT -> Import `.cube`*",
        "- **Premiere Pro / DaVinci Resolve**: *Lumetri Color / Color Management -> 3D LUT*",
        "",
        "| Tên preset | File | Phong cách màu |",
        "|---|---|---|",
    ]
    for slug, (title, desc, fn) in specs.items():
        p = LUTS_DIR / f"{slug}.cube"
        _write_cube_lut(p, title, fn)
        created.append(p)
        readme.append(f"| `{slug}` | `{p.name}` | {desc} |")
    (LUTS_DIR / "README.md").write_text("\n".join(readme) + "\n", encoding="utf-8")
    return created


def _vibrance_pop(r: np.ndarray, g: np.ndarray, b: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    rc, gc, bc = _scurve(r, 0.19), _scurve(g, 0.19), _scurve(b, 0.19)
    luma = 0.299 * rc + 0.587 * gc + 0.114 * bc
    sat = np.maximum(np.maximum(rc, gc), bc) - np.minimum(np.minimum(rc, gc), bc)
    boost = 1.0 + 0.22 * (1.0 - sat)  # Boost muted colors more than already-saturated skin/reds
    return (
        luma + (rc - luma) * boost,
        luma + (gc - luma) * boost,
        luma + (bc - luma) * boost,
    )


def build_overlays_and_presets() -> None:
    print("[3/4] Sinh bộ Visual Overlays (Film Grain 35mm, Light Leak Flash, Vignette, Scanlines, TikTok Safe Zone Guide) ...")
    OVERLAYS_DIR.mkdir(parents=True, exist_ok=True)
    PRESETS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Optical Vignette 1080x1920 RGBA
    w, h = 1080, 1920
    yy, xx = np.mgrid[0:h, 0:w]
    nx = (xx - w / 2.0) / (w / 2.0)
    ny = (yy - h / 2.0) / (h / 2.0)
    dist = np.sqrt(nx**2 + (ny * 0.88) ** 2)
    alpha = np.clip((dist - 0.58) / 0.68, 0.0, 1.0) ** 1.8 * 175.0
    vig = np.zeros((h, w, 4), dtype=np.uint8)
    vig[..., 3] = alpha.astype(np.uint8)
    Image.fromarray(vig, mode="RGBA").save(OVERLAYS_DIR / "cinema-vignette.png")

    # 2. Subtle CRT / Tech Scanlines 1080x1920 RGBA
    scan = np.zeros((h, w, 4), dtype=np.uint8)
    scan[::4, :, 3] = 38
    scan[1::4, :, 3] = 16
    Image.fromarray(scan, mode="RGBA").save(OVERLAYS_DIR / "crt-scanlines.png")

    # 3. TikTok / Reels / Shorts Safe-Zone Visual Overlay Guide 1080x1920 RGBA
    guide = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(guide)
    # Danger zones: top 0..220, bottom 1480..1920, right action rail x=900..1080 y=760..1480
    draw.rectangle([0, 0, w, 220], fill=(239, 68, 68, 78))
    draw.rectangle([0, 1480, w, h], fill=(239, 68, 68, 78))
    draw.rectangle([900, 760, w, 1480], fill=(245, 158, 11, 82))
    # Safe inner frame border (x: 72..900, y: 220..1480)
    draw.rectangle([72, 220, 900, 1480], outline=(34, 197, 94, 220), width=4)
    # Subtitle sweet-spot zone (x: 72..900, y: 1180..1460)
    draw.rectangle([72, 1180, 900, 1460], outline=(56, 189, 248, 210), width=3)
    guide.save(OVERLAYS_DIR / "tiktok-safe-zone-1080x1920.png")

    # 4. Seamless 3s 35mm Film Grain MP4 (neutral 50% gray + fine organic temporal noise for overlay/softlight)
    grain_mp4 = OVERLAYS_DIR / "film-grain-35mm.mp4"
    if not grain_mp4.is_file():
        subprocess.run([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-f", "lavfi", "-i", "color=c=0x808080:s=1080x1920:r=30:d=3.0",
            "-vf", "noise=alls=22:allf=t+u,format=yuv420p",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(grain_mp4),
        ], check=True)

    # 5. Warm Film-Burn / Light Leak Flash Transition MP4 (1.0s on black background for `screen` blend)
    leak_mp4 = OVERLAYS_DIR / "light-leak-warm-flash.mp4"
    if not leak_mp4.is_file():
        with tempfile.TemporaryDirectory() as td:
            td_p = Path(td)
            total_frames = 30
            for fi in range(total_frames):
                u = fi / (total_frames - 1)
                # Bell curve peaking at frame 11 (t=0.37s)
                intensity = math.exp(-((u - 0.37) ** 2) / (2 * (0.17 ** 2)))
                canvas = Image.new("RGB", (270, 480), (0, 0, 0))
                dr = ImageDraw.Draw(canvas)
                cx = int(70 + 140 * u)
                cy = int(200 + 60 * math.sin(u * math.pi))
                r1 = int(210 * intensity + 20)
                dr.ellipse([cx - r1, cy - r1, cx + r1, cy + r1],
                           fill=(int(255 * intensity), int(145 * intensity), int(35 * intensity)))
                dr.ellipse([cx - r1 // 2, cy - r1 // 2, cx + r1 // 2, cy + r1 // 2],
                           fill=(int(255 * intensity), int(225 * intensity), int(155 * intensity)))
                canvas = canvas.filter(ImageFilter.GaussianBlur(radius=38)).resize((1080, 1920), Image.Resampling.BILINEAR)
                canvas.save(td_p / f"f_{fi:03d}.png")
            subprocess.run([
                "ffmpeg", "-hide_banner", "-v", "error", "-y",
                "-framerate", "30", "-i", str(td_p / "f_%03d.png"),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", str(leak_mp4),
            ], check=True)

    overlay_readme = """# Kho Visual Overlays & Safe-Zone Guides (`assets/overlays/`)

| File | Độ phân giải | Công dụng dựng thực tế |
|---|---|---|
| `film-grain-35mm.mp4` | `1080×1920` (3s loop) | Phủ hạt phim 35mm nhẹ (blend `overlay` / `softlight` opacity 8-15%) khử chất nhựa của ảnh/video AI |
| `light-leak-warm-flash.mp4` | `1080×1920` (1.0s) | Chớp sáng cam ấm (blend `screen`) che vết cắt chuyển cảnh cùng tiếng `camera-flash-charge` hoặc `whoosh-deep` |
| `cinema-vignette.png` | `1080×1920` RGBA | Tối viền quang học nhẹ hướng mắt người xem vào chủ thể và phụ đề trung tâm |
| `crt-scanlines.png` | `1080×1920` RGBA | Vân màn hình công nghệ cho cảnh CCTV, AI, dữ liệu, tin tức nóng |
| `tiktok-safe-zone-1080x1920.png` | `1080×1920` RGBA | Khung kiểm tra vùng an toàn TikTok/Reels/Shorts: Đỏ = bị che bởi UI, Vàng = dải nút Like/Share, Xanh lá = vùng an toàn, Xanh dương = vùng vàng đặt phụ đề |
"""
    (OVERLAYS_DIR / "README.md").write_text(overlay_readme, encoding="utf-8")

    # 6. Editing style profiles (`assets/presets/editing-profiles.json`)
    profiles = {
        "empire-edu": {
            "title": "Empire Giáo Dục TikTok (Mặc định cho kiến thức phổ thông)",
            "target_lufs": -15.0,
            "lut": "clean-crisp-edu",
            "vignette": False,
            "film_grain": 0.0,
            "caption_style": "tiktok-pop",
            "punch_zoom": 1.08,
            "default_transition": "smoothleft",
            "transition_duration": 0.22,
            "sfx_pack": {
                "hook": "double-hit-hook",
                "transition": "swipe-organic",
                "broll": "whoosh-fast",
                "stat_pop": "pop-hand",
                "pre_reveal": "riser-short-1s",
                "reveal": "shimmer-aha",
                "page": "page-turn-crisp",
            },
        },
        "hormozi-fast": {
            "title": "Hormozi / High-Retention Talking Head",
            "target_lufs": -14.0,
            "lut": "vibrant-tiktok-pop",
            "vignette": True,
            "film_grain": 0.06,
            "caption_style": "hormozi",
            "punch_zoom": 1.12,
            "default_transition": "cut",
            "transition_duration": 0.0,
            "sfx_pack": {
                "hook": "bass-impact",
                "transition": "whip-snap",
                "broll": "whoosh-fast",
                "stat_pop": "pop-hand",
                "pre_reveal": "suckback-vacuum",
                "reveal": "ding-notification",
                "page": "card-slide-1",
            },
        },
        "dan-koe-minimal": {
            "title": "Dan Koe / Minimal Dark Commentary",
            "target_lufs": -16.0,
            "lut": "moody-dan-koe",
            "vignette": True,
            "film_grain": 0.10,
            "caption_style": "dan-koe",
            "punch_zoom": 1.05,
            "default_transition": "fadeblack",
            "transition_duration": 0.28,
            "sfx_pack": {
                "hook": "soft-hit-heavy",
                "transition": "whoosh-deep",
                "broll": "swipe-cinematic",
                "stat_pop": "snap-glass",
                "pre_reveal": "reverse-shimmer-swell",
                "reveal": "reveal-zen",
                "page": "typing-realistic",
            },
        },
        "vox-explainer": {
            "title": "Vox / Documentary Explainer",
            "target_lufs": -16.0,
            "lut": "kodak-warm-film",
            "vignette": True,
            "film_grain": 0.08,
            "caption_style": "box-pill",
            "punch_zoom": 1.07,
            "default_transition": "slideleft",
            "transition_duration": 0.26,
            "sfx_pack": {
                "hook": "thud-dull",
                "transition": "swipe-cinematic",
                "broll": "card-place",
                "stat_pop": "pluck-soft",
                "pre_reveal": "riser-short-1s",
                "reveal": "reveal-cinematic",
                "page": "page-turn-crisp",
            },
        },
        "higgsfield-cinema-hook": {
            "title": "Higgsfield Mixed-Media & Cinema B-Roll",
            "target_lufs": -14.0,
            "lut": "cinema-teal-orange",
            "vignette": True,
            "film_grain": 0.12,
            "caption_style": "karaoke",
            "punch_zoom": 1.10,
            "default_transition": "zoomin",
            "transition_duration": 0.25,
            "sfx_pack": {
                "hook": "sub-boom-cinema",
                "transition": "whoosh-deep",
                "broll": "whoosh-swish-large",
                "stat_pop": "snap-glass",
                "pre_reveal": "riser-cinema-2s",
                "reveal": "reveal-cinematic",
                "page": "camera-flash-charge",
            },
        },
    }
    (PRESETS_DIR / "editing-profiles.json").write_text(json.dumps(profiles, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    entries = build_sfx_library()
    luts = build_luts()
    build_overlays_and_presets()
    print(f"[4/4] Hoàn tất! Đã lưu {len(entries)} SFX (assets/sfx/), {len(luts)} LUTs (assets/luts/), 5 Overlays (assets/overlays/) & 5 Editing Profiles.")


if __name__ == "__main__":
    main()
