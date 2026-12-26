"""python scripts/prep.py [nhóm...] — tạo các mảnh giấy trong web/tex."""
import sys,os;sys.path.insert(0,'scripts')
from giay import *
BAI=' '.join(l['show'] for l in json.load(open('lines.json',encoding='utf8')))
def nen():
    base()
    for i in range(3):trang(f'bai{i}',BAI[i*900:]+BAI,60+i,34,tieu=['LỊCH SỬ|LỚP 12','CHIẾN TRANH|ĐẶC BIỆT','CHIẾN TRANH|CỤC BỘ'][i] if i<1 else None)
    trang('de','Phân biệt ba chiến lược chiến tranh của Mỹ ở Việt Nam về thời gian, lực lượng, âm mưu, thủ đoạn và thắng lợi tiêu biểu. ............................................................. '*3,66,44,1000,1250,tieu='BÀI THI|LỊCH SỬ')
def ap0():apphich('raw/lang.jpg','a0',box=(.0,.05,.78,1))
def ap1():apphich('raw/h21b.jpg','a1',box=(.05,0,.72,1),gam=.62)
def ap2():apphich('raw/star1.jpg','a2',box=(.02,0,.55,1))
def ap3():apphich('raw/viethoa2.jpg','a3',box=(.2,0,.9,1))
def anh():
    for s,n,b in [('ap','t_ap',None),('rao2','t_rao',None),('lang','t_lang',None),('star2','t_star2',None),('tet1','t_tet1',None),('chong','t_chong',None),('lao1','t_lao1',None),('h21d','t_h21d',None),('tet3','t_tet3',None),('danang2','t_danang',None)]:torn(f'raw/{s}.jpg',n,seed=len(s)*7+ord(s[0]),box=b,size=1000)
def anh2():
    for s,n,b in [('rao2','p_rao',None),('ap','p_ap',(.0,.1,.75,1)),('h21b','p_h21b',None),('bom','p_bom',None),('nixoncam','p_nixoncam',None),('tet1','p_tet1',(0,.05,1,.95)),('star2','p_star2',(.2,.25,1,1)),('lang','p_lang',(0,.2,.8,1)),('lao5','p_lao5',None),('m48','p_m48',None),('viethoa','p_viethoa',None),('h21b','p_vnch',(0,.3,.62,1))]:panel(f'raw/{s}.jpg',n,height=900,box=b,dot=6)
def nguoi():
    for s,h in [('kennedy2',1300),('johnson',1300),('nixon2',1300)]:cutout(f'raw/cut_{s}.png',s,h,dot=7,border=13,holes=False)
    for s,h in [('linh1',1000),('linh2',1000),('linh3',1000),('linh4',1000),('xe',700),('h21d',560),('chong',800),('viethoa',1000),('bom',1100),('tang',800)]:cutout(f'raw/cut_{s}.png',s,h,dot=6,border=9,holes=False)
def chuto():
    for t,p in [('3','ba'),('CHIẾN LƯỢC','cl'),('DỄ NHẦM','dn'),('1','so1'),('2','so2'),('3','so3'),('ĐẶC BIỆT','db'),('CỤC BỘ','cb'),('VIỆT NAM HÓA','vh'),('1961–1965','y1'),('1965–1968','y2'),('1969–1973','y3'),('THỰC DÂN MỚI','tm'),('CHỦ YẾU','cy'),('ẤP CHIẾN LƯỢC','ac')]:chu(t,p)
def chuto2():
    chu('THẤT BẠI','tb',seed=2)
    for t,p in [('TÌM DIỆT','td'),('BÌNH ĐỊNH','bi'),('MẬU THÂN','mt'),('RÚT QUÂN','rq'),('COMMENT','cm'),('9+','ch'),('1972','n72')]:chu(t,p)
def dai_():
    for n,t,s in [('d_2k9','2K9 · LỊCH SỬ 9+',2),('d_pb','PHẢI PHÂN BIỆT ĐƯỢC',1),('d_cuamy','CHIẾN TRANH CỦA MỸ',0),('k1','THỜI GIAN',0),('k2','LỰC LƯỢNG',1),('k3','ÂM MƯU',2),('k4','THỦ ĐOẠN',1),('k5','THẮNG LỢI',2),('d_ct','CHIẾN TRANH',1),('d_ct2','CHIẾN TRANH',2),
      ('d_ken','KENNEDY',2),('d_john','JOHNSON',2),('d_nix','NIXON',2),('d_tt','TỔNG THỐNG MỸ',1),('d_xl','CHIẾN TRANH XÂM LƯỢC',1),('d_sg','QUÂN ĐỘI SÀI GÒN',1),('d_cv','CỐ VẤN MỸ|CHỈ HUY',0),('d_vk','VŨ KHÍ, PHƯƠNG TIỆN MỸ',0),
      ('d_nv1','“DÙNG NGƯỜI VIỆT',0),('d_nv2','ĐÁNH NGƯỜI VIỆT”',2),('d_dd','DỒN DÂN',1),('d_tt1','TRỰC THĂNG VẬN',1),('d_tx','THIẾT XA VẬN',2),('d_am','ÂM MƯU',1),
      ('v_ab','★ ẤP BẮC 1963',2),('v_bg','★ BÌNH GIÃ|1964–1965',1),('v_bag','★ BA GIA 1965',2),('v_dx','★ ĐỒNG XOÀI|1965',1),('d_qm','QUÂN MỸ',2),('d_dm','ĐỒNG MINH CỦA MỸ',0),
      ('d_ut','ƯU THẾ QUÂN SỰ',0),('d_cd','THẾ CHỦ ĐỘNG',1),('d_hq','HÀNH QUÂN',1),('d_ph','PHÁ HOẠI MIỀN BẮC',2),('d_l1','LẦN THỨ NHẤT',0),('v_vt','★ VẠN TƯỜNG|1965',2),('v_mk','★ HAI MÙA KHÔ',1),('v_k1','1965–1966',0),('v_k2','1966–1967',0),('v_mt','TỔNG TIẾN CÔNG|VÀ NỔI DẬY',1),('v_68','XUÂN 1968',2),
      ('d_hl','HỎA LỰC',2),('d_kq','KHÔNG QUÂN',1),('d_hc','HẬU CẦN',0),('d_cv2','CỐ VẤN MỸ',2),('d_tv','GIẢM THƯƠNG VONG|CỦA QUÂN MỸ',0),('d_tc','TĂNG SỨC MẠNH',2),('d_mr','MỞ RỘNG CHIẾN TRANH',2),('d_lao','LÀO',1),('d_cam','CAMPUCHIA',1),('v_d9','★ ĐƯỜNG 9 –|NAM LÀO 1971',2),('v_72','★ TIẾN CÔNG|CHIẾN LƯỢC',1),
      ('d_bss','BẢNG SO SÁNH',2),('d_cot1','ĐẶC BIỆT',1),('d_cot2','CỤC BỘ',2),('d_cot3','VIỆT NAM|HÓA',1),('d_hoi','CHỦ ĐỀ LỊCH SỬ NÀO|TIẾP THEO?',1),('d_hs','Hoàng Sa',0),('d_ts','Trường Sa',0),('d_cl','CHIẾN LƯỢC',1),('d_tl','THẮNG LỢI TIÊU BIỂU',2),('d_nd','NGAY BÊN DƯỚI NHÉ!',0)]:dai(t,n,s,size=150 if len(t)<12 else 130)
def bang():
    hang('h1','THỜI GIAN',['1961–1965','1965–1968','1969–1973']);hang('h2','TỔNG THỐNG MỸ',['Kennedy,|Johnson','Johnson','Nixon']);hang('h3','LỰC LƯỢNG CHỦ YẾU',['Quân đội|Sài Gòn','Quân Mỹ','Quân đội|Sài Gòn'],True)
    hang('h4','VAI TRÒ CỦA MỸ',['Cố vấn, hỗ|trợ quân sự','Trực tiếp|tham chiến','Rút dần quân,|vẫn hỗ trợ']);hang('h5','THỦ ĐOẠN NỔI BẬT',['Lập ấp|chiến lược','Tìm diệt,|bình định','Mở rộng ra|Đông Dương']);hang('h6','THẮNG LỢI TIÊU BIỂU',['Ấp Bắc,|Bình Giã','Vạn Tường,|Mậu Thân','Đường 9–Nam Lào,|Tiến công 1972'])
    the('the1','raw/h21b.jpg','CHIẾN TRANH','ĐẶC BIỆT',box=(0,.0,1,.75));the('the2','raw/star1.jpg','CHIẾN TRANH','CỤC BỘ',box=(0,.1,1,.8));the('the3','raw/viethoa2.jpg','VIỆT NAM HÓA','CHIẾN TRANH',box=(0,.2,1,.9))
def hinh_():
    V='#f0e6d0';b,k=to_vn('vn_do',(200,30,26));print('vn_do',b,k)
    print('vn_den',to_vn('vn_den',(44,39,37)));print('lao',to_vn('lao',(226,216,196),ma='LAO',nhan=[('LÀO',102.3,19.5,120,INK)]));print('kham',to_vn('kham',(226,216,196),ma='KHM',nhan=[('CAMPUCHIA',104.95,12.75,88,INK)]))
    da_giac('saov',canh(5,.44,.17,c=.5),(247,196,38));da_giac('saod',canh(5,.44,.17),(200,30,26));da_giac('mattroi',canh(14,.46,.33),(200,30,26),vien=12)
    r=np.random.default_rng(4);h,w=620,1900;m=np.zeros((h,w),np.uint8);n=26                                # hàng rào chông tre
    for i in range(n):
        x=40+i*(w-100)/n+r.uniform(-8,8);t=r.uniform(20,130);s=r.uniform(-26,26);cv2.fillPoly(m,[np.array([(x+s,t),(x+s+34,t+90),(x+48,h),(x,h)]).astype(np.int32)],255)
    for y in(300,430):cv2.fillPoly(m,[np.array([(10,y),(w-10,y-22),(w-10,y+14),(10,y+34)])],255)
    al=cv2.dilate(m,cv2.getStructuringElement(2,(17,17)));e=cv2.GaussianBlur(m,(0,0),1)[...,None]/255.;y,x=np.mgrid[0:h,0:w];g=np.clip(120+50*np.sin(x/9.)+noise(h,w,(40,8),5)*40,0,255).astype(np.uint8);sv(halftone(g,6)*e+CREAM*(1-e),al,'rao')
    im=Image.open('../../assets/brand/empire/logo-original.png').convert('RGBA');print('logo',im.size)
    c=im.crop((98,760,402,1016));a=np.array(c.resize((c.width*3,c.height*3),Image.LANCZOS));print('nền logo',a[0,0]);P_=60;a=cv2.copyMakeBorder(a,P_,P_,P_,P_,cv2.BORDER_CONSTANT)
    A_=a[...,3].astype(np.float32)/255;al=cv2.dilate((A_>.4).astype(np.uint8)*255,cv2.getStructuringElement(2,(61,61)));e=A_[...,None];sv(a[...,:3]*e+CREAM*(1-e),al,'vuongmien')
G=dict(nen=nen,ap0=ap0,ap1=ap1,ap2=ap2,ap3=ap3,anh=anh,anh2=anh2,nguoi=nguoi,chuto=chuto,chuto2=chuto2,dai=dai_,bang=bang,hinh=hinh_)
def run(k):G[k]();return k
def kt():
    sizes = {}
    for filename in sorted(os.listdir(T), key=str.upper):
        if filename.endswith('.png'):
            with Image.open(T + filename) as im:
                sizes[filename[:-4]] = round(im.width / im.height, 4)
    with open(T + 'kt.js.tmp', 'w', encoding='utf8') as handle:
        handle.write('window.KT=' + json.dumps(sizes))
    os.replace(T + 'kt.js.tmp', T + 'kt.js')

if __name__=='__main__':
    groups = sys.argv[1:] or list(G)
    os.makedirs(T, exist_ok=True)
    # A partial run on a fresh clone must not mark the whole texture set ready.
    marker = T + 'kt.js'
    ready = os.path.isfile(marker)
    if ready:
        os.unlink(marker)
    cv2.setNumThreads(1)
    for group in groups:
        run(group)
        print(group, 'xong', flush=True)
    if ready or set(groups) == set(G):
        kt()
