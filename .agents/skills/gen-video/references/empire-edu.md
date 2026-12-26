# Video giáo dục Empire

Phạm vi: dòng video giáo dục trong dự án gen-video; không áp quy tắc này cho yêu cầu thuộc thương hiệu/phong cách khác.

## Bộ nhận diện TikTok (23/10/2026, chờ duyệt)

Người dùng muốn đăng TikTok, kênh "nhìn vào biết là Empire" (vương miện là đủ), mỗi dạng nội dung một kiểu,
và sau này Codex đọc project để tự làm video. Đã dựng:
- Kit nhận diện dùng chung `templates/empire/_kit/` + dạng đầu tiên `templates/empire/vi-sao/`: poster khung đầu làm ảnh bìa,
  watermark vương miện, nền navy kẻ lưới (hoặc kem), con dấu vương miện, bố cục theo vùng an toàn TikTok.
- Hình minh hoạ riêng từng video trong `projects/<slug>/visual.js`, chạy theo thời gian toàn video để vật thể liên tục qua các cảnh.
- 3 video thử `projects/empire-visao-01-kim-loai-go` (làm lại bài nhiệt để so A/B với bản cũ), `-02-noi-com`, `-03-ngan-da`.
- Đọc theo thứ tự: [`empire-brand.md`](empire-brand.md) (nhận diện, trường project.json), [`empire-visual.md`](empire-visual.md)
  (viết hình như đạo diễn motion, lỗi đã gặp, vòng kiểm), [`empire-content.md`](empire-content.md) (đề tài, kịch bản, đăng TikTok, kho ý tưởng).
- **Cập nhật 19/12/2026:** kit này KHÔNG còn là mặc định. Người dùng chê video Empire lặp một kiểu (thanh trên cùng + navy + vàng).
  Video Empire mới tự thiết kế từ đầu theo mục "Nhánh riêng kênh Empire" trong `SKILL.md` và `docs/EMPIRE-STYLE-LOG.md`;
  kit chỉ dùng khi người dùng gọi tên.

## Mẫu đã được duyệt

Ngày 21/10/2026 người dùng duyệt: “ok kiểu này ok rồi”, sau bản Suez motion v2.
Mục tiêu tiếp theo: “những cái hay hay rồi dẫn qua kiến thức học sinh học” và giữ chất lượng khi đổi chủ đề.

- Project chuẩn: `projects/empire-suez-motion/project.json`.
- Template chuẩn địa lý: `templates/empire/discovery-motion/`.
- MP4 chuẩn: `output/empire-suez-motion.mp4`; bản giao `H:/My Drive/VIDEO GEN EMPIRE/Empire-Suez-motion-v2.mp4`.
- SHA-256 bản được duyệt: `4e6debf9ec605cb31c31be24881e0098e07d8fe30c005b9fdfb1ceb2cb167e23`.
- Bằng chứng: `projects/empire-suez-motion/QA.txt`; chuỗi khung hình trong `output/empire-suez-motion-review/`.
- Bản `empire/discovery-light` cũ không phải chuẩn motion: người dùng nhận xét giống slide.
- Các đường dẫn tương đối tính từ repo root. Khi file tham chiếu không có, đọc source và QA; không tự nhận đã xem MP4.

## Mẫu thí nghiệm đang thử

- “Vì sao tàu thép vẫn nổi?”: `projects/empire-science-buoyancy/project.json`, template `templates/empire/science-lab/`.
- Storyboard và phép kiểm nội dung: `projects/empire-science-buoyancy/STORYBOARD.txt`, `qa_physics.py`; kết quả bàn giao trong `QA.txt` cùng thư mục.
- Dùng để tham khảo cách theo dõi một vật thể, thay điều kiện và quan sát kết quả. Các hình thân tàu, lực và tải được dựng riêng cho câu chuyện này; phải thay khi đổi chủ đề.
- Đây là mẫu mới chờ người dùng duyệt, chưa thay thế mốc chất lượng Suez đã duyệt.

## Chọn câu chuyện trước hình thức

Phản hồi 21/10/2026 khi phân tích video Aurora về chó gỗ xà cừ: người dùng nhấn mạnh vật thể này đã là trend TikTok Việt Nam, “sau đó mới đưa vào bài toán”. Khi phân tích video tham khảo hoặc chọn ý tưởng dựa trên meme/trend, tra bối cảnh và thời điểm lan truyền trước; ghi nguồn cùng ngày kiểm tra, phân biệt sức hút nhận ra meme với sức hút câu hỏi và cách dựng. Mạch có thể là trend quen thuộc → câu hỏi mới nảy sinh tự nhiên từ trend → mô hình/kiến thức học sinh → lời giải. Không ép mọi video phải bắt trend; không gọi trend cũ là đang hot nếu chưa kiểm lại, và không suy mức đóng góp vào lượt xem khi thiếu dữ liệu. Trường hợp tham khảo: [video Aurora](https://www.tiktok.com/@auroraadgnl/video/7681998184209599762); [Thanh Niên, 24/08/2026](https://thanhnien.vn/14-trieu-luot-xem-clip-co-gai-tam-cho-chuyen-hieu-lam-hy-huu-xay-ra-185260823133958169.htm); [Hoa Học Trò/Tiền Phong, 01/09/2026](https://svvn.tienphong.vn/cau-da-go-xa-cu-a-la-gi-bat-nguon-tu-dau-ma-khien-dan-mang-cuoi-ngat-post1872662.tpo), kiểm tra ngày 21/10/2026.

Bắt đầu từ một điều gây tò mò, nghịch lý hoặc câu hỏi gần gũi. Chọn **một ý học được** mà người xem có thể giải thích lại sau video. Chưa biết lớp/bộ sách thì dùng kiến thức phổ thông, không gắn nhãn lớp cụ thể khi chưa đối chiếu chương trình.

Một mạch thường phù hợp: hiện tượng → dự đoán → mô phỏng/đối chiếu → cơ chế → gọi tên kiến thức trên lớp → câu hỏi vận dụng. Có thể gộp hoặc đổi thứ tự; không ép mọi câu chuyện vào sáu cảnh giống nhau.

Ví dụ:
- Tàu thép nổi → đặc/rỗng, lượng nước bị chiếm chỗ → khối lượng riêng trung bình, lực đẩy Ác-si-mét.
- Bóng thay đổi trong ngày → tia sáng và vị trí Mặt Trời → truyền thẳng ánh sáng, chuyển động tương đối.
- Giảm giá hai lần → theo dõi cùng một giá tiền → phần trăm và phép nhân liên tiếp.
- Đường giao thương → theo dõi hành trình trên bản đồ → địa lý, quan hệ không gian và nguyên nhân lịch sử.

Đây là ý tưởng, chưa phải nội dung đã kiểm nguồn. Tìm nguồn đáng tin cậy cho từng video thực tế. Tránh gắn một câu chuyện thú vị vào công thức không liên quan chỉ để có “kiến thức”.

## Chọn chuyển động theo ý cần giải thích

| Ý cần hiểu | Cách minh họa phù hợp | Điều phải kiểm |
|---|---|---|
| Vị trí, tuyến đường | Camera bản đồ, đường vẽ dần, vật thể đi theo tuyến | Địa điểm đúng; tuyến khái quát ghi là minh họa |
| Lực, cân bằng, chuyển động | Một vật thể xuyên cảnh; đổi tải, mũi tên, vị trí hoặc phần chìm | Chiều/độ lớn lực, trạng thái cân bằng, điều kiện mô hình |
| Hình học, đại số | Biến đổi cùng một hình/biểu thức; giữ dấu vết các phần tương ứng | Không làm mất miền xác định, đơn vị hoặc điều kiện |
| Sinh học, hóa học | Zoom từ toàn thể vào bộ phận; vật chất đi qua quá trình | Phân biệt mô hình với kích thước/tốc độ thực; không nhân hóa sai cơ chế |
| Lịch sử, nhân quả | Timeline có hành động, bản đồ thay đổi, chuỗi trước–sau | Mốc nguồn, phân biệt tương quan với nguyên nhân |
| Ngôn ngữ | Từ/cụm từ chuyển vào vị trí; đổi một thành phần để so nghĩa | Đúng chính tả, dấu và cách dùng trong ngữ cảnh |

Giữ vật thể/ý chính có liên tục giữa các cảnh khi hữu ích. Motion phải giúp nhìn ra thay đổi, không chỉ làm các thẻ xuất hiện rồi đứng yên. Khoảng dừng để đọc công thức là hợp lý; không thêm chuyển động nhiễu chỉ để khung hình luôn đổi pixel.

## Nhận diện chung, bố cục linh hoạt

- Nền sáng, ưu tiên kem `#FFFAF2`; chữ navy `#01193D`; cam logo `#F9A619`. Có thể thêm màu chức năng (nước, lực, đáp án), giữ tương phản dễ đọc.
- Vương miện hoặc logo/chữ Empire nhỏ, không cần cả đầu trang quảng bá, divider và CTA lớn ở mỗi cảnh. Mẫu Suez dùng logo ngang khoảng 180 px trên khung rộng 1080 px.
- Dùng logo gốc trong `templates/empire/discovery-light/assets/empire-logo-original.png` hoặc bộ brand đã xác minh. Không vẽ lại sai hình logo.
- Font Be Vietnam Pro đủ dấu tiếng Việt, đóng gói cục bộ trong `templates/_shared/fonts/`; không phụ thuộc font mạng.
- Hình và chuyển động chiếm sân khấu; cỡ chữ đủ đọc ở điện thoại. Vùng phụ đề riêng, không đè mô phỏng.
- Bố cục dành nhiều diện tích cho mô phỏng được phép khác tỷ lệ khoảng trắng của `design-quality.md`. Không vì giữ một “trang” cố định mà làm mất cách kể chuyện đã được duyệt.

## Viết storyboard có hành động

Cho mỗi cảnh ghi ngắn: lời đọc → vật thể đang thấy → thay đổi nhìn được → kiến thức rút ra. Ví dụ “thêm hàng” phải thấy hàng đến, tàu hạ xuống và lượng nước bị chiếm chỗ tăng; không chỉ ba thẻ có ba dòng chữ đó.

Không đổi chủ đề bằng cách thay lời đọc rồi giữ hình, số liệu, map hoặc công thức cũ. Template Suez có đường đi dựng riêng cho Suez. Chủ đề khác cần visual khác; có thể dùng HTML/CSS/SVG hoặc Remotion tùy yêu cầu, không phải chuyển renderer để chứng minh chất lượng.

## Kiểm và bàn giao

- Kiểm nội dung với nguồn; tách khối lượng/khối lượng riêng/trọng lượng, lực/thể tích, trạng thái tĩnh/động. Nếu hình mô phỏng không theo tỷ lệ, ghi rõ khi cần để tránh hiểu sai.
- Kiểm font thực dùng (kể cả SVG, dấu tiếng Việt, chỉ số công thức), không chỉ đọc tên font trong CSS. Thử font thiếu để bảo đảm bộ kiểm phát hiện fallback.
- Xem nhiều thời điểm trong từng cảnh và các mốc đổi trạng thái: đầu/giữa/cuối, vật chạm nước, mũi tên đổi chiều/độ dài, công thức hiện. Kiểm tràn/che chữ lúc chuyển động.
- Với HTML, tua lùi rồi tới cùng mốc phải ra cùng khung; kiểm đường vẽ không bị đứt khi camera scale. `vector-effect: non-scaling-stroke` có thể làm dash không khớp độ dài path đã đo.
- Mở lại MP4 đã mã hóa, giải mã toàn file, xem chuỗi khung hình có timestamp; kiểm âm thanh, lời và mốc phụ đề. Không lấy số test hoặc độ đổi pixel thay cho đánh giá diễn biến hình.
- Giọng dùng lại cache chỉ khi kịch bản trùng; không ép kịch bản mới vào audio cũ. Ghi giọng thực từ build metadata. Nếu mốc từ ước lượng, không nhận là đã căn chuẩn từng từ.
- Render/test theo quy tắc RAM của máy; được chạy song song khi còn đủ RAM. Không tự mở nhiều worker để nhanh hơn.
- Giao video tại `output/` trên máy. Chỉ chép lên `H:/My Drive/VIDEO GEN EMPIRE` khi người dùng yêu cầu cho video đó. Khi chép: đặt tên có chủ đề/phiên bản, không ghi đè bản đã duyệt; đọc lại và so hash bản chép. Không nhận là Drive đã đồng bộ lên cloud chỉ từ việc chép ổ H: thành công.
- Mẫu mới là bản thử cho tới khi người dùng duyệt. Mức chất lượng là mục tiêu phải kiểm từng video; không hứa một template bảo đảm mọi chủ đề tự động tốt như nhau.
