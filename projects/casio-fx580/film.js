// Original vector illustration for the Casio lesson. One 192 × 72 LCD buffer
// is painted twice. Every frame is a pure seek, including the blinking cursor.
(() => {
  const D = VG.scene.data, stage = VG.project.stage;
  VG.subtitles = false;  // SRT remains switchable, as in the reference.
  const ink = '#231e27', orange = '#ffab23', gold = '#f6cd68';
  const accent = d => d.group === 'algebra' ? '#6fe599' : '#62ddf4';
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - (1-clamp(x))**3;
  const sans = '"Be Vietnam Pro",sans-serif', math = 'Cambria,serif';
  const create = (w, h) => Object.assign(document.createElement('canvas'), {width:w, height:h});
  const center = 521, bodyX = center - 187, bodyY = 765;
  function rect(c, x, y, w, h, r, fill, border, lw=1) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (border) { c.lineWidth = lw; c.strokeStyle = border; c.stroke(); }
  }
  function line(c, x, y, a, b, color, width=1) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(a,b);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function grad(c, x,y, dx,dy, ...colors) {
    const g = c.createLinearGradient(x,y,x+dx,y+dy);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function label(c, str, x, y, size, color, width, font=sans, weight=700, align='center') {
    c.font = weight+' '+size+'px '+font;
    c.textBaseline='middle'; c.textAlign=align; c.fillStyle=color;
    c.fillText(str,x,y,width);
  }
  function mesh(c, T) {
    c.fillStyle='#101113'; c.fillRect(0,0,1080,1920);
    for (const side of [1,-1]) {
      c.save();
      if (side < 0) { c.translate(0,1920); c.scale(1,-1); }
      const stroke = grad(c,0,0,0,530,'#dadfe053','#ccd8e02e','#cadde000');
      for (let i=-11; i<=11; i++) {
        line(c,center+i*181,0,center+i*70,530,stroke,1.45);
      }
      for (let i=-1; i<10; i++) {
        const u=(i+(T*.38)%1)/10;
        const y=530*(1-(1-u)**2.35);
        line(c,0,y,1080,y,stroke,1.45);
      }
      c.restore();
    }
  }

  // Legends are ordered by the actual key rows, with SHIFT and ALPHA above.
  const rows = [
    [['OPTN'],['CALC','SOLVE','='],null,null,['∫','d/dx',':'],['x','Σ','Π']],
    [['frac','▫/▫','÷R'],['√','³√','■'],['x²','x³'],['xⁿ','ⁿ√'],['log','10ˣ'],['ln','eˣ']],
    [['(-)','log','A'],['°′″','FACT','B'],['x⁻¹','x!','C'],['sin','sin⁻¹','D'],['cos','cos⁻¹','E'],['tan','tan⁻¹','F']],
    [['STO','RECALL'],['ENG','←'],['(','Abs','x'],[')',',','y'],['S⇔D','a b/c','z'],['M+','M−','M']],
    [['7','CONST'],['8','CONV'],['9','RESET'],['DEL','INS','UNDO'],['AC','OFF']],
    [['4'],['5'],['6'],['×','nPr','GCD'],['÷','nCr','LCM']],
    [['1'],['2'],['3'],['+','Pol','Int'],['−','Rec','Intg']],
    [['0','Rnd'],['.','Ran#','RanInt'],['×10ˣ','π','e'],['Ans','%','PreAns'],['=','≈']]
  ];
  const keys = new Map();
  rows.forEach((row, i) => row.forEach((def, j) => {
    if (!def) return;
    const [name,shift,alpha]=def, num=i>=4;
    const x = 187 + (j-(num?2:2.5))*(num?62:52);
    const y = num ? 550+(i-4)*53 : 368+i*44;
    keys.set(name,{name,x,y,shift,alpha,num,w:num?54:46,h:num?37:27});
  }));
  ['SHIFT','ALPHA','MENU','ON'].forEach((name,i) =>
    keys.set(name,{name,x:[54,101,273,320][i],y:302,w:34,h:34,round:true}));
  const arrows = [['◀',143,321],['▶',231,321],['▲',187,298],['▼',187,344]];
  arrows.forEach(([name,x,y]) => keys.set(name,{name,x,y,w:32,h:30,arrow:true}));

  function glyph(c, key, x, y, size, color, width) {
    if (key==='frac') {
      const h=size*.39;
      line(c,x-h,y,x+h,y,color,size*.08);
      for (let m of [-1,1]) rect(c,x-h*.62,y+m*h*.7-h*.43,h*1.24,h*.86,0,null,color,size*.085);
    } else {
      label(c,key,x,y,size,color,width,key==='x'||key.includes('⁻')?math:'Arial',700);
    }
  }

  function paintKey(c,k,hot=false) {
    const {x,y,w,h,name,num,round,arrow,shift,alpha}=k;
    if (!round && !arrow && (shift || alpha)) {
      const top=y-h/2-7;
      if(shift) label(c,shift,x-(alpha?w*.24:0),top,9.5,'#ffdc75',w*(alpha?.49:1),'Arial');
      if(alpha) label(c,alpha,x+w*.26,top,9.5,'#ff8d90',w*.48,'Arial');
    }
    if (round) {
      label(c,name==='MENU'?'MENU SETUP':name,x-(name==='MENU'?6:0),y-25,9,
        name==='ALPHA'?'#ff8d90':name==='SHIFT'?gold:'#fffff8',name==='MENU'?54:42,'Arial');
    }
    const blue=name==='DEL'||name==='AC';
    const fill=hot ? '#ffb633' : round||arrow ? '#a3a6ab' :
      blue ? grad(c,0,y-h/2,0,h,'#4e8cfb','#2554bf') :
      num ? grad(c,0,y-h/2,0,h,'#ffffff','#dedee2') :
      grad(c,0,y-h/2,0,h,'#24262a','#08090b');
    const radius=round?20:arrow?11:6;
    if(hot) {
      c.save(); c.shadowBlur=22; c.shadowColor='#ff9800';
      rect(c,x-w/2-4,y-h/2-4,w+8,h+8,radius+3,'#ffc359'); c.restore();
    }
    rect(c,x-w/2-1,y-h/2,w+2,h+3,radius+1,'#101113');
    rect(c,x-w/2,y-h/2,w,h,radius,fill,hot?'#ffe096':'#ffffff38',1.2);
    if (!round) glyph(c,name,x,y+1,num?25:arrow?13:16,hot||arrow||(num&&!blue)?ink:'#fff',w-7);
  }

  function device() {
    // Render the static body once at double resolution for crisp small legends.
    const out=create(748,1572), c=out.getContext('2d'); c.scale(2,2);
    const silver=grad(c,0,0,374,0,'#888b92','#f2f2f5','#acb3bc','#faf9fb','#959ea7');
    rect(c,1,1,372,783,46,silver,'#edf2fa',2);
    rect(c,5,8,364,755,42,grad(c,0,0,260,620,'#54585a','#393c3f','#303235','#484a4e'));
    rect(c,12,15,350,741,36,null,'#ffffff12',1);
    label(c,'CASIO',82,51,23,'#fcffff',105,'Arial',900);
    label(c,'fx-580VN X',278,52,17,'#fbfbfb',121,'Arial',700);
    label(c,'C L A S S W I Z',187,85,13,'#ee9a95',150,'Arial');
    rect(c,23,108,328,149,17,'#101514','#ffffff29',2);
    rect(c,33,119,308,127,9,'#080b0b');
    c.beginPath(); c.ellipse(187,321,64,45,0,0,2*Math.PI);
    c.fillStyle='#1d1f22'; c.fill();
    for (const key of keys.values()) paintKey(c,key);
    return out;
  }
  function lcdPanel(canvas, step, age) {
    const c=canvas.getContext('2d'), s=step || {expr:''};
    const text=(value,x,y,size=17,w=174,align='left',color=ink) =>
      label(c,String(value).replaceAll('-','−'),x,y,size,color,w,math,600,align);
    c.fillStyle='#d2e3d5'; c.fillRect(0,0,192,72);
    const cursor = (x,y,h=15) => {
      if (age%1 < .62) rect(c,x,y-h/2,1.7,h,0,ink);
    };
    const flag = (str,x) => {
      rect(c,x,2,8,8,0,ink); text(str,x+4,6.4,8,7,'center','#d2e3d5');
    };
    if (s.menu) {
      s.menu.forEach((line,i)=>text(line,6,11+i*16,15));
      return;
    }
    if (s.key==='ALPHA'||s.key==='SHIFT') flag(s.key[0],7);
    line(c,45,6,47,6,ink);
    line(c,47,6,49,9,ink);
    line(c,49,9,52,3,ink);
    line(c,52,3,59,3,ink);
    rect(c,53,5,5,4,0,ink); flag(s.unit || 'D',62);
    if (s.fix) text('FIX',86,6,9,18);
    if (s.answer != null) text('▲',151,6,8,9);

    if (s.symbol) {
      const bound = (field,y) => {
        const value=s[field], x=26;
        if (value) text(value,x,y,12,25,'center');
        else rect(c,x-3.5,y-5,7,10,0,null,ink,1);
        if (s.answer==null && s.focus===field) cursor(x+(value?c.measureText(value).width/2:4),y,11);
      };
      text(s.symbol,26,33,23,24,'center');
      text('x=',4,51,10,13);
      bound('hi',16); bound('lo',51);
      const expr=s.expr||'□';
      text('('+expr+')',44,34);
      if(s.focus==='expr') cursor(44+c.measureText('('+expr).width,34);
    } else {
      text(s.expr,9,24,17,170);
      if (s.answer==null && s.prompt==null) cursor(9+Math.min(170,c.measureText(s.expr).width),24);
    }
    if (s.prompt!=null) {
      if (s.selected) rect(c,7,49,178,18,0,ink);
      text('x = '+s.prompt,9,58,16,170,'left',s.selected?'#d2e3d5':ink);
      if (!s.selected) cursor(9+c.measureText('x = '+s.prompt.replace('-','−')).width,58);
    }
    if (s.answer==null) return;
    if (s.solved) {
      text('x =',9,44,15); text(s.answer,184,44,15,100,'right');
      text('L−R=',9,61,15); text('0',184,61,15,100,'right');
    } else if (s.answer.includes('/')) {
      const [a,b]=s.answer.split('/');
      text(a,163,45,13,40,'center');
      line(c,145,52,181,52,ink,1);
      text(b,163,61,13,40,'center');
    } else text(s.answer,183,59,18,170,'right');
  }

  function pointer(c,key,age,span) {
    const k=keys.get(key);
    if(!k) throw Error('Phím chưa vẽ: '+key);
    const hot=clamp((Math.min(.53,span)-age)/.14);
    if(hot>0) {
      c.save(); c.translate(bodyX,bodyY); c.globalAlpha=hot;
      paintKey(c,k,true); c.restore();
    }
    if(stage.magnifier===false || age>=Math.min(1.35,span)) return;
    const left=k.x<182, side=left?-1:1;
    const x=center+side*314, y=bodyY+k.y;
    c.save();
    c.globalAlpha=clamp((Math.min(1.35,span)-age)/.16);
    const a=x-side*72;
    // Stop the leader at the case. A line across the other keys hides their legends.
    line(c,a,y,center+side*194,y,'#ffbc38',2);
    rect(c,center+side*194-4,y-4,8,8,4,orange);
    const scale=1+.10*Math.sin(Math.PI*clamp(age/.19));
    c.translate(x,y); c.scale(scale,scale);
    rect(c,-69,-43,138,90,18,'#925612');
    rect(c,-69,-46,138,86,18,grad(c,0,-46,0,85,'#ffd779','#ffaf2b'),'#ffdf9e',2);
    glyph(c,key,0,-2,key.length>2?35:49,ink,115);
    c.restore();
  }

  function lesson(c,state,t) {
    const steps=D.steps;
    const i=steps.findLastIndex(step=>step.t<=t+1e-6);
    const current=steps[i] || D.initial, age=t-(current?.t||0);
    lcdPanel(state.lcd,current,age);
    c.save();
    c.shadowColor='#000b'; c.shadowBlur=24; c.shadowOffsetY=14;
    rect(c,center-422,401,844,340,27,'#1d2124');
    c.restore();
    rect(c,center-422,401,844,340,27,'#1d2124','#60676a',4);
    rect(c,center-408,415,816,312,13,'#080b0b');
    c.save();
    c.beginPath(); c.roundRect(center-404,419,808,304,11); c.clip();
    c.imageSmoothingEnabled=false;
    c.drawImage(state.lcd,center-404,419,808,304); c.restore();
    c.save(); c.shadowBlur=27; c.shadowColor='#000c'; c.shadowOffsetY=12;
    c.drawImage(state.body,bodyX,bodyY,374,786); c.restore();
    c.drawImage(state.lcd,bodyX+37,bodyY+123,300,119);
    if(current?.key) pointer(c,current.key,age,(steps[i+1]?.t??Infinity)-current.t);
  }
  function indexPanel(c,t) {
    const entries=window.__ALL_SCENES.filter(s=>s.kind==='casio').map(s=>s.data);
    const groupSize=6, pageTime=VG.duration/Math.ceil(entries.length/groupSize);
    const page=Math.min(Math.floor(t/pageTime),Math.ceil(entries.length/groupSize)-1);
    const list=entries.slice(page*groupSize,(page+1)*groupSize);
    const local=t-page*pageTime;
    const height=140*list.length+44, y=945-height/2;
    rect(c,101,y,840,height,28,'#131619','#4b5154',2);
    const selected=Math.min(list.length-1,Math.floor(local*list.length/pageTime));
    for(const [i,d] of list.entries()) {
      const p=ease((local-i*.11)/.28), cy=y+92+i*140;
      c.save(); c.globalAlpha=(i===0?.65+.35*p:p);
      c.translate(0,18*(1-p));
      if(i===selected) rect(c,119,cy-62,804,124,14,'#242322',orange,3);
      rect(c,148,cy-30,60,60,30,accent(d));
      label(c,d.number,178,cy,32,ink,53,math);
      label(c,d.title,239,cy-24,41,'#fbfbf9',650,sans,800,'left');
      label(c,d.shortcut.replace('▤','phân số'),239,cy+30,34,gold,650,math,400,'left');
      c.restore();
    }
  }

  function question({op,args:[a,b,d]}) {
    return ({
      degree: a+' '+b+'° = ?',
      remainder: a+' ÷ '+b+'   dư bao nhiêu?',
      gcd: 'ƯCLN ('+a+', '+b+') = ?',
      lcm: 'BCNN ('+a+', '+b+') = ?',
      factor: a+' = ? × …',
      intg: 'Intg('+a+') = ?',
      int: 'Int('+a+') = ?',
      ncr: 'Chọn '+b+' trong '+a+' người',
      npr: 'Xếp '+b+' trong '+a+' người',
      factorial: a+'! = ?',
      sum: 'Σ ('+a+')    từ '+b+' đến '+d,
      product: 'Π ('+a+')    từ '+b+' đến '+d,
      solve: 'x² = '+a,
      calc: 'x² + '+a+'x    với x = '+b,
      round_ln: 'ln('+a+')    lấy '+b+' chữ số thập phân'
    })[op].replaceAll('-', '−');
  }
  const guided=stage.casio_layout==='guided' && VG.scene.kind==='casio';
  const paper='#fbf6e8', navy='#182e38', green='#006a60', red='#cb3d25';
  function paperStage(c,T) {
    c.fillStyle=paper; c.fillRect(0,0,1080,1920);
    for(let x=-10; x<1090; x+=59) line(c,x,0,x,1920,'#61797319',1.4);
    for(let y=(T*8)%59; y<1920; y+=59) line(c,0,y,1080,y,'#61797319',1.4);
  }
  // Plot the actual angle, not the interpolated end points. The projection
  // explains the sign of the result on the selected axis.
  function unitCircle(c,x,y,r,theta,fn,color,progress) {
    c.save();c.translate(x,y);
    const a=theta*ease(progress);
    const px=Math.cos(a)*r, py=-Math.sin(a)*r;
    rect(c,-r,-r,2*r,2*r,r,'#ffffffa5',navy,3);
    line(c,-r-16,0,r+16,0,'#303d4866',2);
    line(c,0,-r-16,0,r+16,'#303d4866',2);
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r*.4,0,-a,a>=0);c.closePath();
    c.fillStyle=color+'24';c.fill();
    line(c,0,0,px,py,navy,5);
    if(fn!=='tan') {
      const ax=fn==='cos'?px:0, ay=fn==='sin'?py:0;
      c.setLineDash([7,6]); line(c,px,py,ax,ay,color,3);c.setLineDash([]);
      line(c,0,0,ax,ay,color,9);
    }
    rect(c,px-10,py-10,20,20,10,color);
    rect(c,-4,-4,8,8,4,navy);c.restore();
  }

  function keyHistory(c,steps,index,age) {
    const end=index+1, first=Math.max(0,end-9);
    const keys=steps.slice(first,end);
    for(let i=0;i<keys.length;i++) {
      const live=i===keys.length-1;
      const x=520+(i%3)*138, y=887+Math.floor(i/3)*91;
      const fill=live?'#ffc551':'#fffdf5';
      const pop=live ? Math.sin(Math.PI*clamp(age/.21))*5:0;
      rect(c,x,y+5-pop,124,72,13,navy);
      rect(c,x,y-pop,124,72,13,fill,navy,3);
      const key=keys[i].key;
      glyph(c,key,x+62,y+36-pop,key.length>2?31:41,navy,108);
    }
  }
  function guidedLesson(c,state,t) {
    const steps=D.steps, i=steps.findLastIndex(s=>s.t<=t+1e-6);
    const s=steps[i]||D.initial, age=t-(s?.t||0);
    const degree=D.op==='degree', [a,b]=D.args;
    const first=steps[0].t, done=i===steps.length-1;
    const ask=t>=D.quiz_start, show=t>=D.quiz_reveal;
    let title=question(D), hint=D.title;
    const sub=(str,y,size=42,col=navy)=>label(c,str,723,y,size,col,404,sans,800);
    if(degree) {
      title=a+' '+b+'°';
      if(ask) {
        title=a+' '+D.challenge.degrees+'° = ?';
        hint=show?'Đối chiếu kết quả':'Đến lượt bạn';
      } else if(i<0) {
        const negative=Number(s.answer)<0;
        title+=negative?' sao lại âm?':' ra số lạ?';
        hint=t<first*.33?'Kiểm tra đơn vị góc':t<first*.75?'Máy đang tính theo radian':'Đổi từ radian sang độ';
      } else {
        title+=' = '+(done?s.answer:'?');
        hint=i<3?'Chọn đơn vị góc':i===3?'Đã chọn độ':'Nhập lại góc theo độ';
        if(done) hint='Đúng đơn vị, đúng kết quả';
      }
    }
    if(state.title.textContent!==title) {
      state.title.textContent=title;
      state.title.style.fontSize=(title.length > 24 ? 4.6 : title.length > 18 ? 5.5 : 6.6)+'rem';
    }
    if(state.hint.textContent!==hint) state.hint.textContent=hint;
    if(ask) {
      const r=305, start=t-D.quiz_start;
      const theta=D.challenge.degrees*Math.PI/180;
      unitCircle(c,517,845,r,theta,a,green,start/1.4);
      label(c,D.challenge.degrees+'°',517,450,65,green,500,math);
      if(show) {
        const p=ease((t-D.quiz_reveal)/.3);
        rect(c,175,1280,684*p,136,24,green);
        c.save();c.globalAlpha=p;
        label(c,a+' '+D.challenge.degrees+'° = '+D.quiz_answer.replace('-', '−'),517,1352,74,'#fff',640,math);
        c.restore();
      } else {
        const p=clamp(start/(D.quiz_reveal-D.quiz_start));
        line(c,209,1320,825,1320,'#c7d5ca',9);
        line(c,209,1320,209+616*p,1320,green,9);
      }
      return;
    }

    lcdPanel(state.lcd,s,age);
    rect(c,91,368,860,348,25,'#192e38');
    rect(c,100,369,842,328,19,'#36454a','#5a676d',3);
    c.save();c.beginPath();c.roundRect(117,380,808,304,9);c.clip();
    c.imageSmoothingEnabled=false;c.drawImage(state.lcd,117,380,808,304);c.restore();
    if(degree && !s.menu && (i<0 || i===3)) {
      const p=clamp(i<0?(t-first*.29)/.4:age/.15);
      c.save();c.globalAlpha=p;
      c.beginPath();c.arc(395,405,31+2*Math.sin(t*6),0,Math.PI*2*p);
      c.strokeStyle=i<0?red:green;c.lineWidth=6;c.stroke();c.restore();
    }

    c.save();c.translate(66,763);c.scale(1.12,1.12);
    c.save();c.shadowBlur=19;c.shadowColor='#1a212735';c.shadowOffsetY=12;
    c.drawImage(state.body,0,0,374,786);c.restore();
    c.drawImage(state.lcd,37,123,300,119);
    if(i>=0) {
      const span=(steps[i+1]?.t??Infinity)-s.t;
      const hot=clamp((Math.min(.62,span)-age)/.12);
      if(hot) { c.globalAlpha=hot; paintKey(c,keys.get(s.key),true); }
    }
    c.restore();

    if(degree && i<0) {
      sub('R  =  radian',842,51,red);
      // Start at the actual radian projection, then trace the last revolution.
      const offset=2*Math.PI*(1-ease((t-.3)/Math.max(1,first*.25)));
      unitCircle(c,721,1092,162,b%(2*Math.PI)-offset,a,red,1);
      sub(a+'('+b+' rad)',1364,44);
      sub('≈ '+Number(s.answer).toFixed(4).replace('.',',').replace('-','−'),1440,52,red);
      if(t>first*.75) sub('Cần chọn D',1550,39,green);
      return;
    }
    const restart=degree && i>=4;
    if(degree && done && age>.85) {
      sub('D  =  độ',842,51,green);
      unitCircle(c,721,1092,162,b*Math.PI/180,a,green,age/1.0);
      sub(b+'°',1350,47);
      sub(a+' '+b+'° = '+s.answer.replace('-','−'),1440,51,green);
      return;
    }
    const part=restart?4:0;
    sub(degree?(restart?'02   Tính lại':'01   Đổi đơn vị'):'Các phím đã bấm',819,39,green);
    keyHistory(c,steps.slice(part),i-part,age);
    const prompt=degree?['Mở cài đặt','Chọn đơn vị','Chọn độ','Còn kết quả cũ','Xóa kết quả cũ','Nhập góc', 'Nhập góc','Nhập góc','Đóng ngoặc'][i]:null;
    const result=s?.answer && !degree;
    if(result) {
      sub(done?'Kết quả':'Kết quả tạm',1260,38);
      sub((s.solved?'x = ':'')+s.answer.replace('-','−'),1360,60,green);
      if(s.solved) sub('L − R = 0',1450,38);
    } else if(degree) {
      sub(done?'Bấm bằng':prompt||'Nhập góc',1230,39);
      const text=['SHIFT + MENU','2   Angle Unit','1   Degree','D  =  độ'][i];
      if(text) sub(text,1314,46,green);
      if(i===3) sub('Bấm AC rồi tính lại',1452,36);
      if(restart) {
        unitCircle(c,721,1435,119,b*Math.PI/180,a,green,(t-steps[4].t)/1.25);
        sub(b+'°',1602,37,green);
      }
    } else {
      sub(D.shortcut.replace('▤','phân số'),1280,44,green);
      if(s?.selected) sub(D.op==='solve'?'Nhập mốc ban đầu':'Nhập giá trị x',1380,39);
    }
  }
  const hook=VG.scene.kind==='hook';
  const css=`
    .casio-art {position:absolute;width:100%;height:100%;inset:0}
    .casio-heading {position:absolute;top:21.6rem;left:8.1rem;width:88rem;height:16.5rem;
      text-align:center;display:flex;flex-direction:column;align-items:center;gap:1.45rem}
    .casio-heading h1 {height:7.7rem;display:flex;align-items:center;justify-content:center;gap:2rem;
      font-size:5.45rem;letter-spacing:-.035em;white-space:nowrap;font-weight:900;
      transform:scaleX(.89);color:#ffab23;margin:0;text-shadow:0 .25rem .5rem #0009}
    .casio-heading b {display:grid;place-items:center;width:7rem;height:6.4rem;color:#14151b;
      border-radius:50%;font:700 3.9rem Cambria,serif;letter-spacing:0;text-shadow:none}
    .casio-heading p {font:400 4.75rem/1.15 Cambria,serif;margin:0;color:#f6cd68;white-space:pre}
    .casio-heading .frac {display:inline-block;width:3.1rem;height:4.7rem;vertical-align:middle;
      background:linear-gradient(transparent 47%,currentColor 47% 52%,transparent 52%)}
    .casio-heading .frac:before,.casio-heading .frac:after {content:"";display:block;width:1.65rem;
      height:1.4rem;box-sizing:border-box;border:.32rem solid;margin:0 auto 1.6rem}
    .casio-heading.guided {top:15.2rem;gap:1.7rem}
    .casio-heading.guided h1 {color:#182e38;text-shadow:none;letter-spacing:-.04em;font-size:6.6rem;height:8.7rem}
    .casio-heading.guided p {font:700 4rem 'Be Vietnam Pro';color:#006a60}
    .casio-heading.hook {top:28rem}
    .casio-heading.hook h1 {font-size:7.5rem}
    .casio-heading.hook p {font:800 4.6rem 'Be Vietnam Pro';color:#f5f6f5}
  `;
  BF.film({
    stage:{topbar:false,theme:{layers:[],bg:'#101113',customCss:css}},
    build(F, stg) {
      const canvas=create(1080,1920); canvas.className='casio-art';
      const head=VG.el('div','casio-heading'+(hook?' hook':''));
      const title=VG.el('h1'), hint=VG.el('p');
      if(guided) head.classList.add('guided');
      if(!hook && !guided) {
        const badge=VG.el('b','',String(D.number));
        badge.style.background=accent(D); title.append(badge);
      }
      title.append((D.title || VG.project.title).toUpperCase());
      if(hook) hint.textContent=stage.calculator;
      else hint.innerHTML=VG.esc(D.shortcut).replace('▤','<span class="frac"></span>');
      head.append(title,hint);
      stg.root.append(canvas,head);
      return {c:canvas.getContext('2d'),title,head,hint,body:device(),lcd:create(192,72),
        ask:hook?'':VG.esc(question(D)),shortcut:hint.innerHTML};
    },
    frame(F,state,T,t) {
      const {c,head,hint}=state;
      if(guided) {
        paperStage(c,T);
        guidedLesson(c,state,t);
        return;
      }
      mesh(c,T);
      const enter=ease(t/.27);
      head.style.transform='translateY('+(-1.6*(1-enter))+'rem)';
      head.style.opacity=.76+.24*enter;
      const change=hook?0:D.steps[0].t-.8;
      const asking=change>1.8 && t<change;
      const content=asking?state.ask:state.shortcut;
      if (hint.innerHTML!==content) hint.innerHTML=content;
      const elapsed=change>1.8 && !asking?t-change:t-.12;
      hint.style.color=asking?'#f5f6f5':'';
      hint.style.clipPath='inset(0 '+(100*(1-ease(elapsed/.53)))+'% 0 0)';
      if(hook) indexPanel(c,t);
      else lesson(c,state,t);
    }
  });
})();
