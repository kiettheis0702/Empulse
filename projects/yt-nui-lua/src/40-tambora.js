// ===== CHƯƠNG 4: Tambora =====
KZ.enter({'tambora':{type:'wipe',dir:'left',len:.7},'tambora-toi':{type:'cut'},'tambora-diem':{type:'iris',x:960,y:640,len:.7}});
// xóm nhỏ Sumbawa: nhà sàn mái cong
function nhaSan(x,y,s,o={}){const {den=0,toi=0,tro=0}=o,M=c=>mix(c,'#150a28',toi*.78);at(x,y,0,s);softShadow(0,4,170,18,.35);for(const d of[-110,-40,40,110])box(d-9,-86,18,90,M('#5a3426'));box(-140,-98,280,20,M('#8a5236'));path('M-122-98V-196H122V-98Z',M('#c98a52'));path('M40-98V-196H122V-98Z',M('#a56a40'));for(let i=0;i<8;i++)line(-112+i*32,-194,-112+i*32,-100,M('#a56a40'),4);
  path('M-196-206Q-130-214-96-330Q0-300 96-330Q130-214 196-206L150-182H-150Z',M('#7a4a34'));path('M20-311Q60-314 96-330Q130-214 196-206L150-182H60Z',M('#5c3428'));if(tro>0)path('M-190-208Q-130-218-96-'+(330+22*tro)+'Q0-'+(302+24*tro)+' 96-'+(330+22*tro)+'Q130-218 190-208Q120-236 88-300Q0-278-88-300Q-120-236-190-208Z','#8d8598');
  box(-88,-172,60,52,den?mix('#3a2430','#ffd76a',den):M('#4a2a24'),4);box(-60,-172,4,52,M('#6a3c28'));box(20,-178,56,80,den?mix('#3a2430','#ffb84a',den):M('#4a2a24'),4);if(den){glow(-58,-146,170,'#ffcf5a',.6*den);glow(48,-140,170,'#ffb84a',.5*den)}poly([[20,-90],[76,-90],[96,2],[4,2]],M('#7a4a30'));for(let i=0;i<4;i++)line(14+i*-3+4,-68+i*20,80+i*5,-68+i*20,M('#a56a40'),6);done()}
KZ.film({
'tambora'(s){const a=s.at('Tambora'),b=s.at('One of'),c=s.at('silent'),d=s.at('centuries'),im=khi(s.t,.3,.6),up=inOut((s.t-a+.3)/(b-a+.2)),wd=khi(s.t,b+.1,1.3);
  if(s.t<b+.1){const bong=outCubic((s.t-.1)/1.4);camera(960,lerp(560,-240,up),lerp(1.06,1.16,up));sanVanDong({reo:.5*(1-im),look:[0,-.4-.5*up],co:1});
    const by=lerp(-900,1040,1),x0=lerp(2700,980,bong);dim(.42*bong,'#160733');nui(x0,by,2.35,{...TT.tambora,mat:0,lua:.5,bong:0});
    // mây vắt ngang vai, mặt ở trên cao
    for(let i=0;i<7;i++)cloud(x0-560+i*190+30*sin(s.t*.5+i),-10+50*rand(i),1.2+.5*rand(i+2),i%2?'#c9a2d8':'#e6c4e2');eyes(x0,-250,64,{gap:3.2,look:[.1,.8],lid:.35,lidc:'#5b3a8c',shut:s.t<b-.5?.75:0,bc:THAN,brow:1});mouth(x0,-120,130,{smile:.25,c:THAN});
    trongTai(560,1010,.9,{look:[.5,-1],mood:1,smile:-.2,open:.3,rung:.12+.2*bong,moHoi:im,lh:[-96,-60],rh:[96,-60]});coc(330,1010,.8,{day:0});done()}
  else{const u=s.t-b-.1,k=smooth(u/3.6),n=khi(s.t,c,.6),q=max(0,s.t-c)*1.25,th=q*TAU-.9,sang=.5+.5*cos(th);bg(mix('#1b1450','#4a86c8',sang),mix('#6b2f86','#a8b8e8',sang),mix('#f08a5a','#ffe0b8',sang));if(sang<.7)stars({n:120,a:1-sang/.7});
    // ngày đêm trôi nhanh trên đầu
    if(n>0)for(const e of[0,1]){const an=th+e*PI,mx=960+900*sin(an),my=800-760*cos(an);if(my<760){if(e)moon(mx,my,54,{c:'#f4ecd8'});else{glow(mx,my,300,'#ffe28a',.8);dot(mx,my,66,'#fff3b0')}}}else{glow(300,330,420,'#ffd98a',.8);dot(300,330,70,'#fff0b8')}
    camera(960,lerp(500,540,k),lerp(1.16,1,k));peaks(800,mix('#3f2a78','#7fa0cc',sang),{n:9,h:150,seed:14,snow:''});
    tt('tambora',980,860,1.22,{look:[0,0],shut:s.t>c-.2?1:lerp(.2,.7,k),smile:.35,lua:.15,bong:0,brow:0,tay:null});
    for(let i=0;i<9;i++){const x=frac(rand(i)+s.t*(.012+.03*n))*2300-200;cloud(x,330+90*rand(i+3),.8+.4*rand(i+5),mix('#b98ad0','#ffffff',sang))}
    // cây cối mọc kín chân núi theo năm tháng
    for(let i=0;i<34;i++){const e=outBack(clamp((q-.05-rand(i)*.9)/.4)),x=440+rand(i+2)*1080,y=850-max(0,150-abs(x-980)*.33)*rand(i+8);if(e>0)tree(x,y,.32*e*(.7+.6*rand(i+4)),{c:mix('#1f6f6a','#2fae78',sang),seed:i})}
    bien2(850,mix('#2a4a9a','#2fa8c8',sang),{toi:mix('#141a56','#13608f',sang),sang:mix('#ffb08a','#ffffff',sang),n:7});thuyen(lerp(1700,300,frac(.1+u*.09)),985,.7,1,{dir:-1});
    if(s.t>c)for(let i=0;i<3;i++){const e=frac(u*.45+i/3);g.save();fade(sin(e*PI));text(1190+i*20+70*e,470-150*e,'z',50+34*i,{c:'#ffffff',qa:false});g.restore()}
    done()}
  tag(300,150,'1815',{p:khi(s.t,s.at('eighteen'),.45)*(1-khi(s.t,b-.1,.2)),size:92,b:'#6a2a9a'});vignette(.32)},
'tambora-no'(s){const a=s.at('On the tenth'),b=s.at('three columns'),c=s.at('rise'),e=s.at('join'),u=s.t-b+.2,j=smooth((s.t-e+.1)/.8),w=1-khi(s.t,a-.15,.4),[ax,ay]=shake(s.t<b?5:9+22*j*exp(-max(0,s.t-e-.6)));
  const K=clamp(u/1.5);bg(mix('#1a0f40','#30082c',K),mix('#4a1f6a','#8f1d3c',K),mix('#a04468','#ff7a30',K));stars({n:70,a:1-K});camera(960+ax,540+ay,lerp(1.16,1,khi(s.t,a,1.5))+.1*j);
  glow(960,300,900,'#ff5a26',.55*K);
  const top=dinh(890,.74,640);// ba cột lửa rồi nhập một
  const V=[['#5a0f2a','#c42a30','#ff8a32'],LUA];for(const d of[-1,1,0]){const kk=clamp((u-(d+1)*.12)/1.1);if(kk<=0)continue;const xx=960+d*lerp(250,30,j)*(1);const hh=lerp(330,250,abs(d));at(960+d*22,top+30,0);const nx=d*lerp(300,20,j);for(let r=0;r<4;r++){const ww=[74,54,34,14][r]*(1+.8*j),cc=['#8f1430','#ff4a22','#ffa52e','#fff0a6'][r],p=[];for(let i=0;i<=14;i++){const q=i/14*outCubic(kk);p.push([nx*pow(q,.7)+(14+8*r)*sin(q*9-s.t*11+d*2)*q,-q*(hh+110)])}smoothPts(p,false);pen(cc,ww)}for(let i=0;i<12;i++){const q=frac(i/12+s.t*.9),z=q*outCubic(kk);dot(nx*pow(z,.7)+(rand(i+d*9)-.5)*150*(1+j),-z*(hh+110),(16+22*rand(i))*(1-q*.6),i%3?'#ff8a2e':'#ffd35c')}done()}
  if(j>0){cot(960,top+30,470,{w:lerp(60,230,j),k:.4+.6*j,c:['#3a0a26','#8f2436','#f0703a'],lua:'#ffc040',du:1.1*j,sp:.24,n:80,set:1});daBay(960,top,s.t-e,{n:26,v:1250,xoe:.9,r:26,chu:1.5})}
  peaks(850,'#3a1238',{n:9,h:120,seed:14,snow:''});tt('tambora',960,892,.74,{lua:1,dn:khi(u,.3,1.8),rung:.4+K,open:K*.9,smile:-.1,mood:-1,look:[0,-.7],bong:0,c:mix('#5b3a8c','#8a2f5c',K),sh:mix('#36215f','#4a1642',K),ep:.5*j*sin(s.t*29)*exp(-max(0,s.t-e-.5))});
  bien2(880,mix('#2a2a6a','#8f2338',K),{toi:mix('#120d38','#2c0a2a',K),sang:'#ffb060',cao:9+10*K,n:7});g.save();fade(.5*K);for(let i=0;i<12;i++)box(960-130*(1-i/16)+24*sin(s.t*3+i),900+i*15,260*(1-i/16),7,'#ffd06a',4);g.restore();
  thuyen(300,1000,.8,1,{dir:-1});done();
  if(w>0){dim(.35*w);const q=clamp(s.t/.3+.45);kimTo(s.t,q*w,960,540,1.9,{bien:t=>t<.1?.2:lerp(.5,1.25,clamp(t/.7)),vien:VANG});}
  vignette(.32)},
'tambora-toi'(s){const a=s.at('takes the daylight'),b=s.at('Even six'),c=s.at('completely dark'),d=s.at('two days'),q=smooth((s.t-.25)/(a+.75)),N=clamp(q*1.05),z=s.t>b?1:0,z3=clamp((s.t-c+.35)/2.6);
  if(s.t>b-.15&&s.t<c-.35){// nhìn từ trên cao: bóng tro trùm lên các đảo, vòng 600 km
    const u=s.t-b+.15,k=outCubic(u/2.4),R=3300,X=960,Y=560,kk=600/6371;bg('#16559a');camera(lerp(1010,960,k),lerp(520,560,k),lerp(1.5,1,k));quaDat(X,Y,R,-8.2,118,{bienC:'#1f6ab0',dat:'#4fb870',bongT:0});const q=lerp(.25,1.25,k),r6=R*sin(kk);for(let j=0;j<4;j++){g.save();fade(.9);blob(X-60*q,Y-20*q,r6*q*(1.12-j*.17),['#120a24','#1c1034','#2a1a44','#3a2654'][j],{n:20,amp:.09,seed:j*3+2,sp:.7,sy:.86});g.restore()}for(let i=0;i<70;i++){const an=rand(i)*TAU,d=r6*q*(.95+.35*rand(i+3));dot(X-60*q+cos(an)*d,Y+sin(an)*d*.86,8+16*rand(i+5),'#1c1034')}glow(X,Y,130,'#ff7a2a',1);dot(X,Y,16,'#fff0a6');g.save();g.setLineDash([26,18]);ring(X,Y,r6,'#ffffff',8,0,TAU*khi(u,.25,1.1));g.setLineDash([]);g.restore();done();tag(1500,200,'600 km',{p:khi(s.t,s.at('six hundred')-.1,.4),size:92,b:'#5a2a7a'});vignette(.3);return}
  const M=(x,y)=>mix(x,y,N);bg(M('#2f9fe0','#0a0618'),M('#9fe0f0','#150b2a'),M('#fff0c0','#23123a'));const sx=1180,sy=190;glow(sx,sy,420,'#fff0b0',.95*(1-N));dot(sx,sy,86,M('#fffbe0','#3a1f3e'));
  camera(z?lerp(880,1000,z3):lerp(960,900,s.t/b),z?lerp(800,770,z3):lerp(520,560,s.t/b),z?lerp(2.05,1.55,z3):lerp(1.12,1.02,s.t/b));peaks(700,M('#6fb8a8','#1a1030'),{n:8,h:190,seed:6,snow:''});hills(730,M('#3fae78','#1b1132'),{amp:26,seed:4});
  // ruộng bậc thang
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,770+i*34);for(let x=-100;x<=2020;x+=70)g.lineTo(x,772+i*34+16*sin(x*.005+i*1.4));g.lineTo(2020,1200);g.closePath();fill(M(['#7fd070','#5fbf68','#8fd880','#4fae60','#6fc870'][i],['#1d1434','#1a1130','#1f1538','#1a1130','#1d1434'][i]));for(let x=-100;x<2020;x+=70)g.lineTo;g.beginPath();for(let x=-100;x<=2020;x+=70)x<-60?g.moveTo(x,772+i*34+16*sin(x*.005+i*1.4)):g.lineTo(x,772+i*34+16*sin(x*.005+i*1.4));pen(M('#d8f8b0','#2f2248'),6)}
  // bức tường tro cuộn tới
  const R=lerp(2500,-700,q);if(q<1)for(const[k,cc]of[[1.06,'#150a24'],[.9,'#3a2648'],[.55,'#6a4a72']])for(let i=0;i<30;i++){const y=-60+i*34,x=R+90*sin(i*1.7+s.t*.8)+60*rand(i);dot(x+(1-k)*-160,y-(1-k)*70,(150+60*rand(i+3))*k,cc);if(k>1)box(x,y-90,3400,190,cc)}
  const L=khi(s.t,a+.45,.7),nn=N;nhaSan(430,930,1.15,{den:L,toi:N,tro:khi(s.t,a,5)});nhaSan(1330,900,.95,{den:L*.9,toi:N,tro:khi(s.t,a,5)});nhaSan(1720,860,.7,{den:L*.8,toi:N,tro:khi(s.t,a,5)});cay_dua(1560,900,1,{seed:4,gio:-.4*bump(q,.2,.5,.8,1)});
  // người: đang phơi lúa, ngẩng lên, rồi nép quanh ánh đèn
  const hx=s.t<a?0:khi(s.t,a,1.1),cc=i=>({c:{skin:M(FOLK[i].skin,mix(FOLK[i].skin,'#5a2f3a',.35)),top:mix(FOLK[i].top,'#1b0b3a',N*.35),leg:mix(FOLK[i].leg,'#0d0524',N*.4)}});
  if(L>0)glow(lerp(870,860,hx),900,420*L,'#ffb84a',.55);oval(880,1012,190,30,M('#ffe08a','#3a2a48'));folk(0,lerp(960,955,hx),1010,1.25,{dir:-1,...cc(0),look:s.t<.9?[.2,.8]:s.t<a+.6?[-.8,-.9]:[.5,.2],open:s.t>.9&&s.t<a+1?.5:0,mood:s.t>.9?1:0,smile:s.t<.9?.8:-.1,rh:s.t<.9?[60,-30+14*sin(s.t*8)]:L>.3?[52,-84]:[60,-150]});
  folk(3,lerp(720,800,hx),1016,1.15,{...cc(3),look:s.t<.9?[.4,.7]:s.t<a+.6?[.9,-.9]:[.6,.1],mood:s.t>.9?1:0,smile:s.t<.9?.7:-.1,open:s.t>1&&s.t<a+1?.4:0});folk(4,lerp(1070,1075,hx),1022,.8,{dir:-1,...cc(4),look:s.t<a+.6?[.2,-.9]:[.8,-.2],mood:s.t>.9?1:0,smile:.1});
  if(L>0)dom(lerp(1240,878,outCubic(L)),lerp(300,570,outCubic(L)),.72,{glow:1,look:[0,.7],mood:.6,smile:.2});
  // tro rơi
  g.save();fade(N);for(let i=0;i<150;i++){const p=frac(rand(i)+s.t*(.07+.07*rand(i+4))),x=frac(rand(i*2.3)+.03*sin(s.t*.6+i))*2300-190,y=p*1260-90,k=clamp(1-hypot(x-870,y-880)/620);dot(x,y,3+5*rand(i+7),mix('#4a3a5a','#e8c99a',k*L))}g.restore();
  if(z>0){g.save();fade(z);oval(960,1080,1300,40,'#2f2244');g.restore()}done();
 
  // hai ngày: hai cây nến cháy hết
  camera(z?lerp(880,1000,z3):lerp(960,900,s.t/b),z?lerp(800,770,z3):lerp(520,560,s.t/b),z?lerp(2.05,1.55,z3):lerp(1.12,1.02,s.t/b));const nx=s.t-c,bk=outBack(clamp((nx+.25)/.35));if(bk>0){at(1255,1012,0,bk);box(-150,-60,300,22,'#7a4a34',8);box(-130,-40,20,46,'#5a3426');box(110,-40,20,46,'#5a3426');done()}for(let i=0;i<2;i++){const p=clamp((nx+.1-i*.18)/.35);if(p<=0)continue;const bn=clamp((nx-.1)/(max(1,s.d-c-.2))*2-i),x=1185+i*140,y=946;at(x,y,0,outBack(p));box(-28,-150*(1-bn*.85),56,150*(1-bn*.85),KEM,8);box(8,-150*(1-bn*.85),20,150*(1-bn*.85),'#d9b88f',6);oval(0,4,62,16,'#a5502e');if(bn<1&&(i===0||bn>0)){flame(0,-150*(1-bn*.85)-4,.42,{seed:i*3});glow(0,-150*(1-bn*.85)-30,150,'#ffcf5a',.6)}done()}done();vignette(.38,'#05020f')},
'tambora-diem'(s){const b=s.at('runs out'),c=s.at('More than'),d=s.at('third shorter'),m=s.at('one mountain'),z=khi(s.t,c-.35,1),y2=khi(s.t,m-.1,.8);
  const N=s.t<c?floor(lerp(1,36,pow(clamp(s.t/c),1.4))):floor(lerp(36,105,clamp((s.t-c)/.9)));camera(lerp(960,lerp(960,985,y2),z),lerp(600,540,z),lerp(1.3,1,z));sanVanDong({reo:.12,look:[0,.2],dx:40,toi:.08});
  // núi cốc: lưới 15 cột so le
  let k=0;const cl=[14,13,12,11,10,9,8,7,6,5,4,3,2,1],bx=lerp(960,620,y2);for(let r=0;r<cl.length;r++)for(let i=0;i<cl[r];i++,k++){if(k>=N)break;const p=clamp(s.t<c?1:(((s.t-c)/.9)*69+36-k)/6);if(z<.02&&k<36&&r>0){}const X0=bx+(i-(cl[r]-1)/2)*82,Y0=1010-r*88;if(s.t<c-.35)continue;coc(X0,Y0-(1-outCubic(p))*300,.335*outBack(clamp(p+.3)),{day:.95,seed:k%7,nong:.4,bong:false,vach:0,quai:1})}
  // Tambora sau vụ nổ, kèm viền dáng cũ
  if(y2>0){const x=1500,y=1010,sc=.95;tt('tambora',lerp(2500,x,y2),y,sc,{cat:.335,lua:.8,look:[-.6,.1],smile:.4,shut:.35});const h=khi(s.t,d-.6,.6);if(h>0){g.save();fade(h);g.setLineDash([20,16]);const X=nuiX(470,52,1.75),p=[];for(let i=0;i<=6;i++)p.push([x-X(.335*(1-i/6))*sc,y-640*sc*(1-.335*(1-i/6))]);for(let i=6;i>=0;i--)p.push([x+X(.335*(1-i/6))*sc,y-640*sc*(1-.335*(1-i/6))]);poly(p,'#ffffff',8,false);g.setLineDash([]);g.restore();arrow(x+215,y-640*sc,x+215,y-640*sc*.665+4,DO,16,h);tag(x+215,y-640*sc-52,'−1/3',{p:h,size:64,b:'#c62f3f',r:0})}}
  // trọng tài nhiều tay
  const hien=1-z;if(hien>0){g.save();fade(hien*2);const x=960,y=1000,sc=1.65,ho=khi(s.t,b,.35);const tay=min(8,1+floor(s.t/(b/7)));for(let i=0;i<tay;i++){const d2=i%2?1:-1,l=floor(i/2),hx=x+d2*(250+l*64+10*sin(s.t*5+i)),hy=y-190-l*130+12*sin(s.t*6+i*2)+ho*20*sin(s.t*24+i);limb(x+d2*110,y-270,hx-d2*70,hy-26,190+l*20,190+l*20,-d2*1,i>1?'#0f9a8e':'#22c7aa',28);dot(hx-d2*70,hy-26,24,'#fff6e6');const e=outBack(clamp((s.t-i*b/7)/.3));coc(hx,hy,.68*e,{day:.95,seed:i,tran:.0,bong:0,lac:.3+ho})}
    trongTai(x,y,sc,{lh:[-70,-120],rh:[70,-120],look:[.7*sin(s.t*3.4),-.3],mood:1,smile:ho?-.3:.4,open:ho?.8:.3,moHoi:.4+ho,rung:.3,coi:1,ng:.03*sin(s.t*8)});for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);coc(x+(i%2?1:-1)*(560+90*(i>1)),lerp(-160,1040,q),.6,{day:.95,rot:q*3*(i%2?1:-1),bong:0,seed:i+20})}g.restore()}
  else trongTai(lerp(960,1130,y2),1040,.7,{look:[-.4,-1],mood:1,open:.6,rung:.25,lh:[-130,-230],rh:[130,-230]});
  done();if(s.t>c-.1)tag(lerp(960,330,y2),lerp(180,190,y2),'100+',{p:khi(s.t,s.at('one hundred')-.1,.45),size:150,b:'#6a2a9a',pad:44});vignette(.28)},
});
