# Thư viện ngoài Lemo-Opuscar: nhạc gốc bằng nhạc cụ thật, kiểm thời gian đọc, phong cách cho bài giảng

Lemo-Opuscar (github.com/lemomo-ai/lemo-opuscar) là kho 99 phong cách phim làm hoàn toàn bằng code. Nó **không nằm trong repo này**: bản clone ở `D:\AI\lemo-opuscar` (hoặc `LEMO_OPUSCAR_HOME`). Kiểm bằng `PY -m vidgen lemo where`, tạo/cập nhật bằng `PY -m vidgen lemo setup`.

## 0. Bản quyền — đọc trước khi dùng

| Phần | Giấy phép | Được làm |
|---|---|---|
| Code `core/`, `tools/` | MIT | Import/chạy từ bản clone; trích đoạn nhỏ vào repo thì ghi nguồn |
| Mọi file `.md` (`STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`) | CC BY-NC 4.0 + quyền bổ sung | **Đọc và làm theo khi dựng từng video** (kể cả video thương mại), để bản chỉnh sửa trong thư mục project của video đó. **Không** chép nguyên văn hay bản chỉnh sửa vào `skills/`, template hay tài liệu của repo |
| Mẫu nhạc cụ | CC0 (VSCO2 CE, VCSL, FreePats, Karoryfer), CC BY 3.0 (piano Salamander), CC BY 4.0 (drum_kit) | Dùng trong video; nhạc cụ CC BY phải ghi credit (file `.credits.txt` tự sinh) |
| Phim mẫu, nhân vật Clawd, 6 giọng đọc mẫu | Có điều khoản riêng | Không dùng lại |

Video mình làm ra thuộc về mình, không cần ghi nguồn Lemo.

## 1. Lệnh

```powershell
PY -m vidgen lemo where                      # đường dẫn thư viện
PY -m vidgen lemo setup                      # clone (lần đầu) hoặc git pull
PY -m vidgen lemo styles physics science     # lọc phong cách theo từ khoá (slug, nhóm, công dụng)
PY -m vidgen lemo instruments --family percussion   # ✓ = gói mẫu đã tải
PY -m vidgen lemo fetch vcsl                 # tải gói mẫu: vcsl 285MB · vsco2ce 414MB · freepats 416MB · salamander 229MB · karoryfer 78MB · all
PY -m vidgen lemo score projects/<slug>/score.json -o projects/<slug>/music.wav
```

`score` tự tải gói còn thiếu (kiểm sha256), trừ khi có `--no-fetch`. Cần `scipy soxr soundfile` trong `.venv`.

## 2. Nhạc nền gốc theo đúng timeline video

Thay cho 3 file nhạc giả lập trong `assets/music/`: soạn một bản nhạc ngắn bám đúng các mốc cảnh.

1. Build/compose trước để có mốc thời gian từng cảnh (`work/<slug>/build.json`).
2. Viết `projects/<slug>/score.json`:
```json
{"dur": 62, "seed": 7, "room": {"size": 0.35, "mix": 0.16}, "fade_out": 2.0,
 "events": [{"t": 0.0, "inst": "dan_tranh", "pitch": "D4", "dur": 1.5, "vel": 0.7, "pan": -0.2}],
 "loops": [{"t0": 2, "t1": 30, "bar": 2.0, "events": [
   {"t": 0, "inst": "marimba", "pitch": "D3", "dur": 0.4, "vel": 0.55},
   {"t": 1, "inst": "marimba", "pitch": "F4", "dur": 0.4, "vel": 0.5},
   {"t": 0, "inst": "frame_drum", "pitch": "large", "vel": 0.5}]}]}
```
   - Sự kiện: `t, inst, pitch` (`"C#4"` hoặc số MIDI; bộ gõ không cao độ thì ghi tên biến thể như `"large"`, `"closed"`), `dur, vel 0–1, pan -1..1, gain, attack, release`.
   - `loops` lặp một ô nhịp `bar` giây từ `t0` tới `t1`. Đổi loop theo từng đoạn (mở, thân, cao trào, kết) để nhạc có cấu trúc, đừng chạy một vòng lặp suốt bài.
3. `PY -m vidgen lemo score ...` → `music.wav` (48 kHz stereo) + `music.credits.txt`.
4. Trong `project.json`: `"music": {"file": "projects/<slug>/music.wav", "volume": 0.32}`. Pipeline vẫn chuẩn hoá −18 LUFS và tự hạ nhạc khi có lời đọc.

Kinh nghiệm phối:
- Bảng nhạc cụ cho bài giảng: `marimba`, `vibraphone`, `glockenspiel`, `xylophone`, `violins_pizz`/`cellos_pizz`, `harp`, `hand_chimes`; màu Việt: `dan_tranh`, `dan_tranh_trem`; nhịp: `frame_drum`, `shaker`, `woodblock`, `claps`. Tránh "piano + dây" chung chung.
- Đặt điểm nhấn (glock, chime, trống) **đúng giây** chữ/hình bật lên; dành một khoảng gần như im lặng ngay trước ý chính.
- Đừng để nốt nền thấp hơn khoảng C3 (MIDI 48) dày đặc: dễ ù trên loa điện thoại.
- Credit bắt buộc khi dùng `piano` (Salamander) hoặc `drum_kit`: chép dòng trong `.credits.txt` vào mô tả video.

## 3. Kiểm thời gian đọc chữ (`vidgen qa`, mặc định bật)

`qa` tua từng cảnh mỗi 0,1 giây và cảnh báo `WARN read_too_short` khi một khối chữ biến mất hoặc bị thay trước khi kịp đọc. Thời gian cần đọc = số ký tự (không tính khoảng trắng) ÷ 15 + 0,5 giây, tối thiểu 0,8 giây. `read_never_full` nghĩa là khối chữ chưa lần nào nằm trọn trong khung.
- Không tính phụ đề `#vg-subs`, watermark, `.bf-source`. Chữ cố ý lướt qua (biển hiệu khi camera bay, chữ trang trí) thì gắn `data-qa-pass`.
- Hiệu ứng gõ chữ (chữ dài dần) và bộ đếm số (0% → 98%) được tính là **một** khối.
- `--strict-read` biến cảnh báo thành FAIL; chỉnh ngưỡng bằng `--read-cps`, `--read-pad`, `--read-min`; tắt bằng `--no-readtime`.
- Sửa: giữ chữ lâu hơn, hoặc **bớt chữ trên khung**, đừng chỉ chậm toàn bộ nhịp.

## 4. Video tổng ôn Vật lý: chọn phong cách nào

Đọc `D:\AI\lemo-opuscar\styles\<slug>\STYLE.md` ngay lúc dựng (không chép vào repo). Lấy **ngữ pháp hình ảnh** (chất liệu, bảng màu, cách chữ xuất hiện, chuyển cảnh), rồi tự dựng lại trong cảnh bespoke bằng canvas/SVG theo hàm thuần của `T` (luật ở `bespoke-director-guide.md` §3.6), kết hợp `MK.axes`, `MK.lens`, `MK.flowGraph` trong `motion-simulation-kit.md`. Không dựng lại phim mẫu của họ.

**Xương sống: `sketchnote`.** Giấy chấm bi, bút kim đen, một màu nhấn vàng. Trang tự "viết" theo lời đọc; màu vàng bám theo **một đại lượng** xuyên suốt các khối; kết video bằng cú lùi camera thấy cả trang như một **phiếu tổng ôn** (khung dọc 9:16 rất hợp, nên chốt bố cục poster trước).

| Chương | Phong cách | Dùng để |
|---|---|---|
| Chuyển động, đồ thị x–t, v–t | `marker-paper` (giải bài), `dataviz` (đồ thị) | Xanh = dữ kiện, đỏ = ẩn số "= ?", khoanh đỏ đáp án |
| Định luật Newton | `marker-paper` (giản đồ lực), `stick-explainer` (Newton III) | Hai người đẩy nhau, lực trực đối |
| Năng lượng, động lượng | `marker-paper` + số đo trực tiếp kiểu `oscilloscope-math` | Wđ, Wt đổi theo thời gian thực |
| Dao động, sóng, giao thoa, sóng dừng | `oscilloscope-math` | Vectơ quay chiếu thành hình sin, con trỏ đo T và biên độ |
| Điện xoay chiều, RLC | `oscilloscope-math` | Hai kênh u, i lệch pha; giản đồ pha |
| Điện trường, từ trường | `flow-field` | Đường sức tính từ công thức (điện tích, dây dẫn, ống dây) |
| Mạch một chiều | `marker-paper` | Sơ đồ mạch vẽ tay + định luật Ôm |
| Quang học | `blueprint` hoặc `hardcore-info` | Tia sáng là màu nhấn duy nhất; dựng ảnh qua thấu kính |
| Nhiệt, khí lí tưởng | `dataviz` (p–V), `chalkboard` (sai lầm hay gặp) | Viết sai → xoá → viết lại đúng chỗ |
| Hạt nhân | `stick-explainer` (phản ứng dây chuyền), `dataviz` (đường phân rã) | Đám đông vơi dần theo chu kỳ bán rã |

Ghép không vỡ phong cách:
1. **sketchnote + marker-paper**: cùng giấy, cùng nét tay; zoom vào một icon trên trang → cắt sang tờ giải bài.
2. **sketchnote + oscilloscope-math**: vẽ icon máy hiện sóng trên trang, lặn vào màn hình phosphor tối, rồi lùi ra lại trang giấy (chuyển tối ↔ sáng chính là phép chuyển cảnh).
3. **marker-paper + stick-explainer + dataviz**: một "thế giới giấy": giấy ấm, mực đen, một màu đỏ.

Không nên dùng cho tổng ôn: `thermal-camera` (rất nặng, lệch chương trình), `circuit-board` (font không có dấu tiếng Việt, mạch in không phải sơ đồ SGK; chỉ mượn ý dòng điện là ánh sáng chạy), `pip-simulation`, `flat-space-explainer` (3D/nhân vật tốn công, phạm vi hẹp), `whiteboard` (trùng sketchnote). `precise-mechanism`, `hardcore-info` rất đẹp nhưng nặng 3D: chỉ dùng cho 1 cảnh "hero" (máy phát điện, đường đi tia sáng).

### Bắt buộc khi chuyển sang 9:16 + tiếng Việt
- **Font thiếu dấu tiếng Việt** mà các STYLE.md hay chỉ định: Kalam, Architects Daughter, Fredoka, Caveat, Jost, B612, font nét đơn EMS. Thay bằng: chữ tay → `Patrick Hand`, `Itim`, `Mali`, `Pangolin`; chữ thường → `Be Vietnam Pro`, `Lexend`; số/mono → `JetBrains Mono`, `IBM Plex Mono`; công thức → `STIX Two Text`. Luôn snap thử chuỗi "Định luật Ểữ ặ" trước khi dựng cả video.
- **Hiệu ứng viết tay theo nét**: dấu thanh rất nhỏ, dễ mất khi làm mảnh glyph. Cho dấu có độ dài nét tối thiểu và vẽ dấu **sau** chữ cái gốc, như người viết thật.
- Các phong cách thiết kế cho khung ngang 16:9 với phụ đề song ngữ góc trái dưới. Bỏ phụ đề đó, dùng phụ đề karaoke của repo; xếp nội dung theo cột dọc; tránh vùng nút TikTok bên phải và dải caption đáy (`vidgen qa` bắt lỗi này).
- Kiểm tra phạm vi chương trình (GDPT 2018: nhiệt, khí lí tưởng, từ trường, hạt nhân ở lớp 12; quang học phần lớn ở chuyên đề) trước khi chốt danh sách chương.

## 5. Kỷ luật đạo diễn nên áp dụng (rút gọn, diễn đạt lại)
- Trước khi dựng: phác 3 cấu trúc khả dĩ (hành trình, trước/sau, đếm ngược, danh sách có cú lật), chọn một và ghi lý do vào `STORYBOARD.txt`.
- Lập **cue map**: giây nào cắt cảnh, giây nào chữ bật, giây nào có tiếng nhấn; nhạc (`score.json`) và hình dùng chung các mốc đó.
- Âm thanh 3 lớp: nền, tiếng động gắn hành động, nhạc. Mọi hành động thấy được đều có tiếng; ít nhất một khoảng lặng trước ý chính.
- Ít nhất 4 kiểu chuyển động camera khác nhau và một cú máy "chữ ký" đặt ở cao trào; chuyển cảnh làm từ chính chất liệu (lật giấy, mực loang, zoom vào icon), tránh fade mặc định.
