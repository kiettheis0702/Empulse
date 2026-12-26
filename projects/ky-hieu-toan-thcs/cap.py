"""Sinh web/cap.js: mỗi dòng chia cụm bằng "/", vế 1 = chữ hiện (| xuống dòng, *nhấn*), vế 2 = lời đọc (bỏ trống nếu giống)."""
import json,pathlib,re
R=pathlib.Path(__file__).parent
C={
"L01":("Trong chương trình *Toán THCS*,/có *rất nhiều ký hiệu*/mà học sinh thường xuyên gặp,/nhưng *chưa chắc*|*đã nhớ hết* ý nghĩa.","Trong chương trình Toán trung học cơ sở,/có rất nhiều ký hiệu/mà học sinh thường xuyên gặp,/nhưng chưa chắc đã nhớ hết ý nghĩa."),
"L02":("Cùng *Empire* điểm qua|những ký hiệu quan trọng/từ *lớp 6* đến *lớp 9* nhé!","Cùng em pai ơ điểm qua những ký hiệu quan trọng/từ lớp sáu đến lớp chín nhé!"),
"L03":("Đầu tiên là nhóm ký hiệu|*phép toán cơ bản*:","Đầu tiên là nhóm ký hiệu phép toán cơ bản."),
"L04":("Dấu cộng là *phép cộng*,/dấu trừ là *phép trừ*,/dấu nhân là *phép nhân*,/dấu chia là *phép chia*.",""),
"L05":("Dấu bằng thể hiện hai vế|có giá trị *bằng nhau*./Dấu khác thể hiện hai giá trị|*không bằng nhau*.",""),
"L06":("Dấu xấp xỉ có nghĩa là *gần bằng*./Còn dấu cộng trừ thể hiện|hai khả năng *cộng hoặc trừ*.",""),
"L07":("Dấu phần trăm là|*số phần trên một trăm*.",""),
"L08":("Tiếp theo là nhóm ký hiệu|*so sánh*:","Tiếp theo là nhóm ký hiệu so sánh."),
"L09":("Dấu *lớn hơn*,/dấu *nhỏ hơn*,/dấu *lớn hơn hoặc bằng*/và dấu *nhỏ hơn hoặc bằng*.",""),
"L10":("Đặc biệt, các bạn cần phân biệt rõ/dấu *lớn hơn*|với *lớn hơn hoặc bằng*,/tránh nhầm lẫn khi giải|*bất phương trình*.",""),
"L11":("Ngoài ra còn có dấu *đồng nhất*/và dấu *tỉ lệ thuận*.",""),
"L12":("Đến nhóm ký hiệu|*tập hợp và các loại số*:","Đến nhóm ký hiệu tập hợp và các loại số."),
"L13":("N là tập hợp *số tự nhiên*,/Z là tập hợp *số nguyên*,/Q là tập hợp *số hữu tỉ*/và R là tập hợp *số thực*.","En nờ là tập hợp số tự nhiên,/dét là tập hợp số nguyên,/quy là tập hợp số hữu tỉ,/và e rờ là tập hợp số thực."),
"L14":("Ký hiệu *thuộc* có nghĩa là|một phần tử *nằm trong* tập hợp./Ký hiệu *không thuộc* thể hiện|phần tử *không nằm trong* tập hợp.",""),
"L15":("Ký hiệu *tập con* nghĩa là|mọi phần tử của tập này/đều *nằm trong* tập kia.",""),
"L16":("Dấu hợp là *gộp các phần tử*|của hai tập hợp,/dấu giao là *phần tử chung*|của hai tập hợp,/còn tập rỗng là tập hợp|*không có phần tử nào*.",""),
"L17":("Tiếp theo là nhóm ký hiệu|*đại số và căn thức*:","Tiếp theo là nhóm ký hiệu đại số và căn thức."),
"L18":("X và Y thường|được dùng làm *ẩn số*./A, B, C thường là *các hằng số*.","Ích và y thường được dùng làm ẩn số./A, bê, xê thường là các hằng số."),
"L19":("X bình phương là *X nhân X*./X lập phương là *X nhân X nhân X*.","Ích bình phương là ích nhân ích./Ích lập phương là ích nhân ích nhân ích."),
"L20":("A mũ n là *lũy thừa*.","A mũ en nờ là lũy thừa."),
"L21":("*Căn bậc hai*,/*căn bậc ba*,/*giá trị tuyệt đối*/và *phân số*/là những ký hiệu xuất hiện|*rất thường xuyên*/trong các bài tập đại số.",""),
"L22":("Ngoài ra, Delta là ký hiệu *biệt thức*/của phương trình bậc hai.","Ngoài ra, đen ta là ký hiệu biệt thức/của phương trình bậc hai."),
"L23":("Còn số 8 nằm ngang là *vô cực*.","Còn số tám nằm ngang là vô cực."),
"L24":("Với *hình học*,|các bạn cần ghi nhớ:","Với hình học, các bạn cần ghi nhớ."),
"L25":("*Đoạn thẳng* AB,/*góc* ABC,/*tam giác* ABC.","Đoạn thẳng a bê,/góc a bê xê,/tam giác a bê xê."),
"L26":("Ký hiệu *song song* thể hiện|hai đường thẳng song song./Ký hiệu *vuông góc* thể hiện|hai đường thẳng vuông góc.",""),
"L27":("Ký hiệu *đồng dạng* dùng để chỉ|hai hình đồng dạng,/còn ký hiệu *bằng nhau* dùng để chỉ|hai hình bằng nhau.",""),
"L28":("R là *bán kính*,/D thường dùng để chỉ *đường kính*/và *Pi* là số Pi,/có giá trị xấp xỉ *3,14*.","E rờ là bán kính,/dê thường dùng để chỉ đường kính,/và pi là số pi,/có giá trị xấp xỉ ba phẩy mười bốn."),
"L29":("S là *diện tích*,/V là *thể tích*,/còn vòng tròn nhỏ|trên cao là *độ*.","Ét sờ là diện tích,/vê là thể tích,/còn vòng tròn nhỏ trên cao là độ."),
"L30":("Cuối cùng là nhóm ký hiệu|*thống kê và xác suất*:","Cuối cùng là nhóm ký hiệu thống kê và xác suất."),
"L31":("X gạch ngang là *số trung bình*,/M₀ là *mốt*,/Mₑ là *trung vị*/và P của A là *xác suất*|xảy ra biến cố A.","Ích gạch ngang là số trung bình,/em mờ không là mốt,/em mờ e là trung vị,/và pê của a là xác suất xảy ra biến cố a."),
"L32":("n của A là *số phần tử*|của tập hợp A.","En nờ của a là số phần tử của tập hợp a."),
"L33":("Trên đây là những ký hiệu Toán học/thường gặp trong *chương trình THCS*.","Trên đây là những ký hiệu Toán học/thường gặp trong chương trình trung học cơ sở."),
"L34":("Các bạn hãy *lưu lại video*/để dễ dàng tra cứu/khi làm bài tập và ôn thi nhé!",""),
"L35":("Nhớ *lưu lại video* để ôn tập/và đừng quên follow|*Học Toán Thầy Văn Allancia*/để cập nhật thêm nhiều *kiến thức*,/*mẹo giải nhanh* và bí quyết chinh phục/môn *Toán THCS* nhé!","Nhớ lưu lại video để ôn tập,/và đừng quên phô lâu Học Toán Thầy Văn A lan xi a/để cập nhật thêm nhiều kiến thức,/mẹo giải nhanh và bí quyết chinh phục/môn Toán trung học cơ sở nhé!"),
}
o={}
for l in json.loads((R/'lines.json').read_text('utf8')):
    a,b=C[l['id']];b=b or re.sub(r'[*]','',a).replace('|',' ');A=a.split('/');B=b.split('/');assert len(A)==len(B),l['id'];n=[len(x.split()) for x in B]
    s=' '.join(' '.join(B).split());assert s==l['say'],(l['id'],s,l['say']);o[l['id']]=[[x,k] for x,k in zip(A,n)]
(R/'web/cap.js').write_text('export const CP='+json.dumps(o,ensure_ascii=False)+';\n','utf8');print('ok',len(o))
