# Các skill hỗ trợ làm video trong `gen-video`

Bản nghiên cứu xu hướng TikTok · Claude Skills · Higgsfield cập nhật ngày **18/11/2026**: xem [`docs/NGHIEN-CUU-AI-VIDEO-2026.md`](NGHIEN-CUU-AI-VIDEO-2026.md).

| Skill | Khi dùng |
|---|---|
| `gen-video` | **Skill trung tâm của dự án**: biến ý tưởng / kịch bản / URL / video quay thô thành MP4 hoàn chỉnh bằng pipeline `vidgen` (`build`, `plan`, `hooks`, `edit`, `dissect`, dòng giáo dục Empire, 54+ template HTML tốc độ cao). |
| `higgsfield` | Điều phối **Higgsfield AI** (`api.higgsfield.ai`, MCP `https://mcp.higgsfield.ai/mcp`, `@higgsfield/cli`, Cinema Studio v4, Katana VFX, Soul V2/Soul ID, DoP, Seedance, Kling) và `fal.ai` theo quy trình Image-First → Image-to-Video → Code Typography. |
| `video` | Lập quy trình sản xuất video tổng quát, phân tích nhịp dựng video mẫu (`edit-anatomy`), quay demo web/app bằng Playwright, dựng product film bằng code hoặc AI avatar. |
| `image` | Chuẩn bị hình minh họa, keyframe Image-First, ảnh nền, ảnh bìa và tài nguyên hình ảnh cho video. |
| `social` | Chọn ý tưởng, hook 3 giây đầu, kịch bản ngắn và định dạng TikTok/Reels/Shorts. |
| `ad-creative` | Storyboard quảng cáo, Motion-Poster / Motion-Collage (`motion-video-ads.md`), UGC, vùng an toàn và phụ đề dọc. |
| `copywriting` | Soạn thông điệp, lời thoại văn nói tự nhiên và lời kêu gọi hành động. |
| `product-marketing` | Lưu bối cảnh sản phẩm, đối tượng và giọng thương hiệu để các skill dùng chung. |

## Vị trí và đồng bộ tự động

- Bản gốc trong dự án: `skills/<tên-skill>/` và `commands/`.
- Bản đồng bộ cho Codex: `.codex/skills/<tên-skill>/`.
- Bản đồng bộ cho Claude Code: `.claude/skills/<tên-skill>/` và `.claude/commands/`.
- Sau mỗi lần sửa file gốc trong `skills/` hoặc `commands/`, chạy:
  ```powershell
  .venv\Scripts\python tools/sync_skills.py
  ```
  để đồng bộ và kiểm tra đối chiếu mã băm SHA-256 trên toàn bộ các bản sao.

## Quy tắc Công cụ & Kiểm soát Chi phí

- Giữ renderer HTML hiện tại làm mặc định theo quy tắc `AGENTS.md` (đã tối ưu tốc độ tua frame đồng bộ + CDP screenshot + tái sử dụng `BrowserContext`).
- Mọi thao tác có thể tiêu hao credits hoặc phát sinh phí (Higgsfield, fal.ai, OpenAI, Gemini, FPT) **bắt buộc** chạy kiểm tra trước bằng `.venv\Scripts\python -m vidgen plan projects/<slug>/project.json` và nhận xác nhận rõ từ người dùng trước khi thực thi. Không tự ý gọi API trả phí để thử kết nối hoặc sinh biến thể.
