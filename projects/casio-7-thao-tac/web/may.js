// Máy fx-580VN X vẽ vector (bàn phím lấy từ projects/casio-fx580/film.js của repo) + bộ dàn biểu thức cho màn hình
const MAY=(()=>{
 const INK2='#231e27',gold='#f6cd68';
 const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function rect(c,x,y,w,h,r,fill,bd,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(bd){c.lineWidth=lw;c.strokeStyle=bd;c.stroke()}}
 function line(c,x,y,a,b,col,w=1){c.lineCap='butt';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function grad(c,x,y,dx,dy,...cs){const g=c.createLinearGradient(x,y,x+dx,y+dy);cs.forEach((q,i)=>g.addColorStop(i/(cs.length-1),q));return g}
 function label(c,s,x,y,z,col,w,f='Arial',wt=700,al='center'){c.font=wt+' '+z+'px '+f;c.textBaseline='middle';c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y,w)}
 const rows=[[['OPTN'],['CALC','SOLVE','='],null,null,['∫','d/dx',':'],['x','Σ','Π']],[['frac','▫/▫','÷R'],['√','³√','■'],['x²','x³'],['xⁿ','ⁿ√'],['log','10ˣ'],['ln','eˣ']],[['(-)','log','A'],['°′″','FACT','B'],['x⁻¹','x!','C'],['sin','sin⁻¹','D'],['cos','cos⁻¹','E'],['tan','tan⁻¹','F']],[['STO','RECALL'],['ENG','←'],['(','Abs','x'],[')',',','y'],['S⇔D','a b/c','z'],['M+','M−','M']],[['7','CONST'],['8','CONV'],['9','RESET'],['DEL','INS','UNDO'],['AC','OFF']],[['4'],['5'],['6'],['×','nPr','GCD'],['÷','nCr','LCM']],[['1'],['2'],['3'],['+','Pol','Int'],['−','Rec','Intg']],[['0','Rnd'],['.','Ran#','RanInt'],['×10ˣ','π','e'],['Ans','%','PreAns'],['=','≈']]];
 const keys=new Map();rows.forEach((row,i)=>row.forEach((d,j)=>{if(!d)return;const[name,shift,alpha]=d,num=i>=4;keys.set(name,{name,x:187+(j-(num?2:2.5))*(num?62:52),y:num?550+(i-4)*53:368+i*44,shift,alpha,num,w:num?54:46,h:num?37:27})}));
 ['SHIFT','ALPHA','MENU','ON'].forEach((name,i)=>keys.set(name,{name,x:[54,101,273,320][i],y:302,w:34,h:34,round:true}));
 [['◀',143,321],['▶',231,321],['▲',187,298],['▼',187,344]].forEach(([name,x,y])=>keys.set(name,{name,x,y,w:32,h:30,arrow:true}));
 function glyph(c,k,x,y,z,col,w){if(k=='frac'){const h=z*.39;line(c,x-h,y,x+h,y,col,z*.08);for(const m of[-1,1])rect(c,x-h*.62,y+m*h*.7-h*.43,h*1.24,h*.86,0,null,col,z*.085)}
  else if(k=='xⁿ'){label(c,'x',x-z*.18,y,z*1.05,col,w,'Cambria,serif');rect(c,x+z*.12,y-z*.48,z*.32,z*.4,0,null,col,z*.08)}
  else if(k=='√'){c.lineJoin='miter';c.beginPath();c.moveTo(x-z*.55,y+z*.05);c.lineTo(x-z*.4,y-z*.03);c.lineTo(x-z*.25,y+z*.34);c.lineTo(x-z*.05,y-z*.42);c.lineTo(x+z*.55,y-z*.42);c.strokeStyle=col;c.lineWidth=z*.085;c.stroke();rect(c,x+z*.08,y-z*.22,z*.36,z*.5,0,null,col,z*.075)}
  else label(c,k,x,y,z,col,w,k=='x'||k.includes('⁻')||k=='x²'?'Cambria,serif':'Arial')}
 function key(c,k,hot=0){const{x,y,w,h,name,num,round,arrow,shift,alpha}=k;
  if(!round&&!arrow&&(shift||alpha)){const top=y-h/2-7;if(shift)label(c,shift,x-(alpha?w*.24:0),top,9.5,'#ffdc75',w*(alpha?.49:1));if(alpha)label(c,alpha,x+w*.26,top,9.5,'#ff8d90',w*.48)}
  if(round)label(c,name=='MENU'?'MENU SETUP':name,x-(name=='MENU'?6:0),y-25,9,name=='ALPHA'?'#ff8d90':name=='SHIFT'?gold:'#fffff8',name=='MENU'?54:42);
  const blue=name=='DEL'||name=='AC',R=round?20:arrow?11:6,fill=hot?'#ffb633':round||arrow?'#a3a6ab':blue?grad(c,0,y-h/2,0,h,'#4e8cfb','#2554bf'):num?grad(c,0,y-h/2,0,h,'#ffffff','#dedee2'):grad(c,0,y-h/2,0,h,'#24262a','#08090b');
  if(hot){c.save();c.shadowBlur=30;c.shadowColor='#ffa21f';rect(c,x-w/2-5,y-h/2-5,w+10,h+10,R+4,'#ffcf6b');c.restore()}
  rect(c,x-w/2-1,y-h/2,w+2,h+3,R+1,'#101113');rect(c,x-w/2,y-h/2,w,h,R,fill,hot?'#ffe096':'#ffffff38',1.2);
  if(!round)glyph(c,name,x,y+1,num?25:arrow?13:16,hot||arrow||(num&&!blue)?INK2:'#fff',w-7)}
 const body=mk(1122,2358);(()=>{const c=body.getContext('2d');c.scale(3,3);rect(c,1,1,372,783,46,grad(c,0,0,374,0,'#888b92','#f2f2f5','#acb3bc','#faf9fb','#959ea7'),'#edf2fa',2);rect(c,5,8,364,755,42,grad(c,0,0,260,620,'#54585a','#393c3f','#303235','#484a4e'));rect(c,12,15,350,741,36,null,'#ffffff12',1);label(c,'CASIO',82,51,23,'#fcffff',105,'Arial',900);label(c,'fx-580VN X',278,52,17,'#fbfbfb',121);label(c,'C L A S S W I Z',187,85,13,'#ee9a95',150);rect(c,23,108,328,149,17,'#101514','#ffffff29',2);rect(c,33,119,308,127,9,'#080b0b');c.beginPath();c.ellipse(187,321,64,45,0,0,7);c.fillStyle='#1d1f22';c.fill();for(const k of keys.values())key(c,k)})();
 // ---- dàn biểu thức: chuỗi, {f:[tử,mẫu]}, {r:[...]}, {s:[...]}, '|' = con trỏ, '□' = ô trống
 const FONT=z=>`600 ${z}px Cambria,serif`;
 function box(c,E,z){let w=0,up=z*.42,dn=z*.36;for(const e of E){const b=one(c,e,z);w+=b.w;up=Math.max(up,b.up);dn=Math.max(dn,b.dn)}return{w,up,dn}}
 function one(c,e,z){if(typeof e=='string'){if(e=='|')return{w:0,up:z*.42,dn:z*.36};if(e=='□')return{w:z*.5,up:z*.4,dn:z*.34};c.font=FONT(z);return{w:c.measureText(e).width+z*.04,up:z*.42,dn:z*.36}}
  if(e.f){const q=z*.8,a=box(c,e.f[0],q),b=box(c,e.f[1],q);return{w:Math.max(a.w,b.w)+z*.34,up:a.up+a.dn+z*.1,dn:b.up+b.dn+z*.1,a,b,q}}
  if(e.r){const a=box(c,e.r,z);return{w:a.w+z*.72,up:a.up+z*.18,dn:a.dn,a}}
  const q=z*.62,a=box(c,e.s,q);return{w:a.w+z*.05,up:z*.42+a.dn+a.up*.6,dn:z*.36,a,q}}
 function draw(c,E,x,y,z,col,blink){for(const e of E){const b=one(c,e,z);
  if(e=='|'){if(blink)rect(c,x,y-z*.42,z*.09,z*.8,0,col)}
  else if(e=='□')rect(c,x+z*.06,y-z*.34,z*.36,z*.62,0,null,col,z*.05);
  else if(typeof e=='string'){c.font=FONT(z);c.textAlign='left';c.textBaseline='middle';c.fillStyle=col;c.fillText(e,x,y+z*.03)}
  else if(e.f){const m=x+b.w/2;line(c,x+z*.08,y,x+b.w-z*.08,y,col,z*.07);draw(c,e.f[0],m-b.a.w/2,y-b.a.dn-z*.09,b.q,col,blink);draw(c,e.f[1],m-b.b.w/2,y+b.b.up+z*.09,b.q,col,blink)}
  else if(e.r){c.lineJoin='miter';c.lineCap='butt';c.strokeStyle=col;c.lineWidth=z*.075;c.beginPath();c.moveTo(x+z*.05,y+z*.04);c.lineTo(x+z*.18,y-z*.04);c.lineTo(x+z*.34,y+b.dn);c.lineTo(x+z*.52,y-b.up+z*.06);c.lineTo(x+b.w-z*.06,y-b.up+z*.06);c.stroke();draw(c,e.r,x+z*.58,y,z,col,blink)}
  else draw(c,e.s,x,y-z*.42,b.q,col,blink);
  x+=b.w}return x}
 // màn hình ảo 192×72, vẽ thẳng bằng vector nên nét ở mọi cỡ
 function lcd(c,x,y,w,h,s,t){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/192,h/72);c.fillStyle='#d2e3d5';c.fillRect(0,0,192,72);
  const fl=(q,X)=>{rect(c,X,2,8,8,0,INK2);label(c,q,X+4,6.4,8,'#d2e3d5',7)};if(s.shift)fl('S',7);fl('D',62);line(c,45,6,47,6,INK2);line(c,47,6,49,9,INK2);line(c,49,9,52,3,INK2);line(c,52,3,59,3,INK2);if(s.ans)label(c,'▲',151,6,8,INK2,9);
  const E=s.expr||['|'];let z=19,b=box(c,E,z);while(b.w>176&&z>10){z-=.5;b=box(c,E,z)}draw(c,E,8,Math.max(12+b.up,28),z,INK2,!s.ans&&t%1<.6);
  if(s.ans){const Z=20,q=box(c,s.ans,Z);draw(c,s.ans,185-q.w,66-q.dn,Z,INK2,false)}c.restore()}
 function may(c,x,y,k,s,t,hot,vong){c.save();c.translate(x,y);c.scale(k,k);c.save();c.shadowBlur=40;c.shadowColor='rgba(0,0,0,.6)';c.shadowOffsetY=16;c.drawImage(body,0,0,374,786);c.restore();lcd(c,37,123,300,119,s,t);
  for(const [n,al,age] of hot||[]){const q=keys.get(n);if(!q)throw Error('phím '+n);c.save();c.globalAlpha=al;key(c,q,1);c.restore();if(age<.45){c.save();c.globalAlpha=1-age/.45;c.strokeStyle='#FFC53D';c.lineWidth=5;const g=8+age*70;c.beginPath();c.roundRect(q.x-q.w/2-g,q.y-q.h/2-g,q.w+2*g,q.h+2*g,14+g);c.stroke();c.restore()}}
  for(const [n,col,al] of vong||[]){const q=keys.get(n);c.save();c.globalAlpha=al;c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=26;c.lineWidth=6;c.beginPath();c.roundRect(q.x-q.w/2-8,q.y-q.h/2-8,q.w+16,q.h+16,13);c.stroke();c.restore()}c.restore()}
 return{keys,glyph,lcd,may,box,draw,rect,line,label}})();
