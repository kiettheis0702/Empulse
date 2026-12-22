// Mảnh nắng. No titles or captions. The foreground is projected, with eight moving facets.
(() => {
  const {sin,cos,PI,sqrt,pow,min,max} = Math;
  const clamp = u => min(1,max(0,u));
  const hash = n => {const z=sin(n*123.71+4)*47871;return z-Math.floor(z)};
  const blend = (x,y,t) => x+(y-x)*t;
  function face(g,points,color,edge,width) {
    g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
    g.closePath();g.fillStyle=color;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function flare(g,x,y,r,color,amount=1){
    const l=g.createRadialGradient(x,y,0,x,y,r);
    l.addColorStop(0,color);l.addColorStop(.25,color+'88');l.addColorStop(1,color+'00');
    g.save();g.globalAlpha*=clamp(amount);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function star(g,x,y,r,rotation=0) {
    g.save();g.translate(x,y);g.rotate(rotation);
    face(g,[[0,-r],[r*.042,-r*.04],[r*.8,0],[r*.044,r*.04],[0,r],[-r*.046,r*.04],[-r*.85,0],[-r*.043,-r*.04]],'#ffffe3');
    g.restore();
  }
  function stone(g,x,y,size,u,roll){
    const yaw=u*5.23+.2, ax=sin(6*u+.35)*.46;
    // Rotate an elongated octahedron then project its vertices and depth sort faces.
    const raw=[[0,-1.53,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1.53,0]];
    const view=raw.map(([a,b,c])=>{
      const h=a*cos(yaw)-c*sin(yaw), z=c*cos(yaw)+a*sin(yaw);
      const k=b*cos(ax)+z*sin(ax), d=z*cos(ax)-b*sin(ax);
      return [h*cos(roll)-k*sin(roll),k*cos(roll)+h*sin(roll),d];
    });
    const project=([a,b,c])=>[a*6/(6-c),b*6/(6-c)];
    const pts=view.map(project);
    const vis=[];
    for(let i=0;i<4;i++)for(let j of [0,5]){
      let p=[j,1+i,1+(i+1)%4];
      const [X,Y,Z]=[0,1,2].map(k=>(view[p[0]][k]/2.3409+view[p[1]][k]+view[p[2]][k])/1.558);
      if(Z<.109)continue;
      vis.push({p,z:Z,lit:clamp(.38*X-.58*Y+.24*Z+.3),side:j});
    }
    g.save();g.translate(x,y);g.scale(size,size);
    g.globalCompositeOperation='screen';flare(g,0,0,2.42,'#ff9720',.8);
    g.globalCompositeOperation='source-over';g.lineJoin='round';
    for(const {p,lit,side} of vis){
      const [a,b,c]=p.map(id=>pts[id]);
      const col=g.createLinearGradient(...a,(b[0]+c[0])/2,(b[1]+c[1])/2);
      col.addColorStop(0,lit>.78?'#ffef8f':lit>.38?'#ff9b0d':'#aa3109');
      col.addColorStop(.37,lit>.82?'#fff17f':lit>.43?'#ffbd12':'#ed5c04');
      col.addColorStop(.8,lit>.61?'#ffd53e':lit>.28?'#ff8b00':'#cd3f06');
      col.addColorStop(1,side===0?'#fff692':'#ffae0b');
      face(g,[a,b,c],col,'#ffd870',.014);
      g.save();g.clip();
      const mid=[(b[0]+c[0])*.44,(b[1]+c[1])*.44];
      face(g,[a,b,mid],lit>.72?'#fffbc96b':'#8b11004d');
      face(g,[c,mid,[a[0]*.61,a[1]*.61]],'#fff8ae52');
      for(let j=0;j<12;j++) {
        const t=hash(j+30),v=hash(j+136);
        const q=[blend(b[0],c[0],t),blend(b[1],c[1],t)];
        const pos=[blend(q[0],a[0],v),blend(q[1],a[1],v)];
        const d=.09*hash(j+5);
        face(g,[pos,[pos[0]+d,pos[1]-d],[pos[0]+d*.1,pos[1]+d*1.6]],'#fff5ab64');
      }
      const sheen = (u*7+.27)%2.6-1.3;
      face(g,[[sheen-1,2],[sheen-.62,2],[sheen+1.1,-2],[sheen+.83,-2]],'#fffbce6a');
      g.restore();
    }
    g.globalCompositeOperation='lighter';
    for(const {p} of vis)face(g,p.map(k=>pts[k]),'#ffee6207','#ffa74d',.008);
    for(let i=0;i<33;i++){
      const a=6.283*hash(i+778)-u*4.1,d=hash(i+76)*.52;
      const p=d*cos(a),q=d*sin(a);
      face(g,[[p,q],[p+.04,q-.02],[p-.02,q+.03]],'#fee888cc');
    }
    flare(g,0,0,.68,'#ff9a24',.91);flare(g,0,0,.32,'#ffdc49');flare(g,0,0,.15,'#ffffc7');
    star(g,0,0,.84,roll*.32);g.globalAlpha=.75;
    for(let j=0;j<5;j++)if(view[j][2]>-.12)star(g,...pts[j],.05+pow(clamp(cos(j*6.1+19*u)),18)*.46,.27);
    g.restore();
  }
  function insert(g,tt,w,h) {
    const u=clamp(tt/1.5);
    g.save();g.scale(w/1920,h/1080);
    const cx=1040-192*u, cy=490+100*u;
    // Bursts of spiral vapor and debris, perspective depth advances towards camera.
    for(let i=0;i<520;i++) {
      const s=hash(i+34),z=1-((hash(784+i)+u*(1.2+.65*s))%1);
      const a=hash(78+i)*PI*2+.32*u+.18*z;
      const r=(120+435*s)/(.09+z);
      if(r>1340)continue;
      const len=r*(.05+.6*hash(i+992));
      const x=cx+r*cos(a),y=cy+r*sin(a);
      const b=.5+pow(s,6)*6;
      g.globalAlpha=clamp((r-155)/420)*(.07+.68*pow(hash(333+i),4));
      face(g,[[x,y],[x+len*cos(a)-b*sin(a),y+len*sin(a)+b*cos(a)],[x+len*1.21*cos(a),y+len*1.21*sin(a)]],i%7?'#fffefa':'#3c70be');
    }
    g.globalAlpha=1;
    const path=t=>[940+324*sin(4*t-1.8)+pow(t,6)*650,520+134*cos(t*4.2-.27)-70*sin(t*8)];
    const [x,y]=path(u);
    const scale=24/(1.3-1.20*u)+200*pow(u,5)+34*sin(PI*u);
    g.save();g.globalCompositeOperation='lighter';
    for(let j=0;j<4;j++){
      g.beginPath();
      for(let k=0;k<44;k++){
        const t=k/43, a=u*9-t*6+1.57*j;
        const dist=t*scale*(.8+j*.52);
        const px=x+(cx-x)*t+cos(a)*dist,py=y+(cy-y)*t+sin(a)*dist*.5;
        k===0?g.moveTo(px,py):g.lineTo(px,py);
      }
      const c=g.createLinearGradient(x,y,cx,cy);c.addColorStop(0,'#ffb522');c.addColorStop(1,'#ff611000');
      g.strokeStyle=c;g.lineWidth=max(1,scale*.049);g.stroke();
    }
    for(let i=0;i<154;i++){
      const t=(hash(i)+u*2.4)%1,a=6.283*hash(i+29)+u*.5;
      const r=pow(t,1.7)*(670+scale)*hash(i+500);
      const px=blend(x,cx,t)+r*cos(a),py=blend(y,cy,t)+r*sin(a);
      let k=(1+hash(i+245)*4.2)*(1-t)*min(2,scale/52);
      g.globalAlpha=.72*(1-t);
      flare(g,px,py,k*5,'#ff7611');
      face(g,[[px,py],[px+k,py+k],[px+cos(a)*k*7,py+sin(a)*k*7]],'#ffe676');
    }
    g.restore(); stone(g,x,y,scale,u,1.6*sin(u*4.8)-.4);
    g.globalCompositeOperation='screen';
    const white=clamp((u-.901)*11)+clamp(.9-u*12);
    if(white>0){g.fillStyle='rgba(255,247,221,'+white+')';g.fillRect(0,0,1920,1080)}
    g.restore();
  }
  function board(g,t,w,h,plates){
    g.save();g.scale(w/1920,h/1080);
    let frame=Math.floor(t*24+.001);
    // Exposure sheet: frame, cel, optical centre, focal lengths, light anchor.
    const rhythm=[
      [0,0,.46,.43,1.03,1.08,.135,.31],
      [23,0,.635,.277,2.42,2.68,.634,.26],
      [40,1,.52,.53,1.07,1.015,.807,.48],
      [63,1,.744,.42,1.95,2.13,.807,.48],
      [73,2,.5,.5,1,1,.5,.5],
      [109,3,.5,.5,1,1,.105,.86],
      [134,3,.828,.301,2.21,2.26,.78,.337],
      [145,4,.48,.48,1.01,1.044,.151,.392],
      [167,4,.672,.314,2.44,2.54,.681,.35],
      [182,4,.187,.402,1.94,2.34,.151,.392],
      [199,5,.326,.726,2.3,2.09,.347,.77],
      [213,5,.512,.484,1.054,1.007,.35,.793],
      [240,5,.5,.5,1,1,.34,.795]
    ];
    const j=rhythm.findLastIndex(a=>a[0]<=min(239,frame));
    const [first,id,ox,oy,f0,f1,lx,ly]=rhythm[j],end=rhythm[j+1][0];
    const age=frame-first,q=age/(end-first),u=1-Math.pow(1-q,2.2);
    let z=blend(f0,f1,u), hit=[40,109,145,199].includes(first)?Math.exp(-age*.46):0;
    z+=.049*hit;
    const X=clamp((ox*z-.5)/(z-1||1))*(1-z)*1920+hit*sin(age*7)*12;
    const Y=clamp((oy*z-.5)/(z-1||1))*(1-z)*1080+hit*cos(age*11.7)*10;
    const px=X+1920*z*lx,py=Y+1080*z*ly;
    g.drawImage(plates[id],Math.min(0,X),Math.min(0,Y),1920*z+1,1080*z+1);
    if(id===2){insert(g,age/24,1920,1080);g.restore();return}
    const launch=(id===1||id===4),endScene=id===5;
    // Streaks radiate in the direction of travel. No morphing or deformation of the drawings.
    if(!endScene){
      const cx=id===1?547:id===4?1180:960,cy=id===1?500:464;
      const power=launch?.52:id===0?.29:.12;
      for(let k=0;k<280;k++){
        const a=hash(k+92)*PI*2, d=.15+hash(k+817)*.6;
        const p=(hash(k+1107)+frame*.054*(.6+d))%1,r=218+1090*p*p;
        const v=cos(a)*r*1.4,l=sin(a)*r*.88;
        const b=.8+4*pow(hash(k+3),4),len=.08+d*.68;
        g.globalAlpha=power*clamp((r-215)/380)*(.3+hash(k+618)*.7);
        face(g,[[cx+v,cy+l],[cx+v*(1+len),cy+l*(1+len)],[cx+v*(1+len*.88)+b*sin(a),cy+l*(1+len*.88)-b*cos(a)]],k%6?'#fffefa':'#073475');
      }
    }
    g.globalAlpha=1;
    g.save(); g.globalCompositeOperation='lighter';
    if(![23,167,134].includes(first)){
      let pulse=.6+.3*sin(18*t);
      flare(g,px,py,id===3?113:247,'#ee7108',pulse*.52);
      star(g,px,py,id===3?62+30*pulse:36+144*pulse,t*.9);
    }else{
      flare(g,px,py,120,'#ffd891',.19);
      star(g,px,py,46*(sin(PI*q)**4),-.18);
    }
    for(let i=0;i<(endScene?102:60);i++){
      const k=hash(i+185), c=(hash(i+123)+t*(.45+.89*k))%1;
      let a=6.28*hash(i+456);
      let x=px+cos(a)*(110+940*c), y=py+sin(a)*560*c-175*c;
      if(endScene){x=px+cos(a)*(100+630*c)+c*305;y=py-c*1050+sin(a)*300}
      const b=(1+5*hash(i+233))*sin(PI*c);
      g.globalAlpha=clamp(.5+sin(t*22+i)*.43);
      flare(g,x,y,b*3.5,'#ff8611',.7);
      face(g,[[x-b,y+b],[x+b*1.5,y-b*3],[x+b,y+b*.6]],'#ffca53');
    }
    g.restore();g.globalAlpha=1;
    if(first===40 || first===199){
      const rr=Math.pow(age/12,.72)*1200;
      g.lineWidth=8+36*(1-clamp(age/10));
      g.strokeStyle='rgba(255,244,199,'+.81*(1-clamp(age/9))+')';
      g.beginPath();g.ellipse(px,py,rr,rr*.72,-.37,0,PI*2);g.stroke();
    }
    if(frame===38||frame===198){
      g.fillStyle='#160e23';g.fillRect(0,0,1920,1080);
      const x=frame===38?585:835,y=527;
      for(let i=0;i<170;i++){
        let a=hash(i+218)*PI*2,r=460+hash(i+58)*1000,b=hash(i+411)*16,s=hash(i+321)*300;
        face(g,[[x+s*cos(a),y+s*sin(a)],[x+r*cos(a),y+r*sin(a)],[x+r*cos(a)+b*sin(a),y+r*sin(a)-b*cos(a)]],i%5?'#fff7e5':'#ff9c28')
      }
      star(g,x,y,810,.121);flare(g,x,y,231,'#fffce7',.95);
    }
    let amber=clamp(.85*hit)+clamp((frame-68)/5)*(id===1)+clamp((frame-193)/5)*(id===4);
    if(frame===39||frame===199)amber=.96;
    if(amber>0&&frame!==198){
      g.globalCompositeOperation='screen';g.fillStyle='rgba(255,236,192,'+clamp(amber)+')';g.fillRect(0,0,1920,1080);
    }
    g.restore();
  }

  VG.subtitles=false;
  BF.film({
    stage:{topbar:false,theme:{layers:[],bg:'#0861bc'}},
    build(F,stg){
      if(VG.gallery.length===6) {
        const plates=VG.gallery.map(m=>{
          const p=VG.mediaEl(m,'sky-plate');p.style.display='none';stg.root.appendChild(p);return p;
        });
        return {fx:F.canvasLayer(stg.root,(g,t,w,h)=>board(g,t,w,h,plates))};
      }
      const plate=VG.mediaEl(VG.media,'sky-source');
      plate.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
      stg.root.appendChild(plate);
      return {fx:VG.media.kind==='image'||VG.duration<2?F.canvasLayer(stg.root,insert):null};
    },
    frame(F,s,T,t){if(s.fx)s.fx.render(t)}
  });
})();
