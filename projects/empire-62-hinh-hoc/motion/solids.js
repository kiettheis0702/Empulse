/* Parallel sections in the original axonometric projections. */
(() => {
  if(!window.EMotion)return;
  const {n,native,construction,ghost,mix,ease,pi,sin,cos,sqrt,gold,ice,accent,at}=EMotion;
  const blue='#3cbcff37',amber='#ffac3059';
  const lerp=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
  const sections={
    23:[[[59.6,338.6],[103.3,304.7],[249.4,304.7],[205.7,338.6]],[[81.4,262.7],[117.7,234.5],[213.8,234.5],[177.5,262.7]]],
    24:[[[88.9,279.6],[230.5,279.6],[156.5,324.6]],[[70.4,198.3],[212,198.3],[138,243.3]]],
    25:[[[679.8,313.4],[703.2,273.9],[828.8,273.9],[805.4,313.4]],[[679.8,236.1],[703.2,196.6],[828.8,196.6],[805.4,236.1]]],
    26:[[[91.9,528.3],[112.1,492],[204.1,492],[183.9,528.3]],[[91.9,436.3],[112.1,399.9],[204.1,399.9],[183.9,436.3]]],
    28:[[[688.7,495.9],[835.2,500.5],[750.6,542.9]],Array(3).fill([758.2,400.7])],
    30:[[[649.8,1173.3],[724.6,1139.7],[874.1,1186.4],[799.3,1220]],[[705.9,1092.9],[743.3,1076.1],[818,1099.5],[780.6,1116.3]]],
    31:[[[659.1,329.4],[714.2,294.5],[864.8,294.5],[809.7,329.4]],[[721.5,230.6],[721.5,230.6],[820.2,230.6],[820.2,230.6]]]
  };
  construction(({c,poly,path,paint,oval,dot,arr},t,u,F,k)=>{
    const E=(a,b)=>ease(u,a,b),end=E(.7,.84),w=4.9/k;
    const ray=(A,B,q,col=gold)=>{
      if(q<=0)return;const P=lerp(A,B,q);
      path([A,P],col,null,w*1.18);dot(P,w*1.45);
    };
    if(n===27){
      const q=ease(t,at('một phần tư',2.5)+.14,at('một phần tư',2.5)+.87);
      c.globalAlpha=sin(pi*q);
      const v=[761.5,831.9];
      for(const p of [[661.6,927.2],[788.7,967.3],[861.4,937.2]])ray(v,p,.5*q,ice);
      return;
    }
    if(n===36){
      const q=ease(t,at('h bằng',2.8)-.14,at('h bằng',2.8)+.96);
      c.globalAlpha=E(.38,.53)*(1-E(.82,.93));
      ray([154.9,462.5],[154.9,617.2],q,ice);
      return;
    }
    ghost(end);c.globalAlpha=1-end;
    if(sections[n]){
      const [B,T]=sections[n],slab=q=>B.map((p,i)=>lerp(p,T[i],q));
      const split=n===23||n===30, h=split?1:.025+.975*E(.015,.52);
      const U=slab(h);
      poly(B,accent,blue,w);
      for(let i=0;i<B.length;i++){
        const j=(i+1)%B.length;
        poly([B[i],B[j],U[j],U[i]],accent,i%2?'#3983dc25':blue,w*.7);
      }
      poly(U,accent,blue,w);
      if(split){
        const q=n===23?E(.02,.39)-.5*E(.4,.68):.5*E(.01,.35);
        poly(slab(q),gold,amber,w*1.35);
        if(n===30){
          const h=E(.4,.56)*(1-E(.58,.71));
          poly(B,ice,amber,w,h);poly(T,ice,amber,w,E(.53,.67));
        }
      }else if(n===25||n===26){
        poly([B[0],B[2],U[2]],gold,amber,w,E(.41,.57));
        ray(B[0],U[2],E(.45,.7));
      }else if(n===31){
        ray(B[0],B[3],E(.02,.3));ray(U[0],U[3],E(.43,.65));ray(U[0],[721.5,312],E(.52,.71),ice);
      }else if(n===28){
        poly([B[0],B[2],U[0]],gold,amber,w,E(.24,.55));ray(B[1],U[1],E(.43,.67));
      }else poly(U,gold,amber,w);
    }else if(n===29){
      const gap=12*(1-E(.05,.56)),shrink=1-gap/55;
      c.translate(154.9,687.9);c.scale(shrink,shrink);c.translate(-154.9,-687.9);
      for(const side of [-1,1]){
        c.save();c.translate(side*3*gap/10,side*gap);
        const A=side<0?[134.4,621.6]:[175.3,754.1],ring=[[81.7,704.5],[159,654.3],[228.1,671.2],[150.8,721.4]];
        ring.forEach((v,i)=>poly([A,v,ring[(i+1)%4]],i<2?accent:side===1?gold:accent,i>=2?(side===1?amber:blue):null,w,i<2?.38:1));
        c.restore();
      }
    }else if(n>=32&&n<=35){
      const [x,y,r,b,top,rt,bt]=({32:[761.95,1112.1,77.55,26.35,1001.9,77.55,26.35],
        33:[154.9,1112,89.45,25.05,976.9,0,0],34:[761.95,1398.7,95.25,27.65,1284.7,49.55,15.85],
        35:[154.9,859.2,99.3,28.8,752.6,0,0]})[n];
      const a=n===35?mix(58,r,E(.015,.55)):r,h=n===35?1:E(.015,n===34?.28:.57);
      const ring=(q,l,fill,width,alpha=1)=>oval(x,mix(y,top,q),mix(a,rt,q),mix(b,bt,q),l,fill,width,alpha);
      ring(0,accent,blue,w);
      for(let i=0;i<20;i++){
        const z=i*pi/10;
        path([[x+a*cos(z),y+b*sin(z)],[x+mix(a,rt,h)*cos(z),mix(y,top,h)+mix(b,bt,h)*sin(z)]],accent,null,i%10?w*.48:w,i%10?(.16+.22*E(.15,.56)):1);
      }
      ring(h,accent,blue,w);
      if(n===34){
        const q=Math.min(h,1-E(.26,.45)+E(.46,.71));
        ring(q,gold,amber,w);
        ray([x,y],[x+r,y],E(.29,.43));ray([x,top],[x+rt,top],E(.49,.65),ice);
      }else{
        ring(n===35?0:h,gold,amber,w);ray([x,y],[x+a,y],E(.31,.58));
        ray([x,y],n===35?[x,y+b]:[x,top],E(.48,.68),ice);
      }
    }else if(n===37||n===38){
      const cap=n===37,[x,y,r]=cap?[761.95,539.8,78.45]:[154.85,793.25,74.55];
      const top=-(r-1)+E(.015,.44)*(r-1-(cap?39.2:41.95)),bottom=cap?null:r-1-E(.21,.59)*(r-1-27.95);
      const rad=z=>sqrt(Math.max(0,r*r-z*z));
      oval(x,y,r,r,accent,blue,w);
      c.save();c.beginPath();c.rect(x-r,y+(cap?-r:top),2*r,cap?r+top:bottom-top);c.clip();
      oval(x,y,r,r,gold,'#f9b14175',w);c.restore();
      for(const z of (cap?[top]:[top,bottom]))oval(x,y+z,rad(z),rad(z)*.215,gold,amber,w);
      ray([x,y+top],[x,y+(cap?-r:bottom)],E(.43,.68),ice);
    }else if(n===39){
      // Two bores. Outer radius follows R² = r² + (h/2)² for a constant-height ring.
      const y=805.1,b=54.6,x=761.95,r=2+56*E(.025,.32)-17*E(.39,.68),R=Math.hypot(b,r);
      const edge=arr(54,v=>[sqrt(R*R-(b*(2*v-1))**2),b*(2*v-1)]);
      for(const sign of [-1,1])poly(edge.map(([a,z])=>[x+sign*a,y+z]),accent,blue,w);
      for(const z of [-b,b])oval(x,y+z,r,.25*r,gold,amber,w);
      path([[847.2,y-b],[847.2,y+b]],ice,null,w);
      for(const z of [-b,b])path([[x+r,y+z],[852,y+z]],ice,null,w*.6,.7,[3,2]);
    }else if(n===40){
      const a=64+48*E(.01,.45),b=64+4*E(.31,.62);
      c.translate(154.9,556.2);c.rotate(.194*E(.14,.61));
      oval(0,0,a,b,accent,blue,w);oval(0,0,a,b*.29,accent,blue,w);
      oval(0,0,a*.24,b,ice,null,w*.7);ray([0,0],[-a,0],E(.04,.42));ray([0,0],[0,-b],E(.28,.55));ray([0,0],[a*.23,-b*.24],E(.43,.66),ice);
    }
  });
})();
