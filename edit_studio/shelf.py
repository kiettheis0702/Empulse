"""Shared editing metadata and Vietnamese labels used by Studio."""

LUT_METADATA: dict[str, dict[str, str]] = {
    "clean-crisp-edu": {
        "title": "Clean Crisp Edu",
        "css_filter": "contrast(1.06) saturate(1.10) brightness(1.03)",
        "swatch": "linear-gradient(135deg, #f8fafc 0%, #38bdf8 55%, #0f172a 100%)",
        "desc": "Sáng trong, rõ nét phấn/bảng và da mặt tự nhiên — mặc định cho bài giảng giáo dục Empire.",
    },
    "vibrant-tiktok-pop": {
        "title": "Vibrant TikTok Pop",
        "css_filter": "contrast(1.12) saturate(1.26) brightness(1.02)",
        "swatch": "linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #6366f1 100%)",
        "desc": "Đẩy độ bão hoà và tương phản năng lượng cao kiểu Hormozi / creator nói trực diện.",
    },
    "moody-dan-koe": {
        "title": "Moody Minimal Dark",
        "css_filter": "contrast(1.16) saturate(0.76) brightness(0.92)",
        "swatch": "linear-gradient(135deg, #090d16 0%, #334155 60%, #94a3b8 100%)",
        "desc": "Hạ bão hoà sang trọng, dải tối sâu cho bình luận triết lý / tư duy hệ thống kiểu Dan Koe.",
    },
    "kodak-warm-film": {
        "title": "Kodak 2383 Warm Film",
        "css_filter": "contrast(1.08) sepia(0.18) saturate(1.12)",
        "swatch": "linear-gradient(135deg, #78350f 0%, #d97706 52%, #fef3c7 100%)",
        "desc": "Màu phim tài liệu ấm áp kiểu Vox Explainer / kể chuyện lịch sử & văn hoá.",
    },
    "cinema-teal-orange": {
        "title": "Cinema Teal & Orange",
        "css_filter": "contrast(1.15) saturate(1.18) hue-rotate(-6deg)",
        "swatch": "linear-gradient(135deg, #0f766e 0%, #0f172a 48%, #ea580c 100%)",
        "desc": "Tách vùng tối xanh cổ vịt và vùng da cam ấm chuẩn điện ảnh / B-roll Higgsfield.",
    },
    "vintage-halation-soft": {
        "title": "Vintage Halation Soft",
        "css_filter": "contrast(0.97) sepia(0.22) brightness(1.04) saturate(0.92)",
        "swatch": "linear-gradient(135deg, #fde68a 0%, #fda4af 52%, #475569 100%)",
        "desc": "Mềm vùng sáng, hơi thở hoài niệm cho vlog, tản văn sống chậm và hồi ức.",
    },
}

CAPTION_STYLES: list[dict[str, str]] = [
    {"id": "tiktok-pop", "title": "TikTok Pop", "sample": "TỪ KHOÁ NẢY SÁNG", "desc": "Chữ trắng viền đen dày, từ đang đọc phóng nhẹ và tô màu nổi bật — dễ đọc trên mọi nền."},
    {"id": "neon-glow", "title": "Neon Glow", "sample": "ÁNH SÁNG ĐIỆN QUANG", "desc": "Hào quang phát sáng mềm quanh từ đang nói — rất bắt mắt trên nền tối / công nghệ / hook."},
    {"id": "hormozi", "title": "Hormozi Bold", "sample": "GIỮ CHÂN 3 GIÂY ĐẦU", "desc": "In hoa siêu đậm, đổi màu vàng/xanh lá theo cụm nhịp nhanh cho talking-head."},
    {"id": "empire-clean", "title": "Empire Clean", "sample": "Lực đẩy Ác-si-mét", "desc": "Gọn sạch chuẩn học thuật, giữ nguyên hoa/thường cho công thức và thuật ngữ giáo khoa."},
    {"id": "karaoke", "title": "Karaoke Sweep", "sample": "Quét màu từng chữ mượt", "desc": "Quét màu liên tục theo mốc mili-giây từng từ của Whisper / Edge."},
    {"id": "dan-koe", "title": "Dan Koe Minimal", "sample": "ít chữ nhưng thấm sâu.", "desc": "Chữ mảnh tinh tế đặt thoáng trên nền tối trầm, không viền thô."},
    {"id": "box-pill", "title": "Vox Box Pill", "sample": "Hộp mờ kiểu phóng sự", "desc": "Nền thẻ bo góc bán trong suốt giúp đọc rõ trên cảnh quay nhiều chi tiết."},
]


LOOK_LABELS = {
    "clean-crisp-edu": ["Sáng, rõ nét", "Bảng, phấn và da mặt tự nhiên. Mặc định cho bài giảng."],
    "vibrant-tiktok-pop": ["Rực rỡ", "Màu mạnh, tương phản cao cho video nói trực diện."],
    "moody-dan-koe": ["Trầm, ít màu", "Ít màu, vùng tối sâu cho video bình luận."],
    "kodak-warm-film": ["Phim ấm", "Màu ấm kiểu phim tài liệu, lịch sử, văn hóa."],
    "cinema-teal-orange": ["Điện ảnh", "Vùng tối xanh, da ấm cho cảnh quay ngoài trời."],
    "vintage-halation-soft": ["Hoài niệm", "Vùng sáng mềm cho vlog và hồi ức."],
}

CAPTION_LABELS = {
    "tiktok-pop": ["Từ đang đọc nảy sáng", "Chữ trắng viền đen, dễ đọc trên mọi nền."],
    "neon-glow": ["Phát sáng", "Hợp nền tối và chủ đề công nghệ."],
    "hormozi": ["In hoa đậm", "Đổi màu theo cụm, cho video nói nhanh."],
    "empire-clean": ["Gọn, học thuật", "Giữ nguyên chữ hoa, chữ thường cho công thức."],
    "karaoke": ["Quét màu", "Màu chạy theo từng chữ đang đọc."],
    "dan-koe": ["Mảnh, ít chữ", "Đặt thoáng trên nền tối, không viền."],
    "box-pill": ["Nền thẻ mờ", "Rõ chữ trên cảnh nhiều chi tiết."],
}

CATEGORIES = {
    "transitions": "Chuyển cảnh",
    "impacts": "Nhấn mạnh",
    "risers": "Đẩy cao trào",
    "pops_clicks": "Bật chữ, bấm nút",
    "dings_reveals": "Đáp án, chốt ý",
    "foley_editorial": "Tiếng đồ vật",
    "tension_quiz": "Hồi hộp, câu đố",
    "glitches_hooks": "Ngắt, nhiễu",
}

GROUPS = {
    "bespoke": "Tự do",
    "creative": "Tự do",
    "empire": "Empire",
    "education": "Giáo dục",
    "auto": "Xe",
    "beauty": "Làm đẹp",
    "cinema": "Điện ảnh",
    "cinematic": "Điện ảnh",
    "compare": "So sánh",
    "entertainment": "Giải trí",
    "explainer": "Giải thích",
    "finance": "Tài chính",
    "geo": "Bản đồ",
    "health": "Sức khỏe",
    "kinetic": "Chữ chuyển động",
    "mindful": "Sống chậm",
    "news": "Tin tức",
    "podcast": "Podcast",
    "realestate": "Nhà đất",
    "sports": "Thể thao",
    "story": "Kể chuyện",
    "tech": "Công nghệ",
    "travel": "Du lịch",
    "whiteboard": "Bảng vẽ",
}

TEMPLATE_NAMES = {
    "bespoke": "Thiết kế riêng cho video này",
    "creative": "Cảnh viết tay từng phần",
    "cinema/higgsfield-reel": "Phim ngắn dọc từ clip AI",
    "kinetic/dan-koe": "Chữ chuyển động tối giản",
    "empire/on-thi": "Empire, ôn thi theo chương",
}

TEMPLATE_NOTES = {
    "bespoke": "AI chọn hình ảnh, màu sắc và nhịp chuyển cảnh theo nội dung của bạn. "
               "Có thể kết hợp cảnh quay, hình vẽ, bản đồ và biểu đồ trong cùng một video.",
    "creative": "AI vẽ riêng từng cảnh, không theo khung có sẵn. Hợp video cần hình khác hẳn các mẫu.",
    "cinema/higgsfield-reel": "Máy quay tiến chậm vào cảnh, ánh sáng mềm như phim nhựa. "
                              "Tiêu đề nằm phía trên để nhân vật ở giữa luôn rõ.",
    "kinetic/dan-koe": "Chữ trắng hiện theo nhịp trên nền đen. Các dòng phụ mờ dần để người xem tập trung "
                       "vào ý chính. Hợp video phân tích, kinh doanh và chia sẻ góc nhìn.",
    "empire/on-thi": "Mỗi chủ đề có một mô phỏng xuyên suốt. Công thức hiện từng bước theo lời giảng, "
                     "từng ký hiệu được tô màu và gọi tên khi xuất hiện.",
    "empire/vi-sao": "Mở đầu bằng câu hỏi về một hiện tượng quen thuộc. Người xem thử đoán rồi theo dõi "
                     "một vật chuyển động qua các cảnh để tìm ra lời giải.",
    "geo/map-dark": "Bản đồ nền xanh đậm, quốc gia đang nói đến được tô vàng. Có bản đồ nhỏ, bảng xếp hạng "
                    "và dòng thời gian cho video về kinh tế và quan hệ quốc tế.",
    "geo/map-fullscreen": "Bản đồ toàn màn hình phóng gần đến từng quốc gia. Hai màu phân biệt hai nước, "
                          "các thanh số liệu giúp so sánh nhanh. Hợp tin quốc tế và thương mại.",
    "whiteboard/hand": "Một bàn tay phác hình và viết từng chữ bằng bút chì trên giấy kem theo lời kể. "
                       "Hợp video giải thích và hướng dẫn từng bước.",
    "whiteboard/paper": "Nét chữ viết tay trên nền giấy kem có nếp gấp nhẹ. Từ khóa được tô vàng như "
                        "trong sổ ghi chú. Hợp mẹo học tập và tóm tắt sách.",
    "whiteboard/sketch": "Tranh phác chì hiện dần trên giấy kem, bên dưới là vài dòng ghi chú viết tay. "
                         "Hợp video kể chuyện, giải thích khái niệm và hướng dẫn.",
}

PROFILE_NAMES = {
    "empire-edu": "Giáo dục, rõ và gọn",
    "hormozi-fast": "Nói nhanh, chữ lớn",
    "dan-koe-minimal": "Trầm, ít chữ",
    "vox-explainer": "Phóng sự",
    "higgsfield-cinema-hook": "Điện ảnh",
    "claude-hud-tech": "Công nghệ",
    "scrapbook-paparazzi": "Cắt dán",
    "katana-velocity": "Cắt nhanh theo nhịp",
}

MUSIC = {"calm-synth.mp3": "Nhẹ nhàng", "news-synth.mp3": "Bản tin", "tech-synth.mp3": "Tươi sáng, công nghệ"}
ORIGINAL = {"id": "none", "name": "Giữ màu gốc", "css_filter": "none", "note": "",
            "matrix": [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]}


def music_files(repo):
    """Renderer accepts a stock filename or the resolved file from the data repo."""
    from .catalog import ASSETS_DIR
    for root in (ASSETS_DIR / "music", repo / "input/studio/music"):
        for path in sorted(root.glob("*")):
            if path.suffix.lower() not in {".wav", ".mp3", ".m4a", ".flac", ".ogg"}:
                continue
            try:
                if path.is_file() and path.resolve(strict=True) == path:
                    yield (path.name if root.parent == ASSETS_DIR else path.relative_to(repo).as_posix()), path
            except OSError:
                continue


def resolve_music(repo, music_id):
    for key, path in music_files(repo):
        if key == music_id:
            return path
    raise FileNotFoundError("Không còn tệp nhạc.")
