# Dựng anime đối kháng trên Colab

**Khảo sát ngày 22/12/2026 · Bản thử nội bộ chưa render**

Mình chọn **MiniMax H3 Ref2VA với H3 Anime LoRA** cho bài thử đầu tiên. Hai nhân vật đã có ảnh thiết kế riêng, nhưng chưa có hình vẽ chính xác ở điểm va chạm. H3 cho phép đưa cả hai thiết kế vào một đoạn. Thước đo đầu tiên là cú đánh có bị chặn đúng chỗ và có làm đối phương trượt chân hay không. Nếu hai bàn tay xuyên nhau, chuyển sang điều khiển tư thế thay vì tăng độ phân giải.

## Điều đáng học từ Reel bạn gửi

[Tập 04 — Brothers Reunited, @vivarium.ai](https://www.instagram.com/reel/DhNqTFnuaMN/) đăng ngày 21/12/2026. Instagram hiển thị khoảng 420 nghìn lượt thích lúc kiểm tra. Video công khai có 2.217 khung hình, 24 fps, dài 92,375 giây, khung hình 1916 × 1078. Đây là phim ngang gần 16:9. Mình xem chuỗi ảnh xuyên suốt phim và kiểm từng khung ở hai đoạn va chạm. Các mốc dưới đây được làm tròn, ngoại trừ số khung của chớp sáng. Chưa đánh giá âm thanh bằng tai.

Tác giả ghi [@trymelius](https://www.instagram.com/trymelius/). [Melius cung cấp nhiều model](https://www.melius.com/product/ai-video-generator), trong đó có Kling, Seedance và MiniMax. Chưa có bằng chứng xác định model của tập này. [Kling 4.5 Preview trên Melius](https://www.melius.com/blog/best-places-use-kling-4-5-preview) có thể tạo tối đa 45 giây mỗi lượt. Video hoàn chỉnh dài hơn giới hạn đó.

| Mốc | Điều nhìn thấy | Cách áp dụng với nhân vật gốc |
|---|---|---|
| 0–10 giây | Toàn cảnh hai người, cận mặt từng người, rồi chuyển sự chú ý vào vòng tay. | Giữ nhất quán bên trái và bên phải. Cho khán giả biết vật nào quyết định tình thế. |
| 10,5–16 giây | Vòng rơi. Người tóc trắng bắt trước khi chạm đất, nền đá nứt sau đó. | Tách vật rơi, tay đón, phản ứng của nền và gương mặt. |
| 19,5–28 giây | Nắm đấm tràn khung. Có 4 khung tương phản đen trắng, rồi nhân vật bay vào vách đá và bị bụi che khuất. | Dùng cận cảnh để thấy hướng ra đòn, toàn cảnh cho thấy quãng văng. |
| 34–46 giây | Bàn tay đưa ra ở hiện tại dẫn sang ký ức thời thơ ấu rồi quay lại. | Lặp lại một cử chỉ ở hai thời điểm để nối câu chuyện. |
| 53,5–58,7 giây | Hai người lao vào nhau, cận chân, góc qua vai và cú đấm đối đầu. | Dành một đoạn riêng cho quỹ đạo tiến gần. |
| 58,750–58,875 giây | Ba khung đen trắng liên tiếp ở chỉ số 1410–1412, đánh số từ 0. Màu trở lại khi hai nắm tay vẫn chạm nhau. | Đặt chớp hình ở hậu kỳ theo đúng lúc tay chạm. 3 khung ở 24 fps dài 0,125 giây. Đây là nhịp của đoạn mẫu, có thể giảm độ sáng và độ tương phản. |
| 59,2–68 giây | Góc từ trên cao, nền nứt tỏa tròn, trụ đá vỡ, tầng mây mở ra. Máy quay trở về hai tay vẫn chạm nhau, rồi cận bàn chân trượt. | Có thể quay riêng cảnh môi trường. Trở lại tư thế chạm ban đầu trước khi cho hai người tách ra. |
| 68–92,4 giây | Nhịp chậm lại. Vòng tay, ánh mắt, cử chỉ thân mật rồi toàn cảnh bãi đá. | Dành thời gian cho người xem hiểu sự thay đổi trong quan hệ giữa hai nhân vật. |

## Bài trên X đã đối chiếu

Số dưới đây là lượt xem **bài đăng** lúc mở X ngày 22/12/2026, không phải số người xem hết video. Mình chỉ lấy mẫu một số đoạn của mỗi video. Đây là lựa chọn có chủ đích từ [tuyển tập EvalCases](https://www.evalcases.com/collections/ai-anime-fights) và tìm kiếm theo tác giả. Không suy ra thị phần hay nguyên nhân duy nhất của xu hướng từ các bài này.

| Bài gốc | Lượt xem | Thông tin kiểm được |
|---|---:|---|
| [One Piece 1199 · Fotachu · 15/12](https://x.com/FotachuARGUY/status/2132541064301199803) | 4.280.307 | Tác giả ghi Kling 4.5 Preview trên Higgsfield, hai prompt, khoảng 20 phút. Video 1 phút 12 giây. Thời gian do tác giả tự báo. |
| [God Valley · Fotachu · 17/12](https://x.com/FotachuARGUY/status/2133273774715806138) | 1.262.573 | Cùng nền tảng và model. Bản đăng dài 3 phút 44 giây. Đầu phim dùng cận gương mặt và con mắt để tạo căng thẳng. |
| [Luffy và Naruto · UNKNWN · 18/12](https://x.com/404UNKNWN_/status/2133695362477264909) | 798.956 | Tác giả ghi Kling 4.5 Preview. Khoảng giây 5–6, tay hai bên chạm giữa khung. Giây 11 chuyển ra xa với đá vỡ và một người bị hất lên. |
| [Tổng hợp của Kling · 18/12](https://x.com/Kling_ai/status/2133886621477220521) | 352.552 | Video tổng hợp dài 61 giây. Khoảng giây 8–9, khối đen ở tiền cảnh phóng đại cảm giác tăng tốc. |
| [Trận đấu tại Shibuya · miso · 17/12](https://x.com/miso_bits/status/2133479018213016056) | ≈348.200 | Bài dẫn GPT-6.3 Astra và Kling 4.5, đồng thời ghi nguồn TikTok @fan_anime5776. Đây là bài chia sẻ lại. |
| [Kenpachi và Zoro · Diablo · 16/12](https://x.com/DiabloNemesis/status/2132937833904291983) | 281.847 | Tác giả ghi Kling 4.5 Preview. Khoảng giây 13–15, chạm kiếm trên không, tia lửa, rồi toàn cảnh cả hai trượt ra hai phía trước chuông chùa. |
| [Anya và Gojo · nachos2d · 30/11](https://x.com/NACHOS2D_/status/2127401464268263650) | 9.336 | X có nhãn Grok Imagine và tác giả cũng ghi Grok. Đây là một bản có thể khớp tên bạn nhớ. Chưa xác nhận đúng bản bạn đã xem. |

[Kling mở Preview cho thuê bao 14/12](https://www.ithome.com/1/041/808.htm), sau đó [công bố mở rộng ngày 16/12](https://www.youtube.com/watch?v=PsKCdnXH3zY). Các bài trên phù hợp với một đợt chia sẻ lớn trong tuần ra mắt. Bài Anya đã có trước mốc này.

## Chọn model theo thứ mình có thể cung cấp

| Đầu vào | Lựa chọn | Lý do và điểm cần kiểm |
|---|---|---|
| Hai ảnh nhân vật độc lập | [MiniMax H3 Ref2VA](https://docs.comfy.org/tutorials/video/minimax/minimax-h3) + [H3 Anime LoRA](https://huggingface.co/JOKER141/H3-ANIME-LORA) | Đưa cả hai ảnh vào cùng cảnh, thử riêng một LoRA giữ nét vẽ. Tác dụng là mục tiêu do tác giả mô tả. Chưa có thử nghiệm đối chiếu chất lượng tại máy. |
| Đã vẽ tư thế đầu, chạm, bật ra | [Index-AniSora V3.2](https://github.com/bilibili/Index-anisora/tree/main/anisoraV3.2) | Đặt ba ảnh tại các thời điểm xác định. Hữu ích khi động tác chạm sai. Bản gốc rất lớn. |
| Đã có clip chuyển động do mình dựng hoặc có quyền sử dụng | [SCAIL-2](https://github.com/zai-org/SCAIL-2/tree/wan-scail2) | Điều khiển nhân vật bằng chuyển động và mặt nạ tương ứng. Đáng thử khi liên tiếp có nhiều nhịp tấn công, né và phản công. |
| Một ảnh cận hoặc hai tư thế đầu cuối | [AnimeGen I2V](https://huggingface.co/aidealab/AnimeGen-I2V) | Thử cho biểu cảm, cử động tóc, đoạn hồi tưởng. Nhà phát triển ghi nhận giới hạn với tương tác phức tạp. [Một thử nghiệm nhỏ](https://note.com/sepiablue/n/nffc81609b7cd?hl=en) thấy bóng mờ khi quay nhanh. |

**Chi tiết quan trọng của AniSora.** [Bộ đọc prompt](https://github.com/bilibili/Index-anisora/blob/6cdce3a17548d7ff0f2e05978469f134da25e68e/anisoraV3.2/generate_txt_new.py#L408-L423) đọc mô tả trước đường dẫn, ngược thứ tự ghi trong README. [Mã đặt ảnh](https://github.com/bilibili/Index-anisora/blob/6cdce3a17548d7ff0f2e05978469f134da25e68e/anisoraV3.2/wan/image2video.py#L304-L319) làm tròn vị trí về bội số của 8. Với 81 khung ở 16 fps, ba mốc 0 / 0,5 / 1 tương ứng khung 0 / 40 / 80. Dòng minh họa sau cần có ba tranh riêng trước khi chạy.

```text
Two original adult rooftop rivals dash together. The guard stops the runner's fist. Dust spreads and they slide apart. aesthetic score: 5.5. motion score: 3.5. There is no text in the video.@@start.png,contact.png,recoil.png&&0,0.5,1
```

[Riêng thư mục V3.2 chính thức](https://huggingface.co/IndexTeam/Index-anisora/tree/main/V3.2) là khoảng 126,2 GB. [Cặp FP8 Kijai](https://huggingface.co/Kijai/WanVideo_comfy_fp8_scaled/tree/main/I2V/AniSora) khoảng 30 GB, chưa tính bộ mã hóa văn bản và VAE. Không thay trực tiếp hai tệp FP8 vào mã gốc rồi mặc định rằng chế độ ba ảnh sẽ hoạt động.

## Bài thử gốc trên mái ngói

Cô gái khăn đỏ chạy từ trái sang. Chàng trai đai xanh dùng lòng bàn tay chặn găng tay cô. Cả hai giữ tư thế trong khi vải còn chuyển động. Ngói và bụi bật ra sau va chạm, người đỡ trượt lùi đúng một viên ngói. Một viên tinh thể ở giữa làm mốc. Mẫu này dùng hai thiết kế có sẵn của dự án Mảnh nắng. Không có khung phim Instagram hoặc X trong gói.

1. Chạy thử **một cảnh**. H3 Ref2VA pruned BF16, Qwen3-VL INT8, hai VAE, H3 Anime 0,65, không Turbo, seed 12221241. Khung ngang 864 × 480, 124 khung ở 24 fps, khoảng 5,17 giây. 20 bước, res_multistep / simple. [Workflow ComfyUI tham khảo](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/video_minimax_h3_r2v.json).
2. Xem ba khung ngay trước, trong và sau lần tiếp xúc. Yêu cầu nhìn rõ ai đánh, ai chặn, hai tay dừng đúng chỗ, không đổi mặt hoặc tráo bên, chỉ một viên tinh thể. Kiểm vải và ngói phản ứng sau cú chạm. Ghi chi phí thật theo phiên.
3. Nếu giữ đúng nhân vật nhưng tiếp xúc sai, dùng thêm hình chỉ dẫn ngay lúc đỡ qua [H3 Add Guide](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/video_minimax_h3_multiframe_reference.json), hoặc thử AniSora khi đủ ba tranh. Nếu có động tác mẫu, thử SCAIL-2. Mỗi lần thử mới cần duyệt riêng. Không cài tự động chạy lại.
4. Chỉ sau khi động tác đạt mới căn chớp 2–3 khung theo va chạm, ghép cảnh ngói nứt, bụi và mây tách vòng, rồi trả về cận chân. Đây là kế hoạch hậu kỳ, chưa có trong bản sinh thử.

## Tệp và ngân sách

- `skyrelay-h3.ipynb` và `pilot-input.zip` là một cặp. Notebook dùng ComfyUI v0.40.0 trực tiếp trong Python. Chỉ chạy trong phiên Colab riêng đã duyệt. Không cần mở cổng, API sinh video hay giao diện web từ xa. Ô đầu khóa mặc định. Sau khi đã duyệt, chọn tệp ZIP con đúng tên khi ô đầu yêu cầu. Chưa tải lên Google Drive.
- `skyrelay-h3.comfy.json` là bản giao diện ComfyUI. Hai ảnh nằm trong thư mục `input` của ZIP con. `skyrelay-h3.api.json` dành cho bộ chạy Python, nằm trong ZIP con cùng với `weights.json`. Manifest liệt kê đúng năm tệp, phiên bản và SHA-256. LoRA được lưu với tên ASCII. Gói ngoài không chứa trọng số.
- Tải 73,34 GB trọng số cho phương án trên. Dung lượng này là dữ liệu trên đĩa, không phải VRAM đỉnh. Mục tiêu A100 80 GB High RAM và ít nhất 90 GB đĩa trống. Máy chính RTX 5070 12 GB đang có sẵn Wan 2.2 FP8. Không nên tải bộ H3 này vào ổ C hoặc D với dung lượng trống hiện tại.
- [Google Colab](https://research.google.com/colaboratory/faq.html) không đảm bảo loại GPU và thời gian dùng miễn phí. [Phiên trước](../../projects/skyrelay/colab-runs.json) ghi 13,1 CU/giờ cho A100. Nếu giữ đúng mức này, 30 phút là 6,55 CU. Đây là ví dụ tính phí, không phải dự báo thời gian sinh xong. Thời gian kết nối trước ô đầu, tải tệp và độ trễ ngắt phiên đều có thể làm thay đổi hóa đơn. Bộ đếm yêu cầu ngắt sau 30 phút từ ô đầu, có thể mất kết quả nếu trễ hoặc kernel bị ngắt. Phải kiểm trạng thái phiên khi kết thúc.
- Chỉ dùng cho thử nghiệm nội bộ. Xem [giấy phép MiniMax H3](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE) và điều khoản của các thành phần trước khi sử dụng thương mại. Không có đánh giá quyền thương mại trong gói này.

**Mức kiểm tra.** Kiểm SHA của gói đầu vào, tệp ảnh, cấu trúc của cả hai workflow và cú pháp mọi ô notebook. Đã chạy chế độ kiểm tra CPU của chương trình con bằng ComfyUI v0.40.0 với danh sách tên model mô phỏng. Cả 17 node thực thi qua kiểm tra, không nạp trọng số. Đọc phần đầu safetensors từ hai kho và so được 208 cặp ma trận LoRA khớp tên và chiều với Ref2VA đã chọn. Chưa xác minh toàn bộ tệp lớn, chạy GPU, đo thời gian, nghe audio hay đánh giá đầu ra. Các phép kiểm này không chứng minh đã đạt chất lượng mẫu.

**Nguồn công cụ.** [Agent-Reach](https://github.com/Panniantong/Agent-Reach) 1.6.3, commit aa2aaa6, đã cài qua uv từ mã nguồn. Đọc được bài công khai của Kling. Tìm kiếm Exa chạm giới hạn. Các bài X được mở trực tiếp trong trình duyệt, không nhập cookie hay đăng nhập tài khoản cho Agent-Reach.
