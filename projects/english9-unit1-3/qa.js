document.getElementById('run').addEventListener('click', async () => {
  const frame=document.getElementById('target'),state=document.getElementById('state'),report=document.getElementById('report');
  const all=[],unique=new Map(),determinism=[];let checked=0;
  document.getElementById('run').disabled=true;
  try {
    await new Promise(resolve=>{frame.onload=resolve;frame.src='preview.html?qa=1';});
    const app=frame.contentWindow.EnglishFilm;await app.ready;
    for(const width of [320,360,736]){
      frame.style.width=width+'px';
      await new Promise(r=>setTimeout(r,60));
      for(const s of app.data.scenes){
        const times=new Set([0,.05,.15,.25,.4,.6,.8,1,1.3,1.6,1.9,2.2,2.5,2.8,3.1,3.4,3.7,4,4.3,4.6,4.9,s.duration-.2,s.duration-.05]);
        for(let t=5;t<s.duration;t+=.5)times.add(t);
        for(const t of [...times].sort((a,b)=>a-b)){
          app.seek(s.start+t);const result=app.audit();checked++;
          for(const issue of result.issues){const entry={width,scene:s.id,time:t,...issue};all.push(entry);const key=JSON.stringify([s.id,issue.type,issue.text,issue.a,issue.b]);if(!unique.has(key))unique.set(key,entry);}
        }
        const testTime=s.start+s.duration*.7;
        app.seek(testTime);const before=frame.contentDocument.getElementById('film').innerHTML;
        app.seek(0);app.seek(testTime);const after=frame.contentDocument.getElementById('film').innerHTML;
        if(before!==after)determinism.push({width,scene:s.id});
        state.textContent=`Đang kiểm tra: ${width}px · ${s.id} · ${checked} khung`;
        report.textContent=JSON.stringify({status:'RUNNING',checked,width,uniqueIssues:[...unique.values()]},null,2);
        await new Promise(r=>setTimeout(r,0));
      }
    }
    const fontsReady=[400,600,700,800,900].every(w=>frame.contentDocument.fonts.check(`${w} 32px EnglishReview`));
    const result={status:all.length||determinism.length||!fontsReady?'FAIL':'PASS',checked,widths:[320,360,736],issueCount:all.length,uniqueIssues:[...unique.values()],seekDeterminismFailures:determinism,fontsReady,paidApiRequests:0};
    report.textContent=JSON.stringify(result,null,2);state.textContent=`${result.status} · ${checked} khung · ${unique.size} lỗi riêng biệt`;
  }catch(error){state.textContent='ERROR';report.textContent=error.stack;}
  document.getElementById('run').disabled=false;
});
