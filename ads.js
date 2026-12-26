// Device-local counters only. No launch parameters, user identifiers, URLs,
// browsing history or third-party analytics. Not a ledger of billable views.
(() => {
  'use strict';
  const w=globalThis, doc=w.document, config=w.AdConfig;
  const key='astra.rope.localAds.v1';
  const places=['word','daily','interstitial'];
  const transitions=[1,5,10,20];
  const voluntary=p=>p==='word'||p==='daily';
  const number=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  let saved;
  try {saved=JSON.parse(w.localStorage.getItem(key));} catch {}
  const counters={}, steps={};
  for(const p of places){
    const row=counters[p]={};
    for(const name of ['available','clicks','starts','success','cancel','errors','unavailable','grants','continued']){
      row[name]=number(saved?.counters?.[p]?.[name]);
    }
  }
  for(const n of transitions)steps[n]=number(saved?.steps?.[n]);
  // Caps apply across reloads; neither closed nor hidden time adds credit.
  const cap={
    sinceBreak:number(saved?.cap?.sinceBreak),
    rewardLeft:number(saved?.cap?.rewardLeft),
    next:number(saved?.cap?.next),
    gap:number(saved?.cap?.gap)
  };
  const now=()=>w.performance?.now?.()??Date.now();
  let last=now(), session=0, away=false, off=!!doc?.hidden||!!w.Platform?.paused;
  let busy=null, offerSeq=0, checking=false, permit='', owed='', follow='';
  const counted=new Set();
  function accrue(){
    const time=now(), elapsed=Math.max(0,time-last);
    last=time;
    if(off||busy)return;
    session+=elapsed;
    cap.sinceBreak+=elapsed;
    cap.rewardLeft=Math.max(0,cap.rewardLeft-elapsed);
  }
  function save(){
    try {
      w.localStorage.setItem(key,JSON.stringify({counters,steps,
        cap:{...cap,sinceBreak:Math.floor(cap.sinceBreak),rewardLeft:Math.ceil(cap.rewardLeft)}}));
    }catch{} // Volatile if storage is blocked. Start with a full wait on reload.
  }
  function sync(){
    accrue();
    off=!!(away||doc?.hidden||w.Platform?.paused);
    if(off){
      ++offerSeq;
      checking=false;
      save();
    }
  }
  doc?.addEventListener?.('visibilitychange',sync);
  w.addEventListener?.('pagehide',()=>{away=true;sync();});
  w.addEventListener?.('pageshow',()=>{away=false;sync();});
  w.addEventListener?.('platformpause',ev=>{
    accrue();
    off=!!(ev.detail||away||doc?.hidden);
    if(off){++offerSeq; checking=false; save();}
  });
  const ready=()=>!off&&!away&&!doc?.hidden&&!w.Platform?.paused&&w.navigator?.onLine!==false;
  w.addEventListener?.('platformadstart',()=>{
    if(!busy||busy.started)return;
    busy.started=true;
    counters[busy.p].starts++;
    if(busy.p==='interstitial'){
      cap.sinceBreak=0;
      counters.interstitial.available++;
    }
    save();
  });

  // One candidate at a time. Old async availability checks cannot arm a newer
  // button or create a second chance to claim the same confirmed view.
  async function offer(p){
    accrue();
    if(session<Math.max(30,config.launchSeconds)*1000)return false;
    if(!voluntary(p)||busy||owed)return false;
    const id=++offerSeq;
    permit='';
    checking=false;
    if(!ready()||typeof w.Platform?.available!=='function')return false;
    checking=true;
    let found=false, failed=false;
    try {found=(await w.Platform.available())===true;} catch {failed=true;}
    if(id!==offerSeq)return false;
    checking=false;
    if(!ready()||busy||owed)return false;
    if(found)permit=p;
    counters[p][found?'available':failed?'errors':'unavailable']++;
    accrue();save();
    return found;
  }
  async function show(p){
    accrue();
    const task=busy={p,started:false};
    ++offerSeq;checking=false;permit='';
    const row=counters[p];
    let status='error';
    try {
      const response=await (p==='interstitial'?w.Platform.interstitial():w.Platform.reward());
      if(response==='unavailable'&&!task.started)status='unavailable';
      if(task.started&&(response==='success'||response==='cancel'))status=response;
    } catch {} finally {
      accrue();
      busy=null;
      row[status==='error'?'errors':status]++;
      if(task.started){
        follow=p;
        if(voluntary(p))cap.rewardLeft=Math.max(cap.rewardLeft,30000);
      }
      if(voluntary(p)&&status==='success'){
        owed=p;
        cap.rewardLeft=Math.max(300,config?.afterRewardSeconds||0)*1000;
      }
      save();
    }
    return status;
  }
  async function reward(p){
    if(!voluntary(p)||permit!==p||busy||checking||owed)return false;
    permit='';
    counters[p].clicks++;
    if(!ready()||typeof w.Platform?.reward!=='function'){
      counters[p].unavailable++; save(); return false;
    }
    return (await show(p))==='success';
  }
  function grant(p){
    if(!voluntary(p)||owed!==p)return false;
    owed='';
    counters[p].grants++;
    save();
    return true;
  }
  function continued(){
    if(!follow||busy||!ready())return;
    counters[follow].continued++;
    follow='';
    accrue();save();
  }
  function transition(n){
    if(!transitions.includes(n)||counted.has(n))return;
    counted.add(n);
    steps[n]++;
    accrue();save();
  }

  function due(n){
    accrue();
    return !!(config?.interstitial&&Number.isInteger(n)&&n>=Math.max(4,config.firstLevel,cap.next)
      && n<(w.Puzzles?.levels?.length||50)&&!busy&&!checking&&!owed&&ready()
      && typeof w.Platform?.interstitial==='function'
      && session>=Math.max(30,config.launchSeconds)*1000
      && cap.sinceBreak>=Math.max(180,config.minActiveSeconds)*1000
      && cap.rewardLeft<=0);
  }
  async function interstitial(n){
    if(!due(n))return 'unavailable';
    // Missed timing gates never queue ads. Take the actual boundary as the
    // baseline, including empty probes, so we don't ask on every next button.
    const gaps=config.levelGaps;
    cap.next=n+Math.max(3,gaps[cap.gap%gaps.length]||4);
    cap.gap=(cap.gap+1)%gaps.length;
    save();
    return show('interstitial');
  }
  function report(){
    const transitionsOut={};
    for(const n of transitions)transitionsOut[n+'->'+(n+1)]=steps[n];
    return JSON.stringify({scope:'local-device',placements:counters,transitions:transitionsOut},null,2);
  }
  w.Ads=Object.freeze({offer,reward,grant,continued,transition,due,interstitial,export:report});
})();
