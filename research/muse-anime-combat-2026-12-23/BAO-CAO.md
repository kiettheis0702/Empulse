# Gen combat anime bằng Muse Video 2.0

Ngày 23/12/2026. Chưa gen clip nào và chưa tốn tiền. Mọi nhận xét về Muse dưới đây dựa trên tài liệu, bài so sánh và khung hình clip của người khác.

## 1. Kết luận

**Dùng Muse được, nhưng nó không phải model mạnh nhất cho cảnh đánh nhau anime.** Bốn trong 6 video X bạn gửi được chính tác giả ghi là Kling 4.5, thêm một video ghi Kling 4.5 qua bài đăng lại. Không tìm thấy video combat anime nổi bật nào ghi Muse.

- **Muse hơn ở:** giá rẻ, giữ mặt và quần áo nhân vật, hình rõ ai đánh ai, nhận tới 20 ảnh tham chiếu.
- **Muse kém ở:** chuỗi đòn nhanh, dày. Nó hay đánh kiểu lần lượt từng người, hoặc bỏ sót đòn.
- **Cách bù:** chia 10 giây thành khoảng 7 cảnh ngắn, mỗi cảnh một hành động, rồi dựng lại.
- **Nên làm:** thử 6 bản nháp, hết khoảng 2,16 USD. Đạt thì làm tiếp bằng Muse, không đạt thì chuyển sang Kling 4.5.

## 2. Muse Video 2.0 là gì

Của Meta, ra ngày 16/12/2026. Tên trong API là `muse-video-2.0`.

| Mục | Thông số |
|---|---|
| Độ dài | 4–30 giây mỗi lần. Meta khuyên khoảng 10 giây |
| Hình | Chỉ 720p, 24 fps. Có 16:9, 9:16, 1:1, 4:3, 3:4, 21:9 |
| Tiếng | Luôn kèm tiếng |
| Tham chiếu | Tới 20 ảnh, 5 video, 5 đoạn âm thanh. Gọi trong prompt bằng `@Image1`, `@Video1` |
| Nhiều cảnh | Có, ghi mốc giây cho từng cảnh. Tối đa khoảng 16 cảnh mỗi lần |
| Khóa ảnh đầu, ảnh cuối | Meta coi ảnh và mốc giây là gợi ý, không khớp tuyệt đối. fal có đường riêng nhận ảnh đầu |
| Seed | OpenRouter ghi không hỗ trợ, nên không gen lại y hệt được |

Nguồn: [tài liệu API của Meta](https://dev.meta.ai/docs/muse-video), [hướng dẫn prompt của Meta](https://dev.meta.ai/docs/skills/muse-video-2-guide.md), [OpenRouter](https://openrouter.ai/api/v1/videos/models).

## 3. Mua ở đâu

| Nơi | Giá mỗi giây | Clip 10 giây | Ghi chú |
|---|---:|---:|---|
| **[fal](https://fal.ai/muse-video-2)** | **0,04 USD** (giá gốc 0,08) | **0,40 USD** | Giảm 50% tới nửa đêm 1/1/2027 giờ Thái Bình Dương. Để chắc, dùng trước 15:00 ngày 1/1 giờ Việt Nam. Trả theo lượt, không cần gói tháng |
| [Meta API](https://dev.meta.ai/docs/pricing-rate-limits) | 0,08 USD | 0,80 USD | Cần thẻ. Việt Nam không nằm trong [danh sách bị chặn](https://dev.meta.ai/legal/geographic-use-policy) |
| [OpenRouter](https://openrouter.ai/meta/muse-video-2) | 0,08 USD | 0,80 USD | Chưa rõ có hiểu thẻ `@Image1` không |
| [Higgsfield](https://higgsfield.ai/pricing.md) | theo gói | – | Khuyến mãi 1 credit mỗi giây ghi là hết ngày 22/12. Chưa thấy giá mới |

**Chọn fal.** Trang chạy thử của fal không cần viết code. Nối dài một clip bị tính tiền cả phần cũ, nên với cảnh đánh nhau thì gen từng đoạn riêng rồi cắt nối sẽ rẻ hơn.

Chưa thử đăng ký hay trả tiền bằng thẻ Việt Nam. App Muse miễn phí chưa thấy dấu hiệu mở ở Việt Nam.

## 4. So với model khác

| Model | Dài nhất | Hình | Giá mỗi giây | Đánh nhau anime |
|---|---:|---|---:|---|
| **Kling 4.5 Preview** | 45 giây | Nháp 480p, bản cuối 1080p | [fal](https://fal.ai/models/kling/v4.5-preview/text-to-video): 0,066 nháp, 0,246 bản 1080p | Mạnh nhất: nhiều lực, máy quay động, khung mực. Có người thấy thân người dính vào nhau sau khoảng 20 giây |
| **Muse Video 2.0** | 30 giây | 720p | 0,04, sau khuyến mãi 0,08 | Rõ ràng, giữ nhân vật tốt, đánh hơi hiền |
| **HappyWan** (Alibaba) | 45 giây | Tới 1080p | [fal](https://fal.ai/models/alibaba/happy-wan/text-to-video): 0,05 ở 480p, 0,10 ở 720p, 0,20 ở 1080p; đang giảm 50% tới 14/1 | Theo đúng danh sách cảnh, nhận 50 ảnh, lực đòn yếu hơn |
| Seedance 2.5 / 2.6 | 30 giây | Tới 1080p / 4K | cao hơn hẳn | 2.5 xếp cuối trong hai bài thử đánh nhau 2D. 2.6 gần như chưa có bằng chứng |
| Kling 4.0 | 30 giây | Tới 4K | 0,157 ở 720p | Thua bản 4.5 |
| MiniMax H3 (kế hoạch cũ) | 15 giây | Tới 2K | Tự chạy được | Đòn yếu nếu không có LoRA |
| Grok Imagine 1.5 | 15 giây | 1080p | 0,08 | Không có bài thử đánh nhau nào đáng tin |

**Người dùng độc lập so trực tiếp Muse với Kling 4.5** (đọc lời thoại video, chưa xem hình):

- [Devanshu Goyal](https://www.youtube.com/watch?v=Z9bLr7P1ArM): Kling 8, Muse 7, HappyWan 6. Muse thắng hai cảnh đánh nhau rối nhất vì hình không vỡ. Kling thắng cảnh đỡ đòn liên tiếp, Muse bỏ sót đòn. Người này chọn Kling cho anime, Muse cho hành động khi cần rẻ.
- [Roy Tan](https://www.youtube.com/watch?v=0nRJCScBTHA): Muse rõ hơn, Kling nhiều năng lượng hơn. Chọn Kling cho anime.

**Bình chọn ẩn danh** mục Animation của [Higgsfield](https://higgsfield.ai/arena?board=video&task=t2v&case=animation), ngày 22/12: Kling 4.5 được 1188, Muse 1148, HappyWan 1007, Seedance 2.5 952. Hai khoảng sai số đầu còn chồng nhau. Higgsfield có bán các model này.

**Điều đáng ngại nhất:** chính Higgsfield viết rằng Muse "[struggled with action scenes](https://higgsfield.ai/blog/muse-2-0-on-higgsfield)… with faces and bodies drifting", tức là khó với cảnh hành động, mặt và người bị trôi.

## 5. Muse làm combat anime ra sao

Hai clip Muse mình đã soi khung hình:

**Một cú máy liền, 10 giây** ([@viva_artificial](https://x.com/viva_artificial/status/2133447238680776856), có công khai prompt). Giữ nhân vật rất tốt, nhưng góc máy đều đều và hai người thay phiên ra đòn. Đây là kiểu nên tránh.

![Muse, một cú máy](img/muse-mot-cu-may.jpg)

**Cắt nhiều cảnh, 30 giây** ([@Leviwoyun](https://x.com/Leviwoyun/status/2133490634736513199), không công khai prompt). Gần mẫu của bạn hơn hẳn: nắm đấm lao vào ống kính, đoạn đen trắng, cận mắt rồi rất xa. Tác giả vẫn nói độ phong cách chưa bằng Kling, và khuyên vẽ ảnh đầu thật đẹp để định phong cách.

![Muse, nhiều cảnh](img/muse-nhieu-canh.jpg)

**Để so, mẫu Kling 4.5** (Luffy vs Naruto):

![Mẫu Kling 4.5](img/mau-kling-45.jpg)

## 6. Vì sao video mẫu đã mắt

Đo từ file video công khai, số cảnh đếm bằng mắt, sai số khoảng 10%.

| Video | Dài | Số cảnh | Trung bình mỗi cảnh | Lần chớp khung mực |
|---|---:|---:|---:|---:|
| Luffy vs Naruto | 45 giây | ~43 | ~1,05 giây | 10 |
| Kenpachi vs Zoro | 40 giây | ~24 | ~1,7 giây | 2 |
| Gojo vs Jin-Woo | 45 giây | ~19 | ~2,4 giây | 1 |
| One Piece 1199 | 73 giây | ~29 | ~2,5 giây | 4 |
| Anya vs Gojo | 15 giây | 6 | ~2,5 giây | 0 |
| God Valley | 224 giây | ~77 | ~2,9 giây | 3–4 |

Công thức lặp lại ở các video đánh hay nhất:

1. Mở phim khi đòn đang bay, không đứng thủ thế.
2. Đòn ở cỡ trung, rồi cận sát bàn chân hoặc con mắt.
3. Trước cú lớn, tiếng gần như tắt khoảng 0,7 giây.
4. Chớp 3–8 khung mực, mỗi khung một hình khác. Tiếng nổ rơi đúng khung đầu.
5. Trở lại màu, hai người còn chạm nhau.
6. Cắt ra rất xa, người bé xíu, đất đá vỡ sau.
7. Nền tối, mỗi người một màu sáng riêng.

Khi khóa vũ khí hoặc nắm đấm thì giữ khoảng 2 giây. Khi trúng thân người thì phải bật ra trong khoảng 0,4 giây. [EvoLink](https://evolink.ai/blog/astra-6-3-kling-4-5-anime-short) đã thử giữ lâu hơn và mất hết tốc độ.

**Không ai trong 6 tác giả công khai đủ prompt hay chi phí.** Các câu như "hai prompt, 20 phút" là lời tự kể.

## 7. Cách viết prompt cho Muse

1. **Mỗi ảnh một việc.** "@Image1 là bảng nhân vật Tép, chỉ dùng cho mặt, tóc, quần áo."
2. **Cố định bên.** Tép luôn bên trái, Bệ luôn bên phải.
3. **Mỗi cảnh 0,7–2,5 giây, một hành động, cả hai cùng cử động.**
4. **Viết đòn kèm hậu quả trong cùng câu.** "Đế ủng đập vào cẳng tay, khuỷu gập lại, chân ông đã trượt lùi."
5. **Ghi rõ tốc độ thật hoặc nhanh hơn**, vào cảnh giữa động tác, cắt ở đỉnh.
6. **Tả điều muốn thấy.** Meta cảnh báo nhắc tên thứ không muốn có thể làm nó hiện ra.
7. **Nêu tên đồ vật đang cầm và vết hư hại ở mỗi cảnh.** Muse hay làm mất đồ và xóa vết hỏng sau khi cắt cảnh.
8. **Tránh chữ kéo về 3D:** `cinematic lighting`, `polished`, `CGI`, `render`. Lời khuyên này đến từ người dùng Kling.
9. **Đính lại bảng nhân vật ở mọi đoạn.**
10. **Khung mực và tiếng va chạm chính làm ở khâu dựng** để rơi đúng khung hình. Muse tự vẽ được khung đen trắng, nhưng có người ghi nhận tiếng lệch hình.

**Nhân vật nổi tiếng:** [Meta ghi](https://dev.meta.ai/docs/muse-video) nhân vật biểu tượng của hãng phim lớn bị chặn, kể cả khi đưa ảnh. Vài clip Goku, Luffy vẫn lọt, và cùng một prompt có thể qua lần này, trượt lần sau. Nhân vật tự thiết kế ít rủi ro bị chặn hơn, nên hai prompt thử dùng Tép và Bệ. Chưa thấy ai báo bị chặn vì cảnh đánh nhau.

## 8. Bài thử đầu tiên

Chạy ở [fal, Reference to Video](https://fal.ai/models/meta/muse-video-2/reference-to-video), tỉ lệ 16:9, mỗi prompt 3 lần.

| Bài | Ảnh, đúng thứ tự | Dài | Tiền 3 lần |
|---|---|---:|---:|
| [Bài 1: đêm, 7 cảnh](prompts/test-1-dem-7-canh.txt) | [bảng Tép](../anime-fight-2026-12-22/combat/sheet-1.png), [bảng Bệ](../anime-fight-2026-12-22/combat/sheet-2.png) | 10 giây | 1,20 USD |
| [Bài 2: theo ảnh cú chạm, 4 cảnh](prompts/test-2-ghim-cu-cham.txt) | bảng Tép, bảng Bệ, [ảnh cú chạm](../anime-fight-2026-12-22/combat/s1-contact.png) | 8 giây | 0,96 USD |

Tổng **2,16 USD**, hoặc 4,32 USD sau khuyến mãi. Bài 1 thử nhịp cắt nhanh và nền tối giống mẫu. Bài 2 thử xem đưa sẵn ảnh cú chạm có làm đòn rõ hơn không.

**Một clip đạt khi đủ 5 điều:**

1. Có ít nhất 3 đòn chạm thật, đọc được ai đánh ai.
2. Không có đoạn chậm hoặc đứng tạo dáng ngoài ý muốn.
3. Tép và Bệ không đổi mặt, không đổi bên.
4. Tay chân không dính vào nhau lúc chạm.
5. Vẫn là nét vẽ 2D.

| Kết quả | Làm gì |
|---|---|
| Từ 1 trong 6 clip đạt | Đi tiếp với Muse |
| Hỏng nhẹ 1–2 điều | Sửa prompt một vòng, thêm 3 clip |
| Đánh yếu hoặc lần lượt ở cả 6 | Chuyển sang Kling 4.5. Nháp 10 giây giá 0,66 USD |
| Hình phẳng, thiếu chất | Vẽ một ảnh mở đầu cảnh đêm thật đẹp, thêm làm `@Image3` ở Bài 1 |

## 9. Lên video 30 giây

Ba đoạn 10 giây, mỗi đoạn gen 4 bản, chọn đoạn hay nhất rồi cắt nối:

| Đoạn | Nội dung |
|---|---|
| 0–10 giây | Mở giữa đòn, trao đổi nhanh, cú lớn 1, giữ thế khóa, máy kéo lên cao |
| 10–20 giây | Đợt lao thứ hai, cú lớn 2 trên không, văng ra rất xa, lật ngược thế trận |
| 20–30 giây | Cận chân, cận mắt, im lặng, cú lớn 3 mạnh nhất, toàn cảnh đổ vỡ, đối mặt |

| Cách | Tiền gen ước tính cho 30 giây |
|---|---:|
| Muse, 12 bản nháp × 10 giây | 4,80 USD, sau khuyến mãi 9,60 USD |
| Kling 4.5, 4 nháp × 30 giây rồi lên 1080p một bản | khoảng 15,30 USD |

Số bản nháp là giả định. Không có nguồn nào công bố tỷ lệ clip đạt.

**Dựng:** cắt khung thừa, thêm khung mực, tiếng va chạm, rung máy bằng `edit_studio`, rồi phóng nét 720p lên 1080p trên RTX 5070. Clip Wan hôm qua cho thấy khâu này làm đòn có lực hơn rõ.

## 10. Chưa chắc

- Muse có giữ được cảnh ngắn 0,7 giây không. Nếu không, gen cảnh 2–3 giây rồi cắt bớt.
- Tài khoản và thẻ Việt Nam trên fal.
- Reddit chặn công cụ tìm kiếm, nên thiếu ý kiến người dùng ở đó.
- Các bài so sánh phần lớn chỉ gen một lần mỗi prompt.

Ghi chép và nguồn đầy đủ: [Muse](notes/muse.md), [model khác](notes/rivals.md), [prompt](notes/prompting.md), [video mẫu](notes/references.md). Giá fal trong `notes/muse.md` là giá gốc. Mức giảm 50% được kiểm sau đó, trực tiếp trên trang fal.
