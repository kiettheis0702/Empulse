# NGUỒN — yt-dyson

Tra ngày 25/12/2026. Mức đọc: **Gốc** = đọc bài hoặc trang gốc · **Tóm tắt** = chỉ đọc phần tóm tắt của bài gốc · **Thứ cấp** = đọc qua bài khác · **Tự tính** = tính từ số ở mục A.

## A. Số đầu vào

| Số | Nguồn | Mức |
| --- | --- | --- |
| Mặt Trời: công suất 382,8 × 10²⁴ W, bán kính 695.700 km | https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html | Gốc |
| Sao Thủy: khối lượng 3,301 × 10²³ kg, bán kính 2.439,7 km, vận tốc thoát 4,3 km/s, cách Mặt Trời trung bình 57,909 triệu km, khối lượng riêng 5.429 kg/m³ | https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html | Gốc |
| Loài người: tổng cung năng lượng 2025 vượt 600 EJ (Energy Institute, Statistical Review 2026) | https://dieselnet.com/news/2026/07energyreview.php | Thứ cấp (tệp gốc không tải được) |

## B. Phép tính tự kiểm

| Cảnh | Trong phim | Cách tính | Kết quả |
| --- | --- | --- | --- |
| mot-vong | 4,4 triệu km | 2π × 695.700 km | 4,37 triệu km |
| khong-ai-hinh-dung | 380 triệu tỉ tỉ W | làm tròn số NASA | 3,83 × 10²⁶ W |
| sau-tram-nghin-nam | hơn 600.000 năm | 382,8 × 10²⁴ J ÷ 600 × 10¹⁸ J/năm | 638.000 năm |
| vut-qua | khoảng 1 phần 2 tỉ | πR² Trái Đất ÷ 4π(1 AU)² | 1 / 2,2 tỉ |
| mot-gio-nang | khoảng một giờ | 600 EJ ÷ 1,736 × 10¹⁷ W (nắng trên đỉnh khí quyển) | 57,6 phút |
| nghin-lan | hơn 1.000 lần | ứng suất vỏ cầu mỏng = ρGM/(2R), thép 7.850 kg/m³, R = 1 AU | 3.480 GPa, so với thép rất khỏe khoảng 2 GPa: 1.740 lần |
| day-hon | dày thêm vẫn bẹp | độ dày không có mặt trong công thức trên | ứng suất không đổi |
| tam-muoi-trieu | 80 triệu Trái Đất | 4π(57,909 triệu km)² ÷ diện tích Trái Đất | 4,21 × 10²² m² = 82,6 triệu |
| mot-ky | đun sôi 27 lít nước | GM/R = 9,03 MJ/kg; nước từ 20 lên 100 °C | 27,0 lít |
| ca-hanh-tinh, ba-ti-nam | 3 tỉ năm | năng lượng liên kết 3GM²/(5R) = 1,79 × 10³⁰ J ÷ 19,0 TW | 2,98 tỉ năm |
| bay-muoi-tam-phut | 78 phút | 1,79 × 10³⁰ J ÷ công suất Mặt Trời | 77,9 phút |
| nam-muoi-lam | khoảng 55 lần nhân đôi | log₂(4,21 × 10²² m² ÷ 1 km²) | 55,2 |
| chan-lam | chưa tới một phần nghìn | 2^(45 − 55,2) | 0,083% |
| mong-nhu-xu | 1,5 mm | khối lượng Sao Thủy ÷ diện tích ÷ khối lượng riêng | 7,83 kg/m²; 1,44 mm |
| la-cung-bay | gấp mấy lần máy móc | quang hợp 100–133 TW ÷ 19,0 TW | 5–7 lần |
| khong-can-sao-thuy | khoảng 1/9.000 | 19,0 TW ÷ 1,736 × 10¹⁷ W | 1 / 9.130 |

**Cần nhớ khi đọc các số này**
- Ba tỉ năm và 78 phút là mức tối thiểu: không hao phí, coi Sao Thủy đặc đều. Lõi nặng nằm ở giữa nên số thật cao hơn. Armstrong và Sandberg ra 1,80 × 10³⁰ J, khớp với phép tính này.
- Một giờ nắng và 1/9.000 tính trên đỉnh khí quyển, đổi được 100%. Tấm pin thật trên mặt đất cần diện tích lớn hơn nhiều.
- Thời gian nhân đôi: phim chỉ nói số lần nhân đôi (55). Lịch 31 năm là của bài Oxford, không phải tự tính.

## C. Vỏ cứng và ý của Dyson

| Cảnh | Nguồn | Trang nói gì | Mức |
| --- | --- | --- | --- |
| la-thu-1960, bay | Dyson 1960, Science 131:1667, https://www.islandone.org/LEOBiblio/SETI1.HTM (đọc bản lưu web.archive) | Đề xuất tìm nguồn hồng ngoại quanh 10 µm; bài gốc dùng khối lượng Sao Mộc và lớp dày 2–3 m | Gốc |
| la-thu-1960, bay | Wright 2020, https://arxiv.org/abs/2006.16734 | Trích thư trả lời của Dyson cùng năm 1960: vỏ đặc là "mechanically impossible", ông nghĩ tới một bầy vật thể bay quỹ đạo riêng | Gốc cho bài Wright, Thứ cấp cho câu của Dyson |
| nang-vao-trong, day-hon, troi, mot-cu-huych | Wright 2020 | Vỏ cứng không chịu lực ròng từ ngôi sao nên trôi tự do; bị nén vượt xa mọi vật liệu; làm dày không cứu được | Gốc |

## D. Sao Thủy và tiến độ

| Cảnh | Nguồn | Trang nói gì | Mức |
| --- | --- | --- | --- |
| nha-cung-cap, khao-sat, duong-ray, mieng-ho-nghe-si | https://science.nasa.gov/mercury/facts/ | Lõi kim loại 2.074 km, khoảng 85% bán kính; 430 °C và −180 °C; gần như không có khí quyển; miệng hố mang tên nghệ sĩ, nhạc sĩ, nhà văn | Gốc |
| can-bay-de-xay-bay, mot-tam, hai-bon-tam, ba-mot-nam | Armstrong và Sandberg 2013, "Eternity in six hours", Acta Astronautica 89, http://www.fhi.ox.ac.uk/wp-content/uploads/intergalactic-spreading.pdf (bản lưu web.archive) | Tháo Sao Thủy, bắt đầu từ 1 km² tấm hứng, dùng nửa khối lượng, xong sau 31 năm 85 ngày; giả định tự động hoàn toàn | Gốc |
| mieng-ho-nghe-si | Marchi và cộng sự 2013, Nature 499:59, https://ui.adsabs.harvard.edu/abs/2013Natur.499...59M/abstract | Bề mặt cổ nhất 4,0–4,1 tỉ năm, phụ thuộc mô hình | Tóm tắt |
| vua-toi-noi | https://www.esa.int/Science_Exploration/Space_Science/BepiColombo/Latest_updates_BepiColombo_s_arrival_at_Mercury | Vào quỹ đạo 21/11/2026; hai tàu tách nhau 9–10/12/2026; giai đoạn khoa học từ tháng 4/2027 | Gốc |
| nha-minh-nong-len | Peters 2025, Sol. Energy Mater. Sol. Cells 286:113589, https://cris.fau.de/publications/338714892 | Bầy một phần ở 2,13 AU dùng được 4% công suất Mặt Trời, Trái Đất ấm thêm dưới 3 K | Tóm tắt |

## E. Tìm dấu hiệu bên ngoài

| Cảnh | Nguồn | Trang nói gì | Mức |
| --- | --- | --- | --- |
| nam-trieu-sao | Hephaistos II, https://arxiv.org/abs/2405.02927 | Khoảng 5 triệu sao, 7 ứng viên, đều là sao lùn đỏ | Gốc |
| nam-trieu-sao | Hephaistos III, https://arxiv.org/abs/2607.25701 | Thêm 3, thành 10 | Tóm tắt |
| nguoi-nap-sau | Hephaistos IV, https://arxiv.org/abs/2607.09460 | Webb soi ứng viên D và E: có thiên hà nền trong vòng 1 giây cung | Tóm tắt |
| con-hai | Ren 2025, https://arxiv.org/abs/2501.05152 ; Ren 2026, https://arxiv.org/abs/2607.03619 | G là nhân thiên hà hoạt động ở nền; B, C nhiễm rõ; A có dấu hiệu; H, J ở mức ranh giới; D, E, F, I không thấy rõ trong dữ liệu cũ | Tóm tắt cho bài 2025, Gốc cho bài 2026 |
| con-hai | The Debrief 20/12/2026, https://thedebrief.org/seti/the-search-for-alien-megastructures-has-narrowed-and-two-intriguing-candidates-for-dyson-spheres-remain-unexplained | Nói 8/10 có lời giải khác, F và I còn để ngỏ. Chỉ bài này nói "8/10"; bốn bài gốc không nêu con số đó, nên lời đã bỏ con số | Thứ cấp, không dùng cho lời |
| sao-tabby | Boyajian 2016, https://arxiv.org/abs/1509.03622 | Các lần tối bất thường, sâu tới khoảng 20% | Tóm tắt |
| phep-thu-mau, chua-ai-lam | Boyajian 2018, https://arxiv.org/abs/1801.00732 | Các lần tối năm 2017 chặn lam nhiều hơn đỏ, không hợp với vật đặc, hợp với bụi mịn dưới 1 µm; nguồn bụi còn tranh luận | Tóm tắt và phần mở đầu |

## F. Cú lật: lá cây, than, pin mặt trời

| Cảnh | Nguồn | Trang nói gì | Mức |
| --- | --- | --- | --- |
| nhu-cu-la-the | Demoulin và cộng sự 2024, Nature 625:529, https://www.nature.com/articles/s41586-023-06896-7 | Màng quang hợp hóa thạch cổ nhất, khoảng 1,75 tỉ năm; đây là tuổi tối thiểu | Tóm tắt qua kết quả tìm kiếm |
| la-cung-bay | https://news.asu.edu/content/photosynthesis-or-photovoltaics-weighing-impact | Quang hợp toàn cầu khoảng 133 TW; ước tính khác 100–130 TW | Thứ cấp |
| tien-coc-la-nang | https://www.eia.gov/energyexplained/coal/ | Than giữ năng lượng do cây cỏ hàng trăm triệu năm trước tích lại | Gốc |
| bua-sang-cua-ban | https://oceanexplorer.noaa.gov/facts/photochemo.html | Phần lớn sự sống dựa vào chuỗi thức ăn bắt đầu từ nắng | Tóm tắt qua kết quả tìm kiếm |
| tam-tren-mai | https://www.ise.fraunhofer.de/en/publications/studies/photovoltaics-report.html | Thời gian hoàn năng lượng của pin mặt trời khoảng một năm, tùy nơi lắp | Gốc |
| ca-doi-quay-mat | Atamian và cộng sự 2016, Science 353:587, https://ui.adsabs.harvard.edu/abs/2016Sci...353..587A | Hướng dương non quay theo nắng, đêm quay lại hướng đông; cây trưởng thành đứng yên nhìn hướng đông | Tóm tắt qua kết quả tìm kiếm |

## G. Chỗ hình vẽ khác sự thật
- Kích thước và khoảng cách không theo tỉ lệ. Tấm hứng vẽ to hơn thật rất nhiều. Bầy vẽ thưa để còn thấy Mặt Trời.
- nang-vao-trong, nghin-lan, day-hon: vỏ nhăn và gãy là hình minh họa; phép tính chỉ cho thấy lực ép vượt sức chịu.
- mot-cu-huych: vỏ thật trôi rất chậm, có thể nhiều năm. Hình tua nhanh; lời đọc nói "slowly".
- la-thu-1960: người ngồi viết chỉ là bóng dáng. Căn phòng và máy chữ là tưởng tượng. Bút đỏ gạch hình cái vỏ là minh họa, không phải tài liệu thật.
- nha-cung-cap: mặt cắt giữ đúng tỉ lệ lõi 85% bán kính. Mặt cười, mắt nhắm là nhân hóa.
- tam-muoi-trieu: lột vỏ Trái Đất thành tấm phẳng chỉ để chỉ diện tích.
- ca-doi-quay-mat: vẽ hướng dương non, nụ mới hé, vì chỉ cây non mới quay theo nắng. Mái nhà không quay. Thật ra cây quay về hướng đông từ trong đêm, chậm nhiều giờ; hình dồn lại thành một làn sóng lúc nắng lên.
- chan-lam, lan-cuoi: hạt bụi và mảng tối chỉ gợi tỉ lệ phủ, không đo được trên hình.
- ba-mot-nam: hai người trước bảng chỉ là bóng dáng, căn phòng và các lỗi của robot là tưởng tượng.
- con-hai: cái bóng và cây xương rồng là chuyện đùa. Thiên hà có mặt là nhân hóa.
- mong-nhu-xu: dải kim loại vẽ dày hơn thật rất nhiều; đồng xu chỉ để so độ dày.
- la-cung-bay: sáu quả nắng cho cây cỏ, một cho máy móc, ứng với 5–7 lần. Tính cả tảo và rong biển.
- khong-can-sao-thuy: ô vuông vẽ đúng 1/9.000 diện tích đĩa Trái Đất. Đây là phép so công suất trên đỉnh khí quyển, không phải diện tích pin cần lắp.
- tien-coc-la-nang: rừng đầm lầy nằm trong cục than là hình ví von.
- nhu-cu-la-the: vi khuẩn lam vẽ có mặt cười và to như bong bóng; hóa thạch 1,75 tỉ năm chỉ giữ được màng quang hợp. Bờ biển cổ là hình dựng theo phỏng đoán.
- vua-toi-noi: hai tàu vẽ to và gần nhau hơn thật.

## H. Ý còn yếu, nên xem lại trước khi thu giọng
1. con-hai: lời đã đổi từ "eight of the ten" thành "for most of them". Cộng các bài gốc: B, C, G rõ; D, E có thiên hà nền theo ảnh Webb; A có dấu hiệu (6 ngôi); H, J ở mức ranh giới; F, I chưa thấy gì. Hình vẽ theo đúng cách chia này: 6 ô sáng, 2 ô nửa rèm, 2 ô tối.
2. tam-tren-mai: "khoảng một năm" thay đổi theo nơi lắp và loại tấm.
3. nhu-cu-la-the: 1,75 tỉ năm là tuổi hóa thạch cổ nhất có màng quang hợp; quang hợp thật có thể cổ hơn nhiều. Lời nói "at least".
4. Tổng năng lượng loài người đọc qua nguồn thứ cấp, chưa đối chiếu với bản gốc của Energy Institute.
