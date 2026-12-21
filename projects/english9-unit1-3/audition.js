/* Existing film, synchronized to the one approved OpenAI audition. */
(() => {
  'use strict';
  const model=window.EnglishFilm, config=window.AUDITION;
  window.__vgReady=false;
  function seek(seconds){
    const t=Math.max(0,Math.min(config.duration-.001,seconds));
    if(t<config.sceneBoundary)model.frame(0,t,config.sceneBoundary);
    else model.frame(1,t-config.sceneBoundary,config.duration-config.sceneBoundary);
    return {time:t,scene:t<config.sceneBoundary?'hook':'wh-what'};
  }
  window.__seek=seek;
  model.ready.then(()=>{
    seek(0);window.__vgReady=true;
    const audio=document.getElementById('audio');if(!audio)return;
    const film=document.getElementById('film'),screen=document.getElementById('screen');
    const button=document.getElementById('play'),range=document.getElementById('seek');
    const clock=document.getElementById('clock'),message=document.getElementById('message');
    const fmt=n=>`${Math.floor(n/60).toString().padStart(2,'0')}:${Math.floor(n%60).toString().padStart(2,'0')}`;
    const resize=()=>film.style.transform=`scale(${screen.clientWidth/1080})`;
    new ResizeObserver(resize).observe(screen);resize();range.max=config.duration;
    const draw=()=>{seek(audio.currentTime);range.value=audio.currentTime;clock.textContent=`${fmt(audio.currentTime)} / ${fmt(config.duration)}`;};
    button.addEventListener('click',async()=>{
      if(!audio.paused){audio.pause();return;}
      if(audio.ended||audio.currentTime>=config.duration-.05)audio.currentTime=0;
      try{await audio.play();message.textContent='';}catch(e){message.textContent='Chưa phát được âm thanh. Hãy nhấn Phát lại.';}
    });
    document.getElementById('restart').addEventListener('click',()=>{audio.currentTime=0;draw();});
    range.addEventListener('input',()=>{audio.currentTime=Number(range.value);draw();});
    audio.addEventListener('play',()=>button.textContent='Tạm dừng');
    audio.addEventListener('pause',()=>button.textContent='Phát');
    audio.addEventListener('ended',()=>{button.textContent='Phát lại';draw();});
    audio.addEventListener('error',()=>message.textContent='Không tải được âm thanh. Giữ audio.wav cùng thư mục với index.html.');
    const tick=()=>{if(!audio.paused)draw();requestAnimationFrame(tick);};draw();requestAnimationFrame(tick);
  });
})();
