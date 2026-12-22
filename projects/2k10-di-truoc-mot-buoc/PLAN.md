# 2k10-di-truoc-mot-buoc: kế hoạch hình

**Phong cách:** tranh phong cảnh mảng phẳng nhiều lớp thị sai; ánh sáng đi hết một ngày (bình minh → trưa → hoàng hôn → đêm sao → rạng đông). Người que nét mực `#1D1A36` có viền kem kiểu nhãn dán. Khăn vàng = người đi trước, khăn xanh ngọc = "bạn"; cả hai mũ + balo `#FF9417`. Phụ đề Be Vietnam Pro Black 70px: cam = người đi trước/ý chính, xanh = "bạn".

| # | Dòng | Cảnh | Vào cảnh bằng |
|---|---|---|---|
| 1 | L01 | Bến lớp 11 lúc bình minh, hai bạn cùng vạch, một người bước hơn "1 BƯỚC" | mở |
| 2 | L02 | Nằm võng, gấp tờ THI ĐẠI HỌC thành máy bay giấy phóng về đồi LỚP 12 | vòng tròn mở |
| 3 | L03 | Mỏm đá, mở bản đồ → nhìn qua ống nhòm: ngành học, trường, cổng ĐGNL | máy bay giấy quét ngang; vòng tròn vào ống nhòm |
| 4 | L04 | Suối THI CUỐI HKI: lát vài tấm ván, nhảy qua là xong | dải đồi dâng |
| 5 | L05 | Chia khung: ván rơi xuống khung dưới, thành cây cầu có trụ | khung cũ ép lên trên |
| 6 | L06 | Đồng lúa che chân, chỉ thấy hai cái đầu ngang nhau | lia ngang |
| 7 | L07 | Cùng cảnh, máy lùi xa qua bốn mùa: giữa hai người là một quả núi | liền cảnh 6 |
| 8 | L08 | Tàu luyện đề qua cổng LỚP 12 lúc hoàng hôn | mây |
| 9 | L08 | Nhìn từ trên: "bạn" lát từng thanh NỀN 1–4 | lia dọc |
| 10 | L09 | Đường đèn dẫn tới bia đích trên đỉnh núi | lia dọc |
| 11 | L09 | Cận mặt trong rừng tối, ba tấm biển câu hỏi | lia ngang |
| 12 | L10 | Đêm sao: bỏ đá ÁP LỰC khỏi balo, xếp thành bếp lửa | vòng tròn mở |
| 13 | L11 | Quay lưng trên vách, con đường toả ra năm lối | lia dọc |
| 14 | L12 | Cọ vẽ con dốc LỚP 11 → LỚP 12 → V-ACT 2028 | dải đồi dâng |
| 15 | L13 | Cận giày bước lên bệ BẮT ĐẦU, trời bừng sáng | cắt |
| 16 | L14 | Điện thoại hồ sơ kênh, bấm Follow | loé sáng |
| 17 | L14 | Đỉnh rạng đông, cờ V-ACT 2028 | mây |
| 18 | L14 | Lùi xa thấy cả chặng đường từ bến lớp 11; vương miện hạ thành logo kết | vòng tròn mở |

**Tệp trong `web/`:** `core.js` nét vẽ, nhân vật · `land.js` trời, đồi, cây, nước · `props.js` đạo cụ · `shots.js` cảnh + SFX · `main.js` chuyển cảnh, phụ đề. Nhạc ở `audio.py`.

**Khi thay giọng:** `bash build.sh <giọng> [đầu ra] 3`. Mốc hình, SFX và nhạc neo vào từ bằng `A()`/`E()`. Sau khi dựng cần xem lại:
- hai chỗ ngắn: cảnh 10 (L09 "Một người đã có…") và cảnh 12 (ba lần bỏ đá theo "tạo / áp / cho");
- khoảng lặng của nhạc trước "có bắt đầu" (L13);
- mức nhạc ở "khoảng cách" (L07) và "bắt đầu" (L13), hai chỗ nhạc nhấn mạnh nhất.

**Giả định:** nhãn TOÁN/VĂN/ANH/LÝ, NỀN 1–4, ĐỀ là ví dụ chung, không phải dữ kiện. "6 THÁNG", "1 NĂM" lấy từ lời đọc.
