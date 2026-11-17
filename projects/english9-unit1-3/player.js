(() => {
  'use strict';
  const $=id=>document.getElementById(id),film=$('film'),model=window.EnglishFilm;
  const params=new URLSearchParams(location.search),render=params.has('render');
  if(render)document.body.classList.add('render-mode');
  let t=0,playing=false,last=0,activeScene='';
  const fmt=x=>`${Math.floor(x/60).toString().padStart(2,'0')}:${Math.floor(x%60).toString().padStart(2,'0')}`;
  const limit=()=>$('mode').value==='preview'?model.data.previewDuration:model.duration;
  function resize(){film.style.transform=`scale(${render?1:$('screen').clientWidth/1080})`;}
  new ResizeObserver(resize).observe($('screen'));resize();
  function draw(){
    const result=model.seek(t>=limit()?limit()-.3:t),s=model.data.scenes[result.index];
    $('seek').value=t;$('clock').textContent=`${fmt(t)} / ${fmt(limit())}`;
    if(activeScene!==s.id){activeScene=s.id;$('status').textContent=`Cảnh ${result.index+1}/28 · ${s.title.replaceAll('\n',' ')}`;$('narration').textContent=s.narration;}
  }
  function setPlaying(value){playing=value;last=0;$('play').textContent=playing?'Tạm dừng':'Phát';}
  $('play').addEventListener('click',()=>{if(t>=limit()-.02)t=0;setPlaying(!playing);draw();});
  $('restart').addEventListener('click',()=>{t=0;draw();});
  $('seek').addEventListener('input',()=>{t=+$('seek').value;last=0;draw();});
  $('mode').addEventListener('change',()=>{$('seek').max=limit();t=Math.min(t,limit()-.001);draw();});
  $('safe').addEventListener('change',()=>film.classList.toggle('safe-visible',$('safe').checked));
  model.data.chapters.forEach((name,j)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span>0${j+1}</span>${name}`;b.addEventListener('click',()=>{$('mode').value='full';$('seek').max=model.duration;t=model.data.scenes.find(s=>s.chapter===j+1).start;last=0;draw();});$('chapters').append(b);});
  function tick(now){if(playing){if(last)t+=(now-last)/1000;last=now;if(t>=limit()){t=limit();setPlaying(false);}draw();}requestAnimationFrame(tick);}
  model.ready.then(()=>{t=Math.min(Number(params.get('time'))||0,model.duration-.001);if(t>=model.data.previewDuration){$('mode').value='full';$('seek').max=model.duration;}draw();if(!render)requestAnimationFrame(tick);});
})();
