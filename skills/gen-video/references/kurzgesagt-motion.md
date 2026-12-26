# Đạo diễn phim giải thích theo phong cách Kurzgesagt

Dùng khi đề bài gọi phong cách này. Đọc sổ tay ở `research/kurzgesagt/README.md` trong repo, phần đối chiếu ở `research/kurzgesagt/2026-12-25/README.md` và `research/kurzgesagt/GITHUB.md` khi cần nguồn kỹ thuật. Vẽ nhân vật và cảnh riêng. Chọn khổ, ánh sáng, bối cảnh theo nội dung. Tài liệu mẫu của kênh và các repo ngoài dùng để học cách kể.

## Trước khi vẽ

- Chọn một đoạn gốc cùng khổ và cùng loại hành động. Quan sát liên tiếp từ lúc chuẩn bị tới lúc có kết quả. Ghi lại vật dẫn mắt, điểm tiếp xúc, tỷ lệ chủ thể trên khung, nhịp âm, phần đổi giữa hai góc. Diễn tả bằng động từ cụ thể.
- Mỗi cảnh có một câu hỏi và một biến đổi nhìn thấy được. Phác hình trước, trong và sau biến đổi. Cất lời và phụ đề, thử kể lại điều đã xảy ra. Với số liệu, giữ thước đo và cho thấy điều gì thay đổi.
- Dựng trước 6–15 giây khó nhất ở FPS giao. Khi so A/B, giữ cùng lời, thời lượng, khổ và âm thanh. Giữ bản cũ riêng, đánh dấu bản thử. Nếu phải đổi kịch bản để giải thích đúng thì ghi rõ thay đổi ấy.
- Vẽ lại bố cục dọc cho điện thoại. Đưa chi tiết nhỏ lên cận cảnh, chừa vùng phụ đề riêng. Kiểm vùng nút tương tác theo kênh. Với Mai dạng này, đặt `"safe_zone": "mai-tiktok"` trong project.json để dùng vùng chung [120, 890] × [306, 1380], thu mép phải còn 780 từ y = 840. Đây là vùng bảo thủ cho khung dọc 1080 × 1920 dựa trên bố cục Mai và mốc đặt chữ của nhóm ngày 24/12. Khi kiểm MP4, chạy `skills/mai-tieng-anh-video/scripts/safezone_sheet.py <mp4> --zone assets/overlays/mai-tiktok.json`. Cả hai phép kiểm dùng chung tệp. Vùng này không áp cho mọi kênh.

## Diễn hoạt

1. **Diễn xuất.** Đặt hướng nhìn trước động tác đầu, sau đó vai, tay và đạo cụ. Đổi tư thế, mí mắt, nét mặt theo sự việc. Lấy vị trí tay nắm trong hệ tọa độ cánh cửa, biến đổi ra tọa độ cảnh rồi giải khuỷu tay. Cố định chân trụ, nhẹ nhàng chuyển trọng tâm trước bước mới. Đạo cụ giữ theo tay suốt thời gian tiếp xúc. Khi nhân vật đi khuất, dùng lớp che đúng hướng.
2. **Máy và chiều sâu.** Dựng nền xa, lớp hành động và tiền cảnh. Tách tốc độ dịch theo khoảng cách. Chọn một điểm nối giữa hai góc, giữ nó rõ trước khi máy tiến vào. Điều khiển độ mở mặt nạ độc lập với độ phóng. Vẽ nội cảnh mới khi đổi tỉ lệ. Giữ nguyên trục nhìn khi quay lại để người xem nhận ra thay đổi.
3. **Ánh sáng.** Dùng nguồn sáng có vị trí, cho vật nhận sáng khi đến gần. Nền và bóng có thể đổi theo thời điểm, màu mang nghĩa giữ ổn định. Hạ tương phản chi tiết cạnh tranh quanh mặt, bàn tay và thông tin chính. Kiểm cả lúc cảnh đang chuyển.
4. **Chữ tham gia hành động.** Một đáp án có một vị trí. Tách đường vào, đường ra và đường rơi của phần bị loại. Tính thời gian vật cũ rời vùng chữ trước khi vật mới tới. Giữ từ gốc, thay từng phần cần giải thích. Dừng đủ lâu để người xem đọc được cả kết quả.
5. **Nhịp lời.** Hành động chính rơi vào động từ. Khi đang đặt tên, giữ chủ thể ổn định. Thay góc hay trạng thái để lộ thêm thông tin sau mỗi vài giây. Lưu mốc riêng cho tiếng chạm và khoảng lặng. Chạy lại cùng thời điểm từ hai hướng để kiểm tính lặp.

## Kiểm va chạm

Với SVG, giữ chữ trong `<text>` hoặc HTML. Với Canvas, đặt chữ ở DOM trên cùng và tạo phần tử rỗng `data-vg-actor="tên"` cho từng bộ phận quan trọng. Phần tử phải có kích thước thật, không đặt `opacity:0` vì bộ kiểm bỏ qua vật vô hình. Cập nhật vị trí và kích thước sau biến đổi ở mỗi lần tua. Ẩn vùng đo khi vật thực sự khuất. Dùng nhiều vùng nhỏ cho hình lõm hoặc xoay. Ví dụ ở khổ dọc 1080 × 1920, một hình chữ nhật trống có thể được đặt như sau.

```js
const hand = document.createElement('i');
hand.dataset.vgActor = 'hand';
stage.root.append(hand);
function placeHand(x, y, r) {
  Object.assign(hand.style, {
    position: 'absolute', pointerEvents: 'none',
    left: (x-r)/10 + 'rem', top: (y-r)/10 + 'rem',
    width: r/5 + 'rem', height: r/5 + 'rem'
  });
}
```

Vùng đo cần khớp vật sau khi đổi cỡ hay đổi góc máy. Dùng `data-vg-avoid="friend Mai"` trên vùng đồng hồ để cấm đồng hồ che hai nhân vật có `data-vg-actor="friend"` và `data-vg-actor="Mai"`. Chỉ cần khai ở một phía. Tên trong danh sách cách nhau bằng khoảng trắng. Lớp trang trí như sao nhỏ vẫn có thể đè lên dấu tiếng Việt, cần dành vùng trống trong hàm vẽ.

Nếu chủ đích là chữ trên một vật đục đi **trước** cột, khai đúng tên cột bằng `data-vg-cross="postLeft postRight"` trên chính phần tử chữ trong thời gian đi ngang. Gỡ khai báo khi chữ ra khỏi cột. Không thu nhỏ vùng đo, không bỏ kiểm chữ với chữ. Soi lại cú đi ngang trên MP4 để xác nhận thứ tự lớp và độ tương phản. Không khai ngoại lệ khi chữ cần đứng cạnh vật.

Sau khi compose, chạy từ gốc repo với đường dẫn dự án thực.

```powershell
.venv/Scripts/python.exe -X utf8 -m vidgen qa projects/<slug>/project.json --every-frame --widths 320,360,736
```

Chế độ này dò va chạm ở từng khung theo FPS dự án và từng chiều rộng. `--at` chọn mốc chụp ảnh đại diện. Kiểm thời gian đọc vẫn dùng bước riêng. Đọc `work/<slug>/qa/qa-report.json`, nhóm lỗi theo vật và mốc. Sửa đường đi hoặc bố cục rồi kiểm lại. Vùng đo hình chữ nhật không tự nhận biết nội dung Canvas, tay nắm bị trượt hay mạch kể. Xem MP4 giải mã bằng `tools/mp4_sheet.py` và soi các khung liền nhau quanh điểm chạm, đổi lớp và cực trị. Đối chiếu với mẫu cùng khổ trước khi kết luận về phong cách.

Hai cảnh thử cục bộ trong `projects/mai-kurz-motion/` minh họa cách dùng lại âm thanh và tách mốc hành động. Dựng bằng `preview.py` của dự án đó. Tự thiết kế hình mới cho đề bài khác.
