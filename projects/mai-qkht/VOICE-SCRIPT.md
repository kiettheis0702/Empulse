# Kịch bản voice – Video 4: 2 phút chinh phục thì quá khứ hoàn thành

> **Cập nhật 2026-12-20 (Claude, theo yêu cầu người dùng): HAD đọc bằng tiếng Anh, bỏ phiên âm `hét`/`hát`.** Thử trên ViVoice: `<en>had</en>` đứng giữa câu Việt vẫn bị đọc như "hat/hot/head" (chế độ continuation vì < 3 từ Anh). Cách đạt: đặt HAD trong cụm tiếng Anh ≥ 2 từ ở **cuối vế câu, sau dấu hai chấm**, phần Việt trước đó ≥ 3 từ (engine dùng `bilingual_splice`): `…công thức chung là: <en>subject, plus had.</en>`, `…tạo thành: <en>had not, or hadn't.</en>`, `Ví dụ như sau: <en>Had she left?</en>`, `…ta đều dùng: <en>had, not has or have.</en>`. Không đổi lại thành `hét`/`hát` hay `<en>had</en>` đứng một mình. Các quy tắc về `hét`/`hát` bên dưới đã hết hiệu lực; lời đọc chuẩn là `project.json`.

Bản dùng để chạy giọng nằm trong `projects/mai-qkht/project.json` (`scenes[].narration`, 12 cảnh, khoảng 2350 ký tự, ước tính 1 phút 50 giây ở tempo 1.15).
File này chỉ để đọc soát. **Nếu sửa câu, sửa cả hai nơi.**

Quy ước:
- `<en>…</en>`: đọc giọng Anh. Luôn để cả câu hoặc cả cụm, không để từ đơn lẻ.
- Phiên âm Việt có chủ ý. Phụ đề tự đổi lại thành chữ viết (bảng `MAP` trong `styles/_subs.js`):
  `hét` → had · `hét nót` → had not · `nót` → not · `vê ba` → V3 · `vê e đê` → V-ed ·
  `hai phút` → 2 phút · `twenty twenty` và `hai nghìn không trăm hai mươi` → 2020 · `trung học cơ sở` → THCS.
- Không thay các phiên âm này bằng `<en>had</en>`, `<en>V3</en>`… Giọng `ngoc-huyen-2-0` đọc sai từ tiếng Anh đứng một mình (Video 2: did, was, were).

| # | id | Lời đọc |
|---|---|---|
| 1 | hook | Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. Cùng bắt đầu nhé! |
| 2 | form-1 | Đầu tiên là cấu trúc. Thì quá khứ hoàn thành có công thức chung là: <en>subject, plus had.</en> Theo sau là động từ ở dạng quá khứ phân từ, tức là vê ba hoặc vê e đê. |
| 3 | form-2 | Với câu khẳng định, ta có: <en>subject, plus had, plus past participle.</en> Với câu phủ định, ta thêm nót sau trợ động từ, tạo thành: <en>had not, or hadn't.</en> |
| 4 | form-3 | Còn với câu nghi vấn, ta đưa trợ động từ lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. Ví dụ như sau: <en>Had she left?</en> Các em chỉ cần nhớ một điều: với tất cả các chủ ngữ, dù là số ít hay số nhiều, ta đều dùng: <en>had, not has or have.</en> |
| 5 | use-1 | Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ. Các em xem ví dụ sau: `<en>When I arrived, she had left.</en>` |
| 6 | use-1b | Nghĩa là khi tôi đến, cô ấy đã rời đi rồi. Như vậy, hành động cô ấy rời đi xảy ra trước, còn hành động tôi đến xảy ra sau. |
| 7 | use-2 | Thứ hai, diễn tả một hành động đã hoàn thành trước một thời điểm xác định trong quá khứ. Ví dụ: `<en>By twenty twenty, he had graduated from university.</en>` Có nghĩa là trước năm hai nghìn không trăm hai mươi, anh ấy đã tốt nghiệp đại học. |
| 8 | use-3 | Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. Ví dụ: `<en>She was tired because she had worked all day.</en>` Cô ấy mệt vì đã làm việc cả ngày. |
| 9 | signs-1 | Vậy làm thế nào để nhận biết thì quá khứ hoàn thành? Các em hãy ghi nhớ một số từ và cụm từ thường gặp như: `<en>before, after, by the time, until then, already, just, and never.</en>` |
| 10 | signs-2 | Đặc biệt, hãy chú ý cấu trúc `<en>by the time</en>` cộng với một mệnh đề ở thì quá khứ đơn. Khi đó, hành động xảy ra trước thường được chia ở thì quá khứ hoàn thành. Tuy nhiên, các em đừng chỉ nhìn vào từ khóa để xác định thì nhé! Hãy chú ý đến ngữ cảnh và thứ tự xảy ra của các hành động. |
| 11 | recap | Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. Đó là cấu trúc, cách dùng và dấu hiệu nhận biết. |
| 12 | cta | Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! Đừng quên theo dõi chị Mai để học thêm nhiều kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới! |

## Câu dễ bị đọc sai (phải nghe hoặc kiểm bằng Whisper tiếng Anh)
| id | Đoạn | Rủi ro | Cách sửa nếu sai |
|---|---|---|---|
| form-1, form-2, form-3 | `hét`, `hét nót`, `nót` | Nghe như tiếng Việt "hét" (la hét) quá rõ, hoặc thanh điệu lạ | Thử `hét` không dấu phẩy phía sau; nếu vẫn lạ, thử `hát`. Báo Claude nếu đổi, để sửa bảng `MAP` của phụ đề |
| form-1, form-2, form-3 | `vê ba`, `vê e đê` | Đọc dính thành "vê-ba-hoặc" | Thêm dấu phẩy: `vê ba, hoặc vê e đê` |
| use-1 | `<en>When I arrived, she had left.</en>` | `had left` cuối câu bị nuốt, hoặc đọc thành "has left" | Thử `<en>When I arrived, she had already left.</en>`; báo Claude (chữ trên vé phải đổi theo) |
| use-2 | `<en>By twenty twenty, he had graduated from university.</en>` | "twenty twenty" đọc kiểu số Việt, `had graduated` thành "has graduated" | Thử `<en>By the year twenty twenty, he had graduated from university.</en>` |
| use-2 | `hai nghìn không trăm hai mươi` | Ngắt nhịp lạ | Thử `năm hai không hai mươi` |
| use-3 | `<en>She was tired because she had worked all day.</en>` | Model "sửa" thành "she has worked" hoặc bỏ `had` | Giữ nguyên câu, chạy thêm ứng viên (`--candidates 3`) |
| signs-1 | `<en>before, after, by the time, until then, already, just, and never.</en>` | Danh sách dài, từ ngắn `just`, `then` dễ bị nuốt hoặc đọc sai | Tách thành hai cụm: `<en>before, after, by the time, until then,</en>` `<en>already, just, and never.</en>` |
| signs-2 | `<en>by the time</en>` giữa câu tiếng Việt | Cụm 3 từ ngắn, dễ bị đọc giọng Việt | Thử phiên âm `bai đờ tham` (báo Claude để thêm vào `MAP` phụ đề) |
