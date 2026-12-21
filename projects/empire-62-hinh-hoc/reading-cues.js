// Finishing pass on six shots with short labels or a moving outline.
(() => {
  const root=document.querySelector('#root.focused');
  if(!root)return;
  const id=VG.scene.id;
  if(id==='p04'){
    const plane=root.querySelector('.pf svg');
    // The rotating vertex travels farther than either endpoint of its path.
    const end=(VG.timeOf('hai tam giác')??1.1)+.48;
    VG.addSeek(t=>{
      const turn=ST.inout((t-.26)/(end-.26));
      const amount=Math.sin(Math.PI*turn);
      plane.style.transform='translateY('+(3.9*amount)+'rem) scale('+(1-.24*amount)+')';
      plane.querySelector('.gfill').style.visibility=t<end?'hidden':'visible';
    });
  }
  if(id==='hook'){
    const key=root.querySelector('.lead-answer');
    key.querySelector('small').remove();
    key.style.cssText='top:103rem;font-size:5rem';
    const leave=(VG.timeOf('Học thuộc')??2.8)-.32;
    VG.addSeek(t=>{key.style.opacity=1-ST.inout((t-leave)/.2)});
    // Like the tiles flying into the five groups, this one-second wall is an
    // overview. All equations have dedicated reading shots later in the video.
    root.querySelector('.wall').setAttribute('data-qa-pass','1');
  }
  if(id==='l1')root.querySelector('.cbig .cs').textContent='Đoán trước khi sang mẹ số 4.';
  const notes={
    p18:['D là dây vuông góc với trục.','h là chiều cao.'],
    p27:['B là diện tích đáy, h là chiều cao.'],
    p39:['Khoan lỗ trụ bán kính r qua tâm cầu bán kính R.']
  };
  if(notes[id]){
    root.querySelectorAll('.pnote').forEach((e,i)=>{
      e.textContent=notes[id][i];
      if(!i) e.style.marginTop='2.5rem';
      e.style.animationDelay=(.43+.10*i)+'s';
    });
  }
})();
