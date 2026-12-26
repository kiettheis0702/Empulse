// ===== CHƯƠNG 1: PHỐ, CÁI NHÃN =====
const NHA=[['#f2736a',430,3],['#2fa7a0',360,2],['#ffb347',480,3],['#8a5fc0',400,3],['#ef8f5a',350,2],['#3c8fc4',470,3],['#e85f8a',390,2],['#59b07c',440,3],['#f2a65a',380,3]];
function chop(x,y,w,h,k,o={}){const {seed=0,c='#5b2a6e',ai=1}=o,cc=lite(c,.12);box(x-8,y-8,w+16,h+16,'#3a1a4c',8);box(x,y,w,h,k>=.98?'#2a1740':'#ffd772',4);
  if(k<.98&&ai)clip(()=>g.rect(x,y,w,h),()=>{const b=2*sin(T*2+seed),q=['#8a3a5c','#3a5a9c','#2f7a6a'][seed%3];oval(x+w/2,y+h+6+b,w*.36,h*.42,q);dot(x+w/2,y+h*.5+b,w*.2,['#ffc79a','#a8643f','#e8a070'][seed%3]);path(`M${x+w*.28} ${y+h*.48+b}a${w*.22} ${w*.24} 0 0 1 ${w*.44} 0z`,G.toc);for(const d of[-1,1])dot(x+w/2+d*w*.08,y+h*.52+b,w*.026,G.toc)});
  for(const d of[-1,1]){const W2=w/2;g.save();g.translate(d<0?x:x+w,y);const o2=lerp(-.55,1,k);g.scale(d<0?o2:-o2,1);box(0,0,W2,h,o2<0?dark(c,.2):c,3);for(let i=0;i<5;i++)box(6,8+i*(h-10)/5,W2-12,(h-10)/5-7,cc,3);g.restore()}}
function cuaR(x,y,w,h,k,o={}){const {c='#7a2f6a',seed=0,mat=0}=o;box(x-12,y-h-14,w+24,h+14,'#3a1a4c',10);box(x-26,y-12,w+52,20,'#d9a58a',5);box(x,y-h,w,h,'#ffcf66',4);if(k<.98){clip(()=>g.rect(x,y-h,w,h),()=>{box(x,y-h,w,h,vgrad(y-h,y,'#ffe08a','#f79a55'));box(x+w*.62,y-h*.8,w*.24,h*.2,'#c95f4a',3);folk(seed,x+w*.5,y+14,w/150*1.0,{look:[-.6,.2],smile:-.3,open:.2,mood:.6,rh:[60,-120]})})}
  g.save();g.translate(x,y-h);const q=lerp(-.35,1,k);g.scale(q,1);box(0,0,w,h,c,5);box(w*.12,h*.07,w*.76,h*.36,lite(c,.16),6);box(w*.12,h*.55,w*.76,h*.36,lite(c,.16),6);if(mat){box(w*.2,h*.47,w*.6,h*.055,'#1d0c2a',6)}else box(w*.28,h*.475,w*.44,h*.03,G.v,4);dot(w*.86,h*.52,w*.045,G.v);g.restore()}
function pho(dong,o={}){const {dx=0,cua=1}=o;const u=i=>dong(i);
  for(let i=-1;i<NHA.length;i++){const [c,h,r]=NHA[(i+9)%9],x=i*330-60+0,y=800;box(x,y-h,322,h+20,c,0);box(x+230,y-h,92,h+20,alpha('#5a1f5c',.2));if(i%3===0)poly([[x-14,y-h],[x+161,y-h-130],[x+336,y-h]],dark(c,.35));else if(i%3===1){box(x-14,y-h-30,350,34,dark(c,.35),8);box(x+40,y-h-90,44,64,dark(c,.45));}else{box(x-10,y-h-22,342,26,dark(c,.3),6);for(let j=0;j<6;j++)box(x+j*56,y-h-50,34,34,dark(c,.3),4)}
    for(let a=0;a<r-1;a++)for(let b=0;b<2;b++)chop(x+46+b*140,y-h+40+a*118,86,76,u(i*7+a*2+b+3),{seed:(i+9)*3+a+b,c:dark(c,.5)});
    if(cua)cuaR(x+[30,190,110][(i+9)%3],y,110,176,u(i*7+1),{seed:i+9,c:['#7a2f6a','#234a7c','#8a3a2c','#1f6a5c'][(i+8)%4]});box(x+[200,56,250][(i+9)%3],y-120,60,60,dark(c,.4),6)}}
function troiChieu(){bg('#3f2a7c','#a53f86','#ff7a5c','#ffc56a');glow(1480,640,700,'#ffe08a',.55);for(let i=0;i<5;i++)cloud(frac(rand(i+3)+T*.004)*2400-240,110+i*62,1+.4*rand(i),mix('#8a4f92','#f0836f',i/5),{b:mix('#7a4488','#d9705f',i/5)})}
function loDuong(o={}){box(-1200,800,4800,60,'#6a3a78');box(-1200,800,4800,14,'#a75c94');box(-1200,860,4800,500,'#3b2260');for(let j=0;j<4;j++)for(let i=0;i<42;i++)oval(-900+i*88+(j%2)*44,890+j*58,38,17+j*3,j%2?'#4a2c74':'#452870')}
function denDuong(x,y,s=1,on=1){at(x,y,0,s);box(-9,-430,18,430,'#2a1740',6);box(-24,-16,48,20,'#2a1740',6);path('M0-420Q0-480 60-480','#2a1740',14);path('M36-484H92L104-440H24Z','#2a1740');if(on){glow(64,-420,170,'#ffe08a',.6);oval(64,-438,34,10,'#fff3b8')}done()}
// cách xếp người đẩy xe + gói: gốc = bánh sau xe đẩy
function dayHang(x,y,s,o={}){const {pha=0,di=1}=o,b=di?3*abs(sin(pha*2)):0;at(x,y,0,s);giao(-250,30,1.12,{kieu:di?'di':'dung',pha,lean:di?.16:.05,lh:[72,-88],rh:[96,-90],look:o.look||[.6,.1],smile:o.smile??-.2,open:o.open||0,mood:o.mood??.5,nghieng:o.nghieng||0,shut:o.shut});xeDay(0,0,1,{quay:pha*1.5});goi(118,-24-b,.98,{look:o.gl||[.5,.2],rung:di?.6:0,sang:.35,shut:o.gs,lid:o.glid??.18,r:di?.012*sin(pha*2):0});
  // tay phải đè lên cần đẩy
  done()}
KZ.enter({'lo-nhin':{type:'iris',x:1010,y:520,len:.55},'ben-trong':{type:'wipe',dir:'left',len:.45},'vo-day':{type:'push',dir:'left',len:.5},'goc-nho':{type:'zoom',x:960,y:760,len:.6},'khoi-lon':{type:'wipe',dir:'left',len:.55},'nhin-len':{type:'wipe',dir:'up',len:.6}});
KZ.film({
'dong-cua'(s){const S=[s.at('sign'),s.at('this parcel'),s.at('And your')];const dong=i=>{const j=((i%63)+63)%63;if(j===8)return sap(s.t-S[0]+.12);if(j===10||j===11)return sap(s.t-S[1]-.02+(j-10)*.13);if(j===15)return sap(s.t-S[1]-.42);return sap(s.t-S[2]-.05-((j*29)%63)/63*1.7)};
  const [cx,cy,k]=vao(s.t,[0,640,640,1.62],[S[0]+.25,690,630,1.55],[S[2]-.1,820,560,1.02],[S[2]+1.5,860,545,1.0],[s.d-.3,960,640,1.75]),j=shake(9*exp(-max(0,s.t-S[0]-.05)*7)*(s.t>S[0]+.03)+5*exp(-max(0,s.t-S[1]-.12)*8)*(s.t>S[1]+.12));
  troiChieu();camera(cx+j[0],cy+j[1],k);for(let i=0;i<14;i++)box(-500+i*230,360-70*rand(i),190,500,'#7a3a86',8);pho(dong);loDuong();denDuong(1230,818);denDuong(250,818);
  const x=lerp(760,900,seg(s.t,.0,S[2]+.4,x=>1-pow(1-clamp(x),2)));dayHang(x,905,1.0,{pha:x/22,di:s.t<S[2]+.3,look:s.t<S[2]?[-.4,-.6]:[.75,.0],mood:.8,smile:-.6,open:s.t>S[0]&&s.t<S[0]+1?.35:0,gl:s.t<S[2]?[-.2,-.6]:[-.75,-.3],glid:.12});
  // tờ rơi, lá bay theo cú sập cửa
  for(let i=0;i<9;i++){const q=s.t-S[0]-.05;if(q>0){const a=rand(i+4);at(585+q*(120+260*a),760-160*q*(1-a*.4)+190*q*q,q*(3+4*a),.6);box(-20,-13,40,26,i%2?G.kem:'#ffb0a0',4);done()}}
  done();vignette(.3)},
'lo-nhin'(s){const lb=s.at('then at'),nh=s.at('and suddenly'),kn=s.t-s.at('knock on');
  if(s.t<nh-.55){ // qua lỗ nhìn trên cửa
    const v=s.on('then at',.7,.1,inOut),gn=s.on('People look',.6,.1,inOut)*(1-v);bg('#1a0d28');for(let i=0;i<7;i++)box(i*300-60,0,284,1080,i%2?'#24123a':'#20102f');const px=960,py=540,R=470;
    clip(()=>g.arc(px,py,R,0,TAU),()=>{const c=lerp(1,1.5,v);at(px,py,.02*sin(s.t),c);g.translate(-960-v*180,-540-v*110);bg('#8a3f86','#ff8a5c','#ffcf72');for(let i=0;i<7;i++){const a=(i-3)*.3;at(960+(i-3)*250,760,a*.55,1);box(-120,-420+abs(i-3)*36,240,560,NHA[i][0],6);for(let j=0;j<4;j++)box(-80+(j%2)*92,-370+floor(j/2)*120+abs(i-3)*36,64,70,j===i%4?'#ffd772':'#4a2466',4);done()}oval(960,1120,900,330,'#4a2c74');for(let i=0;i<9;i++)curve(300+i*160,900,420+i*135,980,500+i*115,1100,'#5c3a88',7);
      const go=max(0,sin(max(0,kn)*13))*exp(-max(0,kn-.9)*5);goi(1130,985,1.42,{look:[-.5+v*.2,-.4],lid:.1,sang:.6});giao(700+gn*150,1080+gn*330,1.72+gn*1.1,{look:lerp(0,1,v)>.4?[.8,.3]:[.25+gn*.2,-.1+gn*.3],smile:.9*(1-v)+.1,mo:.4,mood:.5,rh:[132+go*8,-104-go*22],nghieng:-.06+.12*v+gn*.14});
      oval(1000+0,300,30,30,'#ffffff00');done()});
    dot(px,py,R,rgrad(px,py,R*.55,R,'#1a0d2800','#1a0d28cc'));ring(px,py,R+22,'#d99a2e',46);ring(px,py,R+36,'#ffd772',12,3.4,5.2);ring(px,py,R+3,'#7a4a1c',10);path('M720 250Q800 160 930 140','#ffffff66',16);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;dot(px+cos(a)*(R+130),py+sin(a)*(R+130),22,'#d99a2e');line(px+cos(a)*(R+130)-12,py+sin(a)*(R+130),px+cos(a)*(R+130)+12,py+sin(a)*(R+130),'#7a4a1c',6)}
    // lông mi người trong nhà
    const nh2=blink(s.t,.2);poly([[0,0],[1920,0],[1920,60+500*nh2],[960,20+560*nh2],[0,60+500*nh2]],'#1a0d28');
  }else{ // ngoài phố, nhìn từ trên cao xuống dãy cửa có khe thư: mắt trong khe rồi tắt đèn
    const q=s.t-nh,tat=i=>sap(q-.15-i*.09);bg('#2f2160','#8a3f86');at(0,0);for(let i=0;i<6;i++){const x=i*330-40,c=NHA[i+1][0];box(x,-40,326,900,mix(c,'#2a1a5c',.75*tat(i)),0);box(x+286,-40,40,900,alpha('#2a1040',.3));const cc=['#7a2f6a','#234a7c','#8a3a2c','#1f6a5c'][i%4];box(x+42,190,242,680,'#2a1540',14);box(x+56,206,214,664,mix(cc,'#1a1040',.4*tat(i)),8);box(x+84,240,158,180,tat(i)>.5?'#241539':'#ffd772',10);line(x+163,240,x+163,420,'#2a1540',8);line(x+84,330,x+242,330,'#2a1540',8);dot(x+246,600,13,G.v);
      box(x+80,470,166,70,'#d99a2e',16);box(x+92,484,142,42,'#160b22',12);const m=tat(i);if(m<1)clip(()=>g.roundRect(x+92,484,142,42,12),()=>{for(const d of[-1,1])eye(x+163+d*32,505,19,{look:[.9*sin(i*2+s.t*1.4),.4],shut:m,c:'#fff6dc'})});box(x+92,484,142,42*m,'#b87a1c',10);box(x+118,116,90,66,'#241539',12);text(x+163,150,String(11+i*2),44,{c:G.kem,w:800})}
    done();box(-20,860,1960,240,'#4a2c74');box(-20,860,1960,16,'#a75c94');const X=lerp(500,560,outCubic(q/1.5));giao(X,1075,1.35,{sau:1,nghieng:.1*sin(q*4)*exp(-q),lh:[-84,-60],rh:[88,-58]});goi(X+470,1090,1.12,{look:[-.7,-.3],lid:.3,sang:.45+.3*tat(5)});}
  vignette(.25)},
'vet-nhoe'(s){const p=s.on('The sender',.8,.25,inOut),q=s.on('But where',.8,.2,inOut),w=s.hit('there is only');const [cx,cy,k,r]=vao(s.t,[0,960,560,1.0,-.05],[s.at('The sender')-.2,960,555,1.04,-.04],[s.at('The sender')+.8,830,405,1.7,.02],[s.at('But where')-.1,835,402,1.74,.02],[s.at('But where')+.8,930,740,1.55,-.03],[s.d,920,745,1.62,-.03]);
  bg(G.v,'#f2a524');camera(cx,cy,k,r);box(-300,-300,2600,1700,G.v);for(let i=0;i<9;i++)box(-300,-200+i*180,2600,3,alpha(G.v3,.25));for(const yy of[60,990]){box(-300,yy,2600,96,G.den);for(let i=0;i<18;i++)poly([[-300+i*150,yy+96],[-230+i*150,yy+96],[-150+i*150,yy],[-220+i*150,yy]],G.kem)}
  for(const [a,b] of[[190,240],[1730,240],[190,880],[1730,880]]){dot(a+5,b+8,40,alpha(G.v3,.6));dot(a,b,38,G.thep);dot(a-6,b-8,24,lite(G.thep,.4));line(a-16,b+4,a+16,b-6,G.thep2,7)}
  nhan(960,560,1.85,0,{tu:1-seg(s.t,s.at('But where')-.15,s.at('But where')+.1)});
  // giẻ lau: chà qua lại, vết không ra
  const c=s.t-s.at('But where')-.7;if(c>0){const a=bump(c,0,.35,1.7,2.2),x=1080+150*sin(c*8)*(c<1.7?1:.2),y=700+18*cos(c*16)+(1-a)*620;tayG(x+90,y+80,-2.35,1.15,{nam:.55,L:1200});at(x-14,y-14,.3+.12*sin(c*8));path('M-120-60Q-60-96 0-70Q80-100 124-50Q150 10 110 60Q30 96-50 74Q-130 70-140 10Z','#8fd8d0');path('M-90-30Q-30-60 20-34M-60 30Q10 6 80 30','#5fb0aa',7);done();for(let i=0;i<5;i++)spark(x-130+60*i,y-120-20*(i%2),10*max(0,sin(c*9+i)),'#ffffff')}
  done();
  // kính lúp: con mắt khổng lồ của người giao hàng
  const m=clamp((w+.25)/.55);if(m>0){const e=outBack(m),x=lerp(2300,1500,e),y=lerp(1300,560,e);line(x+190,y+200,x+520,y+560,'#5c2f1c',66);line(x+190,y+200,x+520,y+560,'#8a4a2a',40);dot(x,y,292,G.v3);dot(x,y,262,'#fff');clip(()=>g.arc(x,y,258,0,TAU),()=>{bg(G.da);oval(x,y+20,300,230,lite(G.da,.1));eye(x,y+10,170,{look:[-.7+.3*sin(s.t*1.6),.25],iris:'#4a2230',shut:blink(s.t,.4)});path(`M${x-220} ${y-170}Q${x} ${y-270} ${x+220} ${y-160}`,G.toc,46)});path(`M${x-190} ${y-90}Q${x-140} ${y-200} ${x-20} ${y-220}`,'#ffffffcc',18);ring(x,y,276,lite(G.v,.2),14)}
  vignette(.22,'#5a2a10')},
});
