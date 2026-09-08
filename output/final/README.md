# Bộ mẫu chuẩn (final) — nghe thử

Cùng một kịch bản 7 cảnh (quy hoạch ven sông Hàn), dựng bằng 3 template với cấu hình mặc định hiện tại
(đọc liền cả bài, nén nghỉ 0,7 s, mastering giọng, nhạc nền 0,32 có ducking, cảnh hiện dần theo câu).

| File | Template | Giọng |
|---|---|---|
| final-news-light.mp4 | news/light (thời sự sáng) | Gemini Aoede (nữ) — giọng video Trạm AI |
| final-tech-dark.mp4 | tech/dark (công nghệ tối) | Gemini Charon (nam) — Trạm AI dùng giọng nam cho công nghệ |
| final-wb-hand.mp4 | whiteboard/hand (vẽ tay) | Gemini Charon (nam) |

`voices/`: cùng đoạn giọng đọc tách riêng để so sánh: `gemini-aoede-nu.mp3`, `gemini-charon-nam.mp3`,
`edge-hoaimy-du-phong.mp3` (giọng Edge miễn phí dùng khi hết hạn mức Gemini).

Tạo lại: `python -m vidgen build projects/showcase-story/final-news-light.json` (và các file cùng thư mục).
