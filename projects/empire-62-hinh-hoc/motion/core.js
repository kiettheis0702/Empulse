/* Seekable constructions for the fast cut only. Respect the PDF's viewBox and the voice clock. */
(() => {
  if (VG.project.slug !== 'empire-62-hinh-hoc-giong-1-nhanh') return;
  const root=document.getElementById('root'), id=VG.scene.id, n=Number(id.slice(1)), duration=VG.duration;
  const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
  const pi=Math.PI, tau=2*pi, {sin,cos,sqrt,abs}=Math;
  const sat=x=>Math.min(1,Math.max(0,x)), mix=(a,b,u)=>a+(b-a)*u;
  const ramp=(t,a,b)=>sat((t-a)/(b-a)), ease=(t,a,b)=>{const q=ramp(t,a,b);return q*q*(3-2*q)};
  const at=(s,f)=>VG.timeOf(s)??f;
  const gold='#ffbc49', ice='#fff1cc', cyan='#6ce8ff', mint='#5cebd3';
  const accent=getComputedStyle(root).getPropertyValue('--fs').trim()||cyan;
  const plate=one('.pf'), native=one('.pf svg');
  const notes={
    6:['Cạnh a, đường chéo d.'],7:['$d_1, d_2$ là hai đường chéo.'],
    8:['Hai đáy $a, b$ cách nhau $h$.'],9:['$d_1, d_2$ là hai đường chéo.','$\\varphi$ là góc giữa chúng.'],
    10:['$AC \\perp BD$ tại $O$.'],11:['Góc $n^\\circ$ tương ứng $\\alpha$ radian.'],
    13:['Hai đường tròn đồng tâm, $R>r$. Nếu $AB$ tiếp xúc đường tròn nhỏ thì $S=\\pi AB^2/4$.'],
    14:['$\\alpha$ tính bằng radian, $0 < \\alpha \\leq \\pi$.'],
    15:['Tâm cung ở giữa cạnh, bán kính $a/2$.'],
    16:['Ba góc bo đều, $AN=AP=d\\le a/2$. Bán kính cung là $d/\\sqrt{3}$.'],
    17:['Hai bán trục $a>b>0$.'],
    19:['$x_1,x_2$ là hoành độ hai giao điểm của dây và parabol $y=ax^2+bx+c$.'],
    20:['Hai parabol $y=a_ix^2+b_ix+c_i$ giao nhau tại $x_1,x_2$.'],
    21:['Tâm $O$, cạnh $a$. Hai cung $y=2x^2/a$ và $x=2y^2/a$.'],
    22:['Ba góc bo đều. Parabol tiếp xúc tại $N,P$ và $AN=AP=d\\le a/2$.'],
    23:['Mọi đỉnh nằm trên hai đáy $B_1,B_2$ cách nhau $h$. Mặt cắt giữa có diện tích $M$.'],
    24:['$B$ là diện tích đáy.','$h$ là chiều cao.'],
    28:['Bốn mặt là tam giác đều cạnh $a$.'],29:['Tám mặt là tam giác đều cạnh $a$.'],
    30:['Hai đáy có diện tích $B_1,B_2$. Chiều cao là $h$.'],
    31:['Đáy $a\\times b$, mái cao $h$. Sống mái dài $c$ song song cạnh $a$.'],
    35:['Đáy có hai bán trục $a,b$. Chiều cao là $h$.'],
    37:['Cầu bán kính $R$. Chỏm cao $h$, đáy bán kính $r$.'],
    38:['Hai mặt cắt song song cách nhau $h$, bán kính $r_1,r_2$.'],
    40:['Ba bán trục $a,b,c$ bằng nhau thì được hình cầu.'],
    41:['Quay parabol quanh trục đối xứng. Đáy bán kính $r$, cao $h$.'],
    42:['Ở độ cao $y$, mặt cắt ngang có bán kính $x$.'],
    43:['Cắt qua đường kính đáy, góc nghiêng $0<\\alpha<90^\\circ$.'],
    44:['Bỏ nêm $V_1$ khỏi nửa trụ, $h=r\\tan\\alpha$.'],
    45:['Hai trụ bán kính $r$, trục vuông góc. Giữ trọn phần giao.'],
    46:['Hai trụ cùng bán kính, trục vuông góc. Giữ trọn phần giao.'],
    47:['Cắt vuông góc $Ox$, $a\\le x\\le b$.'],
    48:['$h_1,h_2$ là đường sinh ngắn nhất và dài nhất.'],
    49:['$x_1<x_2$ là hai nghiệm của $ax^2+bx+c=0$. Quay quanh $Ox$.'],
    50:['Tâm cách trục $L>\\rho$.','$R=L+\\rho,\\quad r=L-\\rho$.'],
    51:['Trụ bán kính $R/2$ xuyên hết cầu. Tâm cầu cách trục $R/2$.'],
    52:['Ba trụ cùng bán kính, trục đồng quy và đôi một vuông góc.'],
    53:['Quay hình tim quanh $Ox$.'],54:['Quay quanh $Ox$, $a>0$, $0\\le t\\le 2\\pi$.'],
    55:['Quay quanh $Ox$, $0\\le x\\le h$.'],
    56:['Quay quanh $Ox$, $0\\le t\\le 2\\pi$. Bánh xe bán kính $a$.'],
    57:["$A',B',C'$ thuộc $SA,SB,SC$.","Mặt cắt có thể nghiêng."],
    58:['$V$ là thể tích tứ diện.','$S_{tp}$ là diện tích toàn phần.','$r$ là khoảng cách từ tâm tới mỗi mặt.']
  };
  if (plate){
    root.classList.add('focused','s-'+id);
    const style=document.createElement('style');
    style.textContent='.focused .wm{opacity:.019}.focused .pfrom{color:#ffbd51;font-size:2.85rem}.focused .pc{padding:2.15rem 2.6rem 2.3rem}.focused .pc .pnote{font-size:2.55rem;color:#c9d6e6}.focused .pc .pl{font-size:2.22rem;color:#c2d3ea}.focused .pc .pr{font-size:3.55rem}.focused .pc .pr.hl{font-size:4.7rem}.focused .pc .pci{gap:1.08rem}.focused .pc .pr .katex{white-space:nowrap}';
    if(!document.querySelector('link[href*="refine.css"]'))document.head.appendChild(style);
    const short={55:'Quay quanh $Ox$',57:'Tích ba tỉ số cạnh',58:'Tâm cách đều bốn mặt'};
    if(short[n])one('.pfrom').innerHTML=ST.md(short[n]);
    all('.pnote').forEach((e,i)=>{
      if(!notes[n])return;
      if(notes[n][i])e.innerHTML=ST.md(notes[n][i]);
      else e.remove();
    });
    // Use the whole reading window, including short shots with more than one row.
    one('.pc').style.animation='none';
    all('.pnote,.pr,.pl,.pfrom').forEach((e,i)=>{
      e.style.animation='fade-in .16s ease '+Math.min(.18,i*.032)+'s both';
    });
    if(n===57)one('.pr').style.animation='none';
  }
  // Canvas shares the drawing slot with the native figure. No raster edits to the source.
  // Play the construction while the name is introduced, then leave the actual
  // labelled projection on screen through the numerical part of the narration.
  // A few drawings already have their own word-synchronised rotation or section.
  const nativeTime = {2:1.26,3:1.24,5:1.52,6:1.28,7:1.42,8:1.53,9:1.52,10:1.31,
    11:2.02,13:2.65,14:2.09,15:1.42,16:2.09,17:1.32,18:.89,19:2.8,
    20:2,21:1.75,22:2.02,23:1.86,24:.86,25:1.63,26:1.61,28:1.45,
    30:1.86,31:1.41,32:1.57,33:1.55,34:2.7,35:1.32,37:1.83,38:1.86,
    39:2.23,40:1.76,41:1.93,42:2.45,43:1.64,44:1.75,47:1.7,48:2.01,
    49:2.74,50:2.17,51:3.14,53:2.06,54:2.42,55:1.28,56:2.28,57:1.28,58:1.53};
  function layer(host,w=840,h=480){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.appendChild(el);
    const c=el.getContext('2d'),arr=(count,f)=>Array.from({length:count+1},(_,i)=>f(i/count,i));
    function paint(p,line,fill,width,alpha,dash){
      c.save();c.globalAlpha*=sat(alpha);c.lineWidth=width;c.lineJoin=c.lineCap='round';
      if(dash)c.setLineDash(dash);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line&&width){c.strokeStyle=line;c.stroke(p)}
      c.restore();
    }
    function path(points,line=accent,fill=null,width=4,alpha=1,dash=null,closed=false){
      const p=new Path2D();
      points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
      if(closed)p.closePath();paint(p,line,fill,width,alpha,dash);
    }
    const poly=(ps,l,f,w,a,d)=>path(ps,l,f,w,a,d,true);
    const oval=(x,y,rx,ry,l=gold,f=null,w=4,a=1,d=null)=>{
      const p=new Path2D();p.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,tau);paint(p,l,f,w,a,d);
    };
    const dot=([x,y],r=6,col=ice,a=1)=>oval(x,y,r,r,null,col,0,a);
    function frame(draw){
      VG.addSeek(t=>{
        c.resetTransform();c.clearRect(0,0,w,h);c.save();
        const finish=host===plate && nativeTime[n];
        const f=n<=22||n===47||n===48?.86:n<=40?.84:n>=57?.82:.83;
        draw(t,finish?sat(t*f/finish):sat(t/duration));c.restore();
      });
    }
    return {el,c,path,poly,paint,oval,dot,arr,frame};
  }
  function construction(draw){
    const art=layer(plate), {c}=art;
    const vb=native.viewBox.baseVal;
    const scale=()=>parseFloat(getComputedStyle(native).width)*10/ST.remPx()/vb.width;
    art.frame((t,u)=>{
      const k=scale();
      c.translate(420,240);c.scale(k,k);c.translate(-vb.x-vb.width/2,-vb.y-vb.height/2);
      draw(art,t,u,FIGS[D.pdf],k);
    });
  }
  function ghost(q,hideLabels=true){
    native.style.opacity=String(sat(q));
    if(hideLabels)native.querySelectorAll('text').forEach(e=>e.style.visibility=q<.92?'hidden':'');
  }
  // Rigid orthographic projection with a consistent camera for edges and section planes.
  const camera=(x,y,scale,yaw,tilt)=>p=>{
    const [a,b,z]=p, side=a*cos(yaw)-b*sin(yaw), depth=a*sin(yaw)+b*cos(yaw);
    return [x+scale*side,y+scale*(depth*sin(tilt)-z*cos(tilt)),depth*cos(tilt)+z*sin(tilt)];
  };
  window.EMotion={one,all,id,n,duration,root,plate,native,layer,construction,ghost,camera,sat,mix,ramp,ease,at,
    pi,tau,sin,cos,sqrt,abs,accent,ice,gold,mint,cyan};
})();
