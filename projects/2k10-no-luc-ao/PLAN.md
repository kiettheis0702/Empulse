# 2k10-no-luc-ao — "Nỗ lực ảo?"

**Phong cách: Hai thế giới.** THẬT (`R`) = trang vở ô ly, bút bi, dạ quang, giấy nhớ, mỗi trang một màu giấy. ẢO (`V`) = nhìn qua kính VR: nền tím dither, nét vẽ tay lệch hồng–lam, vật phẩm điểm ảnh. `world('R'|'V')` đổi cả bộ màu, nét, phụ đề và nhạc (ảo = chip 8-bit tự tổng hợp trong `audio.py`, thật = nhạc cụ gỗ/dây). Con mèo trắng là khán giả tỉnh bơ của đời thật.

| # | Lời | Hình | Vào cảnh |
|---|---|---|---|
| 1 | L01 đang cố gắng | ẢO: đáp xuống đỉnh núi khối, cờ VÔ ĐỊCH, mưa xu | – |
| 2 | L01 nỗ lực ảo? | THẬT khớp hình: hai ghế nhựa đỏ, cán chổi, chiếc tất | nhiễu |
| 3 | L02 | Từ trên xuống: pizza "5 tiếng" bị việc vặt tha đi, kính lúp soi lát "tập trung" | lật trang |
| 4 | L03a | ẢO: cung điện tài liệu, "LƯU!" | đeo kính |
| 5 | L03b | Hai chồng nguyên tem, chỉ con nhện đọc | nhiễu |
| 6 | L04 | Thời khoá biểu kín lịch rồi rụng, còn ba ô | xé trang |
| 7 | L05 | ẢO: lướt video chữa bài, thanh ĐỘ HIỂU đầy MAX | đeo kính |
| 8 | L06 | Trang giấy mênh mông, cây bút khổng lồ, cỏ lăn | tắt màn hình |
| 9 | L07a | Bảng ghim bốn tấm ảnh, "mình?" | cuộn dọc |
| 10 | L07b | Cận mặt, bản sao rơi trong mặt kính, tháo kính ra | quét ngang |
| 11 | L08–L09a | ẢO: đường đua neon → lùi máy ra khỏi mắt kính: máy chạy bộ, ốc sên vượt | đeo kính |
| 12 | L09b | Đồ thị: giờ học vọt lên, năng lực nằm ngang (không số) | quét ngang |
| 13 | L10a | Sút đồng hồ GIỜ HỌC vào sọt | xé trang |
| 14 | L10b | Một cú máy qua ba trạm đếm (dạng bài, lỗi, kiến thức) | quét ngang |
| 15 | L11 | Bảng kết quả, kính rơi; bản đồ đường vòng "về lại chỗ cũ" | lật trang |
| 16 | L12a | Điện thoại + hồ sơ TikTok, bấm Follow | quét ngang |
| 17 | L12b | Chia đôi khung: học đúng cách / điện thoại đi ngủ | lật trang |
| 18 | L12c | Leo núi giấy vở thật, cắm cờ ĐẠI HỌC, vương miện hạ xuống | xé trang |

**Thay giọng:** `python make_timing.py <giọng>` rồi `bash build.sh <giọng> <đầu ra> 3`. Mọi mốc neo theo từ (`A`/`E`). Đã thử nhịp co ~0,75 và giãn ~1,25: chạy đúng; ở nhịp giãn cảnh 14 dài 6,75 giây (với giọng Thiện Minh là 5,0). `audio.py` tự hạ nhạc và SFX theo từng câu để không lấn lời.

**Giả định:** nhãn việc vặt trên pizza, "Hay ghê!", "hê hê", "về lại chỗ cũ!", "LÊN CẤP!"… là chữ hài minh hoạ, không phải số liệu.
