# Bộ video sản xuất v2

Mở `index.html` bằng trình duyệt để xem bốn video. Bấm **Phát có tiếng** để bật âm thanh và phát video; các video khác sẽ tạm dừng. Bộ tệp không dùng CDN, không tự phát và không cần mạng để xem.

| Video | Thời lượng | Giọng thực tế |
|---|---:|---|
| Vì sao tàu thép vẫn nổi? | 55.4 giây | Aoede |
| SSD và HDD: cùng lưu dữ liệu, khác cách làm | 53.1 giây | Charon |
| Suez: lối tắt giữa hai biển | 52.1 giây | Charon |
| Một chút chậm giữa ngày dài | 72.9 giây | Aoede |

## Tệp đi kèm

Mỗi video có MP4 gốc, phụ đề SRT, MP3 chứa bản phối lời đọc + nhạc/hiệu ứng, và poster JPG trích từ chính MP4. MP4 giữ nguyên từng byte so với bản đã kiểm tra. Phụ đề đã hiển thị trong hình; SRT riêng dùng để biên tập hoặc nhập vào ứng dụng khác.

`QA.json` ghi codec, thời lượng, mức âm đo từ video, giọng/model thực tế theo báo cáo build và SHA-256 từng tệp. Model không có trong cache được ghi **chưa ghi nhận**; không suy từ model yêu cầu. Mốc từ của giọng Gemini ở bộ này dùng ước lượng khoảng nghỉ.

## Tái tạo từ dự án gen-video

Chạy trong thư mục gốc repository, với môi trường Python `.venv`, Chrome/Edge và FFmpeg đã cài. Bản voice Gemini cần cấu hình API phù hợp nếu cache không còn; không cần API để xem bộ tệp đã xuất.

```powershell
.venv\Scripts\python -m vidgen build "projects/max-khoa-hoc-tau-thep/production-v2.json"
.venv\Scripts\python -m vidgen build "projects/max-cong-nghe-ssd-hdd/production-v2.json"
.venv\Scripts\python -m vidgen build "projects/max-dia-ly-suez/production-v2.json"
.venv\Scripts\python -m vidgen build "projects/max-cinematic-song-cham/production-v2.json"
```

Sau khi build, chạy kiểm chứng toàn bộ bốn video để cập nhật `work/production-qa/release/verification.json` cho đúng các MP4 mới, rồi đóng gói:

```powershell
.venv\Scripts\python -X utf8 projects/production-qa/verify_release.py
.venv\Scripts\python -X utf8 projects/production-qa/package_release.py
```

Script đóng gói đối chiếu SHA-256 với báo cáo kiểm chứng, sao chép MP4/SRT, trích MP3/poster, tạo trang xem và tài liệu. Script không xóa các bản phát hành cũ trong `output/final/`. Việc tạo lại TTS có thể cho thời gian/giọng khác nếu dịch vụ hoặc model thay đổi.

Chỉ kiểm tra trang xem, nút phát/tải và hash của bộ đã đóng gói (không copy hay encode lại):

```powershell
.venv\Scripts\python -X utf8 projects/production-qa/package_release.py --qa-only
```

Để các nút tải hoạt động đầy đủ trong Chrome, nên mở bộ tệp bằng máy chủ cục bộ. Mở terminal tại thư mục bộ tệp và chạy:

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Mở `http://127.0.0.1:8768/`. Nguồn nội dung và xuất xứ hình/nhạc được ghi trong `SOURCES.md`.
