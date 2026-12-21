/* Every construction here is expressed in the coordinates of the source illustration. */
(() => {
  if(!window.EMotion)return;
  const {n,native,construction,ghost,mix,sat,ease,pi,tau,sin,cos,sqrt,gold,ice,accent,mint}=EMotion;
  if(n===11)EMotion.one('.pnote').style.marginTop='2.65rem';
  const amber='#ffb02f54',teal='#32d8c34a',pink='#ff829f5e',violet='#b08cff55';
  const between=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
  const length=([x,y],[a,b])=>Math.hypot(x-a,y-b);
  construction(({c,poly,paint,path,oval,dot,arr},t,u,F,k)=>{
    const E=(a,b)=>ease(u,a,b), w=5/k;
    const end=E(.73,.86);
    const arc=(x,y,r,start,to)=>arr(55,s=>[x+r*cos(mix(start,to,s)),y+r*sin(mix(start,to,s))]);
    const stroke=(a,b,q,col=gold)=>{
      if(q<=0)return;
      const p=between(a,b,q);
      path([a,p],col,null,w);dot(p,w*1.5,ice);
    };
    const item=(i,col,fill,q=1)=>paint(new Path2D(F.items[i].d),col,fill,w,q);
    const focus=(q=.34)=>{ghost(mix(q,1,end));c.globalAlpha=1-end};
    if(n===1){
      // The incircle follows the reference to r. Circumradius is shown on the following beat.
      const A=[125,263.4],B=[58.8,366.7],C=[251,366.7];
      const sides=[length(B,C),length(A,C),length(A,B)],sum=sides.reduce((a,b)=>a+b);
      const I=[0,1].map(i=>(A[i]*sides[0]+B[i]*sides[1]+C[i]*sides[2])/sum);
      const r=B[1]-I[1],cx=(C[0]+B[0])/2,cy=(B[1]+A[1])/2+((cx-B[0])**2-(cx-A[0])**2)/(2*(B[1]-A[1]));
      const R=length([cx,cy],A), q=E(.47,.57),start=E(.27,.35), zoom=1-.33*q*(1-end);
      // Fit the circumcircle inside the original stage while keeping its centre registered.
      const dy=(316.5-cy)*q*(1-end)*.75;
      native.style.transform='translateY('+(dy*k/10)+'rem) scale('+zoom+')';
      c.translate(154.75,316.5+dy);c.scale(zoom,zoom);c.translate(-154.75,-316.5);
      const a=E(.1,.26)*(1-start);
      if(a){c.globalAlpha=a;poly([A,B,C],accent,teal,w);stroke(B,C,E(.08,.2));stroke(A,[125,366.7],E(.15,.27))}
      c.globalAlpha=start*(1-q);oval(...I,r,r,gold,amber,w);stroke(I,[I[0],366.7],E(.34,.46));
      c.globalAlpha=ease(q*(1-end),.73,1);oval(cx,cy,R,R,accent,'#5eead410',w);stroke([cx,cy],C,E(.55,.71));
      native.querySelectorAll('text').forEach(v=>v.style.visibility=start*(1-end)>.1?'hidden':'');
    } else if(n===2||n===3){
      const right=n===2, A=right?[733.6,268.1]:[154.9,529.2],B=right?[660.7,365.2]:[86.5,647.6],C=right?[863.2,365.2]:[223.3,647.6],H=[A[0],B[1]];
      focus(.23);
      const foot=H;path([B,C],accent,null,w);
      poly([B,A,foot],accent,teal,w,E(.07,.33));poly([C,A,foot],accent,amber,w,E(.24,.52));
      stroke(A,B,E(.025,.24));stroke(A,C,E(.15,.36));stroke(A,H,E(.29,.6));
      if(right){item(1,ice,null,E(.12,.26));item(3,ice,null,E(.55,.69))}
      else{poly([B,...arc(...B,28,0,-pi/3*E(.08,.44))],gold,amber,w);stroke(B,H,E(.48,.67))}
    } else if(n===4){
      // Keep the original half turn intact, then pair the base with the altitude.
      c.globalAlpha=E(.57,.66)*(1-E(.86,.98));
      stroke([690.9,809.3],[794.3,809.3],E(.57,.76));stroke([729.6,738.2],[729.6,809.3],E(.7,.88),ice);
    } else if(n===5||n===6){
      focus(0);
      const rect=n===5, q=E(.02,.38),dx=rect?24*(1-q):0;
      const x=rect?90.2:705.2,y=rect?740:528.7,b=rect?798.9:642.1,xx=rect?219.5:818.7;
      const a=rect?x:mix(x-8,x,q),r=rect?xx:mix(xx+8,xx,q),top=rect?y:mix(y+40,y,q);
      const A=[a-dx/2,b],B=[a+dx/2,top],C=[r+dx/2,top],D=[r-dx/2,b];
      poly([A,B,C,D],accent,teal,w);
      poly([A,...[B,C]],null,amber,0,E(.46,.72));
      path([[a,b-10],[a+10,b-10],[a+10,b]],ice,null,w,q);stroke(A,C,E(.4,.69));
      if(!rect){stroke(A,D,E(.17,.4));stroke(D,C,E(.32,.5))}
    } else if(n>=7&&n<=10){
      focus(n===10?0:.14);
      const pts=({7:[[68.3,949.6],[154.9,898.8],[241.5,949.6],[154.9,1000.5]],
        8:[[674.7,988.1],[715.2,909.8],[795.6,909.8],[849.2,988.1]],
        9:[[675.4,1176],[724.2,1083.1],[853.2,1130.4],[787.9,1207.5]],
        10:[[75.5,1168.8],[132.5,1108.5],[232.9,1168.8],[132.5,1204.1]]})[n];
      const [A,B,C,D]=pts;
      if(n===10){B[0]+=29*(1-E(.07,.48));D[0]-=29*35.3/60.3*(1-E(.07,.48))}
      poly(pts,accent,teal,w);
      if(n===8){
        const spread=sin(pi*E(.15,.66))*6;
        for(const [i,P] of [[-1,[A,B,C]],[1,[A,C,D]]]){
          c.save();c.translate(i*spread,0);poly(P,i>0?gold:accent,i>0?amber:teal,w);c.restore();
        }
        stroke(B,[B[0],A[1]],E(.46,.69));stroke(A,D,E(.42,.61));stroke(B,C,E(.55,.72));
      } else {
        const [x,y]=n===10?[132.5,1168.8]:n===7?[154.9,949.6]:[760.58,1154.15];
        pts.forEach((a,i)=>poly([a,pts[(i+1)%4],[x,y]],null,i%2?amber:teal,0,E(.18+i*.09,.37+i*.09)));
        stroke(A,C,E(.02,.33));stroke(B,D,E(.2,.53),ice);
        if(n===9&&u>.44)poly([[x,y],...arc(x,y,19,-.251,mix(-.251,1.097,E(.44,.68)))],gold,amber,w);
        else if(n!==9)item(3,ice,null,E(.48,.62));
      }
    } else if(n===11||n===12){
      const circ=n===12,x=circ?154.9:761.9,y=circ?1368.9:281.2,r=circ?64.6:77.55;
      if(circ)c.globalAlpha=E(.51,.59)*(1-E(.87,.96));
      else focus(.36);
      const a=circ?-.644:-pi/2,b=circ?a+tau*E(.52,.88):a+pi/2*(.12+.88*E(.015,.46));
      if(!circ)poly([[x,y],...arc(x,y,r,a,b)],accent,violet,w);
      path(arc(x,y,r,a,circ?b:a+(b-a)*E(.42,.74)),gold,null,w*1.3);
      stroke([x,y],[x+r*cos(b),y+r*sin(b)],1,circ?ice:gold);
    } else if(n===13){
      focus(0);
      const x=154.9,y=272.8,r=40.05*E(.1,.43);
      oval(x,y,80.15,80.15,accent,violet,w);
      oval(x,y,r,r,gold,'#172032',w);
      stroke([85.5,312.8],[224.3,312.8],E(.42,.65));
      stroke([x,y],[x,312.8],E(.54,.69),ice);dot([x,312.8],w*2,ice,E(.59,.68));
    } else if(n===14){
      focus(.23);
      const O=[154.9,536.4],A=[154.9,459.1],B=[232.2,536.4];
      const rim=arc(...O,77.3,-pi/2,0),q=E(.26,.61);
      poly([O,...rim],accent,violet,w,1-q);
      poly(rim,gold,amber,w,E(.16,.35));
      c.translate(-25*q,25*q);poly([O,A,B],ice,teal,w,1-q);
    } else if(n===15||n===21){
      focus(.29);
      const x=761.9,y=n===15?547.5:804.7,off=n===15?68.5:72.9;
      item(0,accent,null);const a=F.items[2].d, halfway=a.indexOf('C',a.indexOf('C')+1);
      if(n===21){
        paint(new Path2D(a.slice(0,halfway)+'Z'),gold,amber,w,E(.03,.3));
        paint(new Path2D('M834.8 731.9'+a.slice(halfway)+'Z'),ice,pink,w,E(.17,.44));
      }else{
        poly(arc(x+off,y,off,pi,pi*1.5),gold,amber,w,E(.01,.23));
        poly(arc(x,y-off,off,pi/2,0),ice,violet,w,E(.18,.38));
      }
      for(let i=1;i<4;i++)item(i+2,accent,n===15?violet:pink,E(.25+i*.1,.43+i*.1));
      stroke([x,y],[x+off,y-off],E(.25,.51));
    } else if(n===16||n===22){
      focus(.25);item(0,accent,n===16?violet:pink);
      const x=n===16?761.9:154.9,y=n===16?1024.1:1024.3;
      poly([[x,y],[x-23.3,y+40.4],[x+23.3,y+40.4]],ice,teal,w,1-E(.34,.53),[4,3]);
      for(let i=1;i<=3;i++)item(i,gold,amber,E(.14*i-.09,.14*i+.16));
      stroke([x-23.3,y+40.4],[x+23.3,y+40.4],E(.24,.56),ice);
    } else if(n===17){
      focus(0);
      const a=52.65+43.7*E(.025,.63),x=761.95,y=1368.95;
      oval(x,y,52.65,52.65,ice,null,w*.65,.6,[4,3]);oval(x,y,a,52.65,accent,violet,w);
      stroke([x,y],[x+a,y],1);stroke([x,y],[x,y-52.65],E(.21,.58),ice);
    } else if(n===18||n===19||n===20){
      focus(.37);
      const at=x=>n===18?[51.5+206.8*x,846.8-492*x*(1-x),846.8]:
        n===19?[75+159.8*x,1390.9-54.3*x,1390.9-54.3*x+239.7*x*(1-x)]:
        [673.7+176.5*x,1370.2-244.5*x*(1-x),1370.2+244.5*x*(1-x)];
      const q=.012+.976*E(.015,.71),ps=arr(70,s=>at(s*q));
      poly([...ps.map(([x,a])=>[x,a]),...ps.reverse().map(([x,a,b])=>[x,b])],accent,pink,w*.55);
      for(let i=1;i<17*q;i++){const [x,a,b]=at(i/17);path([[x,a],[x,b]],ice,null,w*.48,.56)}
      const [x,a,b]=at(q);
      path([[x,a],[x,b]],gold,null,w*1.55);dot([x,a],w*1.5);dot([x,b],w*1.5);
    }
  });
})();
