# ViVoice Studio

Bản tĩnh trong [dist](dist/index.html) dùng chung nguồn với FastAPI. Từ gốc kho chạy `python -m voice_studio studio --port 7866` sau khi tích hợp backend rồi mở <http://127.0.0.1:7866/studio/>. Không cần npm để dùng bản có sẵn.

Để phát triển, dùng Node 24 trong thư mục này. Chạy `npm ci`, sau đó `npm run dev` và mở đường dẫn `/studio/` mà Vite in ra. Vite chuyển tiếp `/v1` và `/bank` tới cổng 7866 trên 127.0.0.1.

- `npm test` chạy Vitest với một worker.
- `npm run build` kiểm TypeScript và tạo lại dist. Commit cả dist sau khi sửa.
- `npm run e2e` chạy Playwright với một worker trên bản build, giả lập API và WAV. Cần Chromium của Playwright hoặc đặt `PW_EXECUTABLE` trỏ đến tệp thực thi. Ảnh nằm trong thư mục tạm hệ thống với tiền tố `viv-w7-`. Kiểm 125% dùng kích thước khung nhìn CSS tương đương.

Giao diện chuyển thể từ Voicebox v0.7.3, MIT. Xem [nguồn và giấy phép](THIRD_PARTY.md).
