# Video 4 — 2 phút chinh phục thì Quá khứ hoàn thành · phong cách Kurzgesagt (bản "một thế giới liên tục")

Nội dung: Google Sheet "MAI TIẾNG ANH", hàng 31–36. Lời đọc giữ nguyên theo sheet.
Bản thử: `output/mai-qkht-kurz-test15.mp4` (16,4 s, **giọng Edge tạm** chỉ để canh nhịp; bản cuối Codex làm giọng studio).
Project này độc lập với bản VHS cũ `projects/mai-qkht/` (không lấy hình hay bố cục từ bản đó).

## 1. Video mẫu thực ra là gì
`youtube.com/watch?v=Vypqe4PBUQY` — "How to Make AI Animated Explainer Videos (Kurzgesagt Style)", kênh Founder Stack By Naz,
14:11, đăng 2026-11-11. Đây là **video hướng dẫn**, không phải video của Kurzgesagt. Họ làm 2 video giải thích kiểu
Kurzgesagt bằng Claude Code (Opus 5.5) + HyperFrames + giọng ElevenLabs. Mình đã đọc toàn bộ transcript (358 dòng),
cắt khung 5 đoạn thành phẩm (0:00–0:18 chuột, 2:00–2:33 hạt giống thô, 3:43–4:13 hạt giống có style, 8:17–9:50 tế bào,
10:50–12:15 nước sạch) và đo điểm cắt cứng bằng ffmpeg scene detect.

### 1a. Phương pháp họ dạy (và mình áp dụng thế nào)
| Bước của họ | Ý nghĩa | Ở đây |
|---|---|---|
| Thử 10 s trước khi làm cả video | kiểm tra pipeline và gu | bản thử 15 s này |
| Gửi **nhiều ảnh mẫu ở nhiều chủ đề**, yêu cầu Claude nghiên cứu màu, đổ bóng, ánh sáng, mức chi tiết | để Claude rút ra quy luật, không chép một hình | mục 1b + nghiên cứu 6 shorts Kurzgesagt ở `projects/mai-tld-kurz/STYLE.md` |
| **Tả chuyển động bằng lời** ("tiến lại gần khi hạt nứt, đi theo mầm, lùi ra khi lá mở") | ảnh tĩnh chỉ cho thấy vẻ ngoài, không cho thấy chuyển động | kịch bản camera ở mục 3 viết đúng kiểu đó |
| Lưu style thành **skill** (bản mô tả dùng lại) | video sau không phải giải thích lại | file này + `kit.js`; có thể đóng gói thành skill nếu bạn muốn |
| Viết kịch bản, **kiểm nguồn**, đọc thử thành tiếng | câu tự tin vẫn cần bằng chứng | lời đọc lấy nguyên từ sheet |
| **Thu giọng TRƯỚC, dựng hình SAU**, giữ nguyên giọng và chỗ nghỉ | hình rơi đúng vào chữ đang đọc | mọi chuyển động neo vào mốc từng chữ của giọng (`K.at('cụm từ')`); bản cuối dựng lại theo giọng studio |
| Xem lại: phát âm, nhãn chữ, hình có giải thích đúng lời không; sửa bằng mốc thời gian | | đã soi khung MP4 thật + vùng an toàn TikTok |
| Nhạc và SFX là bước hoàn thiện riêng | | đã gắn SFX theo chữ, nhạc nền nhỏ |

### 1b. Ngữ pháp hình đo được trên thành phẩm của họ
| Yếu tố | Quan sát (mốc trong video mẫu) |
|---|---|
| **Một thế giới, gần như không cắt cứng** | 0:00–0:18 (chuột → tế bào → ổ chuột) có **0 cú cắt cứng**; cú cắt đầu tiên ở 18,17 s là sang người dẫn. Chuyển cảnh bằng camera |
| **Cổng tròn đi sâu một tầng** | ~0:08: vòng tròn mở ra trên thân chuột con → bên trong là tế bào; cảnh phòng ngủ (8:30) có kính lúp tròn soi tế bào trong người đang ngủ |
| **Đi theo một vật xuyên suốt** | "follow one glass of water": vòi nước → ống dưới bồn → ống ngầm thành phố → mây → giọt mưa; hạt giống: camera bám mầm lên mặt đất |
| **Vật thể trải qua đúng quá trình đang kể** | chuỗi protein bị vòng vàng bao lại → vỡ thành hạt màu → kim năng lượng tăng |
| **Nhãn = chấm + đường mảnh + chữ thường** | "newborn", "food supply", "autophagy", "own proteins", "milk" hiện **đúng lúc giọng đọc chữ đó** |
| **Tiêu đề hai tông, hiện từng chữ theo giọng** | "What if every cell / **stopped recycling?**" (trắng + vàng), "look almost normal", "within **a day**" (đỏ hồng = tiêu cực); đặt ở khoảng trống trên cùng |
| **Đồng hồ đo trạng thái** | kim "energy", cột "amino acids / energy", đồng hồ quét kim cho "within a day" |
| **Trạng thái đổi bằng màu/ánh sáng** | chuột con chết thì bạc màu; cửa sổ đêm → sáng ("nothing obvious… at first") |
| Vẻ ngoài | khối phẳng không viền, **vệt bóng láng** phía trên, quầng sáng sau chủ thể, bụi/sao lấp lánh, **tiền cảnh mờ** (lá tối) tạo chiều sâu, nền gradient (tím đêm, hoàng hôn tím–cam) |
| Chuyển động | camera trôi chậm liên tục; tiến lại khi sự kiện xảy ra, lùi ra để lộ bối cảnh |

Không lấy: người dẫn, khung 16:9, các nhân vật/hình của họ hay của Kurzgesagt. Giữ thêm thứ TikTok cần: phụ đề, vùng an toàn.

## 2. Áp vào Video 4
- **Thế giới xuyên suốt = phòng tiệc Noel nhà bạn.** Ví dụ của bài "When I arrived, she had left" thành câu chuyện:
  chị Mai ôm quà tới lúc **8:00**, tiệc đã tàn (đĩa bánh chỉ còn vụn, nến vừa tắt còn khói, mũ tiệc đổ, ghế trống);
  **bong bóng ký ức** (cổng tròn học từ video mẫu) cho thấy lúc **7:00** cô bạn đã cầm túi quà ra về.
- **Màu = thời gian** (giữ suốt video): xanh Mai `#216151→#0C3730` = căn phòng (hiện tại của câu chuyện);
  **vàng** = hành động xảy ra SAU (quá khứ đơn, 8:00); **mint trên nền chàm** = hành động xảy ra TRƯỚC (had + V3, 7:00).
- Ba phần của bài là ba đồ vật trong phòng, được gắn nhãn khi giọng đọc tới: khung công thức trên tường = **cấu trúc**,
  bong bóng 7:00 / đồng hồ 8:00 = **cách dùng**, giấy ghi chú trên cửa (before, by the time, already) = **dấu hiệu nhận biết**.
- Sticker chị Mai: `mai-tuan-loc-hop-qua` (đồ tuần lộc ôm quà, đang chạy tới) — hợp "đến muộn".
- Vùng an toàn: x 120–960, y 160–1440, dưới y 840 không vượt x 780. Phụ đề dock x 130–770, đáy y 1432 (như Video 5).

## 3. Bản thử 15 s (`hook`, mốc theo giọng Edge tạm)
| Giây | Lời | Hình / camera |
|---|---|---|
| 0–1,6 | Chỉ với hai phút, | Cận đồng hồ tường. Kim chạy đúng **2 phút** 7:58 → 8:00, vòng vàng đầy dần; tiêu đề "Chỉ với **2 phút**" |
| 1,6–3,7 | chị Mai sẽ giúp các em nắm trọn kiến thức về | Camera lùi ra lộ cả phòng; cửa mở ánh vàng, chị Mai chạy vào ôm quà; đĩa trống, nến còn khói |
| 3,7–4,9 | thì quá khứ hoàn thành, | Bong bóng ký ức nảy lên: nền chàm, đồng hồ **7:00**, cô bạn cầm túi quà đi ra cửa rồi biến mất; tiêu đề "Quá khứ / **hoàn thành**" |
| 4,9–7,5 | từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. | Camera đẩy nhẹ; 3 nhãn chấm–đường hiện đúng chữ: **cấu trúc** → khung công thức, **cách dùng** → bong bóng, **dấu hiệu nhận biết** → giấy ghi chú (nảy lên) |
| 7,9–12,1 | Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. | Bài kiểm tra trồi lên; dấu đỏ **QUAN TRỌNG** đóng đúng chữ "quan trọng"; 3 đáp án viết tay *had left / had eaten / had seen* + dấu tích hiện trên "thường xuất hiện" |
| 12,1–13,8 | Cùng bắt đầu nhé! | Tờ giấy rút xuống, camera bay tới khung công thức |
| 13,8–16,4 | Đầu tiên là cấu trúc. | **Cổng tròn** mở từ giữa khung, camera lao xuyên qua → tầng chàm có sao: thẻ **S + HAD + V3** bật lần lượt, "hoặc V-ed"; tiêu đề "Đầu tiên là / **Cấu trúc**" |

## 4. Bản đầy đủ: 15 cảnh, đã dựng (2026-12-18, giọng Edge tạm)

| cảnh | thế giới | chuyển động chính (bám chữ) |
|---|---|---|
| hook | phòng tiệc xanh | đồng hồ → cửa ghi chú → bảng công thức → cổng tròn vào tầng chàm |
| form-1 | tầng chàm (cấu trúc) | thẻ S + HAD + V3 sáng theo chữ; leave→left, work→worked |
| form-2 | tầng chàm | thẻ NOT (hồng) rơi vào sau HAD; câu She had (not) left; hadn’t |
| form-3 | tầng chàm | HAD nhảy vòng lên đầu câu, thẻ "?"; câu đổi thành Had she left? |
| note | tầng chàm | HAD ở giữa, I/He/She/It (số ít) và We/They (số nhiều) nối vào |
| use-1 | cổng tròn đóng lại → phòng | trục thời gian: ① mint (xảy ra trước), ② vàng (hành động khác) |
| use-1b | phòng | thẻ câu; Mai bước vào, bong bóng 7:00: bạn đã rời đi; ① trước ② sau |
| use-2 / 2b | đêm, con đường năm 2017→2020 | vạch 2020; anh tốt nghiệp đi hết đường, tung mũ trước vạch |
| use-3 | phòng đêm | bong bóng: làm việc 8→17 h, pin tụt mint→vàng→đỏ; ngủ gục trên sofa |
| signs-1 | bảng ghim | dấu "?" → 7 tờ ghi chú trống ghim lên, mỗi chữ hiện đúng lúc đọc |
| signs-2 | bảng công thức | BY THE TIME + S + V2/ed (vàng, sau), S + had + V3/ed (mint, trước) |
| signs-3 | dải câu | kính lúp chỉ soi "after" ✗ → cả câu, đánh số ① she had left ② I arrived |
| recap | ngoài ngôi nhà đêm tuyết | 3 ô cửa sáng: cấu trúc / cách dùng / dấu hiệu |
| cta | ngôi nhà | nút Lưu video (bấm), Theo dõi, THCS, ngôi sao |

Màu xuyên suốt: mint = hành động trước (had + V3), vàng = hành động sau / mốc thời gian, hồng = NOT / cảnh báo.
Tuyết đêm màu chàm (không trắng) để phụ đề chữ trắng luôn đọc được.

## 4b. Chuẩn khung TikTok & kiểm tự động (bắt buộc trước khi giao)

Vùng an toàn (1080×1920): nội dung trong x 120–960, y 160–1440; dưới y 840 không vượt x 780 (cột like/comment/share).
Ngoài vùng chỉ được để đồ trang trí (đèn, cây thông, quà mờ tiền cảnh).

Ba lớp kiểm, chạy theo thứ tự:
1. `python -m vidgen qa projects/mai-qkht-kurz/<file>.json --widths 320,360,736` → phải `QA OK` (đè chữ–chữ, chữ–hình, tràn khung, đủ thời gian đọc).
2. `python projects/mai-qkht-kurz/zone_check.py work/<slug>/scenes/<id>.html` → phải `ZONE OK`. Kiểm **mọi khung** 30 fps
   (qa chỉ lấy 9 mẫu). Lỗi = vật có `data-key` hoặc chữ nằm ở vùng bị che ≥ 0,4 s khi camera đứng yên;
   lướt qua mép khi camera lia hoặc lúc vật vào/ra chỉ ghi info.
3. Sau `build`: `python tools/mp4_sheet.py output/<slug>.mp4 --every 1` + phủ vùng UI đỏ lên khung MP4 thật để nhìn.

Quy ước trong kit để qua kiểm:
- Mọi kích thước HTML (headline, phụ đề) dùng `rem` (1rem = 10 px ở 1080) để giữ đúng tỉ lệ ở mọi bề rộng.
- Nền nằm dưới chữ (giấy, note, bảng, ô công thức, bóng sàn, quầng sáng) gắn `data-vg-bg="1"`.
- Nhóm chữ của thế giới bọc `<g class="cull">`: ra khỏi khung camera thì mờ dần thay vì bị cắt ngang.
- Phụ đề `#kcap` mang `vg-caption-layer` + `data-qa-pass`.
- Vật chính gắn `data-key="tên"` để zone_check đo.
- Khi zoom vào một vật: đặt vật ở nửa trên màn hình (trên y 840), phần phòng còn lại mờ + tối (lấy nét sâu).
- Chuyển động vào: lò xo tắt dần (`K.spring`, ζ≈0,7, vọt ≤ 3 %), không dùng pop 0→1; chữ hiện trong 0,35–0,45 s, giữ ≥ ký tự ÷ 15 + 0,5 s.

## 5. File

- `zone_check.py` — kiểm vùng an toàn TikTok từng khung (xem §4b).
- `kit.js` — bộ dựng: camera (`K.camera`), cổng tròn (`K.deep` + `#iris`), nhãn chấm–đường (`K.label/showLabel`), tiêu đề/thẻ câu theo chữ
  (`K.headline`, opt `card`), thẻ/pill/sticker/springIn, đồng hồ, phụ đề (MAP phiên âm hét/hẹt/hed/hát/nót/vê ba → HAD/NOT/V3, PAIRS chống chữ lẻ),
  `ALIAS` cho mốc `at()` (đổi cách viết HAD không lệch hình).
- `scenes.js` (hook + phòng dùng chung `roomSVG/roomRest/roomFocus`), `scenes-form.js` (tầng chàm, 4 cảnh cấu trúc),
  `scenes-use.js` (5 cảnh cách dùng), `scenes-signs.js` (3 cảnh dấu hiệu + recap + cta).
- `make_scenes.py` → `custom/*.html`, `project.json` (giọng studio, Codex), `nhap-giong-tam.json` (Edge tạm, slug riêng), `test15.json`.
- `CODEX-VOICE.md` (việc của Codex), `VOICE-SCRIPT.md` (lời đọc + câu dễ sai), `subs_srt.py` (SRT theo phụ đề trên hình).
- Dựng lại bản nháp: `make_scenes.py` → `vidgen build projects/mai-qkht-kurz/nhap-giong-tam.json`.

## 6. Phân tích lại phần hình (2026-12-19, sau góp ý "đồ hoạ chưa giống video mẫu")

So khung thành phẩm của video mẫu (chuột / tế bào, giường ngủ, hạt giống, vòi nước) với bản nháp 15 cảnh:

| Yếu tố | Video mẫu | Bản nháp cũ | Hướng mới (v2) |
|---|---|---|---|
| Màu nền | chàm `#181860` / `#180048` (đo) | **gần như trùng** `#181860` / `#180048` | giữ; màu không phải chỗ lệch |
| Thứ lấp đầy khung | **một vật minh hoạ lớn** chiếm 50–80 % khung (tế bào, chuột trong ổ, giường) | **nút chữ** S / HAD / V3 + tiêu đề chiếm ~20 %; nửa dưới là gradient trống với 2 vòng tròn mờ | máy đồng hồ HAD chiếm ~50 % chiều ngang + mặt đất kín nửa dưới |
| Cách giải thích | **vật thể làm đúng quá trình** (vòng vàng bao chuỗi protein → vỡ thành hạt; kim năng lượng tụt) | luật ngữ pháp = chữ trong ô, mũi tên giữa hai nút | quả cầu *leave* chui vào máy HAD, kim **quay ngược**, ra quả cầu *left* (V3); *work* → *worked* (V-ed) |
| Lượng chữ | 1 tiêu đề 2 tông + 1–3 nhãn chấm–đường (khung `full_7`: 3 chữ) | 8–10 mẩu chữ một khung (tiêu đề 2 dòng, 3 ô, 2 nhãn, "hoặc V-ed", 2–4 pill) | tiêu đề hiện theo giọng + 1 nhãn; chữ còn lại nằm **trên vật** (biển HAD, chữ trên quả cầu) |
| Cách vẽ khối | gradient sáng trên–tối dưới, **viền đậm cùng tông** (không viền trắng), vệt bóng láng trên–trái, mảng tối đáy, quầng sáng màu | ô chữ viền trắng kiểu nút game; vật phẳng | thân máy, quả cầu, chuông, chân theo đúng công thức này |
| Chiều sâu | tế bào bên cạnh bị **khung cắt** (thế giới còn tiếp), tiền cảnh tối mờ, bụi li ti | nền trơn | đồng hồ mờ bị mép khung cắt, khối tối mờ tiền cảnh, vòng thời gian quay chậm, bụi bay |
| Thế giới | **một bảng màu** suốt đoạn (chàm + điểm cam/vàng/hồng/mint) | 5 thế giới khác màu: phòng xanh, tầng chàm, bảng ghim nâu, nhà đỏ trên tuyết, đường đêm | dự kiến: cả video một thế giới chàm đêm Noel, đổi bối cảnh bằng camera |
| Nhân vật | nhân vật vẽ đơn giản cùng nét vẽ | sticker ảnh chị Mai viền trắng, đứng lơ lửng | sticker giữ (nhận diện kênh) nhưng **đứng trên mặt đất**, bóng chàm, quầng sáng; nhãn "chủ ngữ" chỉ vào chị Mai |
| Chuyển động nền | luôn có gì đó trôi (bụi, kim, camera) | đứng yên giữa các nhịp | vòng/tick quay, bụi trôi, quả cầu nhấp nhô, camera trôi chậm |

Bản thử: `scenes-v2.js` (cảnh `v2-form-1`), `v2test.json` → `output/mai-qkht-kurz-v2test.mp4` (8,7 s, giọng Edge tạm),
ảnh so sánh `output/mai-qkht-kurz-v2test-so-sanh.jpg`. Kiểm: QA OK, ZONE OK.

Ý tưởng "vật làm quá trình" cho các cảnh còn lại (chưa dựng, chờ duyệt hướng):
- form-2 NOT: vòng hồng kẹp vào giữa HAD và V3, quả cầu *left* tắt sáng thành xám (việc **không** xảy ra).
- form-3 câu hỏi: biển HAD bật lên trước chị Mai, máy nghiêng thành dấu "?".
- note: 7 quả cầu chủ ngữ (I / You / He / She / It / We / They) cùng cắm vào một máy HAD, máy không đổi.
- use-1/1b: đường ray thời gian, hai quả cầu sự việc: ① mint (trước) nằm xa hơn về quá khứ, ② vàng (sau).
- use-2: con đường 2017 → cột mốc 2020; quả cầu "tốt nghiệp" dừng trước cột mốc.
- use-3: đồng hồ năng lượng (đúng như video mẫu) tụt từ 8 h đến 17 h → ngủ gục.
- signs: kính lúp tròn (cổng tròn của mẫu) soi các từ khoá dưới dạng quả cầu trong ống kính.
