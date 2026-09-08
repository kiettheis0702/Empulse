"""Author four isolated projects and their director/storyboard notes."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH = Path(__file__).resolve().parent


def scene(sid, kind, narration, **fields):
    return dict(id=sid, kind=kind, narration=narration, **fields)


def image(name):
    return {"path": f"media/{name}.png", "credit": "Ảnh minh họa AI"}


def project(slug, title, template, voice, theme, scenes, mood="calm", volume=.15, sfx=True):
    return {"title": title, "slug": slug, "template": template, "aspect": "9:16", "fps": 30,
            "quality": "max", "voice": {"provider": "edge", "continuous": True, "pause": .42, **voice},
            "images": {"provider": "free", "quality": "high", "style": "project-specific director treatment"},
            "theme": theme, "music": {"file": f"{mood}-synth.mp3", "volume": volume}, "sfx": sfx,
            "brand": {}, "scenes": scenes}


science = project("max-khoa-hoc-tau-thep", "Vì sao tàu thép vẫn nổi?", "whiteboard/hand",
    {"name": "vi-VN-NamMinhNeural", "rate": "+3%", "pitch": "-10Hz"},
    {"vars": {"--board": "#fffcf5", "--blue": "#087f8c", "--red": "#e66b4b", "--hl": "#f7db76", "--vg-sub-accent": "#087f8c"},
     "css": ".photo .pic{object-fit:contain;background:#fffcf5}.top{font-size:3.2rem}.headline{line-height:1.12}.kicker{display:block}.col .ic{flex-shrink:0}.photo .credit{background:rgba(31,41,55,.7);padding:.3rem 1rem;border-radius:.5rem}"},
    [
      scene("hook", "hook", "Một khối thép thả xuống nước sẽ chìm. Vậy tại sao một con tàu bằng thép, còn chở cả núi hàng, lại có thể nổi?", title="Thép chìm, tàu thép lại nổi?", subtitle="Bí mật nằm ở hình dáng.", image=image("ship"), emphasis=["có thể nổi"]),
      scene("hollow", "compare", "Hãy so một khối thép đặc với thân tàu rỗng. Bên trong tàu có rất nhiều không khí. Tính cả phần rỗng ấy, khối lượng riêng trung bình của tàu có thể nhỏ hơn nước.", title="Đặc và rỗng khác nhau", left={"name":"Khối thép đặc","icon":"box","points":["Ít chỗ cho không khí","Khối lượng riêng lớn"]}, right={"name":"Thân tàu rỗng","icon":"ship","points":["Nhiều không khí","Khối lượng riêng nhỏ"]}, verdict="Phải xét cả thân tàu và phần rỗng.", emphasis=["không khí","trung bình"]),
      scene("buoyancy", "steps", "Khi tàu chìm một phần xuống nước, nó chiếm chỗ của một lượng nước. Nước tạo lực đẩy lên. Khi lực đẩy cân bằng trọng lượng của tàu, con tàu nổi ổn định.", title="Nước đang đẩy tàu lên", steps=[{"title":"Tàu chiếm chỗ","text":"Một phần thân nằm dưới mặt nước.","icon":"ship"},{"title":"Nước đẩy lên","text":"Lực đẩy bằng trọng lượng nước bị chiếm chỗ.","icon":"arrow-up"},{"title":"Hai lực cân bằng","text":"Lực đẩy cân bằng trọng lượng tàu.","icon":"scale"}], emphasis=["lực đẩy","cân bằng"]),
      scene("cargo", "cards", "Thêm hàng, tàu nặng hơn và chìm sâu thêm một chút. Nó đẩy ra nhiều nước hơn, nên lực đẩy tăng lên. Nhưng khả năng chở thêm của mỗi con tàu đều có giới hạn.", title="Thêm hàng thì sao?", cards=[{"title":"Nặng hơn","text":"Tổng trọng lượng tăng.","icon":"package"},{"title":"Chìm sâu hơn","text":"Chiếm chỗ nhiều nước hơn.","icon":"droplets"},{"title":"Lực đẩy tăng","text":"Đến một trạng thái cân bằng mới.","icon":"arrow-up"},{"title":"Có giới hạn","text":"Không thể chở vô hạn.","icon":"triangle-alert"}], emphasis=["giới hạn"]),
      scene("flood", "points", "Nếu nước tràn vào khoang, tàu tăng khối lượng và mất dần lợi thế của phần rỗng. Khi lực đẩy không còn đủ để cân bằng trọng lượng, tàu có thể chìm.", title="Nước tràn vào thì sao?", points=["Nước thay chỗ không khí","Tổng khối lượng tăng","Có thể mất khả năng nổi"], emphasis=["nước tràn","không còn đủ"]),
      scene("outro", "outro", "Vậy thép không hề biến thành vật liệu nhẹ. Chính thiết kế thân rỗng giúp con tàu nổi. Bạn còn muốn giải mã điều quen thuộc nào nữa?", title="Khoa học quanh ta", line="Một hình dáng. Một khác biệt lớn.", cta="Bạn tò mò điều gì?", emphasis=["thân rỗng"])
    ])
science["brand"]={"name":"KHOA HỌC QUANH TA","kicker":"VÌ SAO TÀU NỔI?","source":"Science World · UCSB"}

tech = project("max-cong-nghe-ssd-hdd", "SSD và HDD: cùng lưu dữ liệu, khác cách làm", "compare/duo-light",
    {"name":"vi-VN-HoaiMyNeural","rate":"+3%","pitch":"+0Hz"},
    {"vars":{"--bg":"#fffaf3","--l-bg":"#dcefe5","--l-ink":"#175444","--l-acc":"#278265","--r-bg":"#ffead9","--r-ink":"#833e22","--r-acc":"#d66e3d","--shirt":"#478b78","--vg-sub-accent":"#278265"},
     "css":".title.big{font-size:7.4rem}.photo .pic{object-fit:contain;background:#fff5e9}.credit{font-size:1.8rem}"},
    [
      scene("hook","hook","Hai ổ cùng một dung lượng, nhưng máy có thể phản hồi rất khác nhau. Bí mật nằm ở cách chúng lưu và tìm dữ liệu: ổ cứng cơ và ổ thể rắn.",title="SSD hay HDD?",subtitle="Cùng lưu dữ liệu, khác cách làm.",image=image("drives"),emphasis=["phản hồi","khác nhau"]),
      scene("inside","compare","Ổ cứng cơ dùng đĩa từ quay và một đầu đọc di chuyển. Ổ thể rắn lưu dữ liệu bằng chip nhớ, không cần chờ đĩa quay hay đầu đọc tìm đúng vị trí.",title="Bên trong có gì?",left={"name":"HDD · Ổ cứng cơ","icon":"hard-drive","points":["Đĩa từ quay","Đầu đọc di chuyển"]},right={"name":"SSD · Ổ thể rắn","icon":"cpu","points":["Chip nhớ flash","Không có phần cơ chuyển động"]},verdict="Khác cơ chế, khác cách truy cập dữ liệu.",emphasis=["chip nhớ"]),
      scene("response","compare","Vì ít phải chờ chuyển động cơ học, ổ thể rắn thường truy cập dữ liệu nhanh hơn. Điều này có thể giúp khởi động máy và mở ứng dụng nhanh hơn, tùy phần cứng và tác vụ.",title="Khác biệt dễ cảm nhận",left={"name":"HDD","icon":"clock","points":["Chờ đĩa và đầu đọc","Độ trễ cơ học"]},right={"name":"SSD","icon":"zap","points":["Truy cập bằng điện tử","Thường phản hồi nhanh hơn"]},verdict="Tốc độ thực tế còn tùy máy và tác vụ.",emphasis=["nhanh hơn","tùy"]),
      scene("sound","compare","Một khác biệt khác nằm ở âm thanh. Đĩa quay và bộ phận cơ có thể tạo tiếng động. Bản thân ổ thể rắn không có những bộ phận ấy nên thường yên tĩnh hơn.",title="Bạn có nghe thấy không?",left={"name":"HDD","icon":"volume-2","points":["Có bộ phận quay","Có thể nghe tiếng hoạt động"]},right={"name":"SSD","icon":"volume-x","points":["Không có đĩa quay","Thường yên tĩnh hơn"]},verdict="Tiếng quạt máy là một nguồn âm khác.",emphasis=["yên tĩnh hơn"]),
      scene("tradeoff","cards","Ổ cứng cơ vẫn có vai trò trong lưu trữ dung lượng lớn. Còn ổ thể rắn phù hợp với tác vụ cần phản hồi nhanh. Đây là hai ưu tiên khác nhau, không phải hai mức dung lượng.",title="Hai ưu tiên khác nhau",cards=[{"title":"Dung lượng lớn","text":"HDD có vai trò trong lưu trữ khối lượng lớn.","icon":"database"},{"title":"Phản hồi nhanh","text":"SSD thường được dùng cho tác vụ cần tốc độ.","icon":"zap"}],emphasis=["ưu tiên"]),
      scene("outro","outro","Dù dùng loại nào, những tệp quan trọng vẫn cần được sao lưu ở một nơi khác. Nhanh hay chậm là một chuyện; giữ được dữ liệu lại là chuyện khác.",title="Hiểu đồ công nghệ",line="Dung lượng không nói hết câu chuyện.",cta="Lưu lại để nhớ",emphasis=["sao lưu"])
    ], mood="tech",volume=.12)
tech["brand"]={"name":"HIỂU ĐỒ CÔNG NGHỆ","kicker":"SSD × HDD","source":"Seagate"}

geo = project("max-dia-ly-suez", "Suez: lối tắt giữa hai biển", "geo/map-fullscreen",
    {"name":"vi-VN-NamMinhNeural","rate":"+0%","pitch":"-20Hz"},
    {"vars":{"--teal":"#58d6c0","--teal2":"#bbf1df","--coral":"#edb36a","--vg-map-hl":"#58d6c0","--vg-sub-accent":"#bbf1df"},
     "css":".headline{font-size:7.5rem}.photo img{object-position:center 40%}.footer{font-size:1.9rem}"},
    [
      scene("hook","hook","Chỉ một dải đất ở Ai Cập, nhưng mở được lối đi qua đó lại thay đổi cả đường đi của tàu biển. Đó là câu chuyện của kênh đào Suez.",title="Một lối tắt giữa hai biển",subtitle="Kênh đào Suez · Ai Cập",image=image("suez"),highlight=["EGY"],focus="EGY",emphasis=["lối đi"]),
      scene("where","map","Hãy tìm Ai Cập trên bản đồ. Phía bắc là Địa Trung Hải, còn phía đông có Biển Đỏ. Kênh đào nối hai vùng biển này qua eo đất Suez.",title="Suez nằm ở đâu?",highlight=["EGY"],focus="EGY",labels=[{"code":"EGY","text":"Ai Cập"}],figures=[["Đầu bắc","Địa Trung Hải"],["Đầu nam","Biển Đỏ"]],note="Bản đồ khu vực · vị trí quốc gia",zoom=.82,emphasis=["Địa Trung Hải","Biển Đỏ"]),
      scene("route","compare","Với nhiều hải trình giữa châu Âu và châu Á, con đường này giúp tàu không phải vòng xuống tận phía nam châu Phi. Một lối nối ngắn có thể thay đổi một hành trình rất dài.",title="Vì sao lối tắt quan trọng?",left={"name":"Vòng châu Phi","code":"ZAF","points":["Đi xuống phía nam châu Phi","Hành trình có thể dài hơn"]},right={"name":"Qua Suez","code":"EGY","points":["Địa Trung Hải nối Biển Đỏ","Rút ngắn nhiều hải trình"]},verdict="Mức tiết kiệm tùy cảng đi và cảng đến.",highlight=["EGY","ZAF"],focus=["EGY","ZAF"],emphasis=["không phải vòng"]),
      scene("history","stat","Kênh đào được khánh thành ngày mười bảy tháng mười một năm một nghìn tám trăm sáu mươi chín. Từ đó, đây trở thành một tuyến kết nối hàng hải quan trọng.",value="1869",label="Năm khánh thành",desc="17 tháng 11 · Theo Cơ quan Kênh đào Suez",highlight=["EGY"],focus="EGY",emphasis=["khánh thành"]),
      scene("network","cards","Điều thú vị là giá trị của một tuyến đường không chỉ nằm ở chiều dài của nó. Còn phải xem nó nối những nơi nào, và giúp các hành trình khác ngắn đi ra sao.",title="Giá trị nằm ở kết nối",cards=[{"title":"Hai vùng biển","text":"Địa Trung Hải và Biển Đỏ.","icon":"droplets"},{"title":"Nhiều hải trình","text":"Một liên kết trong mạng lưới toàn cầu.","icon":"route"}],highlight=["EGY"],focus="EGY",emphasis=["kết nối"]),
      scene("outro","outro","Lần tới nhìn một con kênh trên bản đồ, hãy thử hỏi: nếu thiếu nó, tàu phải đi đường nào? Đó là lúc những đường kẻ bắt đầu kể chuyện.",title="Bản đồ biết kể chuyện",line="Một lối tắt. Nhiều hành trình.",cta="Bạn muốn khám phá nơi nào?",highlight=["EGY"],focus="EGY",emphasis=["đi đường nào"])
    ], mood="news",volume=.11)
geo["brand"]={"name":"BẢN ĐỒ KỂ CHUYỆN","kicker":"KÊNH ĐÀO SUEZ","source":"Suez Canal Authority"}

cinema = project("max-cinematic-song-cham", "Một chút chậm giữa ngày dài", "cinematic/video-bg",
    {"name":"vi-VN-HoaiMyNeural","rate":"-8%","pitch":"+0Hz","pause":.8},
    {"vars":{"--gold":"#e4c99b","--muted":"#e0ddd2","--vg-sub-accent":"#f2d6a9","--vg-sub-size":"4.6rem"},
     "css":".meta .rec::before{display:none}.meta{letter-spacing:.15em;font-size:1.9rem}.headline{font-size:8.7rem}.quote .text{font-size:6.7rem}.bg img{animation-duration:18s}.grain{opacity:.2}.content>.label,.outro .label{display:none}"},
    [
      scene("hook","hook","Có những ngày, chúng ta đi qua mọi thứ thật nhanh. Nhanh đến mức tách trà đã nguội từ lúc nào, còn tiếng mưa bên cửa sổ thì chưa kịp nghe.",title="Chậm lại một chút.",subtitle="Một khoảng nhỏ dành cho bạn.",image=image("slow_window"),emphasis=["thật nhanh","tiếng mưa"]),
      scene("window","image","Thử đặt điện thoại xuống một lát. Nhìn giọt nước chạy trên ô kính. Không cần tìm ra điều gì lớn lao, chỉ cần có mặt ở đây, trong khoảnh khắc này.",title="Ở đây. Ngay lúc này.",caption="Để một khoảng trống trong ngày.",image=image("slow_window"),emphasis=["có mặt ở đây"]),
      scene("forest","image","Ngoài kia, một chiếc lá vẫn giữ giọt mưa. Con đường nhỏ vẫn nằm yên dưới tán cây. Thế giới còn rất nhiều điều không cần chúng ta phải vội.",title="Có những điều chẳng vội.",caption="Một chiếc lá. Một con đường.",image=image("slow_forest"),emphasis=["không cần","phải vội"]),
      scene("sea","quote","Sóng đến rồi đi, không mang theo danh sách những việc chưa xong. Có lẽ buổi chiều này cũng có thể như vậy: để một vài điều được chờ đến ngày mai.",quote="Không phải điều gì cũng cần xong hôm nay.",author="Một chút chậm",image=image("slow_sea"),emphasis=["ngày mai"]),
      scene("room","image","Một căn phòng có nắng, một chiếc ghế quen, một góc nhỏ để trở về. Đôi khi điều mình cần chỉ là một khoảng yên giữa những việc vẫn đang tiếp diễn.",title="Một góc để trở về.",caption="Nhỏ thôi, nhưng đủ cho lúc này.",image=image("slow_room"),emphasis=["khoảng yên"]),
      scene("outro","outro","Nếu hôm nay đã là một ngày dài, hãy dành cho mình một chút chậm. Video kết thúc ở đây. Còn khoảng yên ấy, bạn có thể giữ lại thêm một lát.",title="Một chút chậm.",line="Dành cho một ngày đã đủ dài.",cta="Giữ lại một khoảng yên",image=image("slow_sea"),emphasis=["một chút chậm"])
    ],volume=.11,sfx=False)
cinema["brand"]={"name":"MỘT CHÚT CHẬM","kicker":"KHOẢNG YÊN","source":"Lời dẫn nguyên bản · ảnh AI"}

PROJECTS=[science,tech,geo,cinema]
TREATMENTS={
 science["slug"]:"Video khoa học dành cho người xem phổ thông, khơi tò mò bằng nghịch lý thép chìm nhưng tàu nổi. Bảng trắng ấm, nét bút xanh teal và cam, bàn tay vẽ theo từng ý; giọng nam rõ ràng, nhịp vừa. Ảnh AI minh họa cắt lớp ở mở đầu, các ý cơ chế dùng icon và nét vẽ SVG để dễ đọc.",
 tech["slug"]:"Video giải thích công nghệ bằng hai cột đối chiếu, dành cho người chưa quen thuật ngữ. Mint–peach trên nền kem, nhân vật nữ hoạt hình nói theo biên độ giọng đọc và đổi biểu cảm. Ảnh thiết bị AI không thương hiệu, nội dung so sánh cơ chế và phản hồi thay vì số đo hiệu năng hay giá bán.",
 geo["slug"]:"Video địa lý kể chuyện cho người thích khám phá bản đồ. Nền hải đồ tối, Ai Cập tô teal, điểm so sánh màu hổ phách; giọng nam trầm, hình chuyển có nhịp rõ. Mở bằng ảnh AI gợi hình tàu trên kênh, sau đó bản đồ zoom, so sánh tuyến và mốc lịch sử 1869.",
 cinema["slug"]:"Video tản văn nguyên bản dành cho người muốn xem một đoạn phim thư giãn sau ngày dài. Khung dọc cinematic, tông sage–kem–vàng, ảnh mưa, rừng, biển và nắng cùng chất phim; chuyển động máy chậm. Giọng nữ nhẹ, tốc độ chậm, không tiếng chuyển cảnh, không đưa ra lời hứa về tác dụng sức khỏe."
}
SOURCES={
 science["slug"]:[("Science World — Floaters and Sinkers","https://www.scienceworld.ca/resource/floaters-and-sinkers/"),("UCSB Science Line — Why can steel boats float?","https://scienceline.ucsb.edu/getkey.php?key=4263")],
 tech["slug"]:[("Seagate — How do HDDs and SSDs store data?","https://www.seagate.com/blog/how-do-hdds-and-ssds-store-data/"),("Seagate — Identifying hard drive sounds","https://www.seagate.com/support/kb/identifying-hard-drive-sounds-and-determining-what-they-mean/"),("Seagate — Hard drives and SSDs","https://www.seagate.com/innovation/hard-drives-and-ssds/")],
 geo["slug"]:[("Suez Canal Authority — Why Suez Canal?","https://www.suezcanal.gov.eg/English/About/Pages/WhySuezCanal.aspx"),("Suez Canal Authority — Canal History","https://www.suezcanal.gov.eg/English/About/SuezCanal/Pages/CanalHistory.aspx")],
 cinema["slug"]:[]
}

if __name__ == "__main__":
    BATCH.mkdir(exist_ok=True)
    for p in PROJECTS:
        folder=ROOT/"projects"/p["slug"]
        (folder/"media").mkdir(parents=True,exist_ok=True)
        (folder/"project.json").write_text(json.dumps(p,ensure_ascii=False,indent=2),encoding="utf-8")
        notes=[f"# {p['title']}","", "## Treatment", "",TREATMENTS[p['slug']],"", "## Storyboard", "", "| Cảnh | Kind | Ý trên hình | Lời đọc | Hình ảnh |", "|---|---|---|---|---|"]
        for s in p["scenes"]:
            visual=(s.get("image") or {}).get("path") or "Đồ họa chuyển động, icon, bản đồ theo template"
            heading=s.get("title") or s.get("label") or s.get("quote") or ""
            notes.append(f"| {s['id']} | {s['kind']} | {heading} | {s['narration']} | {visual} |")
        notes += ["", "## Nguồn", ""]+[f"- [{label}]({url})" for label,url in SOURCES[p['slug']]]
        if not SOURCES[p['slug']]: notes.append("Lời dẫn nguyên bản cho video này; không trích dẫn danh nhân hay đưa ra khẳng định khoa học/y tế.")
        notes += ["", "## Sản xuất", "", "Chế độ đạo diễn. Ảnh tạo bằng công cụ imagegen tích hợp, lưu trong media/; prompt đầy đủ ở ../director-showcase-20260908/IMAGE_PROMPTS.md. Giọng Edge đọc cả kịch bản một lượt, cắt theo cảnh. Không gọi API ảnh/giọng trả phí. Nhạc nền tổng hợp sẵn có trong dự án; chưa tích hợp chọn nhạc TikTok.", "", "Ảnh AI dùng để minh họa, không phải ảnh sự kiện hay kết quả đo lường. Nguồn nội dung đối chiếu ngày 08/09/2026."]
        (folder/"DIRECTOR.md").write_text("\n".join(notes)+"\n",encoding="utf-8")
        print(p["slug"],len(p["scenes"]),sum(len(s["narration"].split()) for s in p["scenes"]),"words")
    (BATCH/"manifest.json").write_text(json.dumps([{"slug":p["slug"],"title":p["title"],"template":p["template"]} for p in PROJECTS],ensure_ascii=False,indent=2),encoding="utf-8")
