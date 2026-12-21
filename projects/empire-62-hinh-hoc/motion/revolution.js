/* Equation-driven wireframes. The contour, parallels and highlighted generating line
   are projected together. The last beat returns to the printed diagram. */
(() => {
  if(!window.EMotion)return;
  const {n,plate,layer,ghost,camera,ease,mix,sqrt,sin,cos,pi,tau,accent,ice,gold,cyan}=EMotion;
  const {c,frame,path,poly,dot,arr}=layer(plate);
  const amber='#ffaf3466',green='#aae95628';
  frame((t,u)=>{
    const E=(a,b)=>ease(u,a,b),end=E(.72,.84),turn=E(.015,.7);
    ghost(end);c.globalAlpha=1-end;
    if(n===50){
      const eye=camera(420,240,179,.05+.44*turn,.36+.22*turn);
      const point=(a,b)=>eye([(1+.39*cos(b))*cos(a),(1+.39*cos(b))*sin(a),.39*sin(b)]);
      const limit=tau*(.028+.972*turn);
      path(arr(100,q=>eye([cos(q*tau),sin(q*tau),0])),ice,null,2,.65,[8,9]);
      for(let i=0;i<18;i++)path(arr(90,q=>point(q*limit,i*tau/18)),accent,null,2.1,.68);
      for(let j=0;j<=44*limit/tau;j++)poly(arr(36,v=>point(j*tau/44,v*tau)),accent,green,1.45,.56);
      poly(arr(56,v=>point(limit,v*tau)),gold,amber,4.8);
      const ctr=eye([cos(limit),sin(limit),0]);
      path([eye([0,0,0]),ctr,point(limit,pi/2)],ice,null,3.8);dot(ctr.slice(0,2));
    }else if(n===51||n===52){
      const eye=camera(420,240,n===51?148:133,.35+.72*turn,.38+.1*turn);
      const loop=(pts,l,f,w,a)=>poly(pts.map(eye),l,f,w,a);
      const stroke=(pts,l,w,a)=>path(pts.map(eye),l,null,w,a);
      const focus=E(.15,.42);
      const ring=(r,z,x=0)=>arr(72,q=>[x+r*cos(tau*q),r*sin(tau*q),z]);
      if(n===51){
        for(let j=1;j<13;j++){
          const a=pi*j/13;
          loop(ring(sin(a),cos(a)),accent,null,2,.61-.31*focus);
          stroke(arr(48,q=>[sin(pi*q)*cos(a*2),sin(pi*q)*sin(a*2),cos(pi*q)]),accent,1.7,.5);
        }
        const x=1.37-.87*E(.01,.31);
        for(const z of [-1.12,1.12])loop(ring(.5,z,x),cyan,'#50d5ff24',3,.95);
        for(let i=0;i<12;i++){
          const a=i*pi/6;
          stroke([[-1.12],[1.12]].map(([z])=>[x+.5*cos(a),.5*sin(a),z]),cyan,2,.55);
        }
        // Sphere and offset cylinder meet on the two branches z = ±sin(a/2).
        const arc=tau*E(.29,.7);
        for(const sign of [1,-1]){
          const points=arr(86,v=>[.5+.5*cos(arc*v),.5*sin(arc*v),sign*sin(arc*v/2)]);
          stroke(points,gold,4.8,focus);dot(eye(points.at(-1)).slice(0,2),6,ice,focus);
        }
      }else{
        // At each z take the intersection of a disk and the square from the other two cylinders.
        const cyl=(i,a,z)=>{const x=cos(a),y=sin(a);return [[z,x,y],[x,z,y],[x,y,z]][i]};
        for(let k=0;k<3;k++){
          const col=[cyan,'#dfaeff',accent][k],alpha=E(-.1+.09*k,.08+.09*k)*(1-.96*focus);
          for(let j=0;j<10;j++)stroke([-1.41,1.41].map(z=>cyl(k,j*tau/10,z)),col,2,.65*alpha);
          for(const z of [-1.41,1.41])loop(arr(48,q=>cyl(k,q*tau,z)),col,null,3.5,alpha);
        }
        const section=z=>arr(96,q=>{
          const x=cos(tau*q),y=sin(tau*q);
          const d=Math.min(1,sqrt(1-z*z)/Math.max(Math.abs(x),Math.abs(y)));
          return [x*d,y*d,z];
        });
        for(let i=0;i<=30;i++)loop(section(sin(pi*(i/30-.5))),accent,green,1.8,.75*focus);
        // The central cut is a disk, intermediate cuts have clipped corners.
        // Above |z| = r / sqrt(2) the square fits inside that disk.
        const z=.92*(1-E(.25,.42))-.84*E(.50,.66);
        loop(section(z),gold,amber,4.5,focus);
      }
    }else{
      // Meridians in screen units. Use the actual polar cardioid, astroid, piriform and cycloid.
      const curve=f=>{
        const a=f*pi;
        if(n===49)return [277*(2*f-1),164*4*f*(1-f)];
        if(n===53){const r=150*(1-cos(a));return [r*cos(a)+140,r*sin(a)]}
        if(n===54)return [201*cos(a)**3,201*sin(a)**3];
        if(n===55)return [467*(f-.5),493*sqrt(f**3*(1-f))];
        return [88*(tau*f-sin(tau*f)-pi),88*(1-cos(tau*f))];
      };
      const yaw=.37*E(.025,.44),tilt=.09*turn,eye=camera(420,240,1,yaw,tilt);
      const point=(v,a)=>{const [x,r]=curve(v);return eye([x,r*sin(a),r*cos(a)])};
      const sweep=tau*(.02+.98*turn);
      path([eye([-356,0,0]),eye([356,0,0])],ice,null,2.4,.63,[11,8]);
      path(arr(110,q=>point(q,0)),accent,null,4.2);
      for(let j=1;j<=23*turn;j++)path(arr(75,q=>point(q,j*tau/23)),accent,null,1.65,.54);
      for(let j=1;j<21;j++)path(arr(50,q=>point(j/21,q*sweep)),accent,null,1.7,.71);
      path(arr(96,q=>point(q,sweep)),gold,null,5);
      const q=.12+.76*turn;
      if(n===56||n===49||n===55)poly(arr(64,s=>point(q,s*tau)),gold,amber,3.4,E(.16,.49));
      if(n===53){
        // x = 3a/16 intersects both positive branches of the cardioid.
        // Show the two rims of the washer and its circular end view.
        const X=140+150*3/16, outer=150*3*sqrt(15)/16, inner=150*sqrt(7)/16;
        const fade=E(.21,.37);
        for(const rad of [outer,inner]){
          poly(arr(68,v=>eye([X,rad*sin(tau*v),rad*cos(tau*v)])),gold,null,4,fade);
        }
        c.save();
        c.globalAlpha=fade*(1-ease(t,2.35,2.71));
        const a=712,b=108,R=62,r=R*inner/outer;
        path([[594,184],[a-R-6,b+24]],ice,null,2,.72,[5,7]);
        c.beginPath();c.arc(a,b,R,0,tau);c.moveTo(a+r,b);c.arc(a,b,r,0,tau,true);
        c.fillStyle=amber;c.fill('evenodd');c.strokeStyle=gold;c.lineWidth=4;c.stroke();
        c.restore();
      }
      dot(point(q,sweep).slice(0,2),7);
    }
  });
})();
