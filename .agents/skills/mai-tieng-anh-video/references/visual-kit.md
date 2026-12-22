# Bộ hình: bố cục, thành phần, chuyển động

Mọi thứ dưới đây có sẵn trong `scripts/mai_kit.py`. Mỗi cảnh là một lời gọi `scene(id, pose, narration, body_html, sfx=[...], css="", js="")`. Kit tự ghép CSS chung, runtime canh thời gian và ảnh chị Mai.

## Khung và lưới

Khung 1080×1920, `1rem = 10px`. Mọi toạ độ viết bằng rem, `position: absolute`.

| Dải | y (rem) | x (rem) | Đặt gì |
|---|---|---|---|
| Thanh tiến độ | 17–24 | giữa | `strip(n)` |
| Tiêu đề phần | 27–36 | 15–93 | `bighead(...)` (cảnh mở phần) hoặc `head(...)` |
| Nội dung | 37–84 | 15–93 | nhãn, công thức, câu ví dụ, thẻ |
| Vùng dưới | 86–131 | 15–75 | trái: note vàng, polaroid, chấm tiến độ lỗi. Phải: chị Mai (x 45–75) |
| Phụ đề | mép dưới 143 | 14–76 | runtime tự vẽ, kit đã đặt vị trí |

Từ y 84 trở xuống không đặt gì vượt x 75. Cột phải bị nút TikTok che.

## Màu

| Biến | Mã | Dùng cho |
|---|---|---|
| nền | `#216151 → #124036 → #0C3730` | gradient 175°, chấm bi mờ, viền tối nhẹ (đã có trong `body`) |
| `--paper` | `#F6F1E3` | thẻ giấy, polaroid, chữ chính trên nền xanh |
| `--yellow` | `#FFD84D` | số phần, ô "now" của thanh tiến độ, highlight từ khoá, note, nút LƯU VIDEO |
| `--stamp` | `#E5533D` | con dấu, SAI, did/didn't, tem 2K12, nút FOLLOW |
| `--mint` | `#BFE8CF` | chữ phụ viết tay, nghĩa tiếng Việt, gạch chân, băng dính |
| `--ok` | `#3DDC84` | dấu +, ô tick, ĐÚNG (`#1E9E5A` trên nền giấy) |
| `--ink` | `#10291F` | chữ trên nền giấy hoặc vàng |
| `#7FD3FF` | xanh trời | chip `was / were` (to be) |
| `#B6E35A` | xanh chanh | bút dạ dưới tên thì trên thẻ tiêu đề ở cảnh mở |
| `#FFC9B8` / `#FFB4A3` | hồng cam | note thứ ba; chữ gợi ý, dạng sai bị gạch trên nền xanh |

Chỉ thêm màu mới khi concept của bài cần, và lấy độ sáng tương đương các màu trên.

## Chữ

| Class | Font | Dùng |
|---|---|---|
| `.bighead .num` / `.ttl b` / `.ttl i` | Be Vietnam Pro 900 13rem / 900 8.4rem / Patrick Hand 5.2rem | mở phần: "02 CÔNG THỨC · Động từ thường" |
| `.head` (`.n`, `b`, `i`) | 900 3.8rem chip vàng / 900 5.2rem / Patrick Hand 4.6rem | đầu cảnh trong phần |
| `.lbl` (+ `em` vàng) | Be Vietnam Pro 800 4.6rem | nhãn quy tắc, ở top 37rem |
| `.sen` + `W('word')` | Patrick Hand 6.2rem | câu ví dụ tiếng Anh, từng từ một span |
| `.mean` | Patrick Hand 4rem, mint | nghĩa tiếng Việt trong ngoặc |
| `.note` | Patrick Hand 4.2rem trên nền vàng, nghiêng −3° | ghi chú góc dưới trái |

## Thành phần

```python
strip(2)                       # thanh 01–05, phần 2 đang học; strip(0) trước phần 1; strip(0, all_done=True) ở tổng kết
bighead(2, 'CÔNG THỨC', 'Động từ thường', 'động từ thường')   # sub hiện khi giọng nói "động từ thường"
head(5, 'LỖI SAI', 'Lỗi 2/4')
mai('desk')                    # ảnh chị Mai theo pose của cảnh; mai('chibi', 'left:47rem;top:104rem;width:28rem') để đặt lại
pola('tv', 16, 89, 30, 19, 'she · TV · 9 p.m.',
     '<div class="stamp stampin" data-at="last night" style="right:-1.4rem;top:1.6rem">LAST NIGHT</div>', at='@0.2', rot=-5)
W('She')                       # một từ trong .sen
```

Công thức dùng chip màu cố định: `S` viền giấy, động từ chính vàng (`.tk.v2`), trợ động từ hoặc phủ định đỏ (`.tk.did`), động từ nguyên mẫu mint (`.tk.v0`), to be xanh trời (`.tk.be`). Dấu +/–/? là chấm tròn xanh/đỏ/vàng:

```html
<div class="fx rv" data-at="khẳng định" style="top:50rem"><span class="sign p">+</span><span class="tk s">S</span><span class="plus">+</span><span class="tk v2">V2/ed</span></div>
```

Câu ví dụ có từ khoá được tô vàng đúng lúc đọc:

```html
<div class="sen rv" data-at="I visited" style="top:64.5rem">
  {W('I')}<span class="w hl vars" data-at="visited" data-off="0.1">visited</span>{W('Da')}{W('Nang')}{W('last')}{W('summer.')}
</div>
<div class="mean rv" data-at="I visited" data-off="1.0" style="top:74rem">(Tôi đã đến Đà Nẵng vào mùa hè năm ngoái.)</div>
```

Thẻ lỗi lật SAI → ĐÚNG: copy hàm `err()` trong ví dụ. Hàm này dùng `css=ERR_CSS`; thẻ lật khi giọng đọc "phải sửa", tem SAI đóng khi đọc "câu sai". Lời của mỗi cảnh lỗi vì thế phải có hai cụm "câu sai" và "Phải sửa thành".

Các thẻ khác trong ví dụ có thể lấy cấu trúc: thẻ trường hợp TH1/TH2 (`.case`), dòng thời gian (`.tl`), thẻ học thuộc lật (`.fc`), thẻ dấu hiệu đóng dấu (`.sg`), khung quy tắc viền vàng (`.rule`), ô tick tổng kết (`.ck`), nút CTA (`.cta`). CSS riêng của cảnh đặt ở tham số `css=`.

## Pose chị Mai

| Pose | File | Dùng ở | Vị trí mặc định |
|---|---|---|---|
| `books` | mai-books.png (ôm sách) | hook, giới thiệu, phần 01 | left 57, top 87, width 18 |
| `desk` | mai-desk.png (ngồi bàn, laptop) | phần 02 công thức | left 49, top 98, width 26 |
| `chibi` | mai-chibi-desk.png (cận, đang viết) | phần 03, 04 | left 45, top 101, width 30 |
| `test` | mai-test10.png (cầm bài 10 điểm) | phần 05 lỗi sai | left 50.6, top 87, width 24.4 |
| `grad` | mai-grad.png (tốt nghiệp, tay tim) | tổng kết, CTA | left 45.5, top 87, width 29.5 |

Mỗi cảnh chỉ có một ảnh chị Mai: kit lấy ảnh từ pose của cảnh và gắn vào `<img id="mai">`. Đổi pose theo phần để người xem cảm được tiến trình. `assets/extra/` có thêm ảnh phù thuỷ (Halloween, nền trong suốt) và hai ảnh kiểu ảnh chụp (tiên, công chúa; JPG nền trắng, chỉ đặt trong khung polaroid). Ảnh extra không phải pose của kit. Muốn dùng, thêm vào `POSES` trong project của bạn.

## Canh thời gian

- `data-at="cụm từ"`: phần tử hiện lúc giọng đọc nói cụm đó. Cụm được so sau khi bỏ dấu và dấu câu, và phải có trong lời của cảnh (kit kiểm tra).
- `data-at="@0.3"`: hiện ở giây 0.3 của cảnh. Dùng cho tiêu đề, khung nền.
- `data-off="0.4"`: lệch thêm (giây, âm được). `data-nth="1"`: lấy lần xuất hiện thứ hai.
- `data-at2` / `data-off2`: mốc thứ hai, vào CSS dưới dạng `var(--t2)`. Ví dụ note bay đi, thẻ lật.
- Class `vars`: animation đọc `var(--t)` thay vì `animation-delay`. Dùng khi một phần tử có nhiều animation (`.hl.vars`, `.note.q`, `.card3d`).
- JS: `KIT.at("didn't", 0, 0.45)` trả về giây (0.45 là vị trí dự phòng theo tỉ lệ độ dài lời). `KIT.fly(srcEl, dstEl, t)` cho chữ bay, như "ed" bay vào "didn't".

## Chuyển động

Chỉ dùng CSS animation có `both` (`vidgen` tua từng khung). Không dùng `transition`, `setTimeout`, `requestAnimationFrame`, cũng không dùng `Math.random`.

| Class | Hiệu ứng | Dùng cho |
|---|---|---|
| `rv` | trượt lên + hiện | nhãn, câu, dòng công thức |
| `pop` | nảy từ nhỏ | chip, note, thẻ, nút |
| `fade` | hiện dần | mũi tên, nét đứt |
| `drop` | rơi xuống, xoay | polaroid |
| `stampin` | đập con dấu | tem ngày, SAI, NHỚ KĨ!, thẻ dấu hiệu |
| `hl vars` | bút dạ vàng quét qua | từ khoá trong câu ví dụ |
| `ul vars` | gạch chân mint | động từ nguyên mẫu |
| `.mai` | trượt từ phải vào ở 0.3 giây | tự có |

## SFX

Viết tên ngắn, kit tự đổi sang file thu thật 48 kHz. Âm lượng 0.22–0.5.

| Tên | Khi |
|---|---|
| `paper` (t 0.05) | đầu cảnh mở phần |
| `pop` | chip, note, mục danh sách hiện |
| `shutter` | polaroid rơi xuống |
| `impact` | đóng dấu, thẻ dấu hiệu |
| `swish` | chuyển, lật thẻ, note bay đi |
| `ding` | ý quan trọng, đáp án đúng |
| `beep` | câu sai |
| `key` | gõ "ed" |
| `tick` | ô tick tổng kết |
| `click` | điểm trên dòng thời gian |

## Nghĩ concept cho chủ điểm mới

Chọn một ẩn dụ đồ vật khớp nghĩa của thì hoặc chủ điểm, rồi cho mọi ví dụ "sống" trong ẩn dụ đó. Quá khứ đơn là album ảnh hôm qua: polaroid và con dấu ngày. Hiện tại hoàn thành là dòng thời gian kéo tới "bây giờ" và mảnh giấy cắt dán. Với chủ điểm mới, tự nghĩ ẩn dụ (ví dụ hiện tại tiếp diễn có thể là khung camera đang quay "LIVE"/REC). Giữ bảng màu, font, chị Mai và bố cục; chỉ thay đạo cụ, SVG minh hoạ và cách diễn hoạt. Thêm SVG mới vào dict `SVG` hoặc viết inline: hình phẳng, màu lấy từ bảng màu.

## Biến thể Giáng sinh

`make_scenes.py --xmas` ghi `projects/<xmas_slug>`: cùng cảnh, cùng giọng, thêm tuyết, dây đèn, tuyết phủ trên thanh tiến độ, băng dính kẹo gậy, mũ Noel trên đầu chị Mai, cành thông ở góc. Nếu mũ đè lên chữ ở một cảnh, thêm `xmas_replace=[(cũ, mới)]` cho cảnh đó (ví dụ ở cảnh `s19-rule`).
