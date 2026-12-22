# Kiểm trước khi giao

Mọi bước dưới đây kiểm trên file MP4 thật trong `output/`, không kiểm trên HTML hay ảnh chụp cảnh. Một mục chưa kiểm được thì ghi rõ trong báo cáo giao, đừng bỏ qua im lặng.

## 1. Lời và hình khớp nhau

`make_scenes.py` chạy không lỗi. Mỗi dòng `WARN` đã được sửa, hoặc đã soi bằng `en_probe` và kết quả ổn.

## 2. Tiếng Anh đọc đúng

```powershell
.venv\Scripts\python <skill>\scripts\en_probe.py projects\<slug>\project.json
```

Mỗi dòng `CHECK` phải được nghe bằng tai rồi sửa lời hoặc giữ có lý do (ví dụ câu sai cố ý bị giọng tự sửa, đã có câu Việt giải thích). Liệt kê các dòng này trong báo cáo giao.

## 3. Vùng an toàn

```powershell
.venv\Scripts\python <skill>\scripts\safezone_sheet.py output\<slug>.mp4 --every 4
```

Mở các ảnh `output/<slug>.safezone*.jpg`. Không chữ, thẻ hay chị Mai nào được nằm trên phần tô đỏ, kể cả phụ đề. Xem thêm khung ở các lúc nhiều chữ nhất, ví dụ `--times 52.4,128.0`.

## 4. Phụ đề

Cắt vùng phụ đề, 2 giây một khung, 60 giây mỗi tấm (đổi `-ss` để xem đoạn tiếp):

```powershell
ffmpeg -v error -y -ss 0 -t 60 -i output\<slug>.mp4 -vf "fps=1/2,crop=680:250:120:1200,scale=340:-1,tile=3x10" -frames:v 1 output\<slug>-subs-0.jpg
```

Kiểm từng tấm:

- Không có dòng chỉ một chữ.
- Không tách từ ghép.
- Không hiện phiên âm (phải ra V2, to be, 1994).
- Chữ không hiện trước lời.

Tách xấu thì thêm cặp đó vào `extra_pairs`, thiếu dạng viết thì thêm vào `extra_subs`, rồi chạy lại `make_scenes.py` và dựng lại.

## 5. Kiến thức trên hình

Đọc lại mọi nhãn, công thức và câu ví dụ như một giáo viên. Nhãn không được dạy sai: "thêm s → has" làm học sinh hiểu thành "haves". Câu sai cố ý phải có thẻ sửa đi kèm.

## 6. File

```powershell
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels -show_entries format=duration -of compact output\<slug>.mp4
```

File phải là 1080×1920, 30 fps, H.264, AAC 48 kHz stereo. Video 2 có độ to trung bình khoảng −16 dB và đỉnh −0,5 dB; giọng nghe rõ trên nhạc.

## 7. Phụ đề rời và caption

- `.venv\Scripts\python projects\<slug>\make_scenes.py --srt` ghi `output/<slug>.srt`.
- Caption theo mẫu đã đăng:
  > 2K12 lưu ngay video này nhé! 3 phút tổng ôn thì Hiện tại hoàn thành cùng chị Mai: cách dùng, công thức, since – for và 4 lỗi hay mất điểm oan 🔥 #maitienganh #empireteam #2k12 #tienganhthcs #thivao10 #learnontiktok
- Ảnh bìa là khung đầu video (thẻ tiêu đề và chị Mai). Kiểm phần chữ và chị Mai nằm gọn trong vùng cắt 3:4 ở giữa khung, vì lưới kênh TikTok cắt theo tỉ lệ đó.

## Báo cáo giao

Báo cáo gồm:

- đường dẫn MP4, `.srt` và các ảnh kiểm;
- thời lượng;
- các mốc cần nghe lại (dòng CHECK);
- những chỗ đã đổi so với kịch bản gốc;
- những mục chưa kiểm được.
