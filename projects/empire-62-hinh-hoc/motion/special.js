/* The four atlas cells keep their native equations. Only their model viewports move. */
(() => {
  if(!window.EMotion)return;
  const {n,all,construction,layer,ghost,camera,mix,sqrt,cos,sin,pi,ease,at,gold,accent,ice}=EMotion;
  if(n<59){
    construction(({c,path,poly,oval,dot,paint},t,u,F,k)=>{
      const E=(a,b)=>ease(u,a,b),w=4.7/k,end=E(.67,.82);
      c.globalAlpha=1-end;
      ghost(end*.64+.36);
      if(n===57){
        const A=[149.2,1079], B=[[69.3,1177.6],[162.9,1213.1],[236.4,1170.3]];
        const P=B.map((b,i)=>b.map((x,j)=>mix(A[j],x,mix(1,[.5,.48,.6][i],E(i*.09,.46+i*.09)))));
        poly(B,accent,'#f8eacc22',w);
        B.forEach((b,i)=>{
          path([A,b],accent,null,w*.82);
          poly([A,P[i],P[(i+1)%3]],gold,'#ffb74939',w*.8);
        });
        poly(P,ice,'#ffb74952',w);P.forEach(p=>dot(p,w*1.6));
      }else{
        const x=757.75,y=344.25,r=33.55*E(.015,.46),a=-pi*.5*(1-E(.3,.68));
        paint(new Path2D(F.items[6].d),accent,null,w,1);
        const g=c.createRadialGradient(x-.32*r,y-.45*r,0,x,y,r+.01);
        g.addColorStop(0,'#fff2b1');g.addColorStop(.32,'#ebb246');g.addColorStop(1,'#8c491944');
        oval(x,y,r,r,gold,g,w);
        oval(x,y,r,r*.24,ice,null,w*.55,.77);
        const b=[x+r*cos(a),y+r*sin(a)];path([[x,y],b],ice,null,w);dot(b,w*1.35);
      }
    });
    return;
  }
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const norm=a=>a.map(x=>x/Math.hypot(...a));
  const avg=points=>[0,1,2].map(i=>points.reduce((sum,p)=>sum+p[i],0)/points.length);
  // Enumerate each supporting plane once, including the non-triangular faces.
  function mesh(type){
    const phi=(1+sqrt(5))/2,vs=[],sign=[-1,1];
    const cyclic=([a,b,c])=>vs.push([a,b,c],[b,c,a],[c,a,b]);
    for(const a of sign){
      if(type===3)cyclic([2*a,0,0]);
      for(const b of sign){
        if(type===0)cyclic([0,a/phi,b*phi]);
        if(type===1)cyclic([0,a,phi*b]);
        if(type===2){cyclic([0,a,2*b]);cyclic([0,2*b,a])}
        if(type===3||type===0)for(const z of sign)vs.push([a,b,z]);
      }
    }
    const rad=Math.max(...vs.map(p=>Math.hypot(...p))),faces=new Map();
    for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++)for(let k=j+1;k<vs.length;k++){
      let v=cross(sub(vs[j],vs[i]),sub(vs[k],vs[i]));
      if(Math.hypot(...v)<1e-5)continue;
      v=norm(v);if(dot(v,vs[i])<0)v=v.map(x=>-x);
      const ds=vs.map(p=>dot(v,sub(p,vs[i])));
      if(ds.some(d=>d>1e-5))continue;
      const indices=ds.flatMap((v,i)=>Math.abs(v)<1e-5?[i]:[]),key=indices.join(',');
      if(faces.has(key))continue;
      const points=indices.map(i=>vs[i]),center=avg(points),X=norm(sub(points[0],center)),Y=cross(v,X);
      const angle=p=>Math.atan2(dot(sub(p,center),Y),dot(sub(p,center),X));
      faces.set(key,points.sort((a,b)=>angle(a)-angle(b)));
    }
    if(faces.size!==[12,20,14,12][type])throw Error('Unexpected polyhedron face count');
    return {rad,faces:[...faces.values()]};
  }
  const times=['mười hai mặt đều','hai mươi mặt','bát diện','mười hai mặt hình'].map((s,i)=>at(s,[.98,1.9,2.93,3.86][i]));
  all('.g4f').forEach((cell,i)=>{
    const {rad,faces}=mesh(i);
    cell.style.position='relative';
    cell.querySelector('svg').style.visibility='hidden';
    const {frame,poly}=layer(cell,324,296);
    frame(t=>{
      const a=times[i],b=times[i+1]??at('Chỉ cần tra',5.2),hot=ease(t,a-.14,a+.05)-ease(t,b-.07,b+.2);
      const eye=camera(162,148,(120+13*hot)/rad,.44+i*.62+1.18*ease(t,a-.19,b+.21)+.32*ease(t,.05,6.03),.32+.23*sin(.8*t+i));
      const sorted=faces.map(f=>f.map(eye)).sort((a,b)=>avg(a)[2]-avg(b)[2]);
      for(const face of sorted){
        const v=norm(cross(sub(face[1],face[0]),sub(face[2],face[0])));
        const shade=.5+.5*dot(v,[-.44,-.75,.46]);
        const fill='hsl('+(38+4*hot)+' '+(25+44*hot)+'% '+(12+shade*(26+16*hot))+'%)';
        poly(face,hot>.2?'#fff3be':'#ffe1a6',fill,2.75);
      }
    });
  });
})();
