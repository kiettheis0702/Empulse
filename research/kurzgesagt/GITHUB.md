# Những repo giúp dựng phim giải thích

Đối chiếu ngày 19/12/2026 cho dự án gen-video. [Trở về sổ tay](README.md). Các liên kết tệp gắn với bản đã đọc. “Chạy thử” là chạy cục bộ phần được nêu, không hàm ý đã dựng trọn phim với repo đó. Không cài skill ngoài vào môi trường làm việc, không gọi nhà cung cấp giọng hay hình trả phí.

## Chọn theo việc đang vướng

| Cần giải quyết | Nên mở | Phần áp dụng ngay |
|---|---|---|
| Hình còn giống slide | [Demo lăng kính ngang](https://doorlessai.github.io/explainer-video/demos/kurzgesagt-cosmos/) · [dọc](https://doorlessai.github.io/explainer-video/demos/kurzgesagt-cosmos/?aspect=9:16) | Một vật được nhân vật tìm thấy, mang đi thử, rồi dùng để giải thích. Viết rõ vật tồn tại ở đâu sau mỗi lần đổi góc. |
| Bị đứt mạch khi chia theo câu đọc | [Mẫu phân cảnh Pronova](https://github.com/pronovahq/video-skill/blob/544723f3c185ffa67d158958eb1d0fee128a1781/skills/video-skill/references/storyboard-template.md) và [hợp đồng dữ liệu Nutshell](https://github.com/sharangbakshi/nutshell-studio/blob/4b7717ddddb1df174d169b9f23118ba1ab8c1785/skills/nutshell-video/references/timeline-contract.md) | Thời gian tuyệt đối cho lời, thời gian cục bộ cho động tác. Ghi trạng thái vào, ra và điều còn phải thấy ở cảnh sau. |
| Máy nhảy, hành động chưa rơi đúng lời | [Bộ kiểm của hey-naf](https://github.com/hey-naf/claude-kurzgesagt-animation/blob/3f1fa8c335ae1645aab9c4f46e4db2b4f8000920/EVAL.md) | Kiểm khung quan trọng, hướng máy, vùng nhìn thấy và khung bị mất. Với SVG, xuất tâm và biên của từng vật ở mỗi mốc từ hàm dựng. |
| Va chữ trong lúc bay qua | [BusyBee](https://github.com/BusyBee3333/animated-explainer-skills/blob/c1dd704921b6a7587efd8d611dbbb4838012760c/skills/gsap-explainer/tools/overlap-audit.js) | Ghi cặp va, lúc phát hiện và độ lấn lớn nhất. Quét dày quanh điểm cực trị, kiểm riêng nét xoay và mặt nạ. |
| Cảnh vũ trụ đơn điệu | [LeftSoft](https://github.com/LeftSoft/claude-kurzgesagt-style/blob/0b09408e8d9987e2e3806ead1820f6593565edda/analysis/visual.md) | Đo hai đoạn đại diện cùng thể loại, so độ sáng nền, độ phức tạp và nhịp đổi cỡ. Kiểm bằng mắt sau mỗi sửa. |
| Vật mềm chỉ biết phồng, xẹp | [OneTake, mô phỏng màng](https://github.com/Nael-Nathanael/onetake-videogen/blob/f2e28d8061809b77a993efa44659504758293575/remotion/src/illustrated/cell/sim.ts) | Khi biến dạng là nội dung, ràng buộc diện tích, độ uốn và va chạm của vật bên trong. |

## Hai liên kết được gửi

**[pronovahq/video-skill](https://github.com/pronovahq/video-skill/tree/544723f3c185ffa67d158958eb1d0fee128a1781) · MIT · đọc mã và biểu mẫu.** Điểm mạnh là bóc ý, lời đọc, nhịp, danh sách tài sản, bảng phân cảnh và kiểm thiết kế. Có tệp màu và icon TSX, chữ mẫu cho 1920 × 1080, không có bộ dựng phim hay tổng hợp giọng. [NOTICE](https://github.com/pronovahq/video-skill/blob/544723f3c185ffa67d158958eb1d0fee128a1781/NOTICE.md) xác nhận nguồn là [skindhu](https://github.com/skindhu/skind-skills/tree/main/skills/educational-video-creator), đã tách phần TTS và dựng Remotion ra. Câu lệnh trong README còn dùng tên promptmetrics. Không cần cài cả hai. Lấy cấu trúc bảng, vẽ lại vật gắn với đề tài, quy đổi nhịp sang thời gian thực. Màu và chữ mẫu thiếu căn cứ để áp cho mọi tập.

**[BusyBee3333/animated-explainer-skills](https://github.com/BusyBee3333/animated-explainer-skills/tree/c1dd704921b6a7587efd8d611dbbb4838012760c) · MIT · đã chạy.** [Mẫu HTML](https://github.com/BusyBee3333/animated-explainer-skills/blob/c1dd704921b6a7587efd8d611dbbb4838012760c/skills/gsap-explainer/scaffold.html) dùng khung 800 × 500, 5 cảnh lãi kép, GSAP 3.13.0, có rơi nén, hạt, lộ nét, đường bay và chuyển hình. Phải nhúng thư viện trước. Trong Chrome cục bộ, đã tua 9 vị trí, thử bộ kiểm với bước 0,5 s, và chèn cặp chữ giả đè nhau 47 px. Bộ kiểm nhận đúng cặp. Lượt quét đầu báo 0 / 3 / 3 / 9 / 3 cặp theo 5 cảnh. Đây là cảnh báo hình chữ nhật, mỗi cặp được gộp, không phải 18 lỗi đã xác nhận. Ở cảnh thứ hai, có thể thấy nhân vật đi vào vùng tiêu đề DEPOSIT ở cuối hoạt cảnh.

- Công cụ phụ thuộc vào `#xplStage`, `.xpl-scene`, `window.__xpl`, rộng chuẩn 800, bỏ tiền tố trước 0,8 s khi tự quét, bỏ chữ một ký tự và các hộp quá nhỏ, cắt danh sách báo cáo. Đây là rủi ro rõ ràng với S, V hoặc dấu toán học. Nó đọc trạng thái cuối của vài hiệu ứng CSS. Vẫn phải kiểm lúc chữ bay qua.
- Mốc tua GSAP và hoạt ảnh CSS chạy riêng. Các cảnh đầu có thời lượng hiển thị 15/24/22 s nhưng timeline quan sát được chỉ khoảng 11,92/13,25/13,69 s. Cảnh tiếp có vòng lặp. Cần một đồng hồ duy nhất cho render từng khung. Dùng lại ý tưởng chuyển động trên thời gian T của dự án. Tránh bê nguyên giao diện, kiểu chữ, linh vật, cơ chế phát và luồng ElevenLabs.
- Nếu không dùng GSAP, rơi vật theo quỹ đạo, chốt điểm tiếp xúc, ép dọc và nở ngang quanh điểm đó, rồi mới hồi. Chỉ làm khi lực va chạm có nghĩa. Chuyển nhiều vật thành một hình chỉ hợp khi vật mới thực sự đại diện cho tập cũ.

## Những nguồn bổ sung có bằng chứng triển khai

**[doorlessai/explainer-video](https://github.com/doorlessai/explainer-video/blob/47369c4ae24036b039a5edf14ee260b03a516355/styles/kurzgesagt-cosmos/demo/index.html) · MIT · đã chạy.** Bản thử 24 s, 30 fps, 5 góc ở 0 / 4,5 / 9 / 13 / 18,5 s. Dựng lại trang demo bằng tệp nguồn đi kèm, Chrome ở chế độ capture, 1920 × 1080 và 1080 × 1920. Quan sát 2,7 / 7,6 / 11 / 16,8 / 21 s, sau đó tua ngược 7,6 s. Lượt kiểm cuối không có pixel nào lệch quá 10 mức trên kênh RGB ở cả hai khổ khi quay lại. Có sai khác rất nhỏ trong so sánh tuyệt đối. Ở 16,8 s bản dọc, lăng kính thấp hơn, chú thích lên cao và chùm màu thoát mép. Ở 21 s, khuôn mặt xuống sát đáy khung dọc. Phải dàn cảnh riêng và kiểm vùng giao diện Shorts. Mẫu nằm gần cách làm HTML/Canvas hiện tại nhất trong số demo đã chạy. Có thể học cấu trúc chương, hàm vẽ tại t và bố cục. Độ tin cậy của mô hình quang học cần kiểm riêng nếu dạy vật lý.

**[LeftSoft/claude-kurzgesagt-style](https://github.com/LeftSoft/claude-kurzgesagt-style/tree/0b09408e8d9987e2e3806ead1820f6593565edda) · MIT · đọc mã, số liệu và xem [bảng khung hình](https://github.com/LeftSoft/claude-kurzgesagt-style/blob/0b09408e8d9987e2e3806ead1820f6593565edda/film/evidence/sheet_final.jpg).** Bốn phim ngang, mỗi phim đo hai cửa sổ 60 s. Có phim HyperFrames 40 s, 11 phiên bản. [Nhật ký](https://github.com/LeftSoft/claude-kurzgesagt-style/blob/0b09408e8d9987e2e3806ead1820f6593565edda/film/VERSIONS.md) ghi lần sửa đúng hướng kính thiên văn và hình cảnh lại làm số chỉ tiêu đạt giảm từ 56 xuống 48 trên 68. Mã [đo hình](https://github.com/LeftSoft/claude-kurzgesagt-style/blob/0b09408e8d9987e2e3806ead1820f6593565edda/tools/visual_metrics.py) thu về 480 × 270 và 960 × 540. Cần đổi kích thước, bố trí các vùng và đo lại mẫu dọc trước khi áp cho Shorts. Mẫu trùng với nghiên cứu này là Neptune. Mốc bỏ quảng cáo đầu khoảng 12 s được kiểm lại trực tiếp.

**[maxeffortyt/kurzgesagt-style-explainer](https://github.com/maxeffortyt/kurzgesagt-style-explainer/tree/5e74f8303c728d52bdf2feac95cfdd92f49349f2) · MIT · đã chạy hai công cụ.** [Bộ đo](https://github.com/maxeffortyt/kurzgesagt-style-explainer/blob/5e74f8303c728d52bdf2feac95cfdd92f49349f2/tools/style_metrics.py) và [bộ tính điểm](https://github.com/maxeffortyt/kurzgesagt-style-explainer/blob/5e74f8303c728d52bdf2feac95cfdd92f49349f2/tools/similarity.py) dùng hồ sơ 8 mẫu, đo ở 10 Hz, thu về rộng 320 px. Chạy mỗi đoạn từ đầu với `--max-seconds 60`. Công cụ trả 601 mẫu, từ 0 đến 60 s. [Dữ liệu từng chỉ số](diagnostic.csv).

| Đoạn | Điểm công cụ | Cặp có hoạt động | Diện tích thay đổi TB | Độ bão hòa TB |
|---|---:|---:|---:|---:|
| Tủ lạnh | 86,3 | 79,0% | 5,12% | 74,4% |
| Trái Đất quay | 84,6 | 90,7% | 6,97% | 78,0% |
| Ký ức, ngang | 81,2 | 97,7% | 8,92% | 84,4% |
| Mai WILL | 89,3 | 93,2% | 5,45% | 67,4% |
| Mai HAD, video 4 | 79,1 | 55,5% | 3,33% | 59,9% |

Một cặp có hoạt động nếu hơn 0,5% số điểm ảnh lệch trên 18 mức xám. Cả phụ đề và chuyển cảnh đều có thể làm chỉ số tăng. Chỉ số máy quay dựa trên ước lượng dịch ảnh toàn khung. Đó không phải phép tách camera ra khỏi nhân vật. So sánh ngang và dọc còn bị ảnh hưởng bởi tỉ lệ khung. Kết quả WILL minh họa giới hạn của điểm tổng. Dùng số để tìm đoạn cần mở lại, sau đó quan sát xem vật có tác động qua lại, tư thế có đổi và cảnh có chứng minh đúng ý không.

**[hey-naf](https://github.com/hey-naf/claude-kurzgesagt-animation/tree/3f1fa8c335ae1645aab9c4f46e4db2b4f8000920) và [hellodawood](https://github.com/hellodawood/opus-5.5-kurzgesagt-motion/tree/d607974314eb22d83f4650574a10cad4b5224f71) · MIT · đọc và so mã.** Nhiều tệp giống nhau. Cả hai có bảng thời gian từ, nhịp, hàm tua khung, kiểm máy, khung hình và mã âm thanh. Bản hey-naf thêm xử lý âm thanh ngoại tuyến. [Toledo](https://github.com/hey-naf/claude-kurzgesagt-animation/blob/3f1fa8c335ae1645aab9c4f46e4db2b4f8000920/examples/toledo-war/GEO.md) thiếu geo.js theo chủ đích. Apollo 13 cung cấp dữ liệu nhịp và khung, không có trọn mã phim trong thư mục ví dụ ở bản đã kiểm. Học quy trình QA, tránh coi đây là hai bằng chứng độc lập.

**[OneTake](https://github.com/Nael-Nathanael/onetake-videogen/tree/f2e28d8061809b77a993efa44659504758293575/examples/cell) · MIT · xem bảng hình và đọc mã.** Ví dụ Cell 20 s ở 60 fps dùng vòng 64 điểm và 4 bước con. Giá trị nằm ở mô phỏng cục bộ. Bảng hình cho thấy chất liệu mềm, nét bao và ánh sáng riêng. Không có cơ sở để chuyển cả hệ dựng hay cài AI chỉ vì ví dụ này.

## Các repo đã sàng lọc thêm

| Repo | Kết luận trong phạm vi đã xem |
|---|---|
| [artemnovitckii](https://github.com/artemnovitckii/claude-animation-skills/tree/e225238a715e5533c0c8f1579eb159a2b849760a/skills/kurzgesagt) | Mẫu dọc SVG/GSAP có biến đầu vào cố định, tiện thử bố cục. Dùng lặp dễ tạo lại một khuôn. |
| [tugrulz](https://github.com/tugrulz/kurzgesagt-style/tree/caea3cc3d005fe58304486b31dbe86fd6bf12516) | Hướng dẫn mỹ thuật cho Remotion. Có thể tham khảo khi viết brief, thiếu bằng chứng render ở mức cần cho bài này. |
| [sharangbakshi](https://github.com/sharangbakshi/nutshell-studio/tree/4b7717ddddb1df174d169b9f23118ba1ab8c1785) | Khai báo dữ kiện, tài sản, khoảng im lặng và mạch nối. Chưa thấy tệp LICENSE cấp repo ở bản kiểm tra. Chỉ tham khảo cách tổ chức. |
| [akunumanarif](https://github.com/akunumanarif/kurzgesagt-animation-skill/tree/4b69d35143e3e6dbffb6d067d1173a94500b25b4) | Có tài liệu thời gian từng từ, mã Python vẽ người và bối cảnh cho các dự án cụ thể. Chưa thấy LICENSE cấp repo ở bản này. |
| [travelert698](https://github.com/travelert698/Kurzgesagt-Video-Skill/tree/c23303777f909bb6418050690b60bd64d82dc4c2) | Cây Git chỉ có một ZIP. Đã xem danh mục tệp trong ZIP, chưa chạy script. |
| [Marwanenoudouar10](https://github.com/Marwanenoudouar10/motion-explainer/tree/b0ec17d4aab89ff1a812d64af6e4025d5670c0d1) | Mẫu tổ chức dự án Remotion rộng hơn phạm vi này, chưa thử render. |

Không nhập mã, nhạc, giọng, hình, nhân vật hay font từ các repo vào sản phẩm. Nhãn MIT ở trên ghi nhận tệp ở cấp repo, không kết luận về mọi phụ thuộc hoặc tài sản. Khi cần đưa mã cụ thể vào dự án, đọc giấy phép tại commit tương ứng và giữ thông báo cần thiết. Mọi lần dùng API trả phí cần được duyệt riêng.
