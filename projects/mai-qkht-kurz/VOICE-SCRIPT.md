# Kịch bản voice – Video 4: 2 phút chinh phục thì Quá khứ hoàn thành (phong cách Kurzgesagt)

> **Cập nhật 2026-12-20 (Claude, theo yêu cầu người dùng): HAD đọc bằng tiếng Anh, bỏ phiên âm `hét`/`hát`.** Thử trên ViVoice: `<en>had</en>` đứng giữa câu Việt vẫn bị đọc như "hat/hot/head" (chế độ continuation vì < 3 từ Anh). Cách đạt: đặt HAD trong cụm tiếng Anh ≥ 2 từ ở **cuối vế câu, sau dấu hai chấm**, phần Việt trước đó ≥ 3 từ (engine dùng `bilingual_splice`): `…công thức chung là: <en>subject, plus had.</en>`, `…tạo thành: <en>had not, or hadn't.</en>`, `Ví dụ như sau: <en>Had she left?</en>`, `…ta đều dùng: <en>had, not has or have.</en>`. Không đổi lại thành `hét`/`hát` hay `<en>had</en>` đứng một mình. Các quy tắc về `hét`/`hát` bên dưới đã hết hiệu lực; lời đọc chuẩn là `project.json`.

Lời đọc nằm trong [project.json](project.json): 15 cảnh, 2.287 ký tự tính cả thẻ ngôn ngữ và thẻ nghỉ. Nội dung lấy từ sheet Video 4, dòng 31–36.
- Bản nháp giọng Edge tạm dài khoảng 2 phút 16 giây.
- Giọng studio đọc nhanh hơn (tempo 1,15), bản dựng dài khoảng 2 phút 2 giây.

Muốn sửa lời thì sửa trong danh sách `SCENES` của [make_scenes.py](make_scenes.py). Chạy lại script để sinh lại `project.json`, rồi cập nhật bảng dưới đây cho khớp.

Bản Studio giữ nguyên năm 2020. Ở use-2b, ngắt đoạn sau câu tiếng Anh để tách phần dịch. Trong hook, ngắt thêm 0,30 giây sau phần giới thiệu ba nội dung. Thẻ nghỉ ở đầu use-1 dành thời gian chuyển từ công thức sang ví dụ, không đọc thành lời.

Quy ước:
- `<en>…</en>` nghĩa là đọc giọng Anh. Luôn bọc cả câu hoặc cả cụm, không bọc một từ đơn lẻ.
- **Phiên âm Việt là cố ý.** Phụ đề trên hình tự đổi lại thành chữ viết theo bảng `MAP` trong `kit.js`:
  - `hát` → HAD, `hát nót` → HAD NOT, `nót` → NOT
  - `vê ba` → V3, `vê e đê` → V-ed, `vê hai` → V2
  - `hai phút` → 2 phút, `ba cách dùng` → 3 cách dùng, `ba nội dung` → 3 nội dung, `trung học cơ sở` → THCS
- Không thay `hát` bằng `<en>had</en>`. Giọng `ngoc-huyen-2-0` đọc sai từ tiếng Anh đứng một mình (Video 2 sai did/was/were).
- Bản thử đã so sánh `hát` với `hẹt`, `hed` và `hét`. Hai bảng `MAP` (phụ đề) và `ALIAS` (mốc chuyển động) trong `kit.js` đã nhận sẵn cả bốn cách viết, nên đổi đồng loạt sẽ không làm lệch hình.
- **Không đổi các cụm tiếng Việt khác.** Hình bám theo mốc từng chữ của chúng, ví dụ:
  - `câu phủ định`, `thêm nót`, `tạo thành`, `đưa hát`
  - `số ít`, `số nhiều`
  - `thời điểm`, `nguyên nhân`, `kết quả`
  - `một số từ`, `mệnh đề`, `quá khứ đơn`, `được chia`
  - `từ khóa`, `ngữ cảnh`, `thứ tự`
  - `lưu video`, `theo dõi`, `kỳ thi`

  Danh sách đầy đủ là các `at('…')` trong `scenes*.js`.

| # | id | Lời đọc |
|---|---|---|
| 1 | hook | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. `[nghỉ 0.30s]` Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. Cùng bắt đầu nhé! Đầu tiên là cấu trúc. |
| 2 | form-1 | Thì quá khứ hoàn thành có công thức chung là: <en>subject, plus had.</en> Theo sau là động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. |
| 3 | form-2 | Với câu khẳng định, ta có: <en>subject, plus had, plus past participle.</en> Với câu phủ định, ta thêm nót sau trợ động từ, tạo thành: <en>had not.</en> |
| 4 | form-3 | Còn với câu nghi vấn, ta đưa trợ động từ lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. Ví dụ như sau: <en>Had she left?</en> |
| 5 | note | Các em chỉ cần nhớ một điều: với tất cả các chủ ngữ, dù là số ít hay số nhiều, ta đều dùng: <en>had, not has or have.</en> |
| 6 | use-1 | `[nghỉ 2.65s]` Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. |
| 7 | use-1b | Ví dụ: `<en>When I arrived, she had left.</en>` Nghĩa là khi tôi đến, cô ấy đã rời đi rồi. Như vậy, hành động cô ấy rời đi xảy ra trước, còn hành động tôi đến xảy ra sau. |
| 8 | use-2 | Thứ hai, diễn tả một hành động đã hoàn thành trước một thời điểm xác định trong quá khứ. |
| 9 | use-2b | Các em xem ví dụ sau: `<en>By 2020, he had graduated from university.</en>` Có nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học. |
| 10 | use-3 | Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. Ví dụ: `<en>She was tired because she had worked all day.</en>` Cô ấy mệt vì đã làm việc cả ngày. |
| 11 | signs-1 | Vậy làm thế nào để nhận biết thì quá khứ hoàn thành? Các em hãy ghi nhớ một số từ và cụm từ thường gặp như: `<en>before, after, by the time, until then, already, just and never.</en>` |
| 12 | signs-2 | Đặc biệt, hãy chú ý cấu trúc `<en>by the time</en>` cộng với một mệnh đề ở thì quá khứ đơn. Khi đó, hành động xảy ra trước thường được chia ở thì quá khứ hoàn thành. |
| 13 | signs-3 | Tuy nhiên, các em đừng chỉ nhìn vào từ khóa để xác định thì nhé! Hãy chú ý đến ngữ cảnh và thứ tự xảy ra của các hành động. |
| 14 | recap | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. |
| 15 | cta | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! |

## Chỗ dễ đọc sai và cách sửa

| id | Đoạn | Rủi ro | Cách sửa nếu sai |
|---|---|---|---|
| form-1…note | `hát` | Có thể nghe thành tên chữ H | Đã thử cả bốn cách viết, xem VOICE-REPORT.md. Đổi đồng loạt ở mọi cảnh. `MAP` và `ALIAS` đã nhận cả bốn cách viết. |
| form-2 | `hát nót` | Hai âm dính nhau | Thử `hát, nót` (thêm dấu phẩy). Mốc `tạo thành` vẫn giữ nguyên. |
| form-1…form-3 | `vê ba`, `vê e đê` | Ít rủi ro, đã dùng ở Video 5 | – |
| use-1b | `When I arrived, she had left.` | Mất chữ `had` hoặc đọc thành "she left" | Tách thành hai câu: `<en>When I arrived,</en> <en>she had left.</en>` |
| use-2b | `By 2020, he had graduated from university.` | `2020` có thể bị đọc theo kiểu tiếng Việt | Thử tạo lại câu đó vài lần trước. Không tự đổi `2020` thành chữ, vì thẻ câu trên hình bám theo cụm `by 2020`. Nếu vẫn sai, ghi vào báo cáo để Claude chỉnh hình. |
| use-3 | `She was tired because she had worked all day.` | Câu dài, dễ nuốt `had` | Tách hai cụm: `<en>She was tired</en> <en>because she had worked all day.</en>` |
| signs-1 | `before, after, by the time, until then, already, just and never.` | Đọc dồn, mất `just` | Bỏ `and`: `<en>before, after, by the time, until then, already, just, never.</en>` (các mốc hình dùng từng từ). |
| signs-2 | `by the time` | Cụm ngắn kẹp giữa tiếng Việt | Nếu sai, viết `<en>by the time</en>,` (thêm dấu phẩy sau cụm). |
