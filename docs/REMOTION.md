# Remotion trong gen-video

Backend Remotion dùng React/SVG để dựng hình theo từng frame. Python vẫn tạo giọng,
chia cảnh theo âm thanh, tạo phụ đề, trộn nhạc và xuất MP4/SRT. Backend HTML vẫn là mặc định.

## Cài và chạy

Cần môi trường Python/FFmpeg của dự án, Node.js và Chrome hoặc Edge.
Phiên bản các gói Remotion được khóa cùng nhau trong `remotion/package-lock.json`.

```powershell
npm ci --prefix remotion
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m vidgen build projects/empire-remotion-quiz/project.json
.venv\Scripts\python -m vidgen build projects/empire-remotion-buoyancy/project.json
.venv\Scripts\python -m vidgen build projects/empire-remotion-mass-weight/project.json
```

Chạy lần lượt từng video. Renderer dùng một worker, một luồng giải mã media và một
luồng mã hóa FFmpeg. Máy Windows của dự án yêu cầu còn ít nhất 8 GB RAM trước khi
bắt đầu một lượt dựng; chờ các tác vụ dựng/test khác kết thúc.

`--preview` giảm một nửa chiều rộng/cao, giữ FPS của project để không đổi nhịp
chuyển động. `--force` dựng lại phần hình. Lệnh `compose` chỉ chuẩn bị giọng, tài sản,
timeline và `work/<slug>/remotion/props.json`, không xuất MP4.

Có thể chỉ định trình duyệt bằng `VIDGEN_REMOTION_BROWSER` (đường dẫn đầy đủ đến
Chrome/Edge). Nếu không tìm được trình duyệt cài sẵn, Remotion có thể tải trình duyệt
của nó. Font và logo được phục vụ từ thư mục local, không tải font lúc render.

## Cấu hình và giới hạn

```json
{
  "title": "Kiến thức cùng Empire",
  "renderer": "remotion",
  "template": "empire/remotion",
  "aspect": "9:16",
  "fps": 30,
  "voice": {"provider": "edge", "name": "vi-VN-NamMinhNeural"},
  "brand": {"kicker": "THỬ TÀI"},
  "scenes": [{
    "id": "hook", "kind": "hook",
    "visual": "percent", "step": 0,
    "title": "Giảm rồi tăng 20%.\nHòa vốn không?",
    "subtitle": "Chọn một đáp án trước khi xem lời giải.",
    "takeaway": "A. Có · B. Không",
    "narration": "Giảm hai mươi phần trăm rồi tăng lại hai mươi phần trăm. Giá có trở về ban đầu không?"
  }]
}
```

Ba visual `percent`, `buoyancy`, `mass-weight` là **các chuỗi minh họa được viết
riêng cho ba bài mẫu**, mỗi chuỗi có `step` từ 0 đến 5. Số liệu, nhãn trong SVG và
một số điểm nhấn theo lời đọc nằm trong `remotion/src/Visuals.tsx`. Thay lời đọc
sang chủ đề khác cần viết/sửa visual tương ứng; chỉ đổi JSON không tự sinh đồ họa mới.

`visual: "generic"` (hoặc bỏ `visual`) dùng ảnh/video local được pipeline resolve,
hoặc tối đa bốn dòng `points`. Video nguồn được tắt tiếng để phần âm thanh đi qua
bộ trộn của Python. Phiên bản này chưa dựng gallery, mascot, HTML `theme` hay
toàn bộ các kind đặc thù của kho HTML. Template Empire này chỉ nhận tỷ lệ 9:16.
`kind` là nhãn cảnh; `visual` quyết định hình minh họa.

Mặc định dùng logo Empire gốc tại `assets/brand/empire/logo-original.png`.
`brand.logo` nhận đường dẫn tương đối với thư mục chứa project.json.
Nếu ảnh có vùng trong suốt lớn, `brand.logo_box` là
`[x, y, width, height, imageWidth, imageHeight]` để cắt khung bằng CSS.
Không chỉnh sửa pixel của logo gốc. Màu và bố cục ở `motion.ts` và `EmpireVideo.tsx`.

## Dựng và xem trong Studio

```powershell
.venv\Scripts\python -m vidgen compose projects/empire-remotion-quiz/project.json
npm --prefix remotion run studio -- --props ../work/empire-remotion-quiz/remotion/props.json --public-dir ../work/empire-remotion-quiz/remotion/public
```

Chụp một frame (tính từ đầu toàn bộ video, không tính từ đầu cảnh):

```powershell
node remotion/render.mjs still --props work/empire-remotion-quiz/remotion/props.json --output work/empire-remotion-quiz/check.png --frame 90 --browser "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Nhánh `buoyancy-film` có giọng đọc trong Studio, lấy đúng file TTS đã cache và
đặt ở mốc `voice_offset` của từng cảnh. Đây là giọng trước bước master/trộn nhạc;
MP4 cuối vẫn do Python ghép âm. Các project Remotion cũ vẫn xem hình như trước.

## Tàu thép: diễn biến liên tục, v2

```powershell
.venv\Scripts\python -m vidgen build projects/empire-buoyancy-continuous/project.json
node remotion/check-film.mjs work/empire-buoyancy-continuous/remotion/props.json
```

`visual: "buoyancy-film"` dùng sáu cảnh, `step` 0..5 theo thứ tự. Tất cả cùng
một sân khấu và một đối tượng tàu: mở mặt cắt, trích phần nước bị chiếm chỗ,
chất hàng, ngập khoang rồi nhìn lại trạng thái ban đầu. Không trộn visual này với
các visual khác trong một project. Đây là minh họa dành riêng cho câu chuyện tàu
thép, chưa phải mô hình vật lý dùng cho mọi vật thể.

- `src/Brand.tsx`: màu Empire, logo gốc và bộ nạp font dùng chung.
- `src/motion-kit.ts`: các đường chuyển động và cue theo thời gian tuyệt đối;
  tua lùi hoặc render từng frame độc lập vẫn cho cùng trạng thái.
- `src/BuoyancyFilm.tsx`: một đối tượng tàu tồn tại xuyên các mốc nội dung;
  tiêu đề/phụ đề thay đổi trong khi hình tiếp tục diễn biến.
- `scene.motionCues`: ánh xạ hành động sang cụm từ trong narration. Thiếu cue,
  sai thứ tự cảnh hay câu không có trong lời đọc đều báo lỗi. Khi render, cue
  không có trong mốc từ đã căn cũng báo lỗi, không âm thầm dùng thời gian giả định.
- `src/PreviewNarration.tsx`: giọng đọc chỉ trong preview; render cuối không thêm
  tiếng lần thứ hai.

Đổi kịch bản phải cập nhật cue và kiểm lại cơ chế hình. Chưa có form chỉnh mọi
tham số trực quan; props và code vẫn là nguồn chỉnh sửa. Bộ cũ và renderer HTML
giữ nguyên cách chọn, không tự chuyển sang nhánh này.

`tools/package_buoyancy_film.py` kiểm cùng 1469 frame, cùng lời đọc/timeline,
hash PCM âm thanh giống nhau và bản đối chứng không bị đổi; sau đó xuất trang
so sánh đồng bộ và MP4 ghép cạnh nhau. Trang này phân biệt bản Remotion cũ dùng
thẻ với bản HTML lịch sử có kịch bản/giọng khác.

## Cache và kiểm tra

- Payload giữ số frame nguyên, mốc từ và cue karaoke từ timeline Python.
- Chuyển động đọc thời gian frame; các điểm nhấn tìm cụm từ trong lời đọc đã căn.
- Cache hình phụ thuộc payload, mã renderer, khóa dependency và nội dung tài sản.
  File cache bị thay đổi/hỏng sẽ dựng lại. File dựng tạm chỉ thay bản hoàn chỉnh sau
  khi renderer thành công.
- `work/<slug>/build.json` ghi renderer và giọng thực tế. Mốc Edge là mốc do
  engine trả về; không coi văn bản SRT là bằng chứng độc lập đã nghe đủ lời.
- Edge TTS cần `edge-tts >= 7.3.1`; bản cũ trên máy này gặp HTTP 403.
  Dịch vụ Edge vẫn cần mạng và có thể thay đổi.

```powershell
npm run typecheck --prefix remotion
.venv\Scripts\python -m pytest -q -m "not integration"
```

Kiểm tra tích hợp nhỏ có trình duyệt thật:

```powershell
.venv\Scripts\python -m pytest -q vidgen/tests/test_remotion_render.py
```

Các công cụ giao mẫu nằm trong `tools/`: `review_remotion.py` giải mã MP4 cuối,
trích ảnh và đóng gói trang xem (cần Pillow); `check_remotion_player.py` kiểm phát
video, bàn phím và màn hình hẹp. `probe_remotion_cli.py` thử input hỏng, thiếu
trình duyệt và chạy lại cache. `review_remotion_audio.py --use-gemini` gửi riêng
MP3 trích từ đầu ra đến API Gemini có cấu hình; có thể phát sinh phí, không gọi
tự động khi build.

Khi sửa đồ họa, xem nhiều thời điểm trong **mỗi** cảnh và giải mã MP4 cuối bằng
FFmpeg. Chuyển động phải giải thích được nội dung: vật thể đi đâu, giá trị nào
thay đổi, lời đọc nào kích hoạt hành động; một khung hình đẹp chưa đủ.

Remotion có điều khoản cấp phép riêng. Khi triển khai cho tổ chức hoặc sản phẩm
thương mại, đối chiếu [trang giấy phép chính thức](https://www.remotion.dev/license).
