# Ba chiến lược · Phim cắt giấy

[Ý tưởng và nguồn công cụ](PLAN.md) · [Ảnh tư liệu](nguon-anh.json) · [Kịch bản](lines.json)

Git giữ ảnh gốc trong `raw/`, phông riêng trong `web/fonts/` và 14 mảnh không thể tạo lại trong `web/tex/`. [scripts/prep.py](scripts/prep.py) tạo các mảnh còn lại và ghi `web/tex/kt.js` sau khi chạy thành công. Các tệp sinh ra được bỏ qua khi commit.

## Tạo lại bộ hình

Dùng PowerShell ở gốc repo trên Windows. Cần phông Palatino Linotype, Bahnschrift, Times New Roman, Segoe UI Black và Courier New của Windows. Các phiên bản dưới đây là bộ đã dùng để đối chiếu với ảnh gốc.

```powershell
python -m venv work/3-chien-luoc-cat-giay/venv
$py = (Resolve-Path "work/3-chien-luoc-cat-giay/venv/Scripts/python.exe").Path
& $py -m pip install numpy==2.5.5 pillow==13.0.0 opencv-python-headless==5.1.0.95 playwright==1.66.1
Push-Location projects/3-chien-luoc-cat-giay
& $py -X utf8 scripts/prep.py
& $py -X utf8 scripts/render.py info ../../work/3-chien-luoc-cat-giay/info.json
Pop-Location
```

Lệnh `info` mở Microsoft Edge ở chế độ nền để nạp cảnh nháp. Khi thay ảnh hoặc phông, chạy lại `prep.py` để cập nhật hình và kích thước. Tên nhóm ở cuối [mã chuẩn bị](scripts/prep.py) dùng để chạy lại một phần sau khi đã có bộ đầy đủ.

## Dựng nháp

Cần thêm [Python của repo và FFmpeg](../../README.md#dựng-thử-tia-nắng-cuối-cùng). Từ thư mục phim trong Git Bash, chạy `bash build.sh nhap ../../output/3-chien-luoc-cat-giay.preview 1`. Script tự chạy bước tạo hình nếu thiếu `kt.js`. Bản `final` cần các tệp giọng và mốc câu riêng của dự án.
