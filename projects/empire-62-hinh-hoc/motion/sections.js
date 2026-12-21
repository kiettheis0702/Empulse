/* Rotate the drawing camera with the cross-section. Preserve the labelled plate at the end. */
(() => {
  if(!window.EMotion)return;
  const {n,plate,layer,construction,ghost,camera,ease,mix,sqrt,sin,cos,pi,tau,accent,ice,gold,cyan}=EMotion;
  const warm='#ffb13768',cool='#44bef841';
  if(n===41)EMotion.one('.pnote').textContent='Đáy bán kính r, chiều cao h.';
  if(n===46)EMotion.one('.pnote').textContent='Cùng bán kính, trục vuông góc, giao trọn.';
  if(n===47||n===48){
    construction(({c,path,poly,oval,dot,arr},t,u,F,k)=>{
      const E=(a,b)=>ease(u,a,b),end=E(.73,.86),w=4.6/k;
      c.globalAlpha=1-end;
      if(n===47){
        ghost(.68+.32*end);
        const quad=q=>{
          const x=659.9+153.1*q,y=625.6-9.7*q,h=63.9+31.7*q,s=h*.507;
          return [[x,y],[x,y-h],[x+s,y-h-s*.6],[x+s,y-s*.6]];
        };
        const q=.012+.976*E(.02,.51)-.488*E(.53,.74);
        for(let i=0;i<16;i++)poly(quad(i/16),accent,cool,w*.43,E(i/34,i/34+.12)*.43);
        poly(quad(q),gold,warm,w*1.14);quad(q).forEach(p=>dot(p,w*1.32));
      }else{
        ghost(end);
        const slope=31.7*(E(.01,.26)-E(.4,.68)),x=154.9,y=1316.5,base=1394.8,r=72.7,b=20.8;
        oval(x,base,r,b,accent,cool,w);
        const top=(a,dy)=>[x+r*cos(a),y+b*sin(a)-dy*cos(a)];
        const ring=s=>arr(96,f=>top(f*tau,s));
        poly(ring(31.7),ice,null,w*.63,E(.34,.52),[3,3]);
        for(let j=0;j<24;j++){
          const a=j*pi/12;
          path([[x+r*cos(a),base+b*sin(a)],top(a,slope)],j%12?accent:gold,null,j%12?w*.55:w,j%12?.42:1);
        }
        poly(ring(slope),gold,warm,w);
        for(const a of [0,pi])dot(top(a,slope),w*1.65);
      }
    });
    return;
  }
  const {c,arr,frame,path,poly,dot}=layer(plate);
  frame((t,u)=>{
    const E=(a,b)=>ease(u,a,b),end=E(.71,.83);
    ghost(end);c.globalAlpha=1-end;
    const yaw=(n<=42?.28:n<45?-.98:.62)+.48*E(.01,.66);
    const project=camera(420,240,n<=42?149:n<45?178:115,yaw,n<=42?.26:n<45?.41:.51);
    const loop=(p,col=accent,fill=null,w=3,a=1,dash=null)=>poly(p.map(project),col,fill,w,a,dash);
    const line=(p,col=accent,w=3,a=1,dash=null)=>path(p.map(project),col,null,w,a,dash);
    const circle=(z,r)=>arr(72,q=>[r*cos(q*tau),r*sin(q*tau),z]);
    if(n===41||n===42){
      const para=n===41,r=q=>para?1.1*sqrt(q):.54*sqrt(1+3*(2*q-1)**2);
      const z=q=>1.08*(1-2*q),cap=para?.04+.96*E(.015,.54):.98-.96*E(.015,.65);
      if(para){
        for(let i=0;i<=1;i++)loop(circle(z(i),1.1),ice,null,2,.5,[7,7]);
        for(const a of [-yaw,pi-yaw])line([[1.1*cos(a),1.1*sin(a),z(0)],[1.1*cos(a),1.1*sin(a),z(1)]],ice,2,.42,[6,6]);
      }
      const qlim=para?cap:1;
      for(let j=0;j<24;j++){
        const a=j*tau/24;
        line(arr(42,q=>[r(q*qlim)*cos(a),r(q*qlim)*sin(a),z(q*qlim)]),accent,2.3,.62);
      }
      for(let i=1;i<=22*qlim;i++)loop(circle(z(i/22),r(i/22)),accent,'#37bfff0a',1.65,.68);
      loop(circle(z(1),r(1)),accent,cool,3.6);
      if(!para)loop(circle(z(0),r(0)),accent,cool,3.6);
      const q=para?cap-.5*E(.53,.72):cap;
      loop(circle(z(q),r(q)),gold,warm,5);
      const tip=[r(q),0,z(q)];
      line([[0,0,z(q)],tip],ice,4.2);dot(project(tip).slice(0,2));
    }else if(n<=44){
      // z = h*y/r on a semicircular base. The two cuts use the same camera and plane.
      const top=.61,base=-.61,tilt=n===43?.025+.975*E(.04,.57):1;
      const gap=n===44?E(.21,.64):0;
      const arc=(h,move=0)=>arr(64,f=>[cos(pi*f),sin(pi*f)-.38,h(sin(pi*f))+move]);
      const cut=y=>base+2*top*y*tilt;
      c.translate(0,-34+gap*22);
      if(n===44){
        loop(arc(()=>top),accent,cool,4);
        for(let j=0;j<=18;j++){
          const x=cos(j*pi/18),y=sin(j*pi/18);
          line([[x,y-.38,top],[x,y-.38,cut(y)]],accent,j%18?2:4,.77);
        }
        loop(arc(cut),accent,cool,4);
      }
      c.save();c.globalAlpha*=1-gap;
      const shift=-.42*gap;
      loop(arc(()=>base,shift),accent,cool,4);
      for(let j=0;j<=20;j++){
        const x=cos(j*pi/20),y=sin(j*pi/20);
        line([[x,y-.38,base+shift],[x,y-.38,cut(y)+shift]],accent,2.4,.78);
      }
      loop(arc(cut,shift),gold,warm,4.6);
      line([[0,.62,base+shift],[0,.62,cut(1)+shift]],ice,5);
      c.restore();
    }else{
      // Steinmetz solid: each horizontal cut is a square of side 2 sqrt(r²-z²).
      const radius=.9,join=E(.01,.29),fold=E(.27,.45),release=n===46?E(.56,.73):0;
      function tube(invert,col){
        const point=(a,x)=>{
          const y=radius*cos(a),z=radius*sin(a)+(invert?1:-1)*.52*(1-join);
          return invert?[y,x,z]:[x,y,z];
        };
        const a=1-(n===45?.95:.56)*fold;
        for(let i=0;i<12;i++)line([point(i*pi/6,-1.91),point(i*pi/6,1.91)],col,2,.52*a);
        for(const x of [-1.91,1.91])loop(arr(44,q=>point(q*tau,x)),col,cool,3,a);
      }
      tube(false,accent);tube(true,'#d6a0ff');
      const slice=z=>{const r=sqrt(radius**2-z*z);return [[-r,-r,z],[-r,r,z],[r,r,z],[r,-r,z]]};
      for(let i=0;i<=26;i++){
        const z=radius*sin(-pi/2+pi*i/26);
        loop(slice(z),n===46?gold:accent,'#6aceff19',2,fold*(1-release*.92)*.78);
      }
      const z=radius*.93*(1-2*E(.25,.7));
      loop(slice(z),gold,warm,5,fold*(1-release));
    }
  });
})();
