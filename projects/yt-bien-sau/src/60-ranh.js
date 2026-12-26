// ================= CHƯƠNG 5: RÃNH SÂU =================
KZ.enter({'ca-oc':{type:'fade',c:'#160a3a',len:.35}});
KZ.film({
'ca-oc'(s){
  nenRanh({v:34});const l=s.on('Không răng',.5,.1,outBack),mem=s.hit('mềm nhũn'),th=s.on('miếng thạch',.6,.3,outBack),X=lerp(960,820,th),Y=590;
  // cái bóng dữ tợn trên vách
  if(l<1){g.save();fade(.92*(1-clamp(l)));const q=lerp(.72,1.12,inOut(clamp(s.t/s.at('Không răng'))))+.03*sin(s.t*2),hm=18+60*abs(sin(s.t*2.1));glow(960,980,900,'#ffd23a',.35);at(960,470,.03*sin(s.t*1.3),q*1.5);const c='#14073a';path('M-420 40C-380-170-120-250 120-200C330-160 420-60 470-150L500 150C420 80 330 170 110 200C-120 220-380 200-420 40Z',c);path('M-420 40C-380-170-120-250 120-200C330-160 420-60 470-150L500 150C420 80 330 170 110 200C-120 220-380 200-420 40Z','#b06ae0',7);for(let i=0;i<8;i++)poly([[-160+i*62,-190+abs(i-3)*7],[-130+i*62,-330-20*sin(i*2+s.t*3)],[-94+i*62,-180]],c);for(let i=0;i<7;i++){poly([[-400+i*52,54],[-374+i*52,130+12*(i%2)],[-352+i*52,54]],'#e8508a');}path(`M-410 ${70+hm}C-300 ${230+hm} -120 ${250+hm} 60 190L60 150C-120 ${190+hm*.6} -300 ${150+hm*.6} -410 ${70+hm}Z`,c);path('M-300-40L-200-80L-190-30Z','#ffcf3a');done();g.restore();vun(lerp(1480,1640,clamp(s.t/4)),820,1,{form:'nua',tam:'so',look:[-1,-.7],r:.05*sin(s.t*38)})}
  if(l>0){const w=mem>0?.10*sin(mem*9)*exp(-mem*.7):0;rays(X,Y,{c:'#ffe9b0',a:.16*clamp(l),n:16});glow(X,Y,520,'#ffc2dc',.4);at(X,Y+14*sin(s.t*2),.04*sin(s.t*1.4),clamp(l,.02,1.3)*(1+w),clamp(l,.02,1.3)*(1-w));caOc(20,0,1.75,{look:[.6*sin(s.t*1.1),.1],vay:.4,cuoi:.9});done();
    vun(330,850,.95,{form:'nua',tam:'haha',look:[.8,-.6]})}
  if(th>0){const q=.09*sin(s.t*8);at(1560,840,0,1.15*th);oval(0,70,240,46,'#fff4e0');oval(0,60,200,34,'#e8c8d8');at(0,60,0,1+q*.6,1-q);khoi('M-150 0C-140-90-120-170-100-200C-40-230 40-230 100-200C120-170 140-90 150 0C70 26-70 26-150 0Z','#ff9fc8dd',()=>{oval(40,-60,130,140,'#e86fa855');oval(-60,-120,26,70,'#ffffff99');for(let i=0;i<6;i++)line(-130+i*52,-200,-150+i*60,10,'#ffffff44',7)});oval(0,-204,100,24,'#ffd0e4');eyes(0,-100,15,{gap:3});done();done()}
  tag(430,180,'8.336 m',{p:s.on('tám nghìn ba trăm',.5),size:108,b:'#1b0b3a',c:'#ffe27a'})},
});
