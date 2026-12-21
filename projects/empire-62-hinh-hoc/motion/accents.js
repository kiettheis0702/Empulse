/* Existing intro, chapter markers and CTA, with animation locked to the fast mix. */
(() => {
  if(!window.EMotion)return;
  const {id,one,all,root,layer,at,ease,mix,pi,cos,sin,ice,cyan,mint,gold,accent}=EMotion;
  const place=(parent,css)=>{const e=document.createElement('div');e.style.cssText='position:absolute;pointer-events:none;'+css;parent.appendChild(e);return e};
  const trace=(svg,stroke=gold,fill='none',width=2)=>{
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    for(const [k,v] of Object.entries({stroke,fill,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'}))p.setAttribute(k,v);
    svg.appendChild(p);return p;
  };
  const path=(p,coords)=>p.setAttribute('d','M'+coords.map(v=>v.join(' ')).join('L'));
  const pulse=(t,a,b)=>ease(t,a-.16,a+.12)*(1-ease(t,b-.15,b+.15));
  if(id==='hook'){
    // An exact half-turn fills the parallelogram. Extrude that same base into a prism.
    const lead=one('.lead62'),num=one('.lead62 strong'),wall=one('.wall');
    lead.style.cssText='top:44rem;left:11.5rem;width:76rem;transform-origin:40% 45%';
    num.style.cssText='font-size:24rem;width:28rem;text-align:left;letter-spacing:-.045em;margin:1.4rem 0 6rem';
    one('.lead62 div').style.cssText='text-align:left;font-size:6.65rem';
    one('.lead-answer').style.cssText='top:91.5rem;left:12rem;text-align:left;font-size:5.2rem;width:72rem';
    const slot=place(lead,'top:-4rem;left:30.2rem;width:44rem;height:36rem');
    const {c,frame,poly,path:line,dot}=layer(slot,440,360);
    frame(t=>{
      const turn=ease(t,-.02,1.09),lift=ease(t,1.02,1.88),cut=ease(t,1.65,2.61);
      const A=[30,239],B=[300,239],C=[140,114],D=[410,114];
      // Keep all six extremes inside the reserved rectangle for the whole turn.
      c.translate(220,180);c.scale(.85,.85);c.translate(-220,-178);
      c.translate(0,78*lift);
      const P=[A,B,D,C],Q=P.map(([x,y])=>[x,y-156*lift]);
      if(lift){
        for(let j=0;j<4;j++){
          const i=(j+1)%4;
          poly([P[j],P[i],Q[i],Q[j]],cyan,j%2?'#4fceff32':'#317ff52d',4,lift);
        }
        poly(Q,cyan,'#5eead44a',5,lift);
      }
      poly([A,B,C],mint,'#42e7cd59',5);
      c.save();c.translate(220,176.5);c.rotate(turn*pi);c.translate(-220,-176.5);
      poly([A,B,C],gold,'#ffb12b69',5);c.restore();
      dot([220,176.5],7,ice,1-lift);
      if(cut)poly(P.map(([x,y])=>[x,y-78*cut]),gold,'#ffc65266',5,cut);
      line([B,C],ice,null,3,.9,[7,8]);
      wall.style.filter='brightness('+(0.5+.5*ease(t,2.52,2.91))+')';
    });
  }
  if(/^m[1-5]$/.test(id)){
    const svg=one('.mfig svg'),base=trace(svg,gold,'#ffac3745',2);
    if(id==='m1'){
      VG.addSeek(t=>{
        const q=ease(t,.23,2.46);
        path(base,[[58.8,366.7],[mix(58.8,251,q),366.7],[125,263.4],[58.8,366.7]]);
        base.style.opacity=pulse(t,.27,2.62);
      });
    }else if(id==='m2'){
      const children=[...svg.querySelectorAll('g')];
      const kids=one('.kids');
      kids.style.animation='none';
      all('.kc').forEach((e,i)=>e.style.animation='up-in .25s ease '+(2.11+i*.064)+'s both');
      VG.addSeek(t=>{
        const size=1-ease(t,1.58,2.12);
        kids.style.opacity=1-size;
        svg.style.transform='translateY('+(12*size)+'rem) scale('+(1+.94*size)+')';
        const a=-pi/2+(pi/2)*ease(t,.12,2.5),k=pulse(t,.04,2.77);
        base.setAttribute('d','M761.9 281.2V203.6A77.6 77.6 0 0 1 '+(761.9+77.6*cos(a))+' '+(281.2+77.6*sin(a))+'Z');
        base.style.opacity=k;children.forEach(g=>g.style.opacity=1-.75*k);
      });
    }else if(id==='m3'){
      VG.addSeek(t=>{
        const q=ease(t,.58,3.26),x=mix(51.5,258.3,q);
        path(base,[[x,846.8],[x,846.8-492*q*(1-q)]]);
        base.style.opacity=pulse(t,.56,3.19);
      });
    }else if(id==='m4'){
      const a=at('đáy dưới',2.3),b=at('mặt cắt',3.65),d=at('đáy trên',4.42);
      VG.addSeek(t=>{
        const q=t<a?ease(t,.3,a):t<b?1-.5*ease(t,a+.42,b):.5-.5*ease(t,b+.23,d+.12);
        const lo=[[59.6,338.6],[103.3,304.7],[249.4,304.7],[205.7,338.6]],hi=[[81.4,262.7],[117.7,234.5],[213.8,234.5],[177.5,262.7]];
        const ps=lo.map((p,i)=>p.map((v,j)=>mix(hi[i][j],v,q)));
        path(base,[...ps,ps[0]]);base.style.opacity=pulse(t,.42,5.36);
        svg.querySelectorAll('text').forEach(e=>e.style.visibility=pulse(t,.42,5.36)>.01?'hidden':'');
      });
    }else{
      VG.addSeek(t=>{
        const q=ease(t,1.52,3.84),x=659.9+153.1*q,y=625.6-9.7*q,h=63.9+31.7*q,s=h*.507;
        path(base,[[x,y],[x,y-h],[x+s,y-h-s*.6],[x+s,y-s*.6],[x,y]]);
        base.style.opacity=pulse(t,1.56,3.8);
      });
    }
  }
  if(id==='l1'){
    const [p,s]=all('.duo .mfig svg');
    const base=trace(p,gold,'#ffb22666',3),disc=trace(s,gold,'#ffb22666',2);
    base.setAttribute('d',FIGS['30'].items[2].d);
    VG.addSeek(t=>{
      const q=ease(t,1.84,3.66);
      base.setAttribute('transform','translate(761.5 831.9) scale('+(1-.5*q)+') translate(-761.5 -831.9)');
      const y=75*(1-q),r=Math.sqrt(77.3**2-y*y);
      path(disc,Array.from({length:51},(_,j)=>[154.9+r*cos(j*pi/25),539.8+y+r*.2*sin(j*pi/25)]));
      base.style.opacity=disc.style.opacity=ease(t,1.65,1.98);
    });
  }
  if(id==='luu10'||id==='dacbiet'){
    const slot=place(root,'width:66rem;height:30rem;top:31rem;left:12rem');
    const {frame,path:line,poly}=layer(slot,660,300);
    const icon=one('.cic');icon.style.left='45rem';
    frame(t=>{
      if(id==='luu10'){
        const u=ease(t,.12,1.67),fade=1-ease(t,2.49,3.2);
        for(const s of [-1,1]){
          const x=330+s*mix(249,210,u);
          poly([[x-68,203],[x+68,203],[x-20*s,93]],s<0?mint:gold,s<0?'#43ccac55':'#ffac3760',4,fade);
          line([[x-20*s,93],[x-20*s,mix(93,203,u)]],ice,null,3,fade);
        }
      }else{
        const q=ease(t,.75,1.66);
        for(const x of [-1,1])for(const y of [-1,1]){
          const a=330+x*(213-64*q),b=150+y*(142-17*q);
          line([[a-42*x,b],[a,b],[a,b-42*y]],ice,null,5,q);
        }
      }
    });
  }
  if(id==='tong'){
    one('.h1').innerHTML='<em>5</em> MẸ · <em>56</em> HÌNH + <em>6</em> DẠNG RIÊNG';
    one('.h1').style.fontSize='5.95rem';
    one('.rest').innerHTML='<b>56 + 6 = 62</b> công thức hình học';
    const rows=all('.mom');
    VG.addSeek(t=>{
      rows.forEach((e,i)=>e.style.borderColor='rgba(255,185,62,'+(.17+.8*pulse(t,.55+i*.34,1.05+i*.34))+')');
      one('.rest').style.color=t>2.45?ice:'';
    });
  }
  if(id==='cta'){
    root.querySelector('.wm').style.opacity='.018';
    const hit=at('Nhắn tin',6.48);
    one('.c3').textContent='Nhắn tin cho Empire để được tư vấn.';
    one('.c2').style.animationDelay=(at('dành cho',2.75)-.24)+'s';
    one('.c1').style.animationDelay=(at('Luyện đề',1.75)-.32)+'s';
    const msg=one('.tk .msg'),target=one('.c2 b'),follow=one('.tk .fo');
    VG.addSeek(t=>{
      const b=pulse(t,at('một nghìn',4.42)-.12,5.86);
      target.style.color=b>.1?gold:ice;
      target.style.textShadow='0 0 '+(2*b)+'rem #ffae44aa';
      const q=ease(t,hit-.16,hit+.23);
      follow.style.backgroundColor='rgba(255,186,57,'+(1-q*.89)+')';
      follow.style.color=q>.5?ice:'#131B2B';
      msg.style.backgroundColor='rgba(255,180,48,'+q+')';msg.style.color=q>.5?'#0d1829':'';
    });
  }
})();
