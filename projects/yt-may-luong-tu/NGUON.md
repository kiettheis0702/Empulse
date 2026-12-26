# Nguồn: Quantum Computers Don't Try Every Answer

Mở ngày 25/12/2026. **Mức đã đọc:** *gốc* = đọc thẳng bài báo hoặc trang của chính tổ chức; *tóm tắt* = chỉ đọc phần tóm tắt của bài báo; *thứ cấp* = bách khoa, báo, blog viết lại; *trích tìm kiếm* = chỉ thấy đoạn trích trong kết quả tìm kiếm, chưa mở được trang.
**Loại công bố:** *bình duyệt* = đã đăng tạp chí khoa học; *bản thảo* = arXiv/ePrint, chưa qua bình duyệt; *công ty* = thông cáo hay blog của công ty.

## 1. Máy lượng tử làm gì

| Ý trong lời | Cảnh | Nguồn | Trang nói gì | Mức đọc | Loại |
|---|---|---|---|---|---|
| "Thử mọi đáp án cùng lúc" là hiểu lầm phổ biến; đo thì chỉ được một kết quả ngẫu nhiên | cau-sai, nhin, doan-mo, doc-mot | https://scottaaronson.blog/?p=208 | Nhà khoa học máy tính Scott Aaronson: thử song song mọi thứ "just isn't the sort of thing that a quantum computer can do"; nhìn vào thì chỉ thấy một đáp án ngẫu nhiên | gốc | blog của chuyên gia |
| Phải sắp cho đáp án sai triệt tiêu, đáp án đúng cộng dồn | luat-choi, song-qubit, me-cung → gio-nhin, san-nhay, sang | như trên | Với thuật toán Shor: đóng góp của các chu kỳ sai triệt nhau, chu kỳ đúng cộng lên | gốc | blog của chuyên gia |
| Điện thoại có hàng tỉ công tắc | cong-tac | https://en.wikipedia.org/wiki/Transistor_count | Apple A17: 19 tỉ bóng bán dẫn; Snapdragon 8 Elite Gen 5: 24 tỉ | thứ cấp | |
| Hai sóng lệch nửa nhịp thì triệt nhau, cùng nhịp thì cộng lại | cung-len, len-xuong, hai-song | https://en.wikipedia.org/wiki/Double-slit_experiment | Lệch nửa bước sóng thì tổng bằng không | thứ cấp | |
| Tai nghe phát cùng âm thanh nhưng lộn ngược | tai-nghe | https://en.wikipedia.org/wiki/Active_noise_control | Phát sóng cùng biên độ, ngược pha; hợp nhất với tiếng trầm và lặp lại | thứ cấp | |
| 300 qubit: hỗn hợp nhiều phần hơn số nguyên tử trong vũ trụ nhìn thấy được | ba-tram | https://en.wikipedia.org/wiki/Observable_universe | Khoảng 10^80 nguyên tử (có cách tính ra 10^82) | thứ cấp + tự tính (a) | |
| Chỉ vài loại bài toán có "mê cung" tốt; tìm kiếm không có gợi ý thì không nhanh hơn được nhiều | it-bai, khoa-xe, tam-muoi | [arXiv quant-ph/9701001](https://arxiv.org/abs/quant-ph/9701001) (SIAM J. Comput. 26, 1510, 1997) | Chứng minh giới hạn của tìm kiếm lượng tử không có cấu trúc | tóm tắt | bình duyệt |
| Khoảng 80 vòng cho 10.000 mã | tam-muoi | https://en.wikipedia.org/wiki/Grover%27s_algorithm | Số vòng tối ưu ≈ (π/4)·√N | thứ cấp + tự tính (b) | |

## 2. Khóa RSA

| Ý trong lời | Cảnh | Nguồn | Trang nói gì | Mức đọc | Loại |
|---|---|---|---|---|---|
| Nhân hai số nguyên tố thì dễ, tách ra thì khó; chép tin hôm nay để dành giải sau | tron-mau, luu-lai | https://www.nist.gov/cybersecurity/what-post-quantum-cryptography | Giải thích RSA và kiểu tấn công "harvest now, decrypt later" | gốc | cơ quan nhà nước (Mỹ) |
| Kỷ lục 270 chữ số, công bố 9/2026; RSA-2048 có 617 chữ số, chưa ai phá | ky-luc, sau-tram | https://en.wikipedia.org/wiki/RSA_numbers · https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/ | RSA-896, 270 chữ số, công bố 19/9/2026, dùng nhiều GPU; RSA-2048 chưa bị phân tích. Báo cũng ghi tác giả dùng trợ lý AI viết mã; phim không nhắc | thứ cấp; bài postquantum chỉ trích tìm kiếm | tác giả tự công bố, nên lời nói "was reported" |
| Shor, 1994; máy thường làm nốt bước cuối; đôi khi phải chạy lại | shor, ra-khoa | https://en.wikipedia.org/wiki/Shor%27s_algorithm | Tìm chu kỳ bằng phần lượng tử, rồi máy thường tính ra thừa số; có xác suất hỏng, chạy lại. Vì vậy lời nói "usually" | thứ cấp | |
| 15 là số lớn nhất mà phần lớn chuyên gia chấp nhận; 21 còn tranh cãi | muoi-lam | https://algassert.com/post/2500 · Wikipedia Shor's algorithm | Craig Gidney (30/8/2025) giải thích vì sao chưa có thí nghiệm nào phân tích 21 đúng nghĩa; Wikipedia ghi có thí nghiệm 21 (2012) nhưng còn dùng mẹo biết trước đáp án | gốc (blog) + thứ cấp | xem mục 6 |

## 3. Phần cứng

| Ý trong lời | Cảnh | Nguồn | Trang nói gì | Mức đọc | Loại |
|---|---|---|---|---|---|
| Tủ lạnh lạnh hơn không gian sâu khoảng 180 lần | tu-lanh, vu-tru-ret | IBM, qua https://www.engadget.com/2292950/how-quantum-computer-stays-running-extreme-cold · https://postquantum.com/engineering-news/ibm-quantum-roadmap-kookaburra/ · https://www.ibm.com/quantum/blog/modular-cryogenics; nền vũ trụ 2,725 K: https://en.wikipedia.org/wiki/Cosmic_microwave_background | IBM: dưới 15 mK, "more than 180 times colder than deep space" | trích tìm kiếm + thứ cấp + tự tính (c) | công ty |
| Nhiệt, sóng vô tuyến, hạt từ vũ trụ làm hỏng qubit | mong-manh | https://blog.google/technology/research/behind-the-scenes-google-quantum-ai-lab/ · [arXiv 2104.05219](https://arxiv.org/abs/2104.05219) (Nature Physics 18, 107, 2022) | Google liệt kê sóng vô tuyến, nhiệt, tia vũ trụ; bài báo đo tia vũ trụ gây lỗi hàng loạt trên chip | gốc (blog), tóm tắt (bài báo) | công ty + bình duyệt |
| Hơn 6.000 nguyên tử giữ bằng ánh sáng, chưa liên kết với nhau | nguyen-tu, chua-noi | [arXiv 2403.12021](https://arxiv.org/abs/2403.12021) (Nature 647, 60, 2025); https://www.caltech.edu/about/news/caltech-team-sets-record-with-6100-qubit-array | 6.100 nguyên tử trong lưới; Caltech nói bước tiếp theo mới là làm chúng vướng víu | tóm tắt + gốc (tin trường) | bình duyệt |
| Sai khoảng một lần trong nghìn bước | bac-thang | [arXiv 2505.15917](https://arxiv.org/abs/2505.15917) · https://postquantum.com/industry-news/quantinuum-color-code-helios/ | Gidney giả định 0,1%; cổng hai qubit của Helios khoảng 0,084% | gốc (PDF) + thứ cấp | bản thảo |
| Phá khóa cần hàng tỉ bước | bac-thang | [arXiv 2505.15917](https://arxiv.org/abs/2505.15917), Bảng 5 | Khoảng 6,5 tỉ phép Toffoli cho RSA-2048 | gốc (PDF) | bản thảo |

## 4. Sửa lỗi

| Ý trong lời | Cảnh | Nguồn | Trang nói gì | Mức đọc | Loại |
|---|---|---|---|---|---|
| Không chép được qubit lạ; trải một qubit ra nhiều qubit; chỉ hỏi "có khớp không" | khong-chep, hop-xuong, nguoi-kiem, sua-loi | https://en.wikipedia.org/wiki/Quantum_error_correction | Định lý không sao chép; phép kiểm chỉ cho biết lỗi, không cho biết nội dung | thứ cấp | |
| Google: mỗi bậc lớn hơn giảm nửa số lỗi, bản to nhất dùng 101 qubit | cai-bay, willow | [arXiv 2408.13687](https://arxiv.org/abs/2408.13687) (Nature 638, 920, 2025) | Giảm 2,14 ± 0,02 lần mỗi bậc; khoảng cách 7 dùng 101 qubit; 0,143% lỗi mỗi vòng | tóm tắt | **bình duyệt** |
| Quantinuum: giảm khoảng 12 lần, 10/2026, chưa bình duyệt | quantinuum | [arXiv 2610.24077](https://arxiv.org/abs/2610.24077) (16/10/2026) · https://postquantum.com/industry-news/quantinuum-color-code-helios/ | Giảm 12 lần (sai số +3/−2); 73 qubit ở khoảng cách 7; 3 lần hỏng trong 29.000 lượt | tóm tắt + thứ cấp | **bản thảo của công ty** |
| Hai máy đó có khoảng một trăm qubit | ban-thao | https://blog.google/technology/research/google-willow-quantum-chip/ · trang postquantum.com ở dòng trên | Willow 105 qubit, Helios 98 qubit | gốc + thứ cấp | công ty |

## 5. Cần bao nhiêu qubit để phá RSA-2048

| Năm | Con số | Cảnh | Nguồn | Mức đọc | Loại |
|---|---|---|---|---|---|
| 2019 | 20 triệu qubit, 8 giờ | hai-muoi-trieu | [arXiv 1905.09749](https://arxiv.org/abs/1905.09749) (Quantum 5, 433, 2021) | tóm tắt | **bình duyệt** |
| 5/2025 | dưới 1 triệu, dưới 1 tuần | co-lai (lời chỉ nói "began to shrink", không đọc con số này) | [arXiv 2505.15917](https://arxiv.org/abs/2505.15917) | gốc (PDF) | bản thảo |
| 2/2026 | dưới 100.000 | co-lai, ban-thao | [arXiv 2602.11457](https://arxiv.org/abs/2602.11457) (12/2/2026) | tóm tắt | bản thảo, giả định phần cứng chưa có |

Có biết nhưng **không đưa vào lời**, vì là bản thảo khác giả định hoặc chỉ có công ty nói: [arXiv 2609.21249](https://arxiv.org/abs/2609.21249) (khoảng 120.000 qubit, một tháng); Pinnacle 1.2 (22/10/2026: 72.000 qubit, 3,7 ngày, không kèm bài báo); Alice & Bob (22.593 "cat qubit", tháng 10/2026, https://thequantuminsider.com/2026/10/29/alice-bob-22593-qubits-break-rsa-2048/); [arXiv 2603.28627](https://arxiv.org/abs/2603.28627) (hơn 10.000 nguyên tử, chạy rất lâu). Bỏ hẳn một trang tháng 12/2026 nói về Google vì không có nguồn gốc.

| Ý khác | Cảnh | Nguồn | Trang nói gì | Mức đọc | Loại |
|---|---|---|---|---|---|
| Khóa đang được thay | doi-khoa | https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards | 13/8/2024: ba chuẩn hậu lượng tử đầu tiên, FIPS 203, 204, 205 | gốc | cơ quan nhà nước |
| Gần ba phần tư kết nối của người dùng ở một mạng lớn | doi-khoa | https://blog.cloudflare.com/radar-2026-year-in-review/ | Gần 73% kết nối HTTPS do người dùng tạo tới Cloudflare, đầu năm khoảng 60% | gốc | công ty, chỉ trên mạng của họ |
| Một nhóm nói đã giải phân tử thử thách bằng máy thường | duong-dua | [arXiv 2601.04621](https://arxiv.org/abs/2601.04621) (1/2026, sửa 6/2026) | FeMoco: đạt độ chính xác hóa học trong mô hình bằng phương pháp máy thường | tóm tắt | bản thảo |

## 6. Phép tự tính
- (a) 2^300 = 10^(300 × 0,30103) ≈ 2 × 10^90, lớn hơn 10^80 và cả 10^82.
- (b) √10.000 = 100; × π/4 ≈ 78,5 → "about eighty rounds". Máy thường thử trung bình khoảng 5.000 mã → "thousands of tries".
- (c) 2,725 K ÷ 0,015 K ≈ 182 lần.
- Mã khóa bốn số: 10 × 10 × 10 × 10 = 10.000.

## 7. Chỗ chưa chắc hoặc còn tranh cãi
- **Số 15:** ngay cả thí nghiệm với 15 cũng dùng mạch rút gọn; "most experts accept" là cách nói giảm, dựa trên lập luận của Gidney, không phải một cuộc khảo sát.
- **180 lần:** con số của IBM cho một hệ cụ thể; nhiều máy khác chạy ở 10–20 mK.
- **RSA-896:** tới nay mới có công bố của tác giả và tin báo; chưa thấy bài bình duyệt.
- **Ước tính 2026:** thay đổi theo từng tháng. Kiểm lại trước ngày đăng.

## 8. Chỗ hình và lời giản lược
- Thành phố Mina, đàn, mê cung nước, dàn hợp xướng, sàn nhảy đều là ví von. Qubit không phải sóng nước; thứ cộng và triệt là biên độ xác suất (số phức), phim rút gọn thành "lên" và "xuống".
- `ba-tram`, `nhan-doi`: "phần của hỗn hợp" là số biên độ để mô tả trạng thái, không phải số đáp án đọc ra được. Cảnh doc-mot nói rõ điều này.
- `hai-song`: hình giao thoa tính từ công thức hai nguồn, nhưng bước sóng, đảo và thuyền không theo tỉ lệ.
- `len-xuong`: nước chỉ phẳng ở vùng hai sóng gặp nhau; ngoài vùng đó sóng vẫn đi.
- Cỗ máy đèn chùm vàng là phần bên trong tủ lạnh, vẽ cách điệu. Kích thước chip, nguyên tử, tủ lạnh không theo tỉ lệ.
- `cua-sai`, `cua-dung`: hai dòng nước là hai đường đi tiêu biểu; thuật toán thật cộng rất nhiều đường cùng lúc. Số cửa và mã 2596 là ví dụ.
- `willow`: hình vẽ 49 qubit dữ liệu (7 × 7); 101 là tổng số qubit của khối lớn nhất, gồm cả qubit kiểm tra không vẽ ra. Đốm đỏ chỉ minh họa tỉ lệ giảm một nửa.
- `phan-tu`: mây electron vẽ cách điệu, không phải quỹ đạo tính từ phương trình.
- `doi-khoa`: mỗi mái nhà là một ví dụ, phần màu ngọc xấp xỉ 73% của một mạng, không phải cả internet.
- Mina, Theo và người đứng quầy là nhân vật hư cấu.
