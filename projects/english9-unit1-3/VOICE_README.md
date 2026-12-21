# Giọng đọc OpenAI cho Tiếng Anh 9 Unit 1–3

Đã chuẩn bị script tạo WAV bằng `gpt-realtime-2.1-mini`, giọng `marin`, tốc độ 1.03. Hướng dẫn giọng: giáo viên vui vẻ, ấm áp, rõ dấu tiếng Việt, đọc ví dụ tiếng Anh tự nhiên; đọc nguyên văn, không thêm lời. Realtime chỉ là cách kết nối API để lấy file âm thanh. Không dùng micro hay hội thoại trực tiếp.

**Cập nhật sau khi người dùng duyệt ngày 03/11/2026:** đã tạo đúng 1 mẫu Marin và ghép MP4 22,105 giây. Chi phí tính theo usage khoảng $0.0097214. Không retry, chưa tạo full plan. Transcript thiếu một chữ “để” ở câu mở đầu phần giải thích, nên giữ làm mẫu nghe thử; xem `AUDITION_QA.md`. Phần hướng dẫn chạy bên dưới được giữ làm tài liệu, không chạy lại lệnh mẫu cũ vì SHA này đã được sử dụng.

## 1. Nhập API key trên máy

API key đã được người dùng cấu hình và script đã đọc được. Kiểm tra model miễn phí trả HTTP 200; generation mẫu cũng đã hoàn tất. Không gửi key vào chat. Khi cần cấu hình lại, chạy lệnh này trong PowerShell rồi dán key vào ô nhập ẩn:

```powershell
& "C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe" "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/configure_openai_key.py"
```

Công cụ lưu vào biến môi trường **của tài khoản Windows** (`HKCU/Environment`), không ghi vào repo và không gọi API. Đây là cách lưu key hiện có của dự án; người dùng/tác vụ chạy dưới cùng tài khoản Windows có thể đọc biến này. Script đọc được key ngay, không cần khởi động lại Codex. Việc nhập key không đồng nghĩa duyệt sử dụng API có phí.

Kiểm tra trạng thái miễn phí:

```powershell
& "C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe" "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/openai_voice.py" status
```

## 2. Nội dung đã chuẩn bị

| Bản | Nội dung | Request tạo giọng | Thời lượng dự kiến | Ước tính USD | Dự phòng theo giới hạn token |
|---|---|---:|---:|---:|---:|
| `voice/sample/plan.json` | Mở đầu + ví dụ “what to do” | 1 | 28–38 giây | khoảng $0.014–0.018 | $0.042200 |
| `voice/full/plan.json` | Đủ 28 cảnh, chia 6 đoạn theo chủ đề | 6, tuần tự | khoảng 5 phút 25 giây | khoảng $0.153 ở thời lượng dự kiến | $0.500729 |

Các file `script.txt` đi kèm chứa đúng lời đọc lấy từ `story.json`. Full plan bao phủ đủ 28 cảnh đúng thứ tự. Thời lượng thật sẽ lấy từ WAV; chưa căn karaoke hoặc ráp MP4 bằng thời lượng ước tính.

Giá đã kiểm tra ngày 03/11/2026: text input $0.60/triệu token, text output $2.40/triệu, audio output $20/triệu. Audio đầu ra khoảng 20 token/giây, tương đương $0.024/phút riêng phần audio. Ước tính có thêm text và phần dư; không phải báo giá cố định. Nguồn: [model và giá](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini), [cách tính token audio](https://developers.openai.com/api/docs/guides/voice-latency-cost).

Ngân sách cục bộ và `max_output_tokens` giúp giới hạn lần chạy; API không có tham số chặn cứng số USD cho request này. Số tiền trong receipt được tính từ usage theo giá đã lưu, không phải hóa đơn cuối của OpenAI. Nếu kết nối đứt trước usage, chi phí request đó có thể chưa biết.

Chuẩn bị lại miễn phí khi sửa nội dung:

```powershell
& "C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe" "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/openai_voice.py" prepare --scope sample
& "C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe" "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/openai_voice.py" prepare --scope full
```

## 3. Chạy có phí sau khi duyệt riêng lần chạy

Đề xuất nghe **1 mẫu trước**, ngân sách dự phòng $0.05. Chỉ sau khi người dùng duyệt rõ mẫu này mới chạy lệnh sau; không chạy chỉ vì key đã được lưu:

```powershell
& "C:/Users/ADMIN/Documents/ChatGPT/gen-video/.venv/Scripts/python.exe" "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/openai_voice.py" run --plan "C:/Users/ADMIN/Documents/ChatGPT/gen-video/projects/english9-unit1-3/voice/sample/plan.json" --approve-plan-sha256 0391750b081eb4b15f0ae70b3637accd1bd42349fd8aede2d31716db143003de --max-cost-usd 0.05
```

Lệnh gắn với đúng nội dung/config đã chuẩn bị. Đổi nội dung hoặc thông số sẽ đổi SHA và cần xét lại phạm vi duyệt. Duyệt mẫu không duyệt full plan. Không tự chạy lại, đổi model hay giọng khi gặp lỗi.

## 4. File kết quả và xử lý gián đoạn

Kết quả nằm dưới `C:/Users/ADMIN/Documents/ChatGPT/gen-video/work/english9-openai-voice/<SHA>/`:

- `approved-plan.json`, `manifest.json`: cấu hình đã chạy, ngân sách và trạng thái.
- Mỗi đoạn: `receipt.json` lưu session ID, response ID ngay khi nhận, usage và trạng thái; `transcript.txt`; `audio.wav` PCM16 mono 24 kHz nếu đủ điều kiện.
- `narration.wav`: ghép các đoạn thành công. Mỗi đoạn vẫn giữ file riêng để căn hình sau đó.
- Khi lỗi: giữ PCM/WAV một phần nếu đã nhận được âm thanh. Không đánh dấu là file hoàn chỉnh.

Script phát hiện đoạn thiếu, âm thanh rỗng/im lặng, transcript khác lời gốc, usage thiếu, cấu hình khác hoặc timeout và dừng. Khi socket còn mở, script thử gửi hủy response trước khi đóng. Không coi gửi hủy là bằng chứng không bị tính phí.

Mỗi SHA chỉ được bắt đầu một lần trong thư mục kết quả cố định. Không xóa thư mục để vượt khóa chạy lại. Khi mất mạng, xem receipt và tài khoản OpenAI trước; API Realtime không được giả định có khả năng tải lại WAV theo response ID. Muốn tạo lại cần duyệt mới, chuẩn bị phương án phục hồi riêng, không có lệnh retry tự động ở script này.

Transcript là văn bản API trả về, không phải kết quả nghe kiểm chứng độc lập. Sau khi có mẫu thật vẫn phải nghe dấu tiếng Việt, nhịp, phát âm tiếng Anh và tính nguyên văn. Chưa gọi Whisper hoặc dịch vụ căn lời trả phí.

## 5. Kiểm tra đã chạy

`test_openai_voice.py` kiểm tra bằng WebSocket thật trên `127.0.0.1`, âm thanh sin tổng hợp và key giả. Không kết nối OpenAI. Đã kiểm tra luồng mẫu, đủ 6 đoạn, ghép WAV, lưu ID trước khi hoàn tất, ngân sách/hash/key, chạy lặp, 10 kiểu lỗi và ngắt mạng. Xem `VOICE_QA.md` cho giới hạn kiểm chứng.

Dependency `websockets==17.4` đã cài trong `.venv`, ghi tại `requirements-voice.txt`. Không thay provider mặc định hoặc pipeline `vidgen build`. `prepare_voice.py` cũ nay chuyển sang chuẩn bị mẫu mới; hai file JSON `voice-sample-*` cũ chỉ là lịch sử chưa chạy và không được script mới đọc.
