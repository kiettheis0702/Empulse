# Kế hoạch triển khai: gen clip combat anime 2D bằng MiniMax H3

Ngày 22/12/2026. Thay cho Bước 1–5 của [KE-HOACH-GEN.md](KE-HOACH-GEN.md). Phần chọn GPU và bảng trọng số ở mục 2 của file đó vẫn dùng.

> **Cho agent thực hiện:** dùng `superpowers:executing-plans`, làm lần lượt Việc 3 đến Việc 6. Đánh dấu tiến độ ở các ô `- [ ]`.

**Mục tiêu:** ra được clip combat 8 giây nhiều góc máy, đòn nối đòn, hai nhân vật giữ đúng diện mạo. Sau đó nhân lên thành video khoảng 32 giây.

**Cách làm:** mỗi lần gen là **một chuỗi 8 giây gồm 5 góc máy**, không gen lẻ từng cảnh. Gen nhiều bản nháp 480p, chọn bản hay nhất, rồi mới lên bản nét bám theo đúng bản đó.

**Mẫu nhắm tới:** clip đấm đỡ tay không trong trang [Sakuga Style](https://civitai.com/models/3055989) và demo của [H3 Anime](https://huggingface.co/JOKER141/H3-ANIME-LORA). Cả hai đều do tác giả LoRA chọn lọc, không kèm thông số, nên đây là mức có thể đạt, chưa phải mức chắc chắn đạt.

---

## 1. Toàn cảnh

| Giai đoạn | Ai làm | CU | Kết quả |
|---|---|---:|---|
| A. Chuẩn bị ảnh và LoRA | Bạn | 0 | 3 ảnh, 1 file LoRA |
| B. Viết bộ chạy Colab | Agent | 0 | Notebook một nút, đã kiểm trên máy |
| C. Phiên 1: 7 bản nháp | Bạn bấm chạy | khoảng 3–12 | Biết H3 có ra chất combat không |
| D. Chấm và quyết định | Bạn, agent soi khung | 0 | Đi tiếp, sửa một vòng, hoặc dừng |
| E. Phiên 2: lên bản nét | Bạn bấm chạy | tính từ số đo phiên 1 | Clip 8 giây hoàn chỉnh |
| F. Nhân thành 32 giây | Cả hai | tính từ số đo phiên 1 | 4 chuỗi, dựng và âm thanh |

Không đổ CU vào E và F khi D chưa đạt.

## 2. Quy định chung

- **GPU:** A100 40 GB, tắt High-RAM. Nếu Colab cấp bản 80 GB thì vẫn chạy. Nếu cấp GPU khác thì dừng ngay, không tải trọng số.
- **ComfyUI:** v0.40.0, commit `3541246a9c997f4b8c32f9f88f3c985d02021c79`. `torch.version.cuda` từ 13.0. Không custom node.
- **Trọng số:** 5 tệp, 40,2 GB, đúng bảng mục 2 của KE-HOACH-GEN.md.
- **Độ dài:** 192 khung = 8,0 giây ở 24 fps. Mọi độ dài phải thỏa `khung % 17 == 5`.
- **Cỡ:** nháp 864×480, bản nét 1344×768.
- **Lấy mẫu:** 20 bước, `res_multistep`, `simple`, không Turbo.
- **LoRA phong cách, mỗi lần một cái** (LoRA động tác ghép thêm, xem mục "Chạy free"): H3 Anime 0,65, hoặc Sakuga Style 0,8 kèm dòng đầu prompt `2d anime style, sakuga_style,`. Mức 0,8 là mình chọn để bắt đầu, trang LoRA không ghi mức khuyên dùng.
- **Không hỏi duyệt CU từng lần.** Phiên tự ngắt khi xong hàng đợi, khi 15 phút không có tiến triển, hoặc khi chạm 120 phút.
- **Không sửa** gói gốc và `projects/skyrelay/`.

## 3. Đã kiểm trước khi viết kế hoạch

| Đã kiểm, 0 CU | Kết quả |
|---|---|
| [graph-draft.json](combat/graph-draft.json): 3 ảnh tham chiếu, ghim ảnh chạm ở khung 114, 192 khung | `Graph OK 19 nodes schema only` |
| [graph-native.json](combat/graph-native.json): 1344×768, bám nét Canny của clip nháp | `Graph OK 25 nodes schema only` |
| [s1-prompt.txt](combat/s1-prompt.txt) | 478 từ phần tả cảnh, trong khoảng 350–500 của hướng dẫn H3. Điểm cắt ở khung 36, 84, 108, 144 |

Kiểm này xác nhận node và cách nối dây. Nó chưa chứng minh chạy được trên CUDA hay chất lượng hình.

VRAM ước tính theo công thức ComfyUI: nháp 24,5 GiB, bản nét 32 GiB, bản nét bám Canny khoảng 34 GiB.

---

## Giai đoạn A. Việc của bạn (0 CU)

### Việc 1. Vẽ 3 ảnh (xong, bản 2)

Bản 1 (mái nhà) bị chê nhựa, đã cất ở `combat/rejected/v1-mai-nha/`. Bản 2 dùng hai nhân vật tự thiết kế, bối cảnh cầu cảng gỗ, trời xám:

- `sheet-1.png`: **Tép**, nữ, nhỏ và nhanh, áo mưa vàng, ủng trắng, tóc buộc dây thừng.
- `sheet-2.png`: **Bệ**, nam, to gấp đôi, râu tết, băng vải cẳng tay, đi chân trần.
- `s1-contact.png`: đế ủng của Tép cắm vào cẳng tay Bệ.

**Quy tắc vẽ cho mọi ảnh sau:** nét chì mảnh, dày mỏng không đều; mỗi màu đúng hai tông phẳng; màu lì; nền màu bột có vệt cọ. Không viền sáng, không chuyển sắc trên da và vải, không bóng, không vân 3D.

### Việc 2. Tải LoRA Sakuga Style

- [ ] Đăng nhập Civitai, tải `sakuga_staging_r16.safetensors` (155.109.840 byte) từ [trang LoRA](https://civitai.com/models/3055989), lưu vào `research/anime-fight-2026-12-22/combat/`. Agent không tải thay được vì Civitai không trả file khi chưa đăng nhập.

---

## Giai đoạn B. Việc của agent (0 CU)

Tất cả nằm trong `projects/skyrelay-combat/`:

| File | Nhiệm vụ |
|---|---|
| `graph.py` | Biến một job thành đồ thị ComfyUI |
| `verify.py` | Loại MP4 hỏng |
| `session.py` | Tải trọng số, chạy hàng đợi, lưu Drive, tự ngắt |
| `jobs-s1.json` | Danh sách 7 job của phiên 1 |
| `pack.py` | Đóng `combat-input.zip` và kiểm đầu vào |
| `combat-h3.ipynb` | Một ô: gắn Drive, giải nén, gọi `session.py` |
| `tests/` | Kiểm trên máy, không cần GPU |

### Việc 3. Kiểm LoRA và dựng đồ thị

**Giao diện:** `build_draft(job: dict) -> dict`, `build_native(job: dict, draft_name: str) -> dict`. Job có các khóa `id, prompt_file, contact, lora, strength, prefix, seed, guide_frame, width, height, length`. `guide_frame: null` nghĩa là không ghim.

- [ ] Kiểm SHA-256 của LoRA Sakuga bằng `2d0890b4b9ce04a4f3069f34fa628d15d63c5be88513ff234affb29b645053e0`, rồi so tên và kích thước ma trận với phần đầu tệp INT8. **Đạt:** mọi cặp A/B khớp. **Không đạt:** job 2, 4, 6 đổi sang H3 Anime với seed 12221244, 12221245, 12221246.
- [ ] Viết test: job gốc cho ra đúng `combat/graph-draft.json`. Đổi LoRA chỉ đổi node 145 và dòng đầu prompt. `guide_frame: null` thì không còn node 201 và node 126 nối thẳng vào 136. `length=190` bị từ chối.
- [ ] Viết `graph.py`, chạy lại test, rồi chạy `--check` trên CPU cho cả 7 job. **Đạt:** 7 dòng `Graph OK`.

### Việc 4. Loại video hỏng

**Giao diện:** `check_mp4(path, frames, width, height, fps=24) -> dict`, ném `ValueError` khi sai.

- [ ] Viết test bằng clip do FFmpeg tạo: đủ 192 khung kèm âm thanh thì qua; thiếu khung, thiếu âm thanh, sai cỡ, tệp cụt thì bị từ chối.
- [ ] Viết `verify.py`. Mỗi clip đạt sinh kèm hai ảnh để chấm: tấm tổng 32 ô (cứ 6 khung một ô) và dải từng khung 100–130.

### Việc 5. Bộ chạy phiên Colab

**Giao diện:** `run_session(jobs, inputs: Path, drive_out: Path) -> list[dict]`, `should_stop(now, started, last_progress, queue_done) -> str | None`.

- [ ] Dùng lại cách tải tiếp bằng Range trong `projects/skyrelay/wan.py` (hàm `fetch`): thử lại 3 lần, kiểm byte và SHA-256.
- [ ] Một tiến trình ComfyUI giữ model trong bộ nhớ và chạy hết hàng đợi. Một job lỗi thì ghi log rồi chạy job kế.
- [ ] Mỗi clip xong thì chép vào `MyDrive/skyrelay-combat/out/`, kèm một dòng trong `run-log.json`: job, GPU, giây mỗi bước, VRAM đỉnh, tổng giây, SHA-256.
- [ ] Trước khi ngắt phải gọi `drive.flush_and_unmount()`. Ghi vào thư mục Drive chưa có nghĩa là đã tải lên xong.
- [ ] Lỗi lúc chuẩn bị thì giữ máy 10 phút để sửa, không ngắt ngay.
- [ ] Tiến trình canh riêng ngoài kernel, theo mẫu `guard_code` của `wan.py`, ngắt ở phút 120.
- [ ] Viết test: máy chủ cục bộ cắt giữa chừng thì tải tiếp được; job 2 lỗi thì job 3 vẫn chạy; `should_stop` đúng ở cả ba điều kiện.

### Việc 6. Notebook và gói đầu vào

- [ ] `pack.py` kiểm đủ 3 ảnh, prompt, LoRA, job rồi đóng gói. `jobs-s1.json` theo bảng ở Giai đoạn C.
- [ ] Notebook có một ô chạy, không có hộp chọn tệp, vì hộp đó làm GPU chờ mà vẫn tính CU.
- [ ] Chạy toàn bộ test và `python tools/run_tests.py --package vidgen`. Commit.

### Năm tình huống dễ gặp, phải có test

1. Colab cấp L4 hoặc T4: dừng trước khi tải, báo rõ tên GPU.
2. Chưa gắn Drive hoặc Drive đầy: báo ngay ở đầu phiên, không đợi tới clip đầu tiên.
3. Chạy lại sau khi phiên đứt: bỏ qua job đã có MP4 đạt trên Drive, chỉ chạy phần còn thiếu.
4. Ảnh ChatGPT có kênh trong suốt hoặc là ảnh dọc: `pack.py` chuyển về RGB, từ chối ảnh dọc.
5. LoRA không khớp model: `pack.py` từ chối, vì ComfyUI chỉ cảnh báo rồi vẫn gen như không có LoRA.

---

## Giai đoạn C. Phiên 1: H3 có ra chất combat không?

- [ ] Bạn tải `combat-input.zip` lên `MyDrive/skyrelay-combat/`.
- [ ] Mở notebook, chọn **A100**, tắt **High-RAM**, bấm chạy, cho phép gắn Drive. Sau đó không cần ngồi canh.

Chuỗi S1 "Thăm dò", 8 giây, đầy đủ trong [s1-prompt.txt](combat/s1-prompt.txt):

| Góc | Giây | Nội dung |
|---|---|---|
| 1 | 0,0–1,5 | Góc thấp, toàn cảnh. Tép cúi thấp, Bệ đứng yên, rồi Tép lao tới |
| 2 | 1,5–3,5 | Ngang người. Hai đấm vào sườn, Bệ quét tay, Tép cúi né, đá vào gối |
| 3 | 3,5–4,5 | Bệ khuỵu gối. Tép đạp thùng cá bật lên, đế ủng lao thẳng vào ống kính |
| 4 | 4,5–6,0 | **Cú chạm.** Hai khung mực đen trắng, rồi đế ủng trên cẳng tay, giữ gần như đứng yên. Ghim ảnh ở khung 114 |
| 5 | 6,0–8,0 | Rất xa. Tép bị hất văng, trượt trên cầu cảng. Bệ chỉ lùi một bước |

| Job | LoRA phong cách | Combat V2 0,65 + Repair V2 0,5 | Ghim ảnh chạm | Seed |
|---:|---|---|---|---:|
| 1 | H3 Anime 0,65 | không | có | 12221241 |
| 2 | H3 Anime 0,65 | có | có | 12221241 |
| 3 | H3 Anime 0,65 | có | có | 12221242 |
| 4 | Sakuga 0,8 | không | có | 12221241 |
| 5 | Sakuga 0,8 | có | có | 12221241 |
| 6 | Sakuga 0,8 | có | có | 12221242 |
| 7 | H3 Anime 0,65 | có | **không** | 12221241 |

**Ước tính:** 3–9,5 phút mỗi clip, cả phiên 32–76 phút. Khoảng 3–7 CU nếu giá 5,40 CU/giờ, 5–12 CU nếu giá 9,4. Suy từ số đo trên H200, chưa đo trên A100. Job 1 sẽ cho số thật.

---

## Giai đoạn D. Chấm và quyết định

Xem ở tốc độ thường trước, rồi mới soi khung. Một clip **đạt** khi đủ 6 điều:

1. Thấy rõ ít nhất 3 đòn nối nhau, đòn sau bắt đầu từ đà của đòn trước.
2. Cú đá ở góc 4 đi từ lúc vào khung tới lúc chạm trong tối đa 6 khung.
3. Có ít nhất 4 trong 5 góc máy, đúng thứ tự.
4. Nhận ra đúng hai nhân vật ở mọi góc, Tép bên trái, Bệ bên phải.
5. Ở tốc độ thường không thấy tay chân dị dạng. Khung nhòe do chuyển động nhanh thì chấp nhận.
6. Nét 2D, không ngả sang 3D.

| Kết quả 6 job có ghim | Làm gì |
|---|---|
| Từ 1 clip đạt | Khóa LoRA có nhiều clip đạt hơn, sang Giai đoạn E |
| Không clip nào đạt, nhưng có clip chỉ hỏng 1–2 điều | Sửa **một vòng** theo bảng dưới, chạy lại tối đa 6 job |
| Không clip nào đạt điều 1 và 2 | **Dừng H3.** Kết luận model mở chưa đủ cho loại cảnh này |
| Vòng sửa vẫn không đạt | **Dừng H3** |

Khi dừng, các bài combat nhiều lượt xem nhất trong báo cáo gốc đều ghi Kling 4.5 Preview. Kling tính phí theo lượt gen, nên lúc đó mình báo giá để bạn quyết.

| Lỗi | Sửa |
|---|---|
| Đòn đánh chậm, lơ lửng | Bớt một đòn ở góc 2, thêm `smeared across two frames`. Hậu kỳ tăng tốc 1,2–1,5 lần |
| Hình đứng khựng quanh khung 114 | So job 2 với job 7. Nếu job 7 mượt hơn thì bỏ ghim |
| Lẫn nhân vật hoặc đổi bên | Nhắc lại tóc, áo, râu trong từng góc, `ref_image_size` đổi sang `max` |
| Chân hoặc tay hỏng ở cú chạm | Đưa góc 4 lại gần hơn, vẽ lại ảnh chạm |
| Thiếu góc máy | Rút còn 4 góc, hoặc tăng lên 243 khung (10,1 giây) |
| Ngả 3D | H3 Anime 0,7, hoặc Sakuga 1,0 |

---

## Giai đoạn E. Lên bản nét mà không mất pha đẹp

Đổi cỡ khung thì cùng seed cũng ra clip khác. Vì vậy không gen lại từ đầu, mà giữ clip nháp theo một trong hai cách. Thử cả hai trên clip thắng, một lần, rồi chọn cách dùng lâu dài.

- [ ] **Cách 1, 0 CU:** phóng nét trên RTX 5070 bằng `4x-UltraSharp.pth` đã có sẵn trong ComfyUI của bạn, thu về 1920×1080. Giữ nguyên từng khung, nhưng không thêm chi tiết mới.
- [ ] **Cách 2, phiên 2:** gen lại ở 1344×768 bằng [graph-native.json](combat/graph-native.json), ControlNet Canny bám nét của clip nháp, độ mạnh 0,8, từ 0% đến 70% số bước. Tải thêm 2,30 GB: `model_patches/minimax_h3_fun_controlnet_union_pruned_int8_convrot.safetensors`, SHA-256 `9c645c0a308c8af361efd43b409710f6f8fec0db297c29503e141a84991fed0c`.

**Thời gian cách 2:** khoảng 2,5–6,2 lần một clip nháp, tính theo số token, chưa kể phần ControlNet. Lấy số đo phiên 1 nhân lên trước khi chạy.

**Chọn cách 1** nếu xem trên điện thoại không phân biệt được hai bản. Cách 2 chỉ dùng cho góc cận mặt.

---

## Giai đoạn F. Nhân thành video khoảng 32 giây

| Chuỗi | Nội dung | Ảnh ghim cần vẽ |
|---|---|---|
| S1 Thăm dò | Đã có từ Giai đoạn C | `s1-contact.png` |
| S2 Áp sát | Tép luồn quanh người Bệ, đấm liên tục, kết bằng cổ chân bị túm | Bàn tay Bệ nắm trọn cổ ủng |
| S3 Trên không | Bệ quăng Tép lên cao, cô đạp cột buồm lao ngược xuống | Hai nắm đấm chạm nhau, một to một nhỏ |
| S4 Đòn cuối | Hai người lao vào, dừng cách nhau một gang tay, cùng cười | Nắm đấm dừng sát mặt nhau |

**Công thức viết mỗi chuỗi:**

- Mỗi cú chính đi theo nhịp: đòn lao thẳng vào ống kính, hai khung mực đen trắng, giữ gần như đứng yên nửa giây, rồi cảnh rất xa với người bé xíu.
- 5 góc trong 8 giây, xen kẽ rất xa và rất gần. Cỡ cảnh và độ cao máy đặt ở đầu câu.
- Mỗi lúc chỉ một người ra đòn. Kết đòn trước là đà của đòn sau.
- Tả chỗ chạm bằng vật chạm vật (`forearm edge against wrist`), không tả bằng tia lửa.
- Ảnh ghim đặt 6 khung sau điểm cắt của góc có cú chạm.
- Phần tả cảnh 350–500 từ. Chỉ viết điều muốn thấy, không viết "không có…".
- Mỗi góc nhắc lại tóc, áo, khăn hoặc đai của người trong khung.
- Chuỗi sau mở bằng góc mới, giữ nguyên bên trái và bên phải.

**Các bước:**

- [ ] Vẽ 3 ảnh ghim, viết 3 prompt, kiểm CPU.
- [ ] Phiên 3: 3 chuỗi × 4 seed = 12 bản nháp, khoảng 45–125 phút. Phần chưa kịp thì phiên sau chạy tiếp.
- [ ] Chọn mỗi chuỗi một bản, lên nét theo cách đã chốt ở Giai đoạn E.
- [ ] Dựng bằng `edit_studio`: chớp 3 khung tại điểm chạm, rung máy `impact_shake`, tăng giảm tốc `speed_ramp`.
- [ ] Bỏ âm thanh của model, thay bằng nhạc trống và tiếng va chạm từ `assets/sfx`, chuẩn -14 LUFS.

---

## So với video mẫu (22/12, tối)

Đã xem khung hình của Reel Instagram (92 giây, 58 điểm đổi cảnh kể cả khung mực) và 3 video X ghi Kling 4.5. Chưa xem 3 video X còn lại.

| Điểm | Video mẫu | Bản 1 của mình | Đã sửa ở bản 2 |
|---|---|---|---|
| Nét và màu | Nét mảnh, hai tông phẳng, nền vẽ tay | Viền dày, viền sáng, nền như 3D | Có |
| Cú chạm | Khung mực đen trắng rồi giữ hình | Chạm rồi rung | Có, trong prompt |
| Cỡ cảnh | Cận sát rồi rất xa, người bé xíu | Đều đều cỡ trung | Có |
| Sáng tối | Chênh mạnh, hiệu ứng phát sáng trên nền tối | Nắng vàng đều | Chưa, bản 2 trời xám. Thử ở S3 hoặc S4 |

**Kling 4.5 Preview** trên [fal](https://fal.ai/kling-4.5): 3–45 giây, có text-to-video, image-to-video (ảnh đầu, ảnh cuối) và chuyển nháp 480p lên 1080p. Bản preview trên fal không có đường nhận nhiều ảnh nhân vật. Giá theo [inreels](https://www.inreels.ai/blog/kling-4-5-preview): 0,049 USD/giây nháp, 0,197 USD/giây bản 1080p. Một clip 8 giây: nháp 0,39 USD, lên 1080p thêm 1,58 USD. Cần thêm một ảnh mở đầu có cả hai người và khóa `FAL_KEY` (máy chưa có).

---

## Chạy free trên RTX 5070 được không? (nghiên cứu 22/12, tối)

**Máy này:** RTX 5070 12 GB, RAM 47,6 GB, torch CUDA 13.0, ComfyUI 0.40.0. Ổ C còn 32 GB, D còn 20 GB.

**H3 chạy được trên card 12 GB.** Số đo của người khác, chưa đo trên máy này:

| Máy | Cỡ và độ dài | Bước | Thời gian |
|---|---|---:|---:|
| RTX 3060 12 GB | 832×480, 10 giây | 20 | 8 phút 25 giây |
| 12 GB, chế độ `--lowvram` | 1280×736, 5 giây | 20 | 16,8 phút |
| 12 GB, `--lowvram`, Turbo + EasyCache | 1280×736, 5 giây | 4 | 7 phút |

Nguồn: [bảng tốc độ cộng đồng](https://github.com/wildminder/awesome-minimax-H3/blob/main/guides/minimax-h3-performance.md), [hướng dẫn 12 GB](https://github.com/shiqikuangsan31/MiniMax-H3-12GB-ComfyUI-Guide).

**Chất lượng:**
- Bài [aireel](https://www.aireel.net/blog/kling-4-0-vs-seedance-2-5-vs-minimax-h3) thử cảnh đánh nhau người thật: H3 gốc chủ yếu chỉ vung tay, máy quay đứng yên, thua Kling 4.0 và Seedance 2.5.
- Bài [CreativeEdge CL+](https://note.com/creative_edge/n/n5b8795507cdf?hl=en) thử anime: H3 giữ nét khi chuyển động nhanh, gần mức Seedance 2.5. Bài này không thử đánh nhau.
- Không tìm thấy bài so trực tiếp H3 với Kling 4.5 ở cảnh đánh nhau anime.

**LoRA bù điểm yếu** (đã so tên và cỡ ma trận với đúng file H3 INT8 của mình, khớp 416/416 mỗi cái):
- [Combat Base V2](https://huggingface.co/JOKER141/MiniMax-H3-Combat-Base-V2) 0,65: quán tính, phản ứng khi trúng đòn.
- [Motion Repair V2](https://huggingface.co/JOKER141/MiniMax-H3-General-Motion-Continuity-Repair) 0,5: chống chậm, chống vỡ người khi lộn vòng.
- [Fight Flow V2](https://huggingface.co/JOKER141/H3-Fight-Flow-Fight-Interaction-LoRA): đòn sau nối đòn trước. Để dành cho vòng sửa.

**Phiên 1 đổi thành 7 bản nháp:** 1 = H3 Anime; 2, 3 = H3 Anime + Combat + Repair; 4 = Sakuga; 5, 6 = Sakuga + Combat + Repair; 7 = như bản 2 nhưng không ghim ảnh chạm. So 1 với 2 và 4 với 5 là biết LoRA đánh nhau có ích không.

**Đo thật trên máy này, Wan 2.2 I2V 14B, 832×480, 81 khung (5 giây), 6 bước, 0 đồng:** 491 giây và 431 giây mỗi cảnh, phần lớn là chờ SSD đọc model. Kết quả ở `combat/local-test/`.
- Được: nét 2D sạch, hai nhân vật giữ đúng diện mạo, ghim ảnh chạm ở cuối hoặc đầu cảnh đều ăn.
- Hỏng: đòn đá chậm, Bệ gần như đứng yên, Tép rơi xuống rồi chạy quẩn thay vì bị hất văng, máy quay không lùi ra rất xa như prompt.
- Dựng lại (bỏ khung thừa, cận ủng, khung mực, giữ hình, rung) còn 4,6 giây và có lực hơn rõ. Vậy khâu dựng là bắt buộc, dùng model nào cũng vậy.

**Vướng duy nhất để chạy trên máy là ổ đĩa.** Bộ H3 nhẹ nhất trong Comfy-Org cần khoảng 36 GB: model `ref2va_pruned_w6a8` 15,98 + bộ đọc chữ NVFP4 15,69 + hai VAE 3,4 + LoRA. Hai file Wan 2.2 trong `work/skyrelay/local/models/diffusion_models` chiếm 26,6 GiB, tải lại được.

---

## Model dự phòng cho cảnh lẻ

H3 là model chính. Các model dưới đây chỉ dùng khi H3 làm hỏng một cảnh cụ thể, không đưa vào Phiên 1.

- **[AnimeGen I2V](https://huggingface.co/aidealab/AnimeGen-I2V)**, Apache-2.0: cảnh cận một nhân vật, hoặc nối giữa hai ảnh. Làm từ Wan 2.2, ví dụ chính thức dài 5 giây, 16 fps, không có tiếng. Bản nén Q4 gồm hai tệp 9,7 GB, thử trên RTX 5070 trước để không tốn CU. Chưa kiểm chạy được trên máy này.
- **[SCAIL-2](https://github.com/zai-org/SCAIL-2)**: chỉ khi có sẵn video động tác để chép sang nhân vật.

## 4. Rủi ro còn lại

- Chưa có bằng chứng H3 đạt mức của Reel mẫu. Phiên 1 trả lời câu này với chi phí thấp nhất.
- LoRA Sakuga chưa kiểm khớp với bản INT8. Việc 3 trả lời, 0 CU.
- Tốc độ, VRAM đỉnh, RAM máy và giá CU thật của A100 40 GB chưa đo. Job 1 trả lời.
- **Thương mại:** giấy phép cộng đồng của H3 cho dùng thương mại khi doanh thu dưới 20 triệu USD một năm, phải ghi "Powered by MiniMax H3", và không áp dụng cho Mỹ, EU, Anh, Hàn, kể cả nơi dùng video. LoRA H3 Anime không ghi giấy phép.

## 5. Bắt đầu từ đâu

Việc 1 và 2 của bạn chạy song song với Việc 3–6 của agent. Đủ cả hai phần thì chạy Phiên 1.
