# Tia nắng cuối cùng

Bản xem thử hoạt hình dọc 28,75 giây, 1080 × 1920, 60 fps. Mèo, bãi biển, hạt sáng, các lớp không gian, nhạc và hiệu ứng được dựng riêng. Giọng thử Microsoft Edge Nam Minh. Không dùng tài sản của Kurzgesagt.

- [NASA giải thích thời gian ánh sáng từ Mặt Trời đến Trái Đất](https://science.nasa.gov/mission/voyager/voyager-1/voyager-1-what-is-a-light-day/). Dùng khoảng cách trung bình 150 triệu km và tốc độ làm tròn 300.000 km/s. Tắt nguồn sáng tức thời là giả định. Hình hành tinh và thời gian đã được thu nhỏ để minh họa.
- 0–8,39 s. Mèo nhâm nhi nước dừa. Nắng vẫn chiếu. Máy bám theo đĩa Mặt Trời.
- 8,39–13,36 s. Mặt Trời tắt nhưng vẫn còn ánh sáng trên đường tới Trái Đất.
- 13,36–16,70 s. Bám tia sáng đang bay. Đổi góc để thấy tốc độ.
- 16,70–23,02 s. Xem lại hành trình từ xa trên trục có đồng hồ đếm đến 08:20.
- 23,02–28,75 s. Trở về góc cũ. Trời tối, mèo hạ kính. Nhạc ngắt ở 23,8 s rồi trở về với tiếng đêm.

Chạy từ gốc dự án bằng PowerShell. Dùng bản giọng hiện có trong bộ nhớ đệm để giữ đúng các mốc. Nếu đổi kịch bản hoặc giọng, căn lại các mốc trong film.js và score.py.

```powershell
.venv\Scripts\python projects/tia-nang-cuoi/score.py
.venv\Scripts\python -m vidgen qa projects/tia-nang-cuoi/project.json --widths 320,360,736
.venv\Scripts\python -m vidgen build projects/tia-nang-cuoi/project.json
.venv\Scripts\python projects/tia-nang-cuoi/export.py
.venv\Scripts\python tools/mp4_sheet.py exports/tia-nang-cuoi/tia-nang-cuoi.mp4 --every 0.75 --width 178 --cols 7
```

Bản giao và phụ đề khớp với chữ trong hình ở `exports/tia-nang-cuoi/`. Lớp hình và phụ đề được vẽ bằng Canvas. Bộ kiểm DOM không đo được đường biên của các nét này. Dùng thêm `frame_check.py` với các mốc giây và kiểm khung MP4 sau khi giải mã.
