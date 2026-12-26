# Mai Tiếng Anh · Thử chuyển động HAD và WILL

[Bản dọc](../../output/mai-kurz-motion.preview.mp4) · [A/B cùng tiếng](../../output/mai-kurz-motion.ab.preview.mp4) · [Phụ đề nguyên lời](../../output/mai-kurz-motion.preview.srt) · [Phân tích bản cũ](../../research/kurzgesagt/2026-12-25/README.md)

**Bản nháp nội bộ chờ nghe duyệt.** Hai cảnh trích từ hai bài riêng. Bên trái là bản gốc, bên phải là bản dựng lại. Dùng lại âm thanh gồm lời, nhạc và hiệu ứng của hai MP4 ở máy. Giọng Ngọc Huyền 2.0 có nguồn demo, chưa xác nhận quyền thương mại. Không gửi tệp sang dịch vụ tạo giọng. Không thay hai bài đầy đủ.

| Mốc trong bản thử | Đoạn gốc | Hình cần đối chiếu |
|---|---|---|
| 0–9,5 giây | [HAD](../../output/mai-qkht-kurz-video4.mp4) từ 53,7 đến 63,2 giây | Mai tới lúc 8 giờ. Đồng hồ quay ngược về 7 giờ, cô bạn đứng lên và ra khỏi phòng. Trở lại 8 giờ cùng chiếc ghế trống. |
| 9,5–15,4 giây | [WILL](../../output/mai-tld-kurz.mp4) từ 11,4 đến 17,3 giây | Đuôi rơi bên trái. Từ gốc qua cổng và vào vị trí cuối câu. Kiểm đoạn 12,16–13,81 giây khi nghe từ WILL. Whisper tiếng Việt chép thành “nguyên” trong cả nguồn và đoạn trích. |

## Dựng lại trên máy

Cần hai MP4 gốc và SRT cùng tên, font Montserrat, Be Vietnam Pro và sticker Mai của dự án `mai-qkht-kurz`. Dùng script dưới đây để giữ đúng hai đoạn âm thanh gốc. Câu chữ minh họa được rút gọn trên phim. Tệp SRT theo lời từ nguồn.

```powershell
.venv/Scripts/python.exe -X utf8 projects/mai-kurz-motion/preview.py --compose
.venv/Scripts/python.exe -X utf8 -m vidgen qa projects/mai-kurz-motion/project.json --widths 320,360,736 --every-frame
.venv/Scripts/python.exe -X utf8 projects/mai-kurz-motion/preview.py --render
.venv/Scripts/python.exe -X utf8 tools/mp4_sheet.py output/mai-kurz-motion.preview.mp4 --every 0.7 --cols 5 --width 210
.venv/Scripts/python.exe -X utf8 tools/mp4_sheet.py output/mai-kurz-motion.ab.preview.mp4 --every 0.7 --cols 5 --width 210
.venv/Scripts/python.exe -X utf8 skills/mai-tieng-anh-video/scripts/safezone_sheet.py output/mai-kurz-motion.preview.mp4 --zone assets/overlays/mai-tiktok.json --times 0.72,1.86,2.64,3.08,3.87,4.47,5.14,6.17,8.5,10.52,10.85,11.2,12.4,13.82,14.63,15.3 --out work/mai-kurz-motion/safezone.jpg
.venv/Scripts/python.exe -X utf8 -m media_common.video_library
```

## Những điểm đã sửa sau hai lượt Claude QA

- Mở cửa cho Mai đi từ ngoài vào. Cô bạn đứng dậy từ ghế, giữ tay theo nắm cửa, hai chân luân phiên làm trụ. Khi qua ngưỡng, người thu nhỏ và bước trên nền tuyết rồi cửa mới khép lại.
- Đồng hồ tách khỏi người trước khi phóng lớn. Hai mốc ở cuối sáng theo thứ tự lời giải thích.
- Mỗi lần chỉ có một từ gốc `visit`. Đuôi từ và đáp án tách đường đi. Chữ trên ô đục chỉ đi trước hai cột khi ô chuyển qua cổng. Sao tránh vùng chữ có dấu.
- [Kiểm va chạm](../../work/mai-kurz-motion/qa/qa-report.json) dùng cùng [vùng an toàn](../../assets/overlays/mai-tiktok.json) với [ảnh xem trên điện thoại](../../work/mai-kurz-motion/safezone.jpg). Công cụ kiểm các vùng được khai báo. Cần xem lại chuyển động trong MP4 để đánh giá tương tác, chiều sâu và mạch kể.
