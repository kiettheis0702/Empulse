# Giọng đọc và phụ đề

## Cấu hình (kit tự ghi vào project.json)

```json
"voice": {"provider": "studio", "name": "ngoc-huyen-2-0", "model": "voxcpm2", "style": "tiktok-viral", "rate": "+15%"},
"music": {"file": "calm-synth.mp3", "volume": 0.12},
"sfx": "rich"
```

`vidgen build` đọc lời từng cảnh, lấy mốc từng từ, rồi canh hình và phụ đề theo chính các mốc đó. Vì vậy lời, chữ và phụ đề khớp nhau từ đầu.

Đừng dựng hình trước rồi lồng giọng sau (`vs.ps1 dub`) cho kiểu video này. Video 1 làm theo cách đó và bị phụ đề hiện sớm nửa giây, có chỗ biến mất trước khi chữ cuối được đọc.

## Viết lời cho giọng `ngoc-huyen-2-0`

Giọng đọc tiếng Việt rất tốt. Tiếng Anh đọc được khi cả câu nằm trong `<en>…</en>`, nhưng có những kiểu câu luôn hỏng.

| Viết thế này | Giọng đọc ra | Viết lại |
|---|---|---|
| `<en>did</en>` đứng một mình | "he is", "zit" | Nói quy tắc bằng tiếng Việt ("trong câu phủ định và câu hỏi …") hoặc dùng câu: `<en>Did you go?</en>` |
| `<en>were</en>` đứng một mình | "are", "will", "where", "work" | `<en>You were late. We were late. They were late.</en>` |
| `<en>was or were</en>` | "what's over" | `<en>I was, he was, she was, it was</en>` |
| `<en>did or didn't</en>` | "and then" | `<en>I didn't go. Did you go?</en>` |
| `<en>am</en>`, `<en>is or are</en>`, `<en>has</en>` đứng lẻ | chưa thử riêng, nhưng cùng loại với was/were | `<en>I am reading. She is reading. They are reading.</en>` |
| Câu kết bằng `went.` | "win" | Thêm chữ phía sau: `went to school.` |
| `<en>Did you watched TV?</en>` (câu sai cố ý) | luôn đọc thành "watch" vì giọng tự sửa ngữ pháp | Giữ câu sai trên hình, thêm một câu Việt: "Động từ vẫn còn đuôi e đê là sai." |
| `to verb`, `Unit 1` | đọc không như mong muốn | `tu vớp`, `U nít một` (viết thẳng, không bọc `<en>`) |
| `V2`, `V-ed`, `ED`, `to be` | đọc lẫn | `vê hai`, `vê e đê`, `e đê`, `tu bi` |
| `S + V2` | đọc ký hiệu | "chủ ngữ cộng vê hai" |
| `in 1994` | đọc số kiểu Việt | `<en>in nineteen ninety-four</en>` |
| Từ Anh trùng mặt chữ Việt để trần (`to`, `can`, `may`, `on`, `in`) | đọc thành tiếng Việt | bọc `<en>` |

Khi chạy, kit in `WARN` cho các mẫu kiểm được bằng máy: `<en>` chỉ gồm từ chức năng, chữ số trong `<en>`, ký hiệu `V2` hoặc `S +` nằm ngoài `<en>`. Kit không bắt được câu sai bị tự sửa hay câu kết bằng "went." Những lỗi đó chỉ lộ ra khi soi tiếng Anh sau khi dựng.

`WARN` không phải lệnh cấm. Nó báo một dòng phải soi. Ví dụ, cảnh `s06-p2` của Video 2 giữ `<en>did not, or didn't</en>` vì `en_probe` nghe đúng.

## Nhãn chưa có cách đọc

Bảng trên chỉ có những cách đọc người dùng đã nghe và duyệt. Gặp nhãn mới (V-ing, -s/-es, V3/PII…):

1. Đề xuất một cách đọc Việt, ví dụ `vê inh`, `đuôi ét`.
2. Thêm cặp (cách đọc, dạng viết) vào `extra_subs`.
3. Cho nhãn vào đoạn test, báo người dùng nghe và chốt.

`en_probe` chỉ soi tiếng Anh nên không chấm được cách đọc Việt; chỉ tai người dùng chấm được.

## Soi tiếng Anh sau khi dựng

Bước ASR có sẵn của Voice Studio chạy Whisper chế độ tiếng Việt, nên nó cho qua tiếng Anh đọc sai: video 2 từng lọt "were" đọc sai ở 1:16. Thay vào đó, chạy:

```powershell
.venv\Scripts\python <skill>\scripts\en_probe.py projects\<slug>\project.json
```

Script cắt từng đoạn `<en>` khỏi `work/<slug>/audio/voice.wav` theo mốc từ, rồi cho Whisper large-v3-turbo nghe ở chế độ tiếng Anh. Báo cáo ghi vào `output/<slug>.en-probe.md`.

- Dòng `OK`: nghe ra đúng các từ, theo đúng thứ tự.
- Dòng `CHECK`: nghe bằng tai. Sửa lời theo bảng trên, dựng lại cảnh đó (`vidgen build … --scene <id>`) rồi soi lại.

Với Video 2, script bắt đúng `Did you watched TV?` bị đọc thành "watch". Đó là trường hợp đã biết, giữ nguyên câu sai trên hình. Một từ đơn như `follow` có thể bị nghe kèm từ bên cạnh; như thế vẫn tính `OK`.

## Phụ đề

Phụ đề hiện chữ kem, từ đang đọc nhấn vàng, nằm trong khung x 14–76rem, mép dưới y 143rem. Kit thay luật ngắt dòng mặc định của vidgen bằng luật riêng:

- Mỗi câu một dòng phụ đề nếu vừa 44 ký tự. Câu dài hơn ngắt ở dấu phẩy, không ngắt giữa một từ ghép trong `PAIRS` hay giữa hai từ tiếng Anh liền nhau.
- Dòng chỉ có 1–2 chữ được gộp vào dòng bên cạnh. Hai dòng của một phụ đề được cân độ dài (`text-wrap: balance`).
- Bên trong một phụ đề hai dòng, kit nối các cặp trong `PAIRS`, các dạng viết như "to be", và câu tiếng Anh ngắn (tới 22 ký tự) bằng dấu cách không ngắt. Nhờ vậy chỗ xuống dòng không tách "chủ | ngữ" hay "She | is reading a book."
- Phiên âm đổi về dạng viết: "vê hai" → V2, "tu bi" → to be, "nineteen ninety-four" → 1994. Cụm bị cắt ngang hai dòng phụ đề vẫn được ghép lại.

Mỗi bài thêm hai danh sách vào `cli(...)`:

```python
cli(Path(__file__).resolve().parent, slug="mai-qkd-full", title="...",
    extra_subs=[("nineteen ninety-four", "1994"), ("two thousand four", "2004")],   # (lời đọc, chữ hiện)
    extra_pairs=["da nang", "last summer", "thức dậy", "đánh răng"])               # cặp từ không được tách
```

Người dùng rất ghét phụ đề có một chữ rơi xuống dòng dưới, hay tách "quá | khứ", "ví | dụ". Sau khi dựng, luôn xem khung cắt vùng phụ đề (xem qa-checklist.md). Thấy chỗ tách xấu thì thêm cặp đó vào `extra_pairs` rồi dựng lại.

File `.srt` đi kèm: chạy `make_scenes.py --srt` sau `vidgen build`. Lệnh ghi `output/<slug>.srt` theo đúng luật trên, nên khớp với chữ in trong hình.
