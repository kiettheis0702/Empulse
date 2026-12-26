# Audit và kế hoạch gen anime đối kháng bằng H3

> **Đã có kế hoạch mới:** [KE-HOACH-COMBAT.md](KE-HOACH-COMBAT.md) thay cho Bước 1–5 ở mục 5. Mục 2 (GPU, trọng số) và mục 3 (lỗi notebook) vẫn dùng.

Ngày 22/12/2026. Trả lời cho [BAO-CAO-CLAUDE-AUDIT.md](BAO-CAO-CLAUDE-AUDIT.md). Gói gốc giữ nguyên, chưa chạy GPU, chưa tốn CU.

## 1. Kết luận

**Vẫn dùng MiniMax H3 Ref2VA, nhưng đổi ba thứ trước khi chạy:**

1. **A100 40 GB thay cho 80 GB.** Bản 80 GB chỉ cần vì báo cáo chọn trọng số BF16. Bản INT8 chính thức nhỏ bằng nửa và là mặc định trong workflow mẫu của ComfyUI.
2. **Vẽ trước khung chạm tay (0 CU)** rồi ghim vào đúng thời điểm, thay vì để model tự đoán từ hai ảnh rời.
3. **Một phiên chạy 8 clip** thay cho một phiên một clip. Phần tốn nhất là tải và nạp model, nên nạp một lần rồi chạy nhiều.

| Câu hỏi trong báo cáo | Trả lời |
|---|---|
| Đủ bằng chứng chọn model chưa? | Đủ để thử H3. Chưa đủ để nói H3 làm tốt cú chạm tay, vì chưa ai đo. |
| Sẵn sàng cấp A100 chưa? | Chưa với notebook hiện tại. Sẵn sàng sau khi xong Bước 1 và Bước 2 bên dưới. |
| Dự báo được chất lượng như Reel chưa? | Không. Reel còn chưa rõ dùng model nào. |

## 2. Chọn GPU

VRAM ước tính lúc lấy mẫu, tính bằng công thức của ComfyUI v0.40.0 (trọng số + vùng tính toán). Đây không phải số đo.

| Khung hình | INT8 | BF16 (báo cáo gốc) |
|---|---:|---:|
| 864×480, 5 giây | 23 GiB | 41 GiB |
| 1344×768, 5 giây | 28 GiB | 46 GiB |
| 1344×768, 10 giây | 35 GiB | 53 GiB |
| 1344×768, 15 giây | 43 GiB | 61 GiB |

BF16 không vừa 40 GB ngay cả ở khung nhỏ nhất. INT8 vừa 40 GB tới khoảng 10 giây ở khung gốc.

| GPU | CU/giờ | Dùng khi nào |
|---|---:|---|
| **A100 40 GB** (tắt High-RAM) | 5,40 | **Mặc định.** Mọi clip tới 10 giây. |
| L4 | 1,71 | Dự phòng cho clip nháp 480p. CU mỗi clip gần bằng A100, nhưng chậm hơn khoảng 3–5 lần. |
| A100 80 GB (bật High-RAM) | 7,52 | Chỉ khi cần 15 giây ở 1344×768. |
| G4 96 GB | 8,71 | Như trên. Lần xin trước Colab trả về L4. |

- Giá trên do [McCormick đo tháng 3/2026](https://mccormickml.com/2024/04/23/colab-gpus-features-and-pricing/). Phiên của bạn hôm nay hiện **13,1 CU/giờ cho A100 80 GB**, cao hơn bảng này. Nếu tỷ lệ 40/80 giữ nguyên thì bản 40 GB khoảng 9,4 CU/giờ. Xem giá thật ở View resources.
- Hai bản A100 có cùng năng lực tính toán. Bản 80 GB chỉ có băng thông bộ nhớ cao hơn, nên trả thêm khoảng 39% không đáng khi model đã vừa 40 GB.
- INT8 hợp với A100: [tài liệu ComfyUI](https://docs.comfy.org/tutorials/video/minimax/minimax-h3) ghi phép nhân ma trận INT8 nhanh khoảng 2 lần FP16 trên RTX 30, cùng thế hệ Ampere. Chưa đo trên A100.

**Quy tắc CU:** không hỏi duyệt từng lần chạy. Chỉ giữ ba chốt chống lãng phí: đúng cỡ GPU, chạy hết hàng đợi trong một phiên, tự ngắt khi xong hoặc khi treo.

### Bộ trọng số mới: 40,2 GB thay cho 73,3 GB (giảm 45%)

Bốn tệp đầu lấy từ `Comfy-Org/MiniMax-H3`, revision `7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e`. LoRA giữ nguyên repo và revision trong `weights.json`.

| Tệp | Byte | SHA-256 |
|---|---:|---|
| `diffusion_models/minimax_h3_ref2va_pruned_int8_convrot.safetensors` | 20970379616 | `9255f52b6677845ad238f20dfaafa94727053694127ab7f255c048f0f9365779` |
| `text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors` | 15687142551 | `35a88d51044231fe332301d7a62aa81e3f2cba62febeb446e2c1e3e0ef76f2c6` |
| `vae/minimax_h3_video_vae_int8_convrot.safetensors` | 2811065184 | `52a2c8c73583c86e4f41cdcce3a6ad0ea562987bc0bf3d60a0cef5f5c8e60c0e` |
| `vae/minimax_h3_audio_vae_fp32.safetensors` | 605254808 | `8e505d95dd1561d47abd43d4238fd40d9bb1ae9e147ed0a4cba778d76ae4db48` |
| `loras/H3_Anime_JOKER141.safetensors` | 155110272 | `a60783538f7e03a59a9d882f5407dedbb6efaf0649841960c36c168c328e79a7` |

**Đã kiểm, không tốn CU:** LoRA khớp đủ 208/208 ma trận với bản INT8 (đọc phần đầu tệp). Đồ thị INT8 kèm ba khung chỉ dẫn qua kiểm CPU trên ComfyUI v0.40.0, `Graph OK 23 nodes schema only`. Chưa chứng minh chạy được trên CUDA.

## 3. Phát hiện, xếp theo mức cản trở

### Phải sửa trước khi chạy

| # | Phát hiện | Bằng chứng | Cách sửa |
|---|---|---|---|
| 1 | Dễ mất video khi phiên ngắt. | `render` 41 gọi tải qua trình duyệt, `shutdown` 2 ngắt ngay sau đó. Phiên Wan hôm nay dùng cùng cách tải: `skyrelay-throw.mp4` đã xuất trên Colab nhưng lúc 21:03 chưa có trên máy. | Ghi từng MP4 vào Drive ngay khi xong. Chỉ ngắt sau khi khớp SHA. |
| 2 | Notebook từ chối A100 40 GB. | `start` 29: `< 79000`. | Đổi thành `< 39000`. |
| 3 | Bài thử không đo được cú chạm. | Prompt đòi thấy trọn người của cả hai. Ở 864×480, nắm tay ước tính chỉ rộng khoảng 18 px, trong khi một token của model phủ 32 px. | Quay trung cận, từ hông trở lên. |
| 4 | Quá nhiều việc trong 5,17 giây. | Chạy, bám máy, chặn, giữ 0,5 giây, vòng bụi, kéo máy ra xa, trượt lùi, cười. | Tách thành nhiều cảnh như Reel, xem mục 4. |
| 5 | Ảnh tham chiếu mâu thuẫn với prompt. | Cả hai ảnh có tinh thể và nền trời. Ảnh cô gái bị cắt ở đùi, không có chân và giày, mà prompt lại tả bước chân. | Vẽ bảng nhân vật nền trơn, đủ toàn thân, tay không. |

### Nên sửa cùng lúc

| # | Phát hiện | Bằng chứng | Cách sửa |
|---|---|---|---|
| 6 | Kernel chết thì đồng hồ ngắt cũng chết. | `start` 22–24 là luồng nằm trong kernel. Notebook Wan có thêm tiến trình canh riêng, bản H3 đã bỏ mất. | Dùng lại tiến trình canh của Wan. |
| 7 | Lỗi nhỏ cũng mất toàn bộ phần đã tải. | `start` 46–48 và `render` 38–40 ngắt phiên ngay khi có lỗi. `render` 20–26 không tải tiếp được khi đứt mạng. | Tải tiếp bằng Range, thử lại 3 lần. Khi lỗi, giữ máy 10 phút để sửa. |
| 8 | Chỉ chạy được một clip mỗi phiên. | `worker` 46–47 đặt dấu `submitted`. | Bỏ dấu này, đọc danh sách job và giữ model trong bộ nhớ. |
| 9 | GPU chờ người dùng chọn tệp. | `start` 33–34 mở hộp tải lên sau khi máy đã tính CU. | Để sẵn đầu vào trên Drive. |
| 10 | Video lỗi vẫn được coi là đạt. | `render` 31 chỉ in thông tin ffprobe. | Bắt buộc đủ 124 khung, 24 fps, đúng cỡ và có luồng âm thanh. |

### Chỗ báo cáo cần đính chính

- **"Chưa đo tốc độ tải":** dự án đã có số đo. Nhật ký phiên Wan cho 129–188 MB/s, nên bộ cũ mất 6,5–9,5 phút và bộ mới 3,6–5,2 phút.
- **"Cần thêm tranh" là điểm trừ của Add Guide:** tranh vẽ ở ChatGPT không tốn CU. Add Guide cũng dùng đúng tệp Ref2VA, không phải tải thêm model.
- **SCAIL-2 và AniSora là phương án kế tiếp:** chưa cần. H3 có [ControlNet theo tư thế](https://docs.comfy.org/tutorials/video/minimax/minimax-h3-fun-controlnet), chỉ tải thêm 2,3–4,5 GB. Báo cáo không nhắc tới.

**Phần báo cáo làm đúng:** mã trong phụ lục khớp notebook, hash khớp. 124 khung đúng lưới `17k+5`. 20 bước, `res_multistep`, `simple` đúng mặc định. LoRA 0,65 nằm trong khoảng tác giả khuyên. Không dùng Turbo là đúng, vì bản 4 bước bám ảnh tham chiếu kém.

## 4. Cách Reel dựng cú chạm

Xem lại từng khung quanh giây 58:

| Khung hình | Độ dài |
|---|---|
| Qua vai, nắm đấm lao tới | khoảng 0,7 giây |
| Góc ngang trung cận, hai tay vào từ hai mép | 3 khung |
| Chớp đen trắng, **che đúng lúc chạm** | 3 khung |
| Hai tay đã chạm, giữ nguyên | khoảng 0,3 giây |
| Toàn cảnh rất xa | tiếp theo |

Người xem không hề thấy đúng khoảnh khắc va chạm. Reel chỉ cho thấy **hai tư thế, ngay trước và ngay sau**, phần khó được giấu bằng cắt cảnh và khung chớp. Bài thử cũ lại đòi trường hợp khó nhất: một cảnh liền, toàn thân.

**Danh sách cảnh cho đoạn đối đầu khoảng 7 giây:**

| Cảnh | Nội dung | Dùng | Cách gen |
|---|---|---:|---|
| C1 | Toàn cảnh, hai người lao vào nhau | 1,5 giây | Ref2VA |
| C2 | Cận chân đạp ngói | 0,5 giây | Ref2VA |
| C3 | Qua vai cô gái, nắm đấm lao tới | 0,7 giây | Ref2VA |
| **C4** | **Góc ngang trung cận, lòng bàn tay chặn găng, giữ 0,5 giây** | **1 giây** | **Ref2VA + khung chỉ dẫn** |
| C5 | Toàn cảnh, vòng bụi lan ra | 1,3 giây | Ref2VA |
| C6 | Cận chân anh trượt lùi một viên ngói | 0,8 giây | Ref2VA |
| C7 | Cận mặt anh cười | 1,2 giây | Ref2VA |

Mỗi lần vẫn gen 124 khung, độ dài ngắn nhất model được huấn luyện, rồi cắt lấy đoạn tốt. Chớp hình 3 khung và tiếng va chạm thêm ở hậu kỳ.

## 5. Các bước thực hiện

### Bước 1. Vẽ 4 ảnh (0 CU, làm bằng ChatGPT)

Đính kèm ảnh nhân vật tương ứng mỗi lần vẽ. Lưu PNG ngang 16:9, không cần đúng cỡ vì ComfyUI tự thu và cắt giữa. Đừng để tay hay mặt sát mép.

- [ ] `sheet-red.png`: *Character reference sheet of this exact woman, same face, dark teal hair, ivory cropped jacket, red scarf, black fingerless gloves, dark indigo trousers, boots. Full body front view, full body side view facing right, head close-up. Empty hands, neutral standing pose. Plain light grey background. Flat cel shading, clean ink lines.*
- [ ] `sheet-mint.png`: *Character reference sheet of this exact man, same face, white hair, dark indigo martial arts outfit with mint trim, mint sash, red hoop earring. Full body front view, full body side view facing left, head close-up. Empty hands, neutral standing pose. Plain light grey background. Flat cel shading, clean ink lines.*
- [ ] `c4-start.png` (đính kèm cả hai bảng): *Side view medium shot from the hips up, 16:9. The woman on the left lunges right, right fist drawn forward. The man on the right plants himself, left palm raised open. A gap of one forearm between glove and palm at the centre of frame. Terracotta rooftop, blue sky and clouds. Flat cel shading, clean ink lines.*
- [ ] `c4-contact.png` (đính kèm `c4-start.png`): *Same camera, same framing, same characters. Her gloved fist is now pressed into his open palm at the exact centre of frame. Both arms braced. Red scarf whips forward, mint sash snaps back.*

**Đạt khi:** hai ảnh C4 có cùng góc máy và cỡ người, mỗi người hai tay, đủ năm ngón, găng chạm lòng bàn tay, không có tinh thể.

### Bước 2. Sửa notebook (0 CU)

- [ ] Tạo `skyrelay-h3-v2.ipynb`, giữ nguyên bản cũ. Sửa đủ phát hiện 1, 2, 6, 7, 8, 9, 10.
- [ ] Thay manifest bằng bảng ở mục 2. Bỏ cờ duyệt `APPROVED_NEW_DEDICATED_SESSION`.
- [ ] Kiểm đầu phiên: `torch.version.cuda` từ 13.0 trở lên. Thấp hơn thì nhân INT8 tối ưu của ComfyUI không chạy. Phiên Wan hôm nay là cu130, đạt.
- [ ] Tiến trình canh riêng ngắt phiên trong ba trường hợp: hàng đợi xong và đã khớp SHA trên Drive, 15 phút không có tiến triển, hoặc tổng 120 phút.
- [ ] Ghi `run-log.json` cho mỗi clip: GPU, giây mỗi bước, VRAM đỉnh, tổng thời gian, seed, CU/giờ đọc từ màn hình.

**Đạt khi:** mọi job qua `--check` trên CPU. Giả lập đứt mạng thì tải tiếp được. MP4 thiếu khung hoặc thiếu âm thanh bị từ chối.

### Bước 3. Phiên 1, chỉ trả lời câu hỏi về cú chạm (A100 40 GB)

Chọn A100, tắt High-RAM. Nếu Colab cấp bản 80 GB thì cứ chạy tiếp. Nếu cấp L4 thì chỉ chạy các job nháp 1–6.

| Job | Cỡ | Ảnh tham chiếu | Khung chỉ dẫn | LoRA | Seed |
|---|---|---|---|---:|---|
| 1 | 864×480 | 2 bảng nhân vật | không | 0,65 | 12221241 |
| 2 | 864×480 | 2 bảng + 2 ảnh C4 | khung 0, 48, 60 | 0,65 | 12221241 |
| 3 | 864×480 | như job 2 | như job 2 | **0** | 12221241 |
| 4 | 864×480 | như job 1 | không | 0,65 | 12221242 |
| 5 | 864×480 | như job 2 | như job 2 | 0,65 | 12221242 |
| 6 | 864×480 | như job 2 | như job 2 | 0,65 | 12221243 |
| 7, 8 | **1344×768** | theo cách thắng | theo cách thắng | theo cách thắng | 12221241, 12221242 |

- Job 1 và 4 so với 2 và 5 cho biết khung chỉ dẫn có giúp không. Job 3 so với 2 cho biết LoRA có giúp không.
- Khung chỉ dẫn: `c4-start.png` tại khung 0, `c4-contact.png` tại khung 48 (giây 2,0) và khung 60 (giây 2,5). Ghim hai lần để giữ tay 0,5 giây.
- Đổi cỡ khung thì kết quả đổi theo dù cùng seed. Job 7 và 8 là bản dựng mới, không phải bản nét hơn của clip nháp.
- Sau job 6, máy chờ tối đa 10 phút để bạn chọn cách thắng. Hết giờ thì tự chạy job 7 và 8 bằng cấu hình của job 2.

**Ước tính:** 40–50 phút cho cả 8 clip. Khoảng 4–5 CU nếu giá 5,40 CU/giờ, khoảng 6–8 CU nếu giá 9,4. Clip nháp mất 2–4 phút, suy từ [số đo 43,6 giây trên H200](https://jarvislabs.ai/blog/minimax-h3-turbo-comfyui), chưa đo trên A100. Để so sánh, một clip Wan 720p hôm nay mất 50 phút, khoảng 10,9 CU.

**Prompt cho job có khung chỉ dẫn:**

```text
subject_definitions:
<Subject 1> is the woman in <Picture 1>, with dark teal hair, an ivory cropped jacket, a red scarf and black fingerless gloves.
<Subject 2> is the man in <Picture 2>, with white hair, a dark indigo martial arts outfit, a mint sash and a red hoop earring.
<Picture 3> is the first frame of [Shot 1], showing <Subject 1> on the left lunging and <Subject 2> on the right with an open palm raised.
<Picture 4> is a keyframe of [Shot 1], showing the gloved fist of <Subject 1> pressed into the open palm of <Subject 2> at the centre of the frame.

summary:
[keyframe completion + reference generation] A hand-drawn 2D anime sparring beat on a terracotta rooftop. <Subject 1> strikes from the left and <Subject 2> stops her fist with one palm.

retention_analysis:
<Subject 1> (appears in [Shot 1]): fully_preserved - face, hair, jacket, scarf and gloves stay the same, always on the left.
<Subject 2> (appears in [Shot 1]): fully_preserved - face, hair, outfit, sash and earring stay the same, always on the right.
<Picture 3> ([Shot 1] first frame): fully_preserved - framing and poses open the shot.
<Picture 4> ([Shot 1] keyframe): fully_preserved - the fist and palm meet at the centre exactly as drawn.

detailed_description:
Hand-drawn 2D Japanese action animation, clean dark ink, hard-edged flat cel shadows, painted clouds.
[Shot 1] Static side-view medium shot from the hips up on a terracotta rooftop under a bright blue sky. <Subject 1> drives her gloved fist to the right in one fast motion. At two seconds the fist lands in the open palm of <Subject 2> and stops dead. Both arms stay braced and the fist stays against the palm for half a second while the red scarf whips forward and the mint sash snaps back. Then <Subject 2> is pushed slightly to the right, his palm still closed around her fist.

overall_soundscape: Wind over the rooftop, a quick rush of cloth, one dry heavy impact, then settling grit.
non_diegetic_music: N/A
```

Job 1 và 4 dùng cùng prompt, bỏ các dòng `<Picture 3>`, `<Picture 4>` và cụm `keyframe completion +`.

### Bước 4. Chấm và quyết định

Xem từng khung từ 36 đến 72. Một clip **đạt** khi đủ cả 6 điều:

1. Găng chạm lòng bàn tay, không xuyên qua, không hở.
2. Giữ tay ít nhất 8 khung liên tiếp.
3. Mỗi người hai tay, bàn tay không biến dạng ở khung giữ.
4. Cô gái luôn bên trái, chàng trai luôn bên phải.
5. Mặt, tóc, trang phục đúng bảng nhân vật.
6. Nét vẽ 2D, không ngả sang 3D.

| Kết quả job có khung chỉ dẫn | Việc tiếp theo |
|---|---|
| Từ 2/3 clip đạt (job 2, 5, 6) | Khóa công thức, sang Bước 5. |
| 1/3 đạt | Dùng clip đạt cho C4, chỉnh ảnh chạm rồi gen thêm 3 seed. |
| 0/3, sai do tay | Thử ControlNet tư thế, khung xương hai người tự vẽ bằng bộ dựng của gen-video. |
| 0/3, sai do mặt hoặc trang phục | Sửa bảng nhân vật, đổi `ref_image_size` sang `max`. |
| Không có khung chỉ dẫn vẫn đạt ngang | Bỏ khung chỉ dẫn để đỡ công vẽ. |

### Bước 5. Phiên 2, gen đủ cảnh

- [ ] Gen C1, C2, C3, C5, C6, C7, mỗi cảnh 3 seed ở 864×480. Chọn seed, rồi gen 2 bản mỗi cảnh ở 1344×768. Tất cả trong một phiên.
- [ ] Dựng trong gen-video: cắt theo bảng mục 4, chớp 3 khung tại điểm chạm, tiếng va chạm và nhạc từ kho sẵn có.

## 6. Còn chưa biết

- Tốc độ và VRAM đỉnh thật của H3 INT8 trên A100 40 GB. Job 1 trả lời.
- LoRA có tác dụng đúng trên bản INT8 khi chạy thật không. Job 3 trả lời.
- Giá CU của A100 40 GB trong tài khoản của bạn.
- **Quyền thương mại:** theo [ComfyUI](https://docs.comfy.org/tutorials/video/minimax/minimax-h3#commercial-licensing), giấy phép cộng đồng của H3 cho dùng thương mại ngoài Mỹ, EU, Anh, Hàn nếu doanh thu dưới 20 triệu USD một năm, kèm dòng "Powered by MiniMax H3". Giới hạn lãnh thổ áp dụng cả cho nơi dùng video. Thẻ mô hình của LoRA không ghi giấy phép, cần hỏi tác giả trước khi kiếm tiền.

**Hướng 0 CU về sau:** ComfyUI v0.40.0 trên RTX 5070 của bạn đã hỗ trợ H3. [Một người dùng RTX 3060 12 GB](https://huggingface.co/Comfy-Org/MiniMax-H3/discussions/35) gen 5 giây ở 864×480 mất 4,5 phút với Turbo 8 bước. Vướng ở ổ đĩa: cần 40 GB, mà C còn 43 GB và D còn 25 GB. Nếu dọn được chỗ, toàn bộ clip nháp có thể chạy ở máy.
