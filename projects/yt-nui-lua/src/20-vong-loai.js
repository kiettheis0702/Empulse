// ===== CHƯƠNG 2: vòng loại — Stromboli, St Helens =====
KZ.enter({'stromboli':{type:'wipe',dir:'up',len:.6},'stromboli-diem':{type:'zoom',x:900,y:800,len:.7},'helens':{type:'push',dir:'left',len:.6},'helens-diem':{type:'fade',len:.8,c:'#6d6a80'}});
const kimTo=(t,k,x,y,s,o={})=>{                         // cửa sổ kim phóng to: trống giấy chạy, kim giật
  if(k<=0)return;const {bien=()=>1,w=760,h=330,vien=NGOC}=o;at(x,y,-.02,s*outBack(k));box(-w/2-26,-h/2-20,w+52,h+52,'#0d052466',40);box(-w/2-26,-h/2-26,w+52,h+52,vien,40);box(-w/2,-h/2,w,h,KEM,22);clip(()=>g.roundRect(-w/2,-h/2,w,h,22),()=>{box(-w/2,-h/2,w,42,'#e9d3a8');box(-w/2,h/2-42,w,42,'#e9d3a8');for(let i=0;i<9;i++)line(-w/2+frac(i/9-t*.25)*w,-h/2,-w/2+frac(i/9-t*.25)*w,h/2,'#eed9ae',5);line(-w/2,0,w/2,0,'#e6c894',4);
    g.beginPath();for(let i=0;i<=90;i++){const q=i/90,u=t-q*1.6,yy=clamp(amp1(u,bien(u)*h*.42),-h*.44,h*.44);i?g.lineTo(-40+q*(w/2+40),yy):g.moveTo(-40,yy)}pen('#e23350',10)});const yy=clamp(amp1(t,bien(t)*h*.42),-h*.44,h*.44);line(-w/2-10,0,-40,yy,THAN,16);dot(-w/2-10,0,30,'#e8a93c');dot(-w/2-16,-6,10,'#ffe08a');dot(-40,yy,16,'#e23350');done()};
const outQuadA=q=>{q=clamp(q);return 1-(1-q)*(1-q)};
const star3=(x,y,r,c)=>poly(Array.from({length:14},(_,i)=>{const a=i/14*TAU,k=i%2?r*.62:r;return[x+cos(a)*k,y+sin(a)*k]}),c); // ngọn thông nhìn từ trên
const daoDa=(x,y,s,c='#3d2a5e')=>{at(x,y,0,s);path('M-330 20C-280-34-200-20-150-46C-60-70 60-66 150-44C210-24 290-30 330 20C260 52-250 54-330 20Z',c);path('M-250 0C-200-26-120-30-60-44C-120-14-180 4-250 0Z',lite(c,.2));g.save();fade(.8);curve(-350,26,0,74,350,26,'#ffffff',9);g.restore();done()};
KZ.film({
'stromboli'(s){const a=s.at('Stromboli'),b=s.at('It spits'),c=s.at('all day'),d=s.at('thousand years'),v=s.t<c-.1?0:(s.t-c+.1)*1.05,dem=.5+.5*cos(v*PI),z=khi(s.t,b,.8)*(1-khi(s.t,c-.2,.8));  // dem: 1 đêm, 0 ngày
  const M=(n,m)=>mix(m,n,dem);bg(M('#141048','#2f9fe0'),M('#3b2470','#8fdcf0'),M('#d8507a','#ffeab0'));if(dem>.3)stars({n:110,a:(dem-.3)/.7});
  const an=v*PI+.42;for(const k of[0,1]){const q=an+(k?0:PI),mx=960-820*sin(q),my=880-760*cos(q);if(my<900){if(k){glow(mx,my,190,'#fff0c0',.5);moon(mx,my,66,{c:'#f4ecd8'})}else{glow(mx,my,360,'#ffe28a',.9);dot(mx,my,86,'#fff3b0')}}}
  clouds(4,{c:M('#6a4a9a','#ffffff'),y0:120,y1:330,a:.75,sp:.012});
  camera(lerp(960,980,z),lerp(540,600,z),lerp(1,1.28,z));const nh=max(0,s.t-.2)%1.5,no=s.t>b-.2?nh:nh,ep=no<.18?no/.18:max(0,1-(no-.18)/.25)*-.6,xi=lerp(1700,980,outBack(s.t/1));
  const sy=812+4*sin(s.t*1.5);bien2(760,M('#1c4a8a','#25b0c8'),{toi:M('#101a4e','#0d6f96'),sang:M('#ff9a6a','#ffffff'),n:3});
  tt('stromboli',xi,sy,1.55,{c:M('#5a4a96','#8a6aa8'),dn:.62,lua:1,ep:ep,open:no<.5?.9:.15,look:no<.5?[0,-.7]:[.4*sin(s.t),.1],smile:.8,shut:no>.15&&no<.3?.6:undefined,tay:s.t>a-.2&&s.t<b?[[-190,-250+24*sin(s.t*10)],[190,-120]]:undefined,bong:0});
  const vy=dinh(sy,1.55,300);for(let j=0;j<2;j++)daBay(xi,vy,no+j*1.5,{n:12,v:900,xoe:.42,r:21,chu:.35,tat:.35,seed:floor(max(0,s.t-.2)/1.5)*5-j*5+3});puff(xi,vy-30,no,{c:M('#7a5a9a','#e8dcef'),r:120,rise:170,dur:1.4,n:10});if(no<.5)glow(xi,vy,300,'#ffb04a',.7*(1-no*2));
  daoDa(xi,sy+8,1.3,M('#3d2a66','#7a5a7a'));for(let i=0;i<5;i++)nha(xi-250+i*36,sy+2,.24,{c:'#ffffff',mai:'#d8604a',den:dem>.5});
  bien2(845,M('#1a3f82','#1fa0c0'),{toi:M('#0e1546','#0a5f88'),sang:M('#ff9a6a','#ffffff'),n:7});
  // hơn nghìn năm thuyền qua lại
  const W3=[[0,c-.3,2.6],[1,c+.9,2.6],[2,d-.4,2.4]];thuyen(lerp(2300,1500,khi(s.t,0,3))-60*s.t,1000,.95,0,{dir:-1});W3.forEach(([k,t0,dr],i)=>{const q=(s.t-t0)/dr;if(q>0&&q<1.4)thuyen(lerp(-260,1500,q),[960,985,975][i],1.1,k)});
  done();const p=khi(s.t,d-.15,.45);tag(1500,190,'1,000+ years',{p,size:84,b:'#c62f5a'});vignette(.28)},
'stromboli-diem'(s){const a=s.at('Nothing'),b=s.at('borrows a light'),c=s.at('looks again'),d=s.at('There'),e=s.at('Lovely'),out=khi(s.t,e-.25,.7),li=khi(s.t,b,.7);
  if(out<1){bg('#241058','#52256f','#a8406a');g.save();fade(.5);for(let i=0;i<6;i++)glow(rand(i)*W,rand(i+4)*700,300,'#ff8a5a',.4);g.restore();
    const cx=960+40*sin(s.t*.6);// mắt khổng lồ nhìn qua thành cốc
    const loi=khi(s.t,c-.2,.5);at(cx,470,0,lerp(1.1,1.45,loi));trongTai(0,820,3.4,{look:s.t<a?[.8*sin(s.t*2.6),.7]:s.t<b?[0,0]:[.12,.85],smile:s.t>a&&s.t<b?-.4:.4,mood:.8,rung:.2,open:s.t>d-.1?.5:0,soc:1,coi:0});done();
    g.save();fade(.32);bg('#cdf3ff');g.restore();poly([[180,-40],[420,-40],[330,1120],[90,1120]],'#ffffff33');poly([[1560,-40],[1640,-40],[1560,1120],[1490,1120]],'#ffffff40');
    for(let i=0;i<5;i++){const y=170+i*170;line(0,y,i%2?250:380,y,'#ffffff',16)}
    // đáy cốc
    oval(960,1130,1180,290,'#e9fbff');oval(960,1140,1130,262,'#7fc4dc');oval(960,1150,1090,240,'#a9e4f2');
    const lx=lerp(1900,1240,outCubic(li)),ly=lerp(160,520,outCubic(li));if(li>0){g.save();fade(.5*li);poly([[lx-30,ly+120],[lx+10,ly+130],[1330,1010],[860,1010]],lgrad(lx,ly,1100,1010,'#fff3a0',alpha('#fff3a0',.25)));oval(1095,1010,240,44,'#fff7c8');g.restore()}
    const nho=lerp(.5,1,li);cuc(1095,1002,24*nho,7,.4,{nong:.6*li,c:'#7a4a66'});cuc(1140,1008,13*nho,5,1,{nong:.5*li});cuc(1058,1010,10*nho,9,1,{nong:.5*li});
    if(li>0)dom(lx,ly,1.25,{dir:-1,look:[.7,.9],glow:1,open:s.t>d-.1?.7:.1,rh:[96,70],lh:[-70,64]});
    const q=s.t-d;if(q>-.1){ring(1098,1000,lerp(170,74,outBack((q+.1)/.4)),VANG,14);spark(1130,960,60*bump(q,0,.2,.8,1.1),'#ffffff',q)}
    if(s.t>a-.1&&s.t<b+.1)for(let i=0;i<3;i++)motes(6,{seed:i*9,r:9,c:'#ffffff',a:.7,y0:500,h:500})}
  if(out>0){g.save();if(out<1){g.beginPath();g.arc(1098,1000,max(.01,out*2200),0,TAU);g.clip()}const u=s.t-e;camera(960,560,1.12);sanVanDong({reo:.8,dx:60});const jp=abs(sin(u*5.2));tt('stromboli',700,940-jp*46,1.35,{open:.9,smile:1,ep:jp<.25?.5:-.2,look:[.6,-.1],lua:1,bong:0,tay:[[-190,-290+20*sin(s.t*13)],[190,-290+20*sin(s.t*13+1)]]});daBay(700,dinh(940,1.35,300)-jp*46,max(0,u+.7),{n:8,v:760,xoe:.4,r:16,chu:1});trongTai(1290,970,1.5,{look:[-.8,-.1],smile:1,open:.4,rung:.25,lh:[-134,-214],cam:null});coc(1560,985,1.1,{day:0});cuc(1560,972,12,7,.4,{nong:.7});done();g.restore()}vignette(.3)},
'helens'(s){const a=s.at('swelling'),b=s.at('more than'),k=khi(s.t,a-.4,1.1),n=s.t-b,ph=30*khi(s.t,s.at('For weeks'),1.2)+44*khi(s.t,a,.8)+18*khi(n,.2,.3)+18*khi(n,.9,.3)+18*khi(n,1.6,.3);
  camera(lerp(1010,800,k),lerp(540,520,k),lerp(1.02,1.42,k));bg('#5a8fd8','#a8c8f0','#ffd6d8','#ffb8b0');glow(330,260,460,'#fff2d0',.8);dot(330,260,72,'#fff8e0');clouds(5,{y0:90,y1:300,s:1.1,a:.9,sp:.008});peaks(690,'#8fa6d6',{n:8,h:180,seed:12});hills(690,'#4a8f9a',{amp:26,seed:2});
  const jl=s.t<.8?1-s.t/.8:0;tt('helens',1040,740+60*jl,1.62,{phong:ph,rung:.1+.25*(n>0),look:n>0?[-.9,.1]:[.3*sin(s.t),0],mood:n>0?1:0,smile:n>0?-.35:.8,open:n>.2?.35:0,shut:s.t<a&&s.t>1&&s.t<2.4?.9:undefined,cay:0,bong:0});
  const bx=1040-(TT.helens.w*.31+ph)*1.62;
  hills(742,'#2f7a78',{amp:14,seed:5});for(let i=0;i<26;i++)cayThong(-40+i*80,770+14*rand(i),.7+.25*rand(i+2),i%2?'#1f6f6a':'#2a8272');
  // hồ soi bóng
  box(-200,790,2400,400,'#6aa6d8');g.save();g.beginPath();g.rect(-200,792,2400,400);g.clip();fade(.4);g.translate(0,1556);g.scale(1,-1);tt('helens',1040,740,1.62,{phong:ph,bong:0,mat:0});g.restore();for(let i=0;i<20;i++)box(rand(i)*2000-60+20*sin(s.t+i),806+rand(i+5)*280,120+150*rand(i+2),5,'#ffffff88',3);
  for(let i=0;i<9;i++)cayThong(-60+i*70+(i>4?1500:0),1010+40*rand(i),1.25+.5*rand(i+2),'#14525a');
  // thước đo mỗi ngày
  if(k>.5){const y0=430,x1=1040-150*1.62;g.save();fade((k-.5)*2);for(let i=0;i<4;i++){const on=n>.1+i*.7-.7;if(!on)continue;const xx=bx+((3-i)*18-4)*1.62*1;line(xx-14,y0-120,xx-14,y0+30,i===3||n<.1+(i+1)*.7-.7?DO:'#ffffff',8)}g.restore();arrow(x1-40,y0-170,bx-60,y0-170,DO,16,khi(s.t,b,.5));tag(bx-20,y0-240,'+1 m / day',{p:khi(s.t,b+.1,.4),size:50,b:'#c62f5a'})}
  {const tx=lerp(330+150*smooth(s.t/4),430,k),ty=lerp(1015,884,k),ts=lerp(1,.62,k);if(k<1){g.save();fade(1-k);path('M'+(tx-170)+' '+(ty-34)+'Q'+tx+' '+(ty+10)+' '+(tx+170)+' '+(ty-34)+'L'+(tx+120)+' '+(ty+46)+'Q'+tx+' '+(ty+64)+' '+(tx-120)+' '+(ty+46)+'Z','#b8543f');g.restore()}trongTai(tx,ty,ts,{look:[.9,-.4],mood:.7,smile:.1,rung:.15+.75*khi(s.t,a,.6),rh:[140,-190],moHoi:k,bong:k>.9});if(k<1){g.save();fade(1-k);path('M'+(tx-178)+' '+(ty-30)+'Q'+tx+' '+(ty+16)+' '+(tx+178)+' '+(ty-30)+'L'+(tx+124)+' '+(ty+46)+'Q'+tx+' '+(ty+64)+' '+(tx-124)+' '+(ty+46)+'Z','#e0765a');g.restore();for(let i=0;i<5;i++)curve(tx-250-i*46,ty+44+i*5,tx-230-i*46,ty+38,tx-196-i*40,ty+46+i*4,'#ffffff99',5)}}
  done();vignette(.2,'#1a2a5a')},
'helens-no'(s){const a=s.at('An earthquake'),b=s.at('slides away'),c=s.at('fires sideways'),j=s.t-b,u=s.t-c,sk=(s.t>a?6:0)+(u>0?26*exp(-u*.9):0),[ax,ay]=shake(sk);
  if(s.t>a+.75&&s.t<b-.05){// sát mặt khối phồng: vết nứt toác ngang sườn băng
    const v=s.t-a-.75,q=clamp(v/(b-a-.9)),[cx,cy2]=shake(12);bg('#4a6fae','#a8a4d8');camera(lerp(880,960,q)+cx,540+cy2,lerp(1.05,1.22,q),-.08);path('M-300 1400L-300 1010C300 940 420 520 760 330C1040 180 1260 120 1700-60L2300-200V1400Z','#5f7fae');path('M-300 1400L-300 1130C340 1040 520 700 860 520C1200 380 1500 300 2300 60V1400Z','#4a679a');path('M560 480C760 330 1100 170 1700-60L2300-200V420C1900 480 1760 420 1500 560C1360 500 1200 660 1040 620C900 720 760 600 640 660Z','#ffffff');path('M860 520C1040 440 1300 340 2300 60V420C1900 480 1760 420 1500 560C1360 500 1200 660 1040 620Z','#c8d6f4');
    const P=[[470,640],[640,520],[760,540],[900,400],[1060,420],[1200,290],[1380,290],[1560,150],[1760,110]],n=max(2,1+Math.ceil(q*2.2*8)),L=P.slice(0,min(9,n)),w=10+64*q;poly([...L.map((p,i)=>[p[0],p[1]-w*(.3+.4*(i%2))]),...L.slice().reverse().map((p,i)=>[p[0]-w*.3,p[1]+w*(.5+.3*(i%2))])],'#1f2a55');poly([...L.map(p=>[p[0]-4,p[1]+2]),...L.slice().reverse().map(p=>[p[0]-w*.2,p[1]+w*.4])],'#0f1638');
    for(let i=0;i<30;i++){const f=frac(v*.8+rand(i)),x=lerp(1500,300,rand(i+3))-260*f,y=lerp(190,640,1-(x+260*f-300)/1200)+520*f*f+40;cuc(x,y,14+30*rand(i+5),i,-f*8,{c:i%3?'#ffffff':'#8fa4cc'});dot(x+24,y-20,(20+30*rand(i))*f,'#ffffff77')}done();vignette(.3);return}
  if(u>.95){// nhìn thẳng từ trên: cả khu rừng bị chải rạp theo hình quạt
    const v=u-.95,R=lerp(420,1500,outQuadA(v/1.15));bg('#2f7a68');camera(lerp(1040,900,v/1.4),540,lerp(1.18,1,v/1.4),.04);for(let i=0;i<30;i++)oval(rand(i)*2100-60,rand(i+5)*1200-40,150,80,i%2?'#2a7060':'#38866f');const O=[1760,540],T2=[];for(let r=0;r<13;r++)for(let c=0;c<20;c++)T2.push([c*98-30+(r%2)*48+20*rand(r*20+c),r*92-10+20*rand(r+c*3)]);
    for(const[x,y]of T2){const dd=hypot(x-O[0],y-O[1]),an=atan2(y-O[1],x-O[0]),k=clamp((R-dd)/120);if(dd<250)continue;if(k<=0){for(let i=0;i<3;i++)star3(x,y,44-i*13,['#12464c','#1c5f62','#2a8272'][i])}else{at(x,y,an);g.scale(1.45,1.45);box(-10,-5,92*k+14,11,'#7a5a56',4);for(let i=0;i<4;i++)poly([[18+i*17,-24+i*4],[48+i*17,0],[18+i*17,24-i*4]],i%2?'#6a8f7a':'#4f7466');done()}}
    for(let i=0;i<80;i++){const an=PI+(i/79-.5)*2.5,rr=R+40*sin(i*2.3+s.t*6)-40*rand(i),x=O[0]+cos(an)*rr,y=O[1]+sin(an)*rr;dot(x+10,y+14,86,'#33293f')}for(let j=0;j<3;j++)for(let i=0;i<70;i++){const an=PI+(i/69-.5)*2.5,rr=R-j*36+34*sin(i*2.3+s.t*6+j),x=O[0]+cos(an)*rr,y=O[1]+sin(an)*rr;dot(x,y,76-j*16,['#6f5f78','#94849a','#c0b0c0'][j])}for(let i=0;i<40;i++){const an=PI+(rand(i)-.5)*2.4,rr=frac(rand(i+3)+s.t*1.4)*R;g.save();fade(.5);line(O[0]+cos(an)*rr,O[1]+sin(an)*rr,O[0]+cos(an)*(rr+130),O[1]+sin(an)*(rr+130),'#e8dce4',9);g.restore()}
    for(let i=0;i<4;i++)blob(O[0]+30,O[1],300-i*62,['#4a5a86','#6f7fae','#3a3448','#ff8a3a'][i],{seed:3+i,n:14,amp:.1,t:0});done();vignette(.3);return}
  bg('#4a6fae','#b8a4d0','#ffb09a');camera(lerp(960,820,khi(s.t,c,.5))+ax,540+ay,lerp(1.04,1.12,khi(s.t,b,.6)));clouds(4,{y0:80,y1:250,a:.7});peaks(720,'#7f8fc4',{n:8,h:170,seed:12});
  const sl=smooth(j/1.1),ox=1240,oy=790;if(u>0)cot(ox-40,dinh(oy,1.7,400,.2),520*1,{w:130,k:clamp(u/1.1),c:['#3a3448','#6d6478','#a89cab'],lua:'#ff8a4a',du:1});
  tt('helens',ox,oy,1.7,{phong:lerp(84,0,clamp(sl*2)),cat:u>0?.17:0,tuyet:u>0?lerp(.52,.2,clamp(u/.5)):.52,rung:s.t>a?1:.2,mood:1,look:[-.8,.2],smile:-.4,open:s.t>a?.8:.2,lua:u>0?1:0});
  if(s.t>a&&sl<.5)for(let i=0;i<12;i++){const q=frac((s.t-a)*.62+rand(i)),x=ox-70-q*330-60*rand(i+3),y=oy-560+q*q*300+q*220-40*abs(sin(q*14));dot(x+20,y-10,(16+24*rand(i))*q,'#f3eefa88');cuc(x,y,12+20*rand(i+5),i,-q*14,{c:i%3?'#e3ebfa':'#5a719c'})}
  if(sl>0){g.save();fade(sl*1.4);path(`M${ox-60} ${oy-600}L${ox-20} ${oy-560}L${ox-70} ${oy-440}L${ox-30} ${oy-330}L${ox-150} ${oy-170}L${ox-210} ${oy-60}L${ox-420} ${oy+20}L${ox-520} ${oy+30}L${ox-330} ${oy-170}L${ox-200} ${oy-330}L${ox-130} ${oy-470}Z`,'#3f4a78');path(`M${ox-60} ${oy-600}L${ox-130} ${oy-470}L${ox-200} ${oy-330}L${ox-150} ${oy-350}L${ox-90} ${oy-460}Z`,'#8f9cc8');for(let i=0;i<5;i++)line(ox-120-i*34,oy-400+i*70,ox-170-i*44,oy-330+i*74,'#2c3560',10);g.restore()}
  if(u>-.05){// luồng nổ ngang quét rừng
    const R=outCubic((u+.05)/1.5)*1500;const B=Array.from({length:64},(_,i)=>{const q=rand(i*1.7),x=ox-190-R*q,r=(70+130*sqrt(q))*(R/1500*.8+.25)*(.7+.6*rand(i+3));return[x,oy-285+110*q+(rand(i*2.9)-.5)*(90+420*q)+14*sin(s.t*4+i),r,q]}).sort((a,b)=>b[3]-a[3]);for(const b of B)dot(b[0]+b[2]*.1,b[1]+b[2]*.2,b[2]*1.08,'#33293f');for(const b of B)dot(b[0],b[1],b[2]*.88,mix('#ff8a3a','#6f5f78',smooth(b[3]*2.6)));for(const b of B)dot(b[0]-b[2]*.24,b[1]-b[2]*.28,b[2]*.52,mix('#ffd27a','#a996aa',smooth(b[3]*2.6)));glow(ox-220,oy-280,420,'#ffd08a',.9)}
  hills(830,'#2a6a70',{amp:12,seed:5});for(let i=0;i<30;i++){const x=-60+i*46,hit=c+.12+(1000-x)/1500;cayThong(x,868+34*rand(i),.72+.24*rand(i+2),i%2?'#1c5f62':'#257468',{do:x<1000?max(smooth((s.t-hit)/.3),smooth((sl*1500-(1080-x))/160)):0})}
  if(sl>0){// cả sườn trượt tràn lên rừng, trước hàng thông đầu
    const R=pow(sl,1.3)*1180;for(let i=0;i<22;i++){const q=rand(i*1.3);dot(ox-210-R*q,oy+30+70*q-40*rand(i+3),(60+110*rand(i+5))*sl,i%2?'#d8cfe2':'#b3a8c6')}
    for(let i=0;i<54;i++){const q=rand(i),lx=ox-60-260*rand(i+11)-R*q*(.75+.25*rand(i+1)),ly=lerp(oy-540+430*rand(i+11),oy+10+110*rand(i+7)-20*q,pow(sl,.8))-90*sin(sl*PI)*rand(i+6);cuc(lx,ly,38+54*rand(i+3),i,-sl*7*(.3+q),{c:i%3?'#5a719c':'#e3ebfa'})}
    for(let i=0;i<20;i++){const q=rand(i*2.1);dot(ox-230-R*q,oy+110+60*rand(i+3),(40+70*rand(i+5))*sl,i%2?'#a79cc0':'#8f86ad')}}
  hills(960,'#174a56',{amp:10,seed:8});for(let i=0;i<16;i++){const x=-40+i*130,hit=c+.35+max(0,1100-x)/1600;cayThong(x,1090+20*rand(i),1.45,'#113f4c',{do:x<1150?smooth((s.t-hit)/.35)*.95:0})}
  done();if(u>0&&u<.35)dim(.8*(1-u/.35),'#fff4d8');
  const kk=s.t<a+.75?1:0;kimTo(s.t,min(clamp((s.t+.3)/.3),kk),960,500,lerp(1.5,1.45,s.t),{bien:t=>t<.55?.12:1.15});vignette(.28)},
'helens-diem'(s){const a=s.at('The cup'),b=s.at('The referee'),c=s.at('Fifty'),d=s.at('Nobody'),z=khi(s.t,a-.2,.8),n=khi(s.t,c-.5,.9);
  bg(mix('#8d8fa6','#2b2a50',n),mix('#c3b7bf','#4a3f6e',n),mix('#e0c4b8','#7a5a80',n));
  camera(lerp(700,960,z),lerp(480,540,z),lerp(1.22,1,z));peaks(690,mix('#9a93a8','#3a3560',n),{n:8,h:150,seed:12,snow:''});
  const ox=640,oy=800+26*(1-outCubic(s.t/1.6));cot(ox+10,dinh(oy,1.5,400,.24)+40,240,{w:44,n:26,c:['#6a6478','#8f889a','#b8b0ba'],chan:0,du:0,nghieng:.5,sp:.07});tt('helens',ox,oy,1.5,{cat:.26,c:mix('#7d7a8c','#454068',n),sh:mix('#5a566c','#2e2a50',n),li:mix('#b0a9b4','#6a628c',n),tuyet:0,look:[.1,.6],smile:-.3,mood:.8,shut:.45,eyeY:.72,bong:0});
  {// lòng chảo mở một bên
   g.save();g.translate(ox,oy);g.scale(1.5,1.5);path('M-104-292C-70-250 30-250 78-292C60-220 40-196 0-184C-46-196-84-226-104-292Z',mix('#3f3a52','#221e40',n));path('M-30-206C-22-236 22-236 30-206Z',mix('#6a6478','#3a355a',n));g.restore()}
  const h1=khi(s.t,s.at('four hundred')-.2,.6)*(1-z);if(h1>0){const y0=dinh(oy,1.5,400),y1=dinh(oy,1.5,400,.26);g.save();fade(h1);g.setLineDash([18,14]);poly([[ox-210,y1],[ox-62,y0],[ox+62,y0],[ox+210,y1]],'#ffffff',7,false);g.setLineDash([]);g.restore();arrow(ox+290,y0,ox+290,y1+6,DO,15,h1);tag(ox+470,(y0+y1)/2,'−400 m',{p:h1,size:66,b:'#c62f5a',r:0})}
  hills(800,mix('#a49aa4','#37325c',n),{amp:16,seed:5});for(let i=0;i<30;i++){const x=rand(i)*2100-80,y=835+rand(i+4)*70;at(x,y,-.06+.12*rand(i));box(0,0,110+70*rand(i),9,mix('#7a7080','#27234a',n),4);done()}hills(920,mix('#8a8090','#2a2650',n),{amp:14,seed:9});
  // năm mươi bảy ngọn đèn
  if(n>0)for(let i=0;i<57;i++){const q=clamp((s.t-c+.1-i*.026)/.4);if(q<=0)continue;const r=floor(i/19),x=90+(i%19)*66+(r%2)*32,y=858+r*52+6*sin(i*5);glow(x,y-14,54,'#ffd98a',.75*q*(.85+.15*sin(s.t*3+i)));box(x-9,y-22,18,22,mix('#4a4470','#ffe9b0',q),5);dot(x,y-27,5*q,'#fff6d0')}
  // bảng điểm và trọng tài
  const bx=lerp(2300,1500,outCubic(z*1.1)),so=s.t>b+.55;bangDiem(bx,330,1.05,{den:n<.5,w:560,rows:[{so:so?'1':'',sang:1,ve(){tt('helens',0,0,.19,{cat:.26,bong:0,tuyet:0,c:'#8d8aa0',mat:0})}},{so:s.t>c-.2?'':'',ve(){if(s.t<c-.2)return;g.save();fade(.9);folkIcon(0,-34,1);g.restore()}}]});
  if(s.t>a-.3){const e=outBack((s.t-a+.3)/.5);coc(bx-300,930,.92*e,{day:.96*khi(s.t,a,.8),nong:.3*(1-n),nhan:s.t>a+.5?'1':''})}
  const vi=s.t>b-.1&&s.t<b+.7,buong=s.t>d;trongTai(bx+60,960,1.32,{look:s.t<c-.1?[.1,-.8]:buong?[-.7,.7]:[-.9,.4],smile:s.t<c?.3:-.35,mood:n,rung:.12,coi:1,shut:buong&&s.t>d+.9?.7:undefined,rh:vi?[112+20*sin(s.t*20),-272]:s.t<d&&s.t>c?[118,-262]:[122,-92],cam:()=>{at(0,0,-.6);box(-6,-54,12,60,VANG,4);poly([[-6,6],[6,6],[0,20]],THAN);done()}});
  done();motes(40,{c:'#d9d2dc',dy:.03,dx:.02,a:.5,r:6});vignette(.3)},
});
function folkIcon(x,y,s,c='#ffd98a'){at(x,y,0,s);dot(0,-22,15,c);path('M-26 30C-28-10 28-10 26 30Z',c);done()}
