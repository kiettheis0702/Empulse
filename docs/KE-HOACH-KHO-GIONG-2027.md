# Kho giọng ViVoice: audit và kế hoạch mở rộng

**19/12/2026 · Đã triển khai công cụ và nhập kho, đang chờ duyệt bộ câu.** Mục tiêu: chạy hàng loạt để mỗi giọng trong kho được tối ưu sẵn. Khi người dùng nói "dùng giọng X cho video Y", hệ thống lấy đúng cấu hình đã chốt của giọng X và cho ra bản đọc ngang hoặc hơn dịch vụ trả phí.

**Bổ sung 19/12/2026:** người dùng chốt tối ưu tiếng Việt trước, song ngữ là phụ. Kế hoạch triển khai từng bước: [docs/superpowers/plans/2026-12-19-kho-giong-tieng-viet.md](superpowers/plans/2026-12-19-kho-giong-tieng-viet.md).

Tài liệu gốc: [tiến độ voice 62 công thức](../projects/empire-62-hinh-hoc/BAO-CAO-TIEN-DO-VOICE.md), [báo cáo ba giọng nam](VOICE-BA-GIONG-NAM.md), [hướng dẫn ViVoice](VOICE-STUDIO-HUONG-DAN.md).

## Tiến độ triển khai 19/12/2026

- [x] Tạo 44 thẻ riêng, thêm 11 preset, giữ nguyên 44 hồ sơ gốc. Đã có 33 mẫu đối chiếu, gồm 25 mẫu VieNeu tự đọc và 8 mẫu từ nguồn. Bốn cấu hình kế thừa chỉ ở trạng thái đã thử.
- [x] Thẻ, ba lớp từ điển, đo tiếng Việt, báo cáo, lưu và tiếp tục từng cấu hình, trang nghe, soát lời đọc và kiểm tra thêm đoạn Anh. [Hướng dẫn](VOICE-STUDIO-HUONG-DAN.md).
- [x] Kiểm tra UTMOSv2 trên bản sạch và thêm nhiễu. Sau khi cố định cách lấy đoạn chấm, điểm lần lượt 3,29 và 2,18. Cùng WAV sạch chấm lại cho cùng kết quả. Chỉ so tương đối trong cùng giọng.
- [ ] Duyệt 60 câu, đo ổn định trên Quốc Huy Pro, kiểm tra cờ MOS và đối chiếu ba giọng với cấu hình cũ. Chưa bật chọn theo MOS mặc định.
- [ ] Chạy hàng đợi sau khi đạt đối chiếu, nghe và ghi quyết định. Huấn luyện giọng chủ lực cần thu âm và đồng ý của người đọc.

Các mục dưới đây giữ bối cảnh khảo sát trước triển khai. Khi có khác biệt, dùng tài liệu hướng dẫn hiện hành và kế hoạch chi tiết. Thẻ đặt tại `voices/<id>/card.json` để giữ cache của hồ sơ.

## 1. Khảo sát ban đầu

**Quy trình đã có, nhưng chỉ ở mức từng câu.** `voice_studio` đã sinh nhiều bản mỗi câu, chấm bằng Whisper và ECAPA, tự sinh lại câu lỗi, cache theo câu, master 48 kHz và xuất trang duyệt. 125/125 test `voice_studio` đạt (chạy 19/12/2026, không tính test integration).

**Chưa có quy trình ở mức cả giọng.** Lần tối ưu ba giọng nam ngày 19/12 được làm bằng khoảng 13 script viết tay trong `D:\AI\VoiceStudio\outputs\ba-giong-nam-20261219\toi-uu\` (`tune.py`, `choose.py`, `kiem-tra.py`, `slot.py`…). Kết quả chốt được chép tay vào code. Cách này không lặp lại được cho 40 giọng.

**Thứ tự đề xuất:**

1. Chuẩn hoá hồ sơ giọng, đưa cấu hình và từ điển vào từng giọng (giai đoạn 0).
2. Làm bộ đo 60 câu có điểm độ tự nhiên (giai đoạn 1).
3. Làm lệnh `certify` chạy hàng loạt qua đêm; thử trước trên ba giọng nam (giai đoạn 2).
4. Thêm 9 preset VieNeu chưa có trong kho, rồi mới thử engine mới (giai đoạn 4–5).

## 2. Audit

### 2.1. Phần đang tốt

| Phần | Trạng thái |
|---|---|
| Chuẩn hoá chữ, số, đơn vị, `<math>`, `<en>` | Có, có từ điển kênh `custom_lexicon.json` |
| Best-of-N mỗi câu, tự sinh lại khi lỗi | Có, mặc định 2 bản mỗi câu, `dub` tối đa 6 lượt |
| Kiểm phát âm bằng Whisper large-v3-turbo | Có, đếm lỗi theo âm tiết, sai dấu tính đủ |
| Kiểm màu giọng ECAPA | Có, dưới 0,55 thì phạt và sinh lại |
| Hồ sơ nhiều sắc thái (`enroll`, `upgrade-voice`) | Có, nhưng mới 4/44 giọng dùng |
| So với giọng thật giữ riêng (`clone-check`) | Có |
| LoRA: gom dữ liệu, đóng gói, cổng kiểm | Có (`collect-lora`, `prepare-lora`, `lora_gate.py`) |
| CUDA Graphs cho VoxCPM2 | Có, nhanh khoảng 2–3 lần mỗi câu trong phép thử ngắn |

### 2.2. Lỗ hổng cần sửa, xếp theo mức ảnh hưởng

| # | Vấn đề | Bằng chứng | Hậu quả |
|---|---|---|---|
| A1 | Không có lệnh tối ưu và chứng nhận cả giọng | Script rời trong thư mục `outputs/…/toi-uu/` | Mỗi giọng mới phải làm tay lại từ đầu |
| A2 | Cấu hình đã chốt nằm cứng trong code | `vidgen/studio_voices.py`: `VBEE_PROFILES = {"vbee-quoc-huy-pro": 0.35, …}`, `NATIVE_PRESETS` | Thêm giọng thứ 45 phải sửa Python; engine, bước, CFG, tempo không lưu theo giọng |
| A3 | Từ điển phát âm nằm theo video, không theo giọng | `projects/empire-62-hinh-hoc/phat-am-1.json` … `phat-am-3.json` | Lỗi đã sửa ("pi R", "Simpson") quay lại ở video sau |
| A4 | Không đo độ tự nhiên | ECAPA chỉ đo độ giống, Whisper chỉ đo đúng chữ. Báo cáo ghi rõ ECAPA "không đo độ tự nhiên" | Không so được với bản trả phí; chọn cấu hình dựa vào tai, chậm |
| A5 | Mẫu thử quá nhỏ | `cau-hinh.json` so cấu hình trên 4 câu, 1–2 lượt. Cùng cấu hình `huy/base` cho ECAPA 0,768 rồi 0,750 | Chênh giữa các cấu hình (0,75–0,78) nằm trong nhiễu; cấu hình "tốt nhất" có thể do may |
| A6 | Tiếng Anh xen kẽ kiểm lỏng | `qa.py`: câu có tiếng Anh để Whisper tự đoán ngôn ngữ cả câu; lỗi tiếng Anh gần âm chỉ tính 0,2. Cách cắt riêng đoạn `<en>` rồi nghe bằng `language="en"` chỉ có trong script tạm | Sai "were", "did" lọt qua bộ kiểm (xảy ra ở Video 2 Mai) |
| A7 | ECAPA so với chính mẫu tham chiếu | `score_candidates` dùng `ref_embedding` của mẫu đã dùng để clone | Điểm cao không chứng minh giống người thật; nên so với đoạn giữ riêng (`held_out`) như Quốc Huy Pro đã làm |
| A8 | Kho lộn xộn | 44 hồ sơ (tài liệu ghi 39). 15 hồ sơ thiếu `source_type`. 6 giọng v1 có mẫu 2,4–5,9 giây. 8 giọng `hf-*` chỉ 5–8 giây một câu. Không có trạng thái nháp / đã thử / đã duyệt | Không biết giọng nào dùng được; gọi nhầm giọng yếu |
| A9 | Ghi chú quyền sai và thiếu | Chỉ `empire-nam` có `rights_confirmed: true`. Kho và tài liệu ghi `vieneu-*` là CC BY-NC, nhưng trang model VieNeu v3 Turbo hiện ghi Apache-2.0 cho cả preset và cho phép dùng thương mại (xem 4.1). 8 `vbee-*` và 3 `ngoc-huyen-*` lấy từ demo Vbee. ElevenLabs và TikTok là giọng của bên khác | Đang tự chặn 14 giọng có thể dùng được, trong khi các giọng demo Vbee lại không có quyền đăng |
| A11 | Kho mới lấy 14/25 preset VieNeu đã cài | Gói `vieneu 3.8.4` trên máy có 25 preset Turbo và 11 preset Nano | Bỏ sót 9 giọng gốc dùng ngay được, không tốn công clone |
| A10 | Đánh giá bằng tai không lưu lại | Kết luận nằm trong file `.md` | Không gom được lịch sử để chọn giọng tự động theo loại video |

### 2.3. Ghi chú vận hành

- Nhánh `feat/ai-video-autoedit-empire-edu` đang có 13 file `voice_studio/` sửa chưa commit. Nên commit trước khi làm kế hoạch dưới đây.
- `D:\AI\VoiceStudio\.venv` không có pip; lần trước cài gói bị chặn. Mọi gói mới (UTMOS, engine mới) cần người dùng đồng ý trước.
- Một GPU 12 GB: job sinh giọng chạy nối tiếp trên GPU, không chạy song song hai engine lớn.

## 3. Kế hoạch

Nguyên tắc: **một giọng chỉ vào danh sách "dùng được" khi qua bộ đo chuẩn và người dùng nghe duyệt.** Mọi cấu hình đã chốt lưu trong `profile.json`, không sửa code khi thêm giọng.

### Giai đoạn 0 · Chuẩn hoá hồ sơ giọng (1 ngày)

1. Thêm khối `card` vào `profile.json`:

   ```json
   "card": {
     "status": "draft | tested | certified | retired",
     "rights": {"license": "own | consent | cc-by | cc0 | commercial | cc-by-nc | demo | third-party",
                "commercial_ok": false, "source_url": "…", "consent_file": null},
     "tags": {"gender": "male", "accent": "Bắc", "age": "25-35",
              "styles": ["giảng bài", "kể chuyện"], "energy": "vừa"},
     "tuning": {"engine": "voxcpm2", "steps": 24, "cfg_policy": "auto", "temperature": null,
                "pause_scale": 0.35, "tempo": 1.0, "preset": "studio",
                "prompt_style_default": "calm"},
     "lexicon": "lexicon.json",
     "bench": {"version": "bench-v1", "date": "…", "scores": {}, "report": "bench/index.html"},
     "human": [{"date": "…", "verdict": "đạt | cần sửa | loại", "note": "…"}],
     "known_issues": ["thủng → thùng"]
   }
   ```

2. Chuyển `NATIVE_PRESETS` và `VBEE_PROFILES` trong `vidgen/studio_voices.py` sang `card.tuning`. Code chỉ đọc hồ sơ; tên gọi tắt lấy từ `display_name` và `card.aliases`.
3. Từ điển ba lớp, lớp sau đè lớp trước: kênh (`custom_lexicon.json`) → giọng (`voices/<id>/lexicon.json`) → video (`projects/<slug>/…`). Chuyển các mục chung trong `phat-am-1..3.json` về lớp giọng.
4. Lệnh `vs.ps1 bank audit`: in bảng toàn kho, báo hồ sơ thiếu nguồn, mẫu dưới 8 giây, thiếu đoạn giữ riêng, chưa rõ quyền. Đánh dấu 6 giọng v1 mẫu ngắn là `retired` trừ khi có mẫu dài hơn.
5. Bổ sung `source_type` cho 15 hồ sơ thiếu.

**Xong khi:** `vidgen/studio_voices.py` không còn tên giọng cứng; test cũ vẫn đạt; `bank audit` chạy trên 44 hồ sơ.

### Giai đoạn 1 · Bộ đo chuẩn `bench-v1` (2–3 ngày)

1. Bộ 60 câu cố định trong `voice_studio/assets/bench/bench-v1.txt`, chia nhóm, mỗi nhóm 6–8 câu:
   - kể chuyện và tài liệu; giảng bài có số, phân số, công thức; tin tức;
   - hook TikTok năng lượng cao; câu hỏi và cảm thán;
   - câu dài trên 35 âm tiết; cặp dễ nhầm dấu (thủng/thùng, nghìn/ngân, nắm/năm);
   - tên riêng, năm, tiền, phần trăm;
   - song ngữ: câu tiếng Anh đầy đủ, không để từ đơn lẻ.
2. Thêm một đoạn liền 90 giây để đo độ ổn định màu giọng và nhịp theo thời gian.
3. Chỉ số cho mỗi giọng:

   | Chỉ số | Đo gì | Ghi chú |
   |---|---|---|
   | Lỗi âm tiết tiếng Việt | Đúng chữ, đúng dấu | Đã có |
   | Lỗi đoạn tiếng Anh | Cắt từng `<en>` theo mốc từ, Whisper `language="en"` | Đưa script tạm vào `qa.py` (sửa A6) |
   | ECAPA so đoạn giữ riêng | Giống người thật | Sửa A7. Giọng không có đoạn giữ riêng thì ghi "không đo" |
   | Độ tự nhiên (MOS dự đoán) | Âm sắc tự nhiên, không méo | Cần cài UTMOSv2 hoặc tương đương, xin phép trước (sửa A4) |
   | Ngữ điệu | Biên độ cao độ, độ rơi cuối câu, phân bố khoảng nghỉ, âm tiết mỗi giây | So với chính giọng thật và với mẫu trả phí |
   | Độ ổn định | ECAPA và cao độ 10 câu đầu so với 10 câu cuối | Đã làm tay ở báo cáo ba giọng nam |
   | Kỹ thuật | LUFS, peak, clipping, tiếng thừa cuối câu | Đã có một phần |
4. **Mốc trả phí:** tạo cùng bộ câu bằng các dịch vụ có sẵn khoá (Gemini, Edge/Azure miễn phí) và dùng demo công khai của ElevenLabs/Vbee làm mốc độ tự nhiên trên chính lời của họ. Chỉ để so sánh nội bộ, không đưa vào kho.
5. Lệnh `vs.ps1 bench <voice> [--quick]` xuất `bench/index.html` và ghi `card.bench`. `--quick` dùng 20 câu cho vòng dò cấu hình.

**Xong khi:** chạy `bench` hai lần trên cùng giọng cho điểm trung bình lệch nhỏ hơn khoảng cách giữa hai cấu hình đang so (kiểm A5).

### Giai đoạn 2 · Tự tối ưu và chứng nhận hàng loạt (2–3 ngày)

1. Lệnh `vs.ps1 certify <voice>`:
   1. Dò cấu hình trên `bench --quick`, 2 seed: engine (VoxCPM2 / VieNeu nếu có preset), bước 16/24/28, chính sách CFG, mức nghỉ 0,35–1,0, sắc thái mẫu mồi.
   2. Loại cấu hình có lỗi chữ; xếp các cấu hình còn lại theo điểm tổng hợp (độ tự nhiên, ngữ điệu, độ giống).
   3. Chạy đủ 60 câu với 2 cấu hình đứng đầu, ghi kết quả.
   4. Ghi `card.tuning`, `card.known_issues`, chuyển trạng thái sang `tested`.
   5. Xuất gói nghe mù: cùng 8 câu của giọng này, hai cấu hình và một mẫu trả phí, xáo thứ tự, đáp án để riêng.
2. Lệnh `vs.ps1 certify --queue draft`: chạy lần lượt mọi giọng `draft`, tiếp tục được khi dừng giữa chừng, dùng cache câu. Trước mỗi giọng kiểm RAM trống từ 8 GB trở lên.
3. Ước lượng thời gian với CUDA Graphs: khoảng 3 giây mỗi câu VoxCPM2. Vòng dò 20 câu × 2 seed × khoảng 12 cấu hình ≈ 480 câu ≈ 25–30 phút; vòng đủ 120 câu ≈ 6 phút. Khoảng 35–40 phút mỗi giọng, chạy qua đêm được 12–15 giọng.

**Xong khi:** ba giọng nam ở báo cáo 19/12 chạy lại bằng `certify` ra cấu hình tương đương hoặc tốt hơn bản làm tay.

### Giai đoạn 3 · Người dùng duyệt (liên tục)

1. Trang `D:\AI\VoiceStudio\outputs\voice-library-hub` hiển thị các giọng `tested`, mỗi giọng có gói nghe mù và nút "đạt / cần sửa / loại". Kết quả ghi vào `card.human`.
2. Chỉ giọng `certified` xuất hiện trong `voices` mặc định và được gọi bằng tên. Giọng chưa duyệt vẫn gọi được bằng mã hồ sơ, kèm cảnh báo.
3. Mỗi lần dùng giọng cho video, ghi lỗi nghe được vào `known_issues` và từ điển giọng.

### Giai đoạn 4 · Thêm giọng mới

Thứ tự ưu tiên theo quyền sử dụng, vì giọng dùng cho kênh công khai cần đăng được:

| Ưu tiên | Nguồn | Cách làm | Dùng cho |
|---|---|---|---|
| 1 | Giọng có đồng ý bằng văn bản: người dùng, giáo viên Empire, cô Mai, người đọc thuê | Thu 15–20 phút theo `golden_lora_script_120.txt` → `upgrade-voice` → LoRA | Kênh chính |
| 2 | Giọng gốc của model có giấy phép thương mại: trước hết 9 preset VieNeu chưa có trong kho | Xem mục 4.1. Chạy `certify` từng giọng, giữ giọng đạt | Kênh công khai |
| 3 | Dataset giấy phép CC0 / CC BY, chất lượng phòng thu | Lọc người nói dài trên 15 phút, ECAPA lọc đúng người, `collect-lora --from-pool` | Kênh công khai, ghi nguồn |
| 4 | Giọng dịch vụ trả phí qua API chính thức (Vbee, FPT.AI, ElevenLabs, Gemini) | Gọi API khi cần, không clone | Kênh công khai theo điều khoản dịch vụ |
| 5 | Demo Vbee/ElevenLabs, giọng TikTok, model CC BY-NC (OmniVoice), preset trùng tên giọng thương mại hoặc người thật | Giữ làm mốc nghe và thử nội bộ, gắn `internal_only` | Không đăng kênh |

Với mỗi giọng mới: `enroll` từ 45 giây–2 phút (đủ sắc thái) → giữ riêng 2 đoạn làm mốc → `certify` → người dùng nghe → `certified`.

### Giai đoạn 5 · Engine mới

Thêm qua lớp `voice_studio/engines/base.py`. Mỗi engine mới chỉ được thêm khi `bench` trên 3 giọng đại diện cho kết quả tốt hơn VoxCPM2 hoặc VieNeu ở ít nhất một chỉ số chính mà không kém rõ ở chỉ số khác. Danh sách ứng viên ở mục 4.

### Giai đoạn 6 · LoRA cho giọng chủ lực

Chỉ làm cho giọng có quyền và có từ 15 phút dữ liệu sạch. Rút kinh nghiệm từ lần cô Mai: sửa lời và dấu câu của transcript trước khi tăng số phút; giữ trọng số gần đạt kể cả khi cổng kiểm báo trượt để người dùng nghe.

### Giai đoạn 7 · Gọi giọng cho video

"Dùng giọng X cho video Y" chạy theo thứ tự:

1. Tìm `X` theo tên, bí danh hoặc thẻ (ví dụ "nam Bắc giảng bài").
2. Lấy `card.tuning`, từ điển giọng và từ điển video.
3. Soát kịch bản theo `known_issues` của giọng trước khi chạy GPU (giống `dub --audit-only`).
4. Sinh giọng, kiểm, rồi dựng video bằng `vidgen build` theo mốc của giọng thật.

## 4. Model và nguồn giọng ngoài

Tra cứu ngày 19/12/2026 từ trang model Hugging Face, README GitHub và bài báo. Mọi điểm tiếng Việt dưới đây do tác giả model tự công bố, chưa có so sánh độc lập.

### 4.1. VieNeu: việc rẻ nhất, làm trước

- Trang [VieNeu-TTS-v3-Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) ghi Apache-2.0 cho model và cho preset (`voices_v3_turbo.json`), cho phép dùng âm thanh sinh ra trong nội dung thương mại. Tác giả tự xác nhận người đọc đã đồng ý; đây là lời tác giả, không phải giấy đồng ý gốc. Cần sửa `license_warning` và tài liệu đang ghi CC BY-NC.
- 11 preset Turbo chưa có trong kho: Xuân Vĩnh, Thanh Bình, Ngọc Linh, Đoan Trang (Bắc); Thục Đoan, Minh Triết, Đức Trí, Kim Thanh, Adam (Nam); Ngọc Huyền, Phạm Tuyên.
  - **Thêm ngay 9 giọng đầu**, chạy `certify` như giọng khác.
  - **Không dùng đăng kênh** "Ngọc Huyền" (trùng tên giọng thương mại Vbee) và "Phạm Tuyên" (trùng tên người nổi tiếng). Giữ `internal_only`.
- Preset Nano (11 giọng, có Ái Hân, Hữu Quân, Xuân Tiên) chất lượng thấp hơn Turbo, chỉ thử sau.
- VieNeu v4 chỉ có qua API, không mở mã.

### 4.2. Engine đáng thử

**Kết quả chuẩn bị.** Đã nạp được trọng số MOSS-TTS Local v1.5 4B và ViZipVoice ở hai môi trường riêng. Chưa có kết quả so sánh ba giọng. Chưa thêm engine chính thức. Cần nguồn thu độc lập của Empire Nam cho phép so màu giọng. Thử nghiệm dùng `voice_studio/tools/engine_spike.py` với `--check` để nạp, `--voice` để sinh, rồi `score_external_wavs` trong môi trường chính. Chỉ xem xét khi thắng điểm tổng hợp ít nhất hai giọng và không tăng lỗi tiếng Việt ở cả ba.

| Thứ tự | Model | Giấy phép | Bằng chứng tiếng Việt | Vừa 12 GB? | Đề xuất |
|---|---|---|---|---|---|
| — | [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Apache-2.0 | Bảng của tác giả: WER 3,31, SIM 80,6 trên bộ thử tiếng Việt | Có, khoảng 8 GB | Giữ làm engine clone chính |
| — | VieNeu v3 Turbo | Apache-2.0 | 10.000 giờ Việt–Anh, 48 kHz | Có | Giữ cho preset gốc và chạy nhanh |
| 1 | [MOSS-TTS v1.5](https://github.com/OpenMOSS/MOSS-TTS) (8B, bản 4B) | Apache-2.0 | Thêm tiếng Việt từ 05–06/2026, chưa công bố điểm | 8B qua llama.cpp khoảng 8 GB; 4B chưa kiểm | Thử A/B cho giọng kể chuyện, tài liệu |
| 2 | [ViZipvoice](https://huggingface.co/anphunl/ViZipvoice) | Apache-2.0 | Khoảng 6.500 giờ tiếng Việt, kèm 30 giọng mẫu; chưa có số đo; 24 kHz | Có, model nhỏ | Thử nhanh; 30 giọng mẫu cần kiểm nguồn trước khi đăng |
| 3 | [Qwen3-TTS-1.7B-Vi](https://huggingface.co/beyoru/Qwen3-TTS-12Hz-1.7B-Vi) (cộng đồng) | Apache-2.0 theo model gốc | CER 0,065 trên 24 câu; chỉ giọng Bắc; câu dài chưa thử | Có thể | Thử sau cùng |
| Chỉ đo nội bộ | [G-OmniVoice](https://huggingface.co/danhcao/v-omnivoice), KhanhTTS-OmniVoice | Thẻ ghi Apache nhưng model gốc [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) là CC BY-NC | Số tự công bố cao nhất: WER 0,026, SIM 0,89 (VieNeu 0,055 / 0,78) | Có, 0,6B | Dùng làm mốc so trong `bench`, không đăng kênh |

**Bỏ qua:** viXTTS, các bản F5-TTS tiếng Việt, Viterbox, Fish Audio S2, Higgs Audio v3, VietTTS (giấy phép phi thương mại); Chatterbox, Higgs v2, IndexTTS2, CosyVoice 3, VibeVoice, Spark-TTS, Orpheus (không hỗ trợ tiếng Việt hoặc chưa tìm thấy bằng chứng).

### 4.3. Dataset

Hầu hết dataset tiếng Việt lớn chỉ cho nghiên cứu: viVoice (1.017 giờ, CC BY-NC-SA), PhoAudiobook (941 giờ sách nói, chỉ nghiên cứu), VIVOS (CC BY-NC-SA). Common Voice là CC0 nhưng ít và nhiễu. InfoRe 25 giờ một người đọc có bản sao ghi CC BY-4.0 nhưng chưa xác minh được nguồn gốc. `bonelag/ccvoice` có tên giọng giống TTS thương mại, tránh dùng.

Kết luận: **không có bộ giọng phòng thu tiếng Việt nào vừa dùng thương mại vừa có giấy đồng ý rõ ràng.** Giọng chủ lực cho kênh công khai nên đến từ người đọc thật có đồng ý (ưu tiên 1 ở giai đoạn 4) hoặc preset VieNeu đã lọc tên.

Các giọng `hf-*` hiện có lấy từ `Phitran21/Vietnamese-Adam-TTS-50h` và `dolly-vn/dolly-audio-1000h-vietnamese`. Cần kiểm giấy phép hai dataset này trước khi chuyển sang `certified`.

### 4.4. Mốc trả phí để so

| Dịch vụ | Tình trạng tiếng Việt cuối 2026 | Ghi chú |
|---|---|---|
| ElevenLabs | `eleven_v3`, `eleven_v4`, `v4_turbo` có tiếng Việt; `multilingual_v2` không có | Theo tài liệu model của ElevenLabs |
| Google Gemini TTS | Tài liệu AI Studio liệt kê tiếng Việt cho `gemini-3.8-flash-tts` | Repo đã có adapter Gemini, cần kiểm tên model hiện dùng |
| Azure | HoaiMy, NamMinh vẫn là giọng thần kinh đời 2020 | Edge dùng các giọng này, miễn phí |
| Vbee, FPT.AI, Viettel AI, Zalo AI | Chưa tìm thấy thông tin phát hành 2026 đáng tin | — |

### 4.5. Thực hành tốt nên áp dụng

- Mẫu tham chiếu 6–12 giây, đúng một người, không nhạc, cùng nhịp và cảm xúc với kiểu đọc cần dùng. Mỗi kiểu đọc một mẫu.
- Lọc nhiễu mạnh làm tăng điểm độ sạch nhưng giảm độ giống ([arXiv 2602.05770](https://arxiv.org/html/2602.05770v1)). Khi `enroll` có tách nhạc HDemucs, so thêm bản thô hoặc lọc nhẹ.
- LoRA: 5–10 phút là đủ chạy; 20–30 phút sạch, phủ đủ 6 thanh, số và từ mượn tiếng Anh cho chất lượng phòng thu.
- Mỗi câu chấm ba thứ: CER sau chuẩn hoá, ECAPA, điểm tự nhiên (UTMOSv2, DNSMOS hoặc NISQA). Sinh 3–5 bản rồi chọn.
- Nghe mù theo bộ cân âm lượng, có lẫn mẫu trả phí. Theo dõi tỉ lệ thắng theo từng kiểu đọc.
- Master 48 kHz, -14 LUFS cho TikTok, true peak tối đa -1 dBTP.

## 5. Việc cần người dùng quyết

1. Cho phép cài gói mới vào `D:\AI\VoiceStudio\.venv` (UTMOSv2 để chấm độ tự nhiên; MOSS-TTS, ViZipvoice để thử engine)? Engine mới nên cài vào venv riêng để không làm hỏng môi trường đang chạy.
2. Kênh đăng công khai có dùng giọng nhóm 5 (CC BY-NC, demo Vbee) không? Nếu không, ưu tiên nhóm 1–3.
3. Có người đọc nào (giáo viên, người dùng) sẵn sàng thu 15–20 phút để làm giọng chủ lực?
4. Bắt đầu từ giai đoạn 0–2 trên ba giọng nam hiện tại để kiểm quy trình, rồi mới mở rộng?
