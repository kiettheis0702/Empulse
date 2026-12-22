# Benchmark production — 08/09/2026

Cả 9 template đại diện đạt mục tiêu ≥8/10 trong lượt chấm bằng `gemini-3-flash-preview`. Các kết quả dưới đây là điểm thiết kế do model chấm, không phải chứng nhận khách quan và không suy rộng thành điểm của 45 template.

| Template | Điểm / 10 | Nhận xét gốc |
|---|---:|---|
| `news/light` | 8 | [Báo cáo](news-light.md) |
| `realestate/architecture` | 9 | [Báo cáo](realestate-architecture.md) |
| `tech/dark` | 8.5 | [Báo cáo](tech-dark.md) |
| `entertainment/premiere` | 9 | [Báo cáo](entertainment-premiere.md) |
| `travel/postcard` | 8.5 | [Báo cáo](travel-postcard.md) |
| `whiteboard/hand` | 8.5 | [Báo cáo](whiteboard-hand.md) |
| `cinematic/quote` | 8.5 | [Báo cáo](cinematic-quote.md) |
| `finance/stock-dark` | 8.5 | [Báo cáo](finance-stock-dark.md) |
| `story/spatial-flow` | 8.5 | [Báo cáo](story-spatial-flow.md) |

MP4 render đầy đủ 1080×1920 / 30 fps; cả reference và candidate được nén cùng cách thành proxy 540 px / 12 fps khi gửi chấm. Giám khảo được yêu cầu chỉ chấm hình. Điểm có biến động giữa lần gọi; proxy không đủ đánh giá từng frame 30 fps.

[Manifest](manifest.json) lưu phiên bản nguồn, project thực tế, mã băm MP4/reference/proxy và model. Script `projects/production-qa/rejudge_saved.py` từ chối chấm nếu file nguồn hoặc video thay đổi. Video gốc và footage tham chiếu chỉ lưu local, không nằm trong commit này.

Baseline phiên trước không ghi model và fingerprint đầy đủ, được giữ tại `output/bench/legacy-round1/` trên máy. Không diễn giải chênh điểm so baseline thành phép đo định lượng chính xác. Kịch bản quy hoạch dùng trong bench là dữ liệu giả định kiểm bố cục, không phát hành như tin thật. Bộ sản phẩm có nội dung riêng nằm ở [production v2](https://github.com/kiettheis0702/gen-video/blob/5572fbdaadc89c37100b4ce5a0b8a7dee7c70bf8/output/final/production-v2/README.md).
