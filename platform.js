// Both VK Games sites support VK Bridge. Only a legacy OK launch needs FAPI.
(() => {
  'use strict';
  const w = globalThis, doc = w.document, book = w.Book, vk = w.vkBridge;
  const target = doc?.currentScript?.dataset.host;
  const q = new URLSearchParams(w.location?.search || '');
  const id = v => /^[1-9]\d{0,19}$/.test(String(v)) ? String(v) : '';
  const app = id(q.get('vk_app_id')), user = id(q.get('vk_user_id')), okUser = id(q.get('vk_ok_user_id'));
  const site = okUser || q.get('vk_platform')?.endsWith('_ok') ? 'ok' : 'vk';
  const legacy = target === 'ok' && !app && q.has('api_server') && q.has('apiconnection');
  const account = app && user ? [site,app,okUser || user].join('-')
    : legacy ? 'ok-legacy-' + (id(q.get('logged_user_id')) || id(q.get('user_stat_id')) || 'guest') : '';
  if (account) book?.useAccount(account);
  const localKey = book?.key;
  const emit = (name, detail) => w.dispatchEvent?.(new CustomEvent(name, {detail}));
  let start, provider='local', hidden=false, showing=false, paused=false, readyUntil=0, probe;
  let nextCheck=0, okPending, adDisabled=false, ok, checkingBreak=false;
  function pause() {
    const next = !!(hidden || showing || doc?.hidden);
    if (paused !== next) emit('platformpause', paused=next);
  }
  doc?.addEventListener('visibilitychange',pause);
  w.addEventListener?.('pagehide',()=>{hidden=true;pause();});
  w.addEventListener?.('pageshow',()=>{hidden=false;pause();});
  function lifecycle({detail}) {
    if (detail?.type==='VKWebAppViewHide') hidden=true;
    if (detail?.type==='VKWebAppViewRestore') hidden=false;
    pause();
  }
  function limit(task, delay, onTimeout) {
    let timer;
    const timeout = new Promise((_,reject)=>{
      timer=setTimeout(()=>{onTimeout?.(); reject(Error('SDK timeout'));},delay);
    });
    return Promise.race([task,timeout]).finally(()=>clearTimeout(timer));
  }
  const GET='VKWebAppStorageGet', SET='VKWebAppStorageSet';
  const CHECK='VKWebAppCheckNativeAds', SHOW='VKWebAppShowNativeAds';
  async function supports(name) {
    try {
      const fn = vk.supportsAsync || vk.supports;
      return typeof fn==='function' && await fn.call(vk,name)===true;
    } catch {return false;}
  }
  async function connectLegacy() {
    if (!w.FAPI) await new Promise((resolve,reject)=>{
      const s=doc.createElement('script');
      s.src='https://api.ok.ru/js/fapi5.js';
      s.referrerPolicy='no-referrer';
      s.onload=resolve; s.onerror=reject; doc.head.append(s);
    });
    ok=w.FAPI;
    const p=ok.Util.getRequestParameters();
    await new Promise((resolve,reject)=>ok.init(p.api_server,p.apiconnection,resolve,reject));
    const previous=w.API_callback;
    w.API_callback=function(method,result,data) {
      if (okPending?.method===method && (result==='error' ||
          ['ready','ad_prepared','complete','ad_shown','skip'].includes(data))) {
        const {finish}=okPending;
        okPending=null;
        const success=method==='loadAd'?['ready','ad_prepared']:['complete','ad_shown'];
        finish(result==='ok' && success.includes(data) ? 'success' : data==='skip' ? 'cancel' : 'error');
      }
      if (typeof previous==='function') previous.apply(this,arguments);
    };
    return 'fapi';
  }
  async function connect() {
    if (legacy) return connectLegacy();
    if (!vk?.send || (target && !app)) return 'local';
    vk.subscribe?.(lifecycle);
    return (await vk.send('VKWebAppInit',{}))?.result===true ? site : 'local';
  }

  // Local storage is authoritative during play. Only import at boot, never
  // replace a live turn in response to a delayed cloud message.
  const key='rope_v3_'+site;
  const sameAccount=()=>account && book && book.key===localKey && (provider==='vk'||provider==='ok');
  async function identity() {
    if (!sameAccount()) return false;
    const who=await vk.send('VKWebAppGetLaunchParams',{});
    return sameAccount() && app===id(who.vk_app_id) && user===id(who.vk_user_id) &&
      okUser===id(who.vk_ok_user_id);
  }
  async function read(keys) {
    const response=await vk.send(GET,{keys});
    if (!sameAccount() || !Array.isArray(response?.keys)) throw Error('Storage unavailable');
    return keys.map(k=>{
      const value=response.keys.find(pair=>pair.key===k)?.value;
      if (typeof value!=='string') throw Error('Incomplete storage response');
      return value;
    });
  }
  async function write(key,value) {
    if (!sameAccount() || value.length>2100) throw Error('Storage refused');
    if ((await vk.send(SET,{key,value}))?.result!==true) throw Error('Storage failed');
  }
  const part=(slot,i)=>key+'_'+slot+'_'+i;
  async function download() {
    if (!sameAccount() || !await supports(GET) || !await supports(SET) ||
        !await supports('VKWebAppGetLaunchParams') || !await identity()) return null;
    const [head]=await read([key]);
    if (head==='') return {head,slot:1,data:null};
    const {slot,count,stamp}=JSON.parse(head);
    if (![0,1].includes(slot) || !Number.isInteger(count) || count<1 || count>16 ||
        typeof stamp!=='string' || stamp.length>48) return null;
    const values=await read(Array.from({length:count},(_,i)=>part(slot,i)));
    if (!values.every(x=>x.startsWith(stamp+':'))) return null;
    const bytes=Uint8Array.from(atob(values.map(x=>x.slice(stamp.length+1)).join('')), c=>c.charCodeAt(0));
    const data=JSON.parse(new TextDecoder().decode(bytes));
    if (data?.version!==3 || !Number.isSafeInteger(data.rev) || !Number.isSafeInteger(data.updatedAt)) return null;
    return {head,slot,data};
  }
  function ahead(a,b) {
    return !b || (a.rev>=b.rev && a.updatedAt>=b.updatedAt &&
      (a.rev>b.rev || a.updatedAt>b.updatedAt) && a.main.i>=b.main.i &&
      b.album.every(i=>a.album.includes(i)) && b.extra.every(x=>a.extra.includes(x)));
  }
  let pending, timer, busy=false, base, nextSync=0;
  function schedule() {
    if (!sameAccount() || !pending || busy || timer!=null || w.navigator?.onLine===false) return;
    timer=setTimeout(()=>{timer=null;flush();},Math.max(1200,nextSync-Date.now()));
  }
  function save(data) {
    if (!sameAccount()) return;
    pending=JSON.parse(JSON.stringify(data));
    schedule();
  }
  w.addEventListener?.('online',schedule);
  async function publish(local,cloud) {
    // Rate limit, write the inactive slot first, re-check the head before commit.
    const bytes=new TextEncoder().encode(JSON.stringify(local));
    if (bytes.length>24000) return;
    const chunks=btoa(String.fromCharCode(...bytes)).match(/.{1,2000}/g);
    const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const slot=1-cloud.slot;
    nextSync=Date.now()+Math.max(18000,(chunks.length+3)*5000);
    for(let i=0;i<chunks.length;i++) await write(part(slot,i),stamp+':'+chunks[i]);
    if (!await identity() || (await read([key]))[0]!==cloud.head) return;
    const head=JSON.stringify({slot,stamp,count:chunks.length});
    await write(key,head);
    base={head,slot,data:local};
  }
  async function flush() {
    if (!sameAccount() || busy || !pending || w.navigator?.onLine===false) return;
    busy=true;
    nextSync=Date.now()+30000;
    const local=pending;
    pending=null;
    try {
      const cloud=await limit(download(),6500);
      if (!cloud || (base && cloud.head!==base.head) || (!base && cloud.data) || !ahead(local,cloud.data)) return;
      await publish(local,cloud);
    } catch {
      pending ||= local;
    } finally {busy=false; schedule();}
  }
  async function init() {
    if (!start) start=(async()=>{
      try {provider=await limit(connect(),4000);} catch {provider='local';}
      if (sameAccount()) {
        try {
          const cloud=await limit(download(),2700);
          if (cloud && sameAccount()) {
            const local=book.load();
            if (cloud.data && book.import(cloud.data,localKey)) base=cloud;
            else if (!cloud.data || ahead(local,cloud.data) ||
                     (cloud.data.rev===local.rev && cloud.data.updatedAt===local.updatedAt &&
                      JSON.stringify(local)===JSON.stringify(cloud.data))) {
              base=cloud;
              if (local.rev>0 && ahead(local,cloud.data)) save(local);
            }
          }
        } catch { /* Offline, incompatible or incomplete save. Keep the local copy. */ }
      }
      pause(); return provider;
    })();
    return start;
  }

  async function request(show) {
    if (provider==='fapi') {
      const method=show?'showLoadedAd':'loadAd';
      return new Promise((finish,reject)=>{
        okPending={method,finish};
        try { ok.UI[method](); } catch(e) {okPending=null;reject(e);}
      });
    }
    const result=await vk.send(show?SHOW:CHECK,{ad_format:'reward',use_waterfall:false});
    if (result?.result===true) return 'success';
    return show && result?.result===false ? 'cancel' : 'error';
  }
  const disable=()=>{adDisabled=true;okPending=null;};
  async function available() {
    await init();
    if (showing || checkingBreak || adDisabled || provider==='local' || w.navigator?.onLine===false) return false;
    if (probe) return probe;
    if (readyUntil>Date.now()) return true;
    if (nextCheck>Date.now()) return false;
    probe=limit((async()=>{
      if (provider==='fapi') {
        if (typeof ok.UI?.loadAd!=='function' || typeof ok.UI?.showLoadedAd!=='function') return false;
        nextCheck=Date.now()+30000;
      } else if (!(await supports(CHECK)) || !(await supports(SHOW))) return false;
      return await request(false)==='success';
    })(),9000,disable).then(found=>{
      readyUntil=found?Date.now()+90000:0;
      return found;
    }).catch(()=>false).finally(()=>{probe=null;});
    return probe;
  }
  async function reward() {
    if (showing || checkingBreak || adDisabled || provider==='local' || readyUntil<=Date.now() ||
        paused || w.navigator?.onLine===false) return 'error';
    readyUntil=0;
    showing=true;
    pause();
    try {
      emit('platformadstart',provider);
      return await limit(request(true),180000,disable);
    } catch (e) {
      const reason=e?.error_data?.error_reason || e?.message || '';
      return /cancelled|canceled|skip(ped)?|user closed/i.test(reason)?'cancel':'error';
    } finally {showing=false;pause();}
  }
  // Only game.js decides whether this is an eligible, visible level transition.
  // FAPI.UI.showAd has no independent availability probe. Do not use it as a
  // fallback. A delayed probe can never schedule an ad after the next screen.
  async function interstitial() {
    if (showing || checkingBreak || probe || adDisabled || paused ||
        doc?.hidden || w.navigator?.onLine===false) return 'unavailable';
    checkingBreak=true;
    try {
      await init();
      if (provider!=='vk' && provider!=='ok') return 'unavailable';
      const found=await limit((async()=>{
        if (!await supports(CHECK) || !await supports(SHOW)) return false;
        const check=await vk.send(CHECK,{ad_format:'interstitial'});
        return check?.result===true;
      })(),1500);
      if (!found || paused || doc?.hidden || w.navigator?.onLine===false) return 'unavailable';
      showing=true;
      readyUntil=0;
      pause();
      const task=vk.send(SHOW,{ad_format:'interstitial'});
      emit('platformadstart',provider);
      const result=await limit(task,30000,disable);
      return result?.result===true?'success':result?.result===false?'cancel':'error';
    } catch (e) {
      if (!showing && e?.message==='SDK timeout') return 'unavailable';
      const reason=e?.error_data?.error_reason || e?.message || '';
      return /cancelled|canceled|skip(ped)?|user closed/i.test(reason)?'cancel':'error';
    } finally {checkingBreak=false;showing=false;pause();}
  }
  w.Platform=Object.freeze({init,available,reward,interstitial,save,get paused(){return paused;}});
})();
