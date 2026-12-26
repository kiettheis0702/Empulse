# Báo cáo gửi Claude · Thẩm định phương án dựng anime đối kháng trên Colab

Ngày 22/12/2026 · Dự án Mảnh nắng (Skyrelay) · Bản 1 · Chưa chạy thử MiniMax H3 trên GPU

**Quyết định cần thẩm định** — Với hai ảnh nhân vật gốc, nên thử H3 Ref2VA cùng một LoRA anime trên A100 trước, hay nên chuẩn bị thêm tư thế tại điểm chạm và thử phương án khác để tiết kiệm CU?

**Đánh giá hiện tại** — Có cơ sở kỹ thuật để thử H3. Chưa có video H3 để chứng minh chất lượng, thời gian render hay chi phí. Chưa nên cấp GPU khi chưa giải quyết rủi ro về giới hạn chi phí, lưu kết quả và khả năng phục hồi. Nếu yêu cầu là chi phí bằng 0 tuyệt đối, phương án A100 hiện tại chưa đáp ứng.

**Phạm vi giao Claude** — Đọc và phản biện độc lập. Không chạy các ô notebook, không mở phiên Colab, không tải trọng số, không dùng API tính phí và không sửa gói gốc. Chỉ rõ dữ kiện nào do tác giả video công bố, dữ kiện nào đã đo, dữ kiện nào cần kiểm chứng. Hãy trích dẫn ô và dòng ở phụ lục, ID node, tên tệp hoặc nguồn công khai cho từng phát hiện.

## 1. Mục tiêu và phạm vi

Mục tiêu dài hạn là tự dựng loạt phim anime 2D với nhân vật riêng, có đối kháng, kể chuyện và hiệu ứng môi trường. Muốn tự chạy trọng số, ưu tiên tránh phí theo từng lượt sinh. Máy cá nhân có RTX 5070 12 GB. Colab là môi trường tính toán từ xa đang cân nhắc. Không có chấp thuận chi phí cho lượt H3 này.

Bài thử đề xuất chỉ trả lời **liệu hai nhân vật có giữ đúng diện mạo, đứng đúng phía và dừng tay đúng điểm tiếp xúc trong cùng một cảnh**. Đoạn 5,17 giây không đủ kiểm tra độ nhất quán của cả tập dài, chất lượng hội thoại hoặc khả năng dựng chuỗi nhiều góc máy.

Gói gốc được giữ nguyên để so sánh. Tệp `skyrelay-h3-colab.zip` có SHA-256 `d14f96b5a39e0c9156f90af61a37566be0ab0209f181c2414fa89efb82334ba9`. Nếu chỉ nhận Markdown, Claude vẫn có mã cả bốn ô, prompt đầy đủ, đồ thị chạy, manifest và kết quả kiểm tra trong phụ lục. Gói ZIP audit bổ sung ảnh đầu vào trong gói gốc, workflow giao diện, log CPU và bảng đo.

## 2. Bằng chứng về loại video cần đạt

### Mẫu người dùng cung cấp

[Brothers Reunited · EP 04, @vivarium.ai](https://www.instagram.com/reel/DhNqTFnuaMN/) đăng ngày 21/12/2026, khoảng 420 nghìn lượt thích khi kiểm tra. Caption ghi [@trymelius](https://www.instagram.com/trymelius/). [Melius cung cấp nhiều model](https://www.melius.com/product/ai-video-generator). **Chưa xác định được model của Reel.** Không có dữ liệu để khẳng định tác giả dùng Kling, H3 hay quy trình dựng cụ thể nào.

Đã xem các ảnh lấy mẫu xuyên suốt video, kiểm chi tiết hai cú va chạm. Bản công khai được phân tích có 2.217 khung VP9, 1916 × 1078, 24 fps, thời lượng hình 92,375 giây, âm thanh AAC 92,391 giây. Chưa nghe kiểm âm thanh. SHA-256 của tệp đã phân tích là `ada8c780981b1064a73051c12be8feebb0a3cf094192d485e8f7171f4c373177`. Bản mã hóa khác của cùng Reel có thể có hash khác. Không đính kèm video bên thứ ba.

| Khoảng thời gian | Quan sát từ hình | Điều cần kiểm khi chuyển thành bài thử |
|---|---|---|
| 10,5–16 giây | Vòng tay rơi, người kia chụp lấy, mặt đất nứt. | Đồ vật giữ số lượng, tay khép đúng lúc, nền phản ứng sau động tác. |
| 19,792–19,958 giây | Bốn khung tương phản cao, gần đơn sắc ở các khung 475–478. | Xác định hướng đánh và phản ứng trước khi thêm hiệu ứng. |
| 34–46 giây | Một bàn tay nối cảnh hiện tại với hồi tưởng thời thơ ấu. | Chất lượng kể chuyện cần đánh giá riêng ngoài bài thử động tác. |
| 53,5–58,75 giây | Toàn cảnh hai người, cận chân, qua vai, trở về góc ngang khi hai cú đấm gặp nhau. | Người xem nhận rõ ai ở phía nào. |
| 58,750–58,875 giây | Ba khung tương phản cao ở 1410–1412, tương đương 125 ms. Khung 1413 trở lại màu. | Nếu dựng hoàn chỉnh, đặt hiệu ứng theo khung chạm thực tế. |
| 59,2–68 giây | Góc từ trên cao, mặt đá nứt, trụ đá vỡ, mây mở thành vòng, trở lại hai tay và chân trượt. | Cần giữ liên tục về điểm chạm và hướng lực khi đổi góc máy. |

Chỉ số khung tính từ 0, mốc cuối mỗi dải chớp là lúc bắt đầu khung màu tiếp theo. FFmpeg đo độ bão hòa trung bình SATAVG của các khung 1409–1413 lần lượt là 34,87 / 2,85 / 12,19 / 7,07 / 30,23. Số đo hỗ trợ quan sát hình ảnh. Không thể dùng nó để xác định tác giả đã hậu kỳ bằng công cụ nào. Xem `audit/reel-frames.csv` và `audit/reel-metadata.json` trong ZIP.

### Đối chiếu với các bài X

Đây là mẫu chọn có chủ đích, gồm các bài tìm từ [EvalCases](https://www.evalcases.com/collections/ai-anime-fights), tìm kiếm công khai và xem trực tiếp trên X ngày 22/12/2026. Chỉ số là lượt xem bài tại thời điểm đọc. Không so trực tiếp với lượt thích Instagram.

| Bài | Lượt xem xấp xỉ | Bằng chứng về công cụ |
|---|---:|---|
| [One Piece 1199 · 15/12](https://x.com/FotachuARGUY/status/2132541064301199803) | 4,28 triệu | Fotachu ghi Kling 4.5 Preview trên Higgsfield, 2 prompt, khoảng 20 phút. |
| [God Valley · 17/12](https://x.com/FotachuARGUY/status/2133273774715806138) | 1,26 triệu | Cùng tác giả và công cụ. Bản đăng 3 phút 44 giây. |
| [Luffy và Naruto · 18/12](https://x.com/404UNKNWN_/status/2133695362477264909) | 799 nghìn | Tác giả ghi Kling 4.5 Preview. Tay chạm ở giữa khung và sau đó cắt ra xa. |
| [Tổng hợp của Kling · 18/12](https://x.com/Kling_ai/status/2133886621477220521) | 353 nghìn | Demo tuyển chọn của nhà cung cấp. |
| [Gojo và Sung Jin-Woo · 17/12](https://x.com/miso_bits/status/2133479018213016056) | 348 nghìn | Bài đăng lại ghi GPT-6.3 Astra + Kling 4.5 và dẫn TikTok @fan_anime5776. |
| [Kenpachi và Zoro · 16/12](https://x.com/DiabloNemesis/status/2132937833904291983) | 282 nghìn | Tác giả ghi Kling 4.5 Preview. Có cảnh chạm kiếm rồi cả hai trượt ra xa. |
| [Anya và Gojo · 30/11](https://x.com/NACHOS2D_/status/2127401464268263650) | 9,3 nghìn | Nhãn Grok Imagine trên X và lời tác giả nhất quán. Chưa chắc đây là đúng bản người dùng nhớ. |

Một số bài có lượng xem cao trùng thời điểm [Kling mở Preview cho thuê bao](https://www.ithome.com/1/041/808.htm). Mẫu này có thiên lệch chọn theo Kling, có hai bài cùng tác giả và một bài của hãng. Không đủ để suy ra quan hệ nhân quả, thị phần, tỷ lệ thành công hay số lần phải sinh lại. [Agent-Reach](https://github.com/Panniantong/Agent-Reach/tree/aa2aaa64a20200087d14527c0c9c08c230847227) 1.6.3 đọc được bài Kling. Tìm kiếm công khai qua Exa đã chạm hạn mức, các bài được kiểm thêm qua trình duyệt.

## 3. Lựa chọn mô hình cần phản biện

| Phương án | Lý do đưa vào | Bằng chứng còn thiếu |
|---|---|---|
| [H3 Ref2VA](https://docs.comfy.org/tutorials/video/minimax/minimax-h3) + [H3 Anime](https://huggingface.co/JOKER141/H3-ANIME-LORA) | Có hai ảnh khác nhau, chưa có ảnh chung. Có thể tham chiếu cả hai nhân vật trong một lần sinh. | Chưa biết độ chính xác khi tay giao nhau. Chưa so với cùng seed và LoRA bằng 0. |
| [H3 Add Guide](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/video_minimax_h3_multiframe_reference.json) hoặc [AniSora V3.2](https://github.com/bilibili/Index-anisora/tree/main/anisoraV3.2) | Khi có thể vẽ trước tư thế đầu, chạm, tách. | Cần thêm tranh. Bản AniSora gốc khoảng 126,2 GB. Cần xác thực khả năng điều khiển nhiều khung nếu dùng bản lượng tử hóa khác. |
| [SCAIL-2](https://github.com/zai-org/SCAIL-2/tree/wan-scail2) | Khi đã có chuyển động mẫu tự dựng và mặt nạ tương ứng. | Chưa có clip điều khiển. Cần thử riêng lỗi hai người che nhau. |
| [AnimeGen I2V](https://huggingface.co/aidealab/AnimeGen-I2V) và [Wan 2.2](https://github.com/Wan-Video/Wan2.2) | Đối chứng khi có một hình chung. Máy cá nhân đã từng chạy Wan 2.2 FP8. | Thí nghiệm hiện có của Mảnh nắng là ném và bắt tinh thể ở hai cảnh, chưa chứng minh tương tác trong cùng khung. |

**Điểm cần Claude phản biện trước tiên** — Hai ảnh gốc đều có tinh thể, người nữ đang ném và người nam đang lao qua mây. Prompt mới lại yêu cầu cả hai đứng trên mái, tay trống và chỉ một tinh thể đặt cố định. Nếu model bê cả bố cục ảnh gốc vào, thử nghiệm sẽ trộn sai lệch do đầu vào với lỗi chuyển động. Hãy cân nhắc một tranh chung hoặc tranh tại điểm chạm trước khi chi CU.

## 4. Cấu hình đề xuất và mức kiểm chứng

| Hạng mục | Giá trị |
|---|---|
| Môi trường dự kiến | Một phiên Colab riêng, A100 80 GB, High RAM. Notebook yêu cầu tối thiểu 90 GB đĩa trống. |
| Mã thực thi | [ComfyUI v0.40.0, commit 3541246](https://github.com/Comfy-Org/ComfyUI/tree/3541246a9c997f4b8c32f9f88f3c985d02021c79). Không dùng custom node hay API sinh video. |
| Đầu vào | Hai PNG 1672 × 941, khăn đỏ bên trái và đai xanh bên phải. Ảnh có trong ZIP con. |
| Cấu hình | Ref2VA pruned BF16, Qwen3-VL INT8 ConvRot, VAE hình FP16, VAE âm FP32, H3 Anime 0,65. Không bật Turbo. |
| Lấy mẫu | 20 bước, res_multistep, simple, denoise 1, seed 12221241. |
| Đầu ra dự kiến | MP4 H.264, 864 × 480, 124 khung ở 24 fps, khoảng 5,17 giây. Tỷ lệ 1,8 hơi rộng hơn 16:9. |
| Tình huống | Đỡ găng bằng một tay, giữ khoảng 0,5 giây, khăn và đai tiếp tục bay, bụi ngói lan ra rồi người đỡ lùi một viên ngói. Chưa có hiệu ứng chớp hậu kỳ. |

**Đã kiểm lại trong lượt lập báo cáo**

- Cả 8 tệp trong hai lớp ZIP khớp từng byte với bản rời. Kiểm cú pháp 4 ô và mã chương trình con. Cờ chạy mặc định là False. Hash ZIP đầu vào khớp giá trị ghi trong notebook.
- Đối chiếu 22 liên kết giao diện, các tham số và prompt với 17 node thực thi. Giao diện có thêm 2 ghi chú và 1 node văn bản. ComfyUI chạy chế độ kiểm tra CPU trên Windows, đọc được hai PNG, thay danh sách tên model bằng manifest. Kết quả `Graph OK 17 nodes schema only`.
- Đọc phần đầu hai tệp safetensors đã khóa phiên bản. Có 208 cặp A/B khớp 208 tên ma trận đích theo chiều `A[r,i]`, `B[o,r]`, `W[o,i]`. Chưa nạp giá trị tensor, chưa chứng minh mọi lớp LoRA được áp dụng khi chạy thật.
- Kiểm ranh giới import của gen-video đạt 1/1. Phép kiểm này độc lập với khả năng tạo video.

**Chưa có bằng chứng** về cài đặt trong Colab sạch, tải và kiểm SHA đủ 73,34 GB, tương thích CUDA, VRAM đỉnh, RAM máy chủ, thời gian, âm thanh, chất lượng hay phí thực tế. Không có video H3 đầu ra. Các nhận định về chất lượng LoRA là giả thuyết từ tác giả.

## 5. Ngân sách và các điểm có thể làm thử nghiệm thất bại

Tổng 5 tệp là **73.335.239.904 byte**. Đây là dung lượng lưu trữ. Không dùng nó làm ước lượng VRAM đỉnh. Dữ kiện chi phí lấy từ phiên Wan khác ngày 22/12, loại A100-SXM4-80GB, hiển thị 13,1 CU/giờ. [Google Colab](https://research.google.com/colaboratory/faq.html) không bảo đảm sẵn GPU miễn phí. Tốc độ tính CU cần kiểm lại tại phiên định chạy.

| Kịch bản giả định | Kết quả tính toán |
|---|---|
| 30 phút ở 13,1 CU/giờ | 6,55 CU, chưa tính thời gian trước ô đầu và độ trễ ngắt. |
| Toàn bộ 30 phút chỉ để tải | Cần trung bình 40,74 MB/s, không còn thời gian cài hoặc dựng. |
| Dành 10 phút cho mọi bước ngoài tải | Cần tối thiểu 61,11 MB/s trong 20 phút tải. |
| Dành 15 phút cho mọi bước ngoài tải | Cần tối thiểu 81,48 MB/s trong 15 phút tải. |

Đơn vị thập phân, MB/s là megabyte mỗi giây. Các số trên là ngưỡng tính từ dung lượng chia thời gian. Chưa đo tốc độ thực. Tự chạy mô hình không dùng API tạo video trả tiền vẫn có thể tốn CU.

| Ưu tiên kiểm | Vị trí trong phụ lục A | Hậu quả và câu hỏi cho Claude |
|---|---|---|
| Cao | `start` 1–24, `shutdown` 1–2 | Cờ xác nhận là biến trong notebook. Đồng hồ bắt đầu sau khi cấp máy và phụ thuộc tiến trình Python. Nếu kernel dừng hoặc lệnh ngắt thất bại, điều gì bảo đảm phiên đã dừng? |
| Cao | `start` 12–14, 25–48 | Lệnh ngắt tác động đến runtime đang kết nối. Không kiểm danh tính chủ phiên hoặc có tác vụ khác. Cần kiểm gì để chỉ dùng phiên mới đã được duyệt? |
| Cao | `render` 29–41 và `shutdown` | Kết quả nằm trên đĩa tạm. Tải xuống qua trình duyệt chưa có xác nhận đã lưu. Chạy lần lượt mọi ô có thể ngắt phiên trước khi người dùng nhận đủ MP4. |
| Cao | `start` 26–30, `render` 8–29 | Chưa đo RAM hệ thống, VRAM đỉnh hay tốc độ tải. Chưa có cơ chế lưu lại tệp tải dở giữa hai phiên. Đề xuất cách giảm chi phí thử lần đầu. |
| Vừa | `worker` 27–48 | Kiểm tra CPU dùng tên model giả lập. Tệp đánh dấu nằm ở ổ tạm và chỉ bảo vệ đường chạy trong thư mục hiện tại. Chưa kiểm nghiệm tình huống gián đoạn hoặc đổi runtime. |
| Vừa | `render` 8–14, 30–33 | Đã khóa commit ComfyUI và hash trọng số. Môi trường thư viện phụ thuộc Colab. ffprobe mới in thông tin, chưa tự bác tệp thiếu âm thanh, sai fps hoặc thiếu khung. |
| Vừa | Node 136 và 145 | Hai ảnh khác tư thế, LoRA chưa đối chứng. Nếu cú chặn thất bại, chỉ một lần chạy chưa phân biệt được lỗi model, LoRA và ảnh đầu vào. |

Đề xuất chỉ dùng nội bộ trong giai đoạn này. Nếu triển khai thương mại cần kiểm lại [giấy phép H3](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE), điều khoản LoRA và quyền với hình, âm thanh, nhân vật. Không đưa clip Instagram hoặc X vào model thử.

## 6. Yêu cầu đầu ra từ Claude

1. Kết luận riêng cho ba việc **đủ bằng chứng chọn model**, **sẵn sàng cấp A100**, **đủ cơ sở dự báo chất lượng giống Reel**. Có thể trả lời chưa đủ dữ liệu.
2. Xếp các phát hiện theo mức cản trở. Với từng phát hiện, ghi bằng chứng, vị trí, tác động, cách sửa nhỏ nhất và cách kiểm lại miễn phí. Nêu rõ nếu bác bỏ nhận định nào trong báo cáo.
3. Chọn một bài thử đầu tiên ít tốn CU nhất mà vẫn đo đúng tương tác. So với ít nhất một phương án thay thế theo cùng điều kiện đầu vào. Không giả định được duyệt nhiều lần sinh.
4. Đề xuất tiêu chí dừng và thu hồi kết quả an toàn. Nếu cần chạy thật, liệt kê phần chưa thể xác nhận ngoại tuyến, cấu hình, số lần chạy, nguồn giá và trần chi phí cần xin duyệt riêng.

**Tiêu chí hình ảnh đề xuất cho lần chạy sau** — Rà chuỗi khung trước, trong và sau lúc chạm. Kiểm cả hai khuôn mặt, bên trái/phải và trang phục, số cánh tay và tinh thể, khớp găng với lòng bàn tay, thời gian giữ lực, hướng chân trượt, độ trễ của bụi và vị trí tiếng va chạm. Không dùng số node đạt hoặc độ nét ảnh đơn làm thước đo chất lượng chuyển động.

---

## Phụ lục cho người kiểm tra

Tệp nguồn được trích nguyên văn từ gói có SHA-256 ghi ở đầu báo cáo. Các đoạn mã dưới đây là đối tượng cần đọc. Không thực thi các ô notebook khi audit. Số dòng tính từ 1 ở đầu từng ô.

### A. Các ô mã trong notebook

#### Ô `start`

```text
01  APPROVED_NEW_DEDICATED_SESSION = False
02  if not APPROVED_NEW_DEDICATED_SESSION:
03      raise RuntimeError("Đang khóa. Chưa có phê duyệt chạy một phiên riêng. Nếu đã kết nối GPU, hãy ngắt phiên.")
04  if "_h3_start" in globals():
05      raise RuntimeError("Phiên này đã bắt đầu. Không tự chạy lại.")
06  import os, time, sys, threading, subprocess, shutil, json, hashlib, io, zipfile
07  from pathlib import Path
08  from google.colab import runtime, files
09  import requests
10  _h3_start = time.monotonic()
11  deadline = _h3_start + 1800
12  def stop():
13      print("Yêu cầu ngắt phiên Colab. Kiểm tra lại trong Manage sessions.", flush=True)
14      runtime.unassign()
15  def remaining():
16      seconds = deadline - time.monotonic()
17      if seconds <= 0:
18          raise TimeoutError("Hết thời gian.")
19      return seconds
20  def command(*args, cwd=None):
21      subprocess.run(list(map(str,args)), check=True, cwd=cwd, timeout=remaining())
22  cutoff = threading.Timer(1800, stop)
23  cutoff.daemon = True
24  cutoff.start()
25  try:
26      gpu = subprocess.check_output(["nvidia-smi","--query-gpu=name,memory.total","--format=csv,noheader,nounits"],text=True).strip()
27      free = shutil.disk_usage("/content").free
28      print(gpu, round(free/1e9,1), "GB đĩa trống")
29      if len(gpu.splitlines()) != 1 or "A100" not in gpu or int(gpu.split(",")[-1]) < 79000 or free < 90e9:
30          raise RuntimeError("GPU hoặc dung lượng đĩa không khớp. Không đổi model.")
31      base = Path("/content/skyrelay-h3")
32      base.mkdir(exist_ok=False)
33      print("Chọn pilot-input.zip")
34      uploads = files.upload()
35      data, = uploads.values()
36      if hashlib.sha256(data).hexdigest() != "c3a365144a0959d5911deceeec54f7456523c0ee71d36a9540e5a2e5d7916150":
37          raise ValueError("Sai gói dữ liệu.")
38      with zipfile.ZipFile(io.BytesIO(data)) as package:
39          for entry in package.namelist():
40              name=entry.replace(chr(92),"/")
41              if name not in {"input/skyrelay-red.png", "input/skyrelay-mint.png", "weights.json", "skyrelay-h3.api.json"}:
42                  raise ValueError(name)
43              dest = base/name
44              dest.parent.mkdir(parents=True, exist_ok=True)
45              dest.write_bytes(package.read(entry))
46  except BaseException:
47      stop()
48      raise
```

#### Ô `worker`

```text
01  worker_code = r"""import sys, os, asyncio, json
02  from pathlib import Path
03  base, code = map(lambda p: Path(p).resolve(), sys.argv[1:3])
04  check = sys.argv[3:] == ["--check"]
05  if not check and sys.argv[3:] != ["--one-shot"]:
06      raise SystemExit("Select --check or --one-shot")
07  sys.path.insert(0, str(code))
08  sys.argv = ["main.py", "--offline", "--disable-all-custom-nodes", "--disable-assets",
09              "--base-directory", str(base)] + (["--cpu"] if check else [])
10  import comfy.options
11  comfy.options.enable_args_parsing()
12  import folder_paths, nodes, execution, server
13  from app.assets.manager import default_asset_manager
14  from PIL import Image
15  
16  async def run():
17      assets = default_asset_manager()
18      srv = server.PromptServer(asyncio.get_running_loop(), assets)
19      await nodes.init_extra_nodes(init_custom_nodes=False, init_api_nodes=False)
20      folder_paths.set_input_directory(str(base/"input"))
21      graph = json.loads((base/"skyrelay-h3.api.json").read_text(encoding="utf-8"))
22      models = json.loads((base/"weights.json").read_text(encoding="utf-8"))
23      for k in ("137", "139"):
24          with Image.open(base/"input"/graph[k]["inputs"]["image"]) as im:
25              print(im.size, flush=True)
26              im.verify()
27      if check:
28          # Only the offline schema check substitutes the five names from the manifest.
29          names = {}
30          for record in models:
31              kind, name = record["file"].split("/")
32              names.setdefault(kind, []).append(name)
33          real_list = folder_paths.get_filename_list
34          folder_paths.get_filename_list = lambda key: names[key] if key in names else real_list(key)
35      else:
36          for record in models:
37              if (base/"models"/record["file"]).stat().st_size != record["bytes"]:
38                  raise ValueError(record["file"])
39      valid, err, outs, bad = await execution.validate_prompt("skyrelay-pilot", graph, None)
40      if not valid or bad or set(outs) != {"92"}:
41          raise RuntimeError((err,bad,outs))
42      engine = execution.PromptExecutor(srv, cache_type=execution.CacheType.CLASSIC, cache_args={}, asset_manager=assets)
43      print("Graph OK", len(graph), "nodes", "schema only" if check else "one shot", flush=True)
44      if check:
45          return
46      marker = base/"submitted"
47      marker.touch(exist_ok=False)
48      await engine.execute_async(graph, "skyrelay-pilot", extra_data={}, execute_outputs=outs)
49      if not engine.success or not list((base/"output").glob("skyrelay-h3.preview*.mp4")):
50          raise RuntimeError("No valid result. Review the log, do not auto-retry.")
51  asyncio.run(run())"""
```

#### Ô `render`

```text
01  # Dùng ComfyUI trong tiến trình riêng. Không mở web UI, không tải custom node.
02  def generate_once():
03      if not APPROVED_NEW_DEDICATED_SESSION or (base/"submitted").exists():
04          raise RuntimeError("Phiên chưa duyệt hoặc đã chạy.")
05      code = base/"ComfyUI"
06      os.environ.update(OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", MAX_JOBS="1",
07                        HF_HUB_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", TOKENIZERS_PARALLELISM="false")
08      command("git","clone","--depth=1","--branch","v0.40.0","https://github.com/Comfy-Org/ComfyUI.git",code)
09      if subprocess.check_output(["git","rev-parse","HEAD"],cwd=code,text=True).strip() != "3541246a9c997f4b8c32f9f88f3c985d02021c79":
10          raise RuntimeError("Phiên bản ComfyUI thay đổi.")
11      command(sys.executable, "-m", "pip", "install", "-q", "--no-cache-dir", "-r", code/"requirements.txt")
12      worker = base/"one_shot.py"
13      worker.write_text(worker_code,encoding="utf-8")
14      command(sys.executable,worker,base,code,"--check",cwd=code)
15      for item in json.loads((base/"weights.json").read_text()):
16          dest = base/"models"/item["file"]
17          dest.parent.mkdir(parents=True, exist_ok=True)
18          print("Tải và kiểm SHA-256", dest.name, flush=True)
19          digest = hashlib.sha256()
20          with requests.get(item["url"],stream=True,timeout=(10,45)) as response:
21              response.raise_for_status()
22              with dest.open("xb") as handle:
23                  for block in response.iter_content(8*1024*1024):
24                      remaining()
25                      digest.update(block)
26                      handle.write(block)
27          if dest.stat().st_size != item["bytes"] or digest.hexdigest() != item["sha256"]:
28              raise RuntimeError(dest.name)
29      command(sys.executable,worker,base,code,"--one-shot",cwd=code)
30      mp4, = (base/"output").glob("skyrelay-h3.preview*.mp4")
31      command("ffprobe","-v","error","-show_entries","stream=codec_name,width,height,duration,nb_frames,r_frame_rate",mp4)
32      print("Đã có bản thử. Tải xong thì ngắt phiên ngay.",flush=True)
33      return mp4
34  if not globals().get("APPROVED_NEW_DEDICATED_SESSION") or "deadline" not in globals():
35      raise RuntimeError("Chưa khởi tạo phiên.")
36  try:
37      result = generate_once()
38  except BaseException:
39      stop()
40      raise
41  files.download(str(result))
```

#### Ô `shutdown`

```text
01  if globals().get("APPROVED_NEW_DEDICATED_SESSION") and "_h3_start" in globals():
02      stop()
```

### B. Đồ thị chạy trong notebook

```json
{
  "92": {
    "class_type": "SaveVideo",
    "inputs": {
      "video": [
        "130",
        0
      ],
      "filename_prefix": "skyrelay-h3.preview",
      "format": "mp4",
      "format.codec": "h264",
      "format.codec.encoding": "auto"
    }
  },
  "119": {
    "class_type": "VAELoader",
    "inputs": {
      "vae_name": "minimax_h3_video_vae_fp16.safetensors"
    }
  },
  "120": {
    "class_type": "VAELoader",
    "inputs": {
      "vae_name": "minimax_h3_audio_vae_fp32.safetensors"
    }
  },
  "121": {
    "class_type": "VAEDecodeAudio",
    "inputs": {
      "samples": [
        "125",
        0
      ],
      "vae": [
        "120",
        0
      ]
    }
  },
  "122": {
    "class_type": "VAEDecode",
    "inputs": {
      "samples": [
        "125",
        0
      ],
      "vae": [
        "119",
        0
      ]
    }
  },
  "123": {
    "class_type": "KSamplerSelect",
    "inputs": {
      "sampler_name": "res_multistep"
    }
  },
  "124": {
    "class_type": "BasicScheduler",
    "inputs": {
      "model": [
        "145",
        0
      ],
      "scheduler": "simple",
      "steps": 20,
      "denoise": 1
    }
  },
  "125": {
    "class_type": "SamplerCustomAdvanced",
    "inputs": {
      "noise": [
        "129",
        0
      ],
      "guider": [
        "126",
        0
      ],
      "sampler": [
        "123",
        0
      ],
      "sigmas": [
        "124",
        0
      ],
      "latent_image": [
        "136",
        1
      ]
    }
  },
  "126": {
    "class_type": "BasicGuider",
    "inputs": {
      "model": [
        "145",
        0
      ],
      "conditioning": [
        "136",
        0
      ]
    }
  },
  "127": {
    "class_type": "UNETLoader",
    "inputs": {
      "unet_name": "minimax_h3_ref2va_pruned_bf16.safetensors",
      "weight_dtype": "default"
    }
  },
  "128": {
    "class_type": "CLIPLoader",
    "inputs": {
      "clip_name": "qwen3vl_32b_minimax_h3_int8_convrot.safetensors",
      "type": "minimax",
      "device": "default"
    }
  },
  "129": {
    "class_type": "RandomNoise",
    "inputs": {
      "noise_seed": 12221241
    }
  },
  "130": {
    "class_type": "CreateVideo",
    "inputs": {
      "images": [
        "122",
        0
      ],
      "audio": [
        "121",
        0
      ],
      "fps": 24,
      "bit_depth": "auto",
      "color_space": "sRGB"
    }
  },
  "136": {
    "class_type": "MiniMaxH3ReferenceToVideo",
    "inputs": {
      "clip": [
        "128",
        0
      ],
      "vae": [
        "119",
        0
      ],
      "audio_vae": [
        "120",
        0
      ],
      "prompt": "Hand-drawn 2D Japanese action animation, wide landscape composition. One continuous tracking shot over a terracotta rooftop above a sea of clouds. Clean dark ink, hard-edged flat cel shadows, sunlit rims, painted clouds. No text.\nUse <Picture 1> for the adult woman with short teal hair, ivory jacket and red scarf, always on the LEFT. Use <Picture 2> for the adult man with white hair, dark clothes and green sash, always on the RIGHT. Use these two characters only. Their hands start empty; the single amber crystal is fixed to the roof ridge between them.\nA friendly sparring bout. The left runner drops her weight, pushes off and dashes right. Track beside her at waist height. The right guard plants his back foot. At two seconds his open palm stops her gloved fist in the middle of the shot, just above the crystal. Show their full profiles. A single dry crack. Hold the glove against the palm for half a second while the red scarf whips forward and the green sash snaps back. Then a ring of loose terracotta chips and roof dust ripples outward from their feet. The camera pulls wide to show the two trails in the dust. The guard slides back one tile and smiles. Keep the left and right positions, faces and outfits consistent. Wind, footfalls, a single impact and settling grit, no dialogue or music.",
      "width": 864,
      "height": 480,
      "length": 124,
      "ref_image_size": "match",
      "ref_images.ref_image_0": [
        "137",
        0
      ],
      "ref_images.ref_image_1": [
        "139",
        0
      ]
    }
  },
  "137": {
    "class_type": "LoadImage",
    "inputs": {
      "image": "skyrelay-red.png"
    }
  },
  "139": {
    "class_type": "LoadImage",
    "inputs": {
      "image": "skyrelay-mint.png"
    }
  },
  "145": {
    "class_type": "LoraLoaderModelOnly",
    "inputs": {
      "model": [
        "127",
        0
      ],
      "lora_name": "H3_Anime_JOKER141.safetensors",
      "strength_model": 0.65
    }
  }
}
```

### C. Năm tệp cần tải

```json
[
  {
    "repo": "Comfy-Org/MiniMax-H3",
    "revision": "7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e",
    "path": "diffusion_models/minimax_h3_ref2va_pruned_bf16.safetensors",
    "bytes": 40225724176,
    "sha256": "37c0da793e20ca735272ec2be655f08a2e10f97a3ec8fdfb40f5b39a736ed6fe",
    "file": "diffusion_models/minimax_h3_ref2va_pruned_bf16.safetensors",
    "url": "https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e/diffusion_models/minimax_h3_ref2va_pruned_bf16.safetensors"
  },
  {
    "repo": "Comfy-Org/MiniMax-H3",
    "revision": "7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e",
    "path": "text_encoders/qwen3vl_32b_minimax_h3_int8_convrot.safetensors",
    "bytes": 27141342152,
    "sha256": "bc2ced0fbea64757fa9acddccfc0b3f4819d1dcf1da6c124d690d368be283923",
    "file": "text_encoders/qwen3vl_32b_minimax_h3_int8_convrot.safetensors",
    "url": "https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e/text_encoders/qwen3vl_32b_minimax_h3_int8_convrot.safetensors"
  },
  {
    "repo": "Comfy-Org/MiniMax-H3",
    "revision": "7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e",
    "path": "vae/minimax_h3_audio_vae_fp32.safetensors",
    "bytes": 605254808,
    "sha256": "8e505d95dd1561d47abd43d4238fd40d9bb1ae9e147ed0a4cba778d76ae4db48",
    "file": "vae/minimax_h3_audio_vae_fp32.safetensors",
    "url": "https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e/vae/minimax_h3_audio_vae_fp32.safetensors"
  },
  {
    "repo": "Comfy-Org/MiniMax-H3",
    "revision": "7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e",
    "path": "vae/minimax_h3_video_vae_fp16.safetensors",
    "bytes": 5207808496,
    "sha256": "7c1f131492e7eddacaac9069a61b81bdd39de5cc96561e677c5eab1cdce5e522",
    "file": "vae/minimax_h3_video_vae_fp16.safetensors",
    "url": "https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/7361244d1a5a44bb6d1b3e72b9b2fe3d7bba968e/vae/minimax_h3_video_vae_fp16.safetensors"
  },
  {
    "repo": "JOKER141/H3-ANIME-LORA",
    "revision": "e061100b5bcd69c5950b23a6d415e08248f4b824",
    "path": "H3_ANIME动漫LORA.safetensors",
    "bytes": 155110272,
    "sha256": "a60783538f7e03a59a9d882f5407dedbb6efaf0649841960c36c168c328e79a7",
    "file": "loras/H3_Anime_JOKER141.safetensors",
    "url": "https://huggingface.co/JOKER141/H3-ANIME-LORA/resolve/e061100b5bcd69c5950b23a6d415e08248f4b824/H3_ANIME%E5%8A%A8%E6%BC%ABLORA.safetensors"
  }
]
```

### D. Kết quả kiểm tra gói

```json
{
  "source_archive_sha256": "d14f96b5a39e0c9156f90af61a37566be0ab0209f181c2414fa89efb82334ba9",
  "checked_contents": {
    "README.md": {
      "bytes": 13908,
      "sha256": "499bc1ba81eea5041d91333441ff328816d514191b299f82048d6a882ed812b9"
    },
    "skyrelay-h3.comfy.json": {
      "bytes": 26765,
      "sha256": "49e58acedf404c5dcc622762812f0393e632f5e4e9e80d8d30f765e2b8cee3c5"
    },
    "skyrelay-h3.ipynb": {
      "bytes": 11470,
      "sha256": "0582108352271c99b517c86a46b8ddc09b2d79015eb60e285c794d138f4e4ab6"
    },
    "pilot-input.zip": {
      "bytes": 4563605,
      "sha256": "c3a365144a0959d5911deceeec54f7456523c0ee71d36a9540e5a2e5d7916150"
    },
    "input/skyrelay-mint.png": {
      "bytes": 2216158,
      "sha256": "616f0a781f0400815e46d82413f70da56aba4ad3c9c17f2ea03a9d8486caa2b1"
    },
    "input/skyrelay-red.png": {
      "bytes": 2180210,
      "sha256": "49239c319f8f02636e1ef0b7bf08130e061c1d92c6ea23ecba789072a8351601"
    },
    "weights.json": {
      "bytes": 2472,
      "sha256": "2fb0ab1242b2ca8926ffa954069eb6569d81aad9a33596d1e0748bd0e902f6fa"
    },
    "skyrelay-h3.api.json": {
      "bytes": 4608,
      "sha256": "e47c6d0b3e5cc28fe27bfc94e002f538770ababf3b03adeb4dc9587a95ecfd2f"
    }
  },
  "code_cell_line_counts": {
    "start": 48,
    "worker": 51,
    "render": 41,
    "shutdown": 2
  },
  "notebook_default_approved": false,
  "notebook_syntax": "pass",
  "worker_syntax": "pass",
  "api_nodes": 17,
  "ui_nodes_including_notes_and_prompt": 20,
  "ui_links": 22,
  "ui_vs_api_wiring_and_parameters": "pass",
  "manifest_total_bytes": 73335239904,
  "lora_shape_matches": 208,
  "frame_samples": 20,
  "generated_video": false
}
```
