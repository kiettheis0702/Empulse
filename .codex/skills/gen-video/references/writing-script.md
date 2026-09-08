# Viết kịch bản cho video ngắn có giọng đọc

## Cấu trúc 4–7 cảnh (45–90 giây), mỗi cảnh là một "trang" 2–3 câu

1. **Hook (3–6 giây)**: câu hỏi, con số gây sốc, hoặc mâu thuẫn. Không chào hỏi dài dòng.
2. **Bối cảnh / vấn đề (1–2 cảnh)**: `points` hoặc `image`.
3. **Điểm nhấn số liệu (1 cảnh `stat`)**: một con số duy nhất, dễ nhớ.
4. **Ý chính / giải pháp (1–2 cảnh `points`)**: tối đa 4 mục, mỗi mục ≤ 9 từ.
5. **Trích dẫn hoặc kết luận (1 cảnh `quote`)**: ≤ 20 từ.
6. **Outro (3–5 giây)**: tên kênh + CTA.

Nhịp: giọng đọc khoảng 3.5 từ/giây. **Mỗi cảnh 20–45 từ, 2–3 câu (8–18 giây)**: câu 1 nêu ý, câu 2 dẫn giải, câu 3 số liệu/kết.
Template hiện dần từng khối theo từng câu (tiêu đề → lede → ảnh/thẻ), nên cảnh 1 câu sẽ nghèo hình; cảnh > 18 giây thì tách.
Video Trạm AI thường chỉ 4–6 trang cho 60 giây.

## Narration (lời đọc)

- Văn nói, chủ động, câu **trôi chảy 12–25 từ** nối bằng "và", "nhưng", "nên", dấu phẩy; tránh nhiều câu cụt 4–6 từ liên tiếp
  (giọng máy ngắt đều ở mỗi dấu chấm nên câu ngắn nghe vụn; video Trạm AI dùng câu dài, nhịp kể chuyện). Tránh liệt kê dài trong một câu.
- Viết số để máy đọc đúng: "ba trăm mét", "hai mươi phần trăm", "năm 2024" (số năm đọc được).
  Viết tắt phải phổ biến (AI, GDP, TP.HCM); tên nước ngoài giữ nguyên, máy đọc khá ổn.
- Dấu câu quyết định ngắt nghỉ: dấu chấm = nghỉ dài, dấu phẩy = nghỉ ngắn. Dấu hai chấm và chấm hỏi dùng được.
- Từ tiếng Anh: giọng Edge đọc sượng các từ như prompt, loop, engineering. Trong `narration` hãy hạn chế (dùng từ Việt: "câu lệnh", "vòng lặp"),
  giữ thuật ngữ trong `title`/`points` trên màn hình; hoặc viết phiên âm để đọc ("prom-pt" → "prompt", "lúp"). Kịch bản nhiều tiếng Anh
  (công nghệ, tài chính) và có `GEMINI_API_KEY`: có thể thử `voice.provider = "gemini"` (Charon/Aoede), nghe lại tên riêng và thuật ngữ để chọn giọng.
- Không nhắc "như hình trên" hay "xem bên dưới"; lời đọc phải tự đứng được.

## Chữ trên màn hình

- `title` là ý chính rút gọn, không phải chép lại narration. Hook ≤ 8 từ, cảnh khác ≤ 6 từ.
- `points` là các cụm danh từ/động từ ngắn, song song về ngữ pháp.
- `emphasis`: chọn cụm từ then chốt xuất hiện y hệt trong narration hoặc title (so khớp theo từ,
  không phân biệt hoa thường và dấu câu). 1–3 cụm mỗi cảnh.
- `value` của `stat` bắt đầu bằng số để có hiệu ứng đếm: "20 lần", "300 m", "45%", "1,5 tỷ".

## Nội dung từ bài báo

- Giữ đúng số liệu, tên riêng, mốc thời gian của bài. Không thêm dữ liệu ngoài bài.
- Điền `brand.source` = tên báo; ảnh trong bài → `image.url` + `credit` "Ảnh: <tên báo>".
- Chuyển văn viết sang văn nói: bỏ "theo đó", "được biết", rút gọn câu ghép.

## Chọn giọng

- Mặc định (`auto`): Gemini `Aoede` (nữ) khi có key. Có thể chọn `"voice": {"provider": "gemini", "name": "Charon"}`
  (hoặc `Orus`, `Puck`) nếu cần giọng nam cho công nghệ, tài chính, thể thao, whiteboard, xe.
  Không có key Gemini: Edge `hoaimy`/`namminh`. Đây là lựa chọn phong cách, chưa xác minh là cùng giọng trong video Trạm AI.
- Nếu bản thử đọc nhanh hoặc thiếu nhấn nhá, có thể thêm `style`: "Đọc thong thả, ấm, nhấn nhá từ khoá", rồi nghe lại để đánh giá.
- Giọng Gemini không nhận `rate`/`pitch`; muốn đổi nhịp thì viết câu dài/ngắn hoặc thêm `style` ("đọc chậm, trầm").
- Với **Edge**, có thể bắt đầu bằng rate: tin tức +3% đến +6%, giải thích/công nghệ +0% đến +3%, nội dung chậm −3% đến −5%; nghe thử rồi chỉnh.
  OpenAI đổi `rate` sang hệ số `speed`; FPT đổi thành mức −3…3 nên thay đổi vài phần trăm có thể vẫn cùng mức. Chỉ Edge dùng `pitch`.
- Giọng được đọc liền mạch cả kịch bản (mặc định) nên hãy viết các cảnh nối nhau như một bài đọc: câu cuối cảnh trước dẫn sang cảnh sau,
  dùng dấu chấm hết câu ở cuối mỗi cảnh, tránh viết hoa toàn bộ hoặc ký hiệu lạ (máy sẽ đánh vần).
- Khi xem bản dựng, lấy giọng thực tế từ `scenes[].tts` trong `work/<slug>/build.json`; có thể đã chuyển sang Edge sau lỗi dịch vụ.
  `model=null` ở audio cache cũ nghĩa là chưa biết model. Căn phụ đề Gemini không có Whisper vẫn là ước lượng từ dấu câu/khoảng nghỉ,
  không coi nhận xét của model chấm video hoặc con số sai số trung bình là bằng chứng mọi từ đều đúng mốc.
