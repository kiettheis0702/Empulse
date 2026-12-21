# Kế hoạch lồng giọng song ngữ Việt–Anh cho `htht-zine`

Video: `output/htht-zine.novoice.mp4` (168,4 s, hình đã cố định). Giọng: `co-mai-lora-d` (chị Mai, VoxCPM2 + LoRA D).
Công cụ: `.\voice_studio\vs.ps1 dub projects/htht-zine/htht_zine_cues.json` (khóa từng câu vào mốc hình, cache theo câu, chạy lại riêng câu bằng `--resynth`).

Mục tiêu "nghe song ngữ tốt" gồm 5 điều, theo thứ tự ưu tiên:

1. Phần tiếng Việt giữ đúng 6 thanh, không bị "lơ lớ" vì dính sang tiếng Anh.
2. Câu ví dụ tiếng Anh nghe như người dạy tiếng Anh đọc: rõ âm cuối (`lost`, `finished`, `gone`), đúng trọng âm, cùng màu giọng chị Mai.
3. Từ khóa ngữ pháp (`have`, `has`, `since`, `for`, `not`…) đọc **một kiểu thống nhất** suốt video.
4. Không nhảy tông, nhảy âm lượng ở chỗ nối Việt → Anh.
5. Vừa khung hình, không bị nén nhanh đến mức méo thanh.

---

## 1. Hiện trạng: máy sẽ đọc 50 câu bằng chế độ nào

VoxCPM2 trong ViVoice chọn chế độ cho từng câu theo luật trong `voice_studio/engines/voxcpm_engine.py`. Tôi chạy bộ chia câu thật của ViVoice trên `htht_zine_cues.json` và áp đúng luật chọn chế độ (không tốn GPU):

| Chế độ | Số câu | Cách đọc | Rủi ro |
|---|---|---|---|
| `continuation` (Việt thuần) | 19 | Nối theo câu mồi giọng chị Mai | Thấp |
| `bilingual_splice` | 4 | Phần Việt đọc kiểu `continuation`, phần Anh đọc riêng bằng `reference` giọng Mỹ, rồi nối lại | **Tốt nhất** cho câu ví dụ |
| `continuation+EN` | 14 | Từ tiếng Anh lẻ đọc trong luồng tiếng Việt | Từ Anh dễ thành giọng Việt: bản trước ASR nghe `have/has` → "hát/hép" |
| `bilingual_ref` | 15 | Cả câu đọc bằng `reference` với lời nhắc "Vietnamese + English" | **Thanh tiếng Việt dễ trôi.** Bản trước: "như là" → "you like", "have, has" → "Hermes", "since, for" → "Sims 4" |

Khi nào máy chọn `bilingual_splice` (điều kiện trong code `_can_cleanly_split_bilingual`):

- câu có **đúng 2 đoạn**: Việt trước, Anh sau;
- đoạn Việt **≥ 3 từ**, đoạn Anh **≥ 2 từ**;
- đoạn Việt **kết thúc bằng dấu `:` `,` `;` `.`**, hoặc đoạn Anh dài ≥ 4 từ và từ Việt cuối không nằm trong nhóm "chưa trọn ý" (`câu`, `như`, `là`, `với`, `và`, `hoặc`, `cụm`…).

Câu có ≥ 3 từ tiếng Anh, hoặc ≥ 30 % số từ là tiếng Anh, mà không thỏa điều kiện trên thì rơi vào `bilingual_ref`. Vì vậy `Ví dụ như câu <en>She has lost her key.</en>` đang rơi vào `bilingual_ref`: từ cuối "câu" thuộc nhóm "chưa trọn ý" và không có dấu `:`.

**Kết luận:** muốn nghe song ngữ tốt, việc chính là **đưa càng nhiều câu càng tốt về `bilingual_splice` hoặc `continuation`**, và gần như bỏ hẳn `bilingual_ref`.

---

## 2. Ràng buộc: không đổi chữ trên màn hình

Phụ đề đã in vào hình theo `projects/htht-zine/project.json`. Vì vậy khi sửa lời đọc trong `htht_zine_cues.json`:

- **Được phép** (người xem không thấy khác):
  - thêm hoặc bớt dấu câu (`:` `,`);
  - đặt hoặc bỏ thẻ `<en>`;
  - tách một câu thành 2 cue tại ranh giới từ;
  - viết phiên âm cho từ cần đọc kiểu Việt (phụ đề vẫn hiện `have`, giọng đọc "hép");
  - viết số thành chữ trong `<en>`.
- **Không được phép:** thêm hoặc bớt từ ("ta có câu sau:", "nhé"…). Nếu thật sự cần, phải sửa cả `project.json` rồi dựng lại hình bằng `build_novoice.py`.

---

## 3. Các luật viết lại

### Luật S: câu ví dụ tiếng Anh thêm dấu `:` để thành `bilingual_splice`

`Ví dụ như câu <en>She has lost her key.</en>` → `Ví dụ như câu: <en>She has lost her key.</en>`

Đoạn Việt "Ví dụ như câu:" có 4 từ và kết thúc bằng `:` nên đủ điều kiện nối. Áp cho `08_th1_2`, `11_th2_2`, `14_th3_2`.

### Luật T: tách câu dài nhiều đoạn thành 2 cue, mỗi cue một kiểu

Cắt tại ranh giới từ. Mốc cắt lấy từ mốc từng từ của bản đọc thử (script `build_novoice.py` đã có dữ liệu này, chỉ cần thêm chức năng tách: xem mục 6). Ví dụ:

| Cue gốc | Tách thành | Chế độ dự kiến |
|---|---|---|
| `46_warn_1` "Các em nhớ nhé, <en>yesterday, last week, last year, two days ago</en> thường đi với thì quá khứ đơn." | `Các em nhớ nhé: <en>yesterday, last week, last year, two days ago.</en>` + `thường đi với thì quá khứ đơn.` | splice + Việt thuần |
| `20_havehas_1` "…chúng ta dùng <en>have</en> cho các ngôi <en>I, you, we, they.</en>" | `Các em lưu ý, chúng ta dùng <en>have</en>` + `cho các ngôi: <en>I, you, we, they.</en>` | từ khóa (luật K) + splice |
| `21_havehas_2` | `Còn dùng <en>has</en>` + `cho các ngôi: <en>he, she, it.</en>` | từ khóa + splice |
| `28_since_3` | `<en>Since</en> đi với mốc thời gian,` + `ví dụ như: <en>since twenty twenty, since Monday, since last year.</en>` | từ khóa + splice |
| `39_err1_3` | `Câu <en>She have finished</en> là sai,` + `phải sửa thành: <en>She has finished.</en>` | A/B + splice |
| `41_err2_2`, `45_err3_2` | tách tương tự tại "phải sửa thành:" | A/B + splice |
| `35_sig2_2` | `Cụm <en>so far</en> và <en>up to now</en>` + `nghĩa là cho đến nay.` | A/B + Việt thuần |
| `02_hook_2` | `Thì này thường xuyên … dễ nhầm công thức,` + `cách dùng have với has, và since với for.` | Việt thuần + từ khóa |

### Luật K: từ khóa ngữ pháp đứng lẻ trong câu Việt (`have`, `has`, `since`, `for`, `not`)

Đây là chỗ khó nhất và **phải nghe mới chọn được**. Có 2 cách:

- **K1: giữ `<en>have</en>`.** Từ đọc theo kiểu Anh, nhưng nằm trong luồng tiếng Việt nên thường ra giọng lai.
  - Câu có ≥ 3 từ khóa (ví dụ "thêm <en>not</en> ngay sau <en>have, has</en>") sẽ bị đẩy sang `bilingual_ref` và làm hỏng thanh tiếng Việt của cả câu.
- **K2: viết phiên âm Việt, không thẻ.** Ví dụ "hép", "hét", "xin", "pho", "nót".
  - Ra đúng kiểu cô giáo Việt đọc trên lớp, thanh tiếng Việt của cả câu an toàn tuyệt đối (`continuation` thuần).
  - Đây là cách bạn đã chọn cho `tu vớp` ngày 18/11/2026.
  - Phụ đề trên hình vẫn là `have/has`.
  - Lợi thêm: câu như `29_for_1` thành `Còn pho đi với khoảng thời gian, như là: <en>for two years, for three days, for a long time.</en>`, đúng 2 đoạn nên **tự thành splice** mà không cần tách.

Cue chịu ảnh hưởng: `02b`, `17`, `18`, `19`, `20a`, `21a`, `25`, `26`, `28a`, `29`, `30`, `38`, `42`, `43`, `49`.

**Phiên âm để thử** (chưa chốt, chờ bạn nghe):

| Từ | Ứng viên 1 | Ứng viên 2 |
|---|---|---|
| have | hép | hev |
| has | hét | hát |
| since | xin | xin-x |
| for | pho | |
| not | nót | |

Tôi nghiêng về **K2 cho 5 từ chức năng này**, vì chúng xuất hiện dày (khoảng 30 lần) và cần đọc thống nhất. Ngược lại, **câu ví dụ và từ vựng dấu hiệu luôn giữ tiếng Anh thật** (xem luật V).

### Luật V: từ vựng dấu hiệu (`already`, `just`, `yet`, `ever`, `never`, `recently`, `lately`, `so far`, `up to now`)

Giữ `<en>` vì học sinh cần nghe đúng phát âm Anh của từ vựng. Các câu "Gặp từ <en>already</en> nghĩa là đã rồi." sẽ đọc kiểu `continuation+EN`. Nếu khi nghe thấy từ Anh bị Việt hóa, có 2 phương án dự phòng:

- (a) tách thành 3 cue `Gặp từ` / `<en>already.</en>` / `nghĩa là đã rồi.`. Cue giữa toàn tiếng Anh nên đọc bằng `reference_en`, đúng giọng Mỹ. Nhược điểm: cue "Gặp từ" rất ngắn, nhịp có thể hơi rời.
- (b) ghi phiên âm vào `D:\AI\VoiceStudio\custom_lexicon.json`.

Chỉ dùng dự phòng cho từ nào nghe thực sự lỗi.

### Luật N: số và tên riêng

- Số trong câu Anh viết thành chữ: `since twenty twenty`, đã làm. Bản trước ASR nghe "2020" thành "two thousand twenty".
- `Da Nang` để nguyên trong câu Anh. ASR tiếng Việt báo "đà nẵng" là báo nhầm vô hại.

---

## 4. Thử A/B trước khi chạy cả bài (khoảng 5 phút GPU)

Không chạy cả 50 câu ngay. Làm một file thử `projects/htht-zine/pilot_cues.json` gồm 8 câu khó, mỗi câu 2–3 biến thể, đặt nối tiếp trên một video đen 60 giây không có nền âm:

| Câu thử | Biến thể |
|---|---|
| `17_formula_2` (2 từ khóa) | K1 / K2 (hép-hét) / K2 (hev-hát) |
| `18_formula_3` (3 từ khóa) | K1 / K2 |
| `26_since_1` | K1 / K2 |
| `42_err2_3` | K1 / K2 |
| `08_th1_2` | gốc (`bilingual_ref`) / luật S (splice) |
| `20_havehas_1` | gốc / tách T + K2 |
| `46_warn_1` | gốc / tách T |
| `39_err1_3` | gốc / tách T |

Chạy `--audit-only` rồi chạy thật, mở `review.html`, nghe theo **phiếu nghe** ở mục 5. Bạn chọn biến thể thắng cho từng luật. Tôi áp luật đã chọn cho toàn bộ 50 câu.

---

## 5. Kiểm chất lượng

### Kiểm tự động (từ `manifest.json` của bản dub)

| Chỉ số | Ngưỡng | Ghi chú |
|---|---|---|
| `mode_used` | khớp với dự kiến ở bảng mục 3 | Câu dự kiến splice mà ra `bilingual_ref` thì sửa dấu câu |
| `syllable_errors` trên phần tiếng Việt | 0 | Mỗi lỗi dấu là chạy lại câu đó bằng `--resynth <cue_id>` |
| `timbre_similarity` | ≥ 0,55 | Bản trước có câu 0,48: chạy lại câu đó |
| `tempo_used` | ≤ 1,12 cho câu nhiều thanh; ≤ 1,28 tuyệt đối | Trên 1,12 chưa có bài nghe nào xác nhận an toàn cho thanh hỏi, ngã |

**Giới hạn đã biết:** ASR kiểm tra là Whisper tiếng Việt, nên không chấm đúng phần tiếng Anh ("have" → "hát" chưa chắc là lỗi). **Đề xuất thêm** một bước nhỏ, chưa có trong ViVoice: cắt riêng đoạn tiếng Anh của các câu splice, cho Whisper chạy với `language="en"`, so với câu gốc. Bước này bắt được lỗi nuốt âm cuối (`lost` → `loss`, `gone` → `gun`).

### Phiếu nghe tai (quyết định cuối cùng)

Nghe bằng tai nghe, theo `review.html`:

1. Thanh tiếng Việt ở ngay trước và ngay sau đoạn tiếng Anh có bị lệch không ("câu" → "cậu", "ngôi" → "ngồi")?
2. Câu ví dụ tiếng Anh: âm cuối `-st`, `-d`, `-n` có rõ không? Trọng âm `vi-SI-ted`, `FI-nished` đúng không?
3. Chỗ nối Việt → Anh: có hụt hơi, nhảy cao độ hay to nhỏ khác nhau không?
4. Từ khóa `have`/`has` đọc có thống nhất suốt video không?
5. Có câu nào bị nén nhanh nghe "gấp" không?
6. Màu giọng có giữ là chị Mai từ đầu đến cuối không?

Điểm tự động chỉ dùng để lọc. **Tai người nghe quyết định**, đúng theo quy định trong AGENTS.md.

---

## 6. Việc cần làm (theo thứ tự)

1. **Bổ sung `build_novoice.py`** (khoảng 40 dòng): đọc file `cue_overrides.json` gồm `{cue_id: {"text": "...", "split_at": "phải sửa thành"}}`, rồi tự chia mốc theo thời gian từng từ có sẵn. Mỗi lần sửa chỉ cần chạy `build_novoice.py --cues-only` để xuất lại cues, **không cần render lại hình**.
2. Tạo `pilot_cues.json` và video đen 60 s. Codex chạy dub thử; bạn nghe và chọn luật K1/K2 cùng phiên âm.
3. Viết `cue_overrides.json` cho toàn bài theo luật đã chọn. Chạy `--audit-only`, rồi chạy dub cả bài.
4. Đọc `manifest.json`: câu nào vượt ngưỡng thì `--resynth <cue_id>` (các câu còn lại giữ cache).
5. Nghe theo phiếu nghe. Ghi kết quả vào `projects/htht-zine/QA-GIONG.md` gồm: câu đã sửa, giọng thực tế, những gì chưa nghe kiểm được.
6. **Tùy chọn, nếu phần tiếng Anh vẫn chưa ổn:** làm lại ngăn mồi `bilingual` của giọng `co-mai`.
   - Ngăn này hiện dùng câu "Ai lại thuộc vào trong cái nhóm là u vê kép giây…". Phần "u vê kép giây" là Whisper chép sai một chữ viết tắt tiếng Anh, nên lời mồi không khớp tiếng.
   - Cách làm: lấy một đoạn 6–10 s trong bài giảng gốc, nơi chị Mai đọc trọn một câu tiếng Anh, chép lời chính xác, rồi thay vào ngăn mồi này.
   - Việc này chỉ cải thiện các câu `bilingual_ref` và `continuation+EN`. Phần tiếng Anh của câu splice dùng `reference` nên không bị ảnh hưởng.

---

## 7. Điều cần bạn quyết

- **Từ khóa:** K2 (phiên âm kiểu cô giáo) hay K1 (giữ tiếng Anh) cho `have`, `has`, `since`, `for`, `not`? Hay để A/B quyết?
- **Câu kết `50_outro_1`:** khung 4,1 s, hơi chật. Giữ nguyên chữ và chấp nhận nén lên khoảng 1,2x, hay rút gọn (khi đó phải dựng lại phụ đề cảnh cuối)?
- **Quyền dùng giọng:** giọng `co-mai` chưa có dấu xác nhận quyền `rights_confirmed` trong hồ sơ. Video vẫn là **bản nháp** cho tới khi bạn xác nhận chị Mai đồng ý dùng giọng clone.
