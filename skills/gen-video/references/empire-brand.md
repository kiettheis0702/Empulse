# Empire — bộ nhận diện video và cách dùng template

> **Tài liệu cho template cũ `empire/vi-sao` + kit, chỉ dùng khi người dùng gọi tên.** Từ 19/12/2026 video Empire
> mặc định tự thiết kế mới (xem mục "Nhánh riêng kênh Empire" trong `SKILL.md`, `docs/EMPIRE-STYLE-LOG.md`).
> Không lấy bảng dưới (nền navy kẻ lưới, badge góc trên, thanh tiến độ, watermark) làm khuôn cho video mới.

Áp dụng cho video dựng bằng kit `empire/*`. Nhận diện được quản lý tập trung trong `templates/empire/_kit/`
(kit.css + kit.js); mỗi dạng nội dung là một template mỏng dùng chung kit; hình minh hoạ viết riêng
cho từng video trong `projects/<slug>/visual.js`. Đọc tiếp `empire-visual.md` (cách viết hình) và
`empire-content.md` (chọn đề tài, kịch bản, đăng TikTok).

## 1. Dấu hiệu nhận diện

Phản hồi 25/10/2026: ưu tiên bố cục đẹp, nhận diện rõ và nhỏ gọn; không bắt buộc ghi đủ `EMPIRE TEAM`.
Có thể dùng riêng vương miện, chữ `EMPIRE` hoặc logo đầy đủ tùy cảnh và template. Vương miện dùng đúng hình
gốc/vector của kit, không tự thiết kế lại. Logo đầy đủ trong kit hiện tại là mặc định, không phải yêu cầu
bắt buộc cho mọi thiết kế mới; thay đổi thiết kế này không tự đổi hành vi của renderer hiện có.

| Dấu hiệu | Ở đâu | Ghi chú |
|---|---|---|
| Poster khung đầu | Khung 0 → 0,9 s của cảnh đầu | Vương miện + `VÌ SAO? #03` + câu hỏi chữ cực lớn. Là ảnh bìa TikTok: lưới trang kênh nhìn đồng bộ |
| Vương miện watermark | Nền mọi cảnh, sau hình | Vector vẽ theo đúng logo gốc (`EK.CROWN_D`), không tự vẽ lại |
| Dấu hiệu Empire | Thường ở góc trên, trong vùng an toàn | Riêng vương miện, chữ `EMPIRE` hoặc logo đầy đủ; khi dùng ảnh lấy `assets/brand/empire/logo-original.png`, có thể giới hạn viewBox vào vương miện |
| Badge series | Góc trái trên | `brand.series` + `brand.episode` |
| Nền | navy `#0B1E33` kẻ lưới trôi chậm (mặc định) hoặc kem `#FFFAF2` (`brand.theme = "kem"`) | Lưới trôi theo thời gian toàn video nên không giật ở chỗ cắt cảnh |
| Tiêu đề 2 màu | Trên cùng | Dòng cuối màu cam; tự thu nhỏ để vừa 2 dòng |
| Nhãn chương | Trên vùng hình | `CƠ CHẾ`, `BẠN ĐOÁN?`, `KIẾN THỨC · …` |
| Con dấu vương miện | Cảnh `answer` | Hộp cam + vương miện "đóng dấu" lên ý chốt — khoảnh khắc thương hiệu của mỗi video |
| Thanh tiến độ + vương miện chạy | Cuối vùng an toàn | |
| Font | Be Vietnam Pro (local) | Không dùng font mạng |

Màu chức năng trong hình (lấy từ `EK.C`): `gold` (nhiệt, nhấn), `teal` (lạnh/so sánh), `blue` (nước),
`red` (lực, cảnh báo), `green`, `muted`, `ink`.

## 2. Vùng an toàn TikTok (khung 1080×1920)

- 0–150 px: thanh tab của app → chỉ nền.
- 150–1540 px: nội dung. Từ y ≈ 860 trở xuống, chữ và chi tiết quan trọng phải nằm bên trái x ≈ 940 (cột nút tim/bình luận/chia sẻ).
- 1540–1920 px: tên kênh, caption, nhạc → chỉ nền.
- Bố cục kit: badge/logo y≈190, tiêu đề y≈265–450, nhãn chương y≈550, **vùng hình y≈590–1190**, dải giữa (pill/đáp án/con dấu) y≈1210–1290, phụ đề ≈1340–1450, nguồn + thanh tiến độ ≈1475–1520.
- `tools/empire_review.py` tự báo chữ nằm ngoài vùng này.

## 3. Template theo dạng

| Template | Dạng | Trạng thái |
|---|---|---|
| `empire/vi-sao` | "Vì sao?" — hiện tượng đời thường → cơ chế → kiến thức | Dạng đầu tiên, 3 video thử #01–#03 (chờ duyệt) |

Dạng mới = thư mục `templates/empire/<tên>/` gồm `template.json` + `template.html` gọi `EK.boot({...})`
với `series`, `chapters`, `cta`. Không chép CSS nhận diện sang template; nếu cần thành phần mới dùng chung, thêm vào kit.

## 4. project.json cho video Empire

```json
{
  "title": "Empire | Vì sao? #02 Sao nồi cơm điện tự nhảy sang Ủ?",
  "slug": "empire-visao-02-noi-com",
  "template": "empire/vi-sao",
  "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+10%", "pitch": "-5Hz", "continuous": true, "pause": 0.6},
  "music": {"file": "calm-synth.mp3", "volume": 0.08},
  "sfx": false,
  "brand": {"series": "VÌ SAO?", "episode": "#02", "theme": "navy", "source": "Nguồn ngắn gọn hiện ở chân khung"},
  "scenes": [ ... ],
  "sources": [{"url": "...", "supports": "câu nào trong kịch bản dựa vào nguồn này"}]
}
```

Trường của từng cảnh (ngoài `id`, `kind`, `narration`, `emphasis`):

| Trường | Kind | Ý nghĩa |
|---|---|---|
| `title` | mọi cảnh | 2 dòng, ngăn bằng `\n`; dòng cuối màu cam. ≤ 22 ký tự/dòng để chữ to |
| `cover` | cảnh đầu | Chữ poster/ảnh bìa, 2–3 dòng IN HOA, ≤ 13 ký tự/dòng. `false` để tắt poster |
| `chapter` | mọi cảnh | Nhãn chương; mặc định theo kind (cảnh đầu không có) |
| `pill`, `pill_at` | explain | Từ khoá trong dải giữa, hiện khi lời đọc nói cụm `pill_at` |
| `options`, `options_at`, `answer`, `answer_at` | predict | 2–3 lựa chọn `"A. …"`; đáp án (chỉ số từ 0) sáng lên khi nói `answer_at` |
| `takeaway`, `takeaway_at` | answer | Con dấu vương miện; ≤ 30 ký tự để nằm 1 dòng |
| `next`, `cta` | outro | "Tập sau: …"; nút Follow (mặc định `Follow EMPIRE`) |
| `note` | mọi cảnh | Dòng nhỏ chân khung: điều kiện mô hình, "minh hoạ không theo tỷ lệ", nguồn |
| `lede` | tuỳ chọn | Một dòng phụ dưới tiêu đề (ít dùng: hình đã nói thay) |

Các cụm `*_at` phải xuất hiện nguyên văn trong `narration` của chính cảnh đó (không phân biệt hoa thường/dấu câu).
Kind hợp lệ cho Empire: `hook`, `predict`, `explain`, `answer`, `image`, `outro`.
Ảnh/video thật (`"image": {"path": "media/x.jpg", "credit": "Ảnh: …"}` hoặc `url`/`query`) hiện trong khung bo góc ở vùng hình,
dưới lớp visual.js (vẽ chú thích đè lên được); bắt buộc có `credit`, chỉ dùng tư liệu có quyền dùng.

## 5. Lệnh

```
PY -m vidgen compose projects/<slug>/project.json        # giọng + HTML cảnh (nhẹ)
PY tools/empire_review.py projects/<slug>/project.json   # chụp khung mọi cảnh + kiểm lỗi/vùng an toàn (1 trình duyệt)
PY -m vidgen build projects/<slug>/project.json          # render MP4 (nặng: kiểm RAM ≥ 8 GB, chạy từng video một)
PY tools/mp4_sheet.py output/<slug>.mp4                  # giải mã MP4 thật, đo âm lượng, chuỗi khung + cover.jpg
PY tools/voice_ab.py                                     # trang nghe chọn giọng
```

Ảnh bìa TikTok: `output/<slug>-review/cover.jpg` (khung 0 của MP4). Khi đăng, chọn khung đầu làm ảnh bìa.
