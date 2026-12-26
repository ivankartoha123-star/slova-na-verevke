// Four weekly sets; index 3 is always a scene with three connected answers.
// Artwork and word arrangements are shared, but progress never touches main.
(() => {
  'use strict';
  const themes = [
    {name:'У самого моря', short:'Берег', ids:[21,22,27,23],
     names:['Под ногами','Ветер в спину','Шум прибоя','Большой всплеск'],
     details:'Солёная вода, белые пузырьки и гигант с фонтаном.'},
    {name:'Дары сада', short:'Сад', ids:[30,39,33,38],
     names:['Наливное','Время сбора','До краёв','Чаепитие в тени'],
     details:'Плодовые деревья, четыре ножки и сосуд с букетом.'},
    {name:'Первый снег', short:'Зима', ids:[40,41,46,48],
     names:['Лапки на тропе','Красная грудка','Рыжий хвост','К празднику'],
     details:'Колючие иголки, круглая игрушка и лента с петлями.'},
    {name:'Домашнее тепло', short:'Уют', ids:[1,36,42,49],
     names:['Горячая чашка','Духовка','За стеклом','Пора домой'],
     details:'Жильё под крышей, сизая струйка и путь из печи наружу.'}
  ];
  // Convert *local* calendar dates to ordinal days; DST never changes the
  // boundary. Week zero began on Monday, January 5th 1970.
  const day = 86400000;
  function calendar() {
    const d=new Date();
    const ordinal=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/day;
    return {week:Math.floor((ordinal-4)/7),weekend:d.getDay()===0||d.getDay()===6};
  }
  const theme=w=>themes[((w%4)+4)%4];
  function range(w) {
    const format=offset=>new Date((w*7+4+offset)*day).toLocaleDateString('ru-RU',
      {timeZone:'UTC',day:'numeric',month:'short',...(offset===6?{year:'numeric'}:{})});
    return format(0)+' — '+format(6);
  }
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  function data() {
    const meta=db.meta??={};
    if(!object(meta.events))meta.events={};
    const e=meta.events;
    if(!object(e.marks))e.marks={};
    if(!object(e.drafts))e.drafts={};
    return e;
  }
  const mask=(e,w)=>Number.isInteger(e.marks[w])?(e.marks[w]&15):0;
  const marked=(e,w,s)=>!!(mask(e,w)&(1<<s));
  function active() {
    const {week,slot}=data();
    if(Number.isInteger(week)&&Number.isInteger(slot)&&slot>=0&&slot<4&&
       db.event?.i===theme(week).ids[slot])return theme(week);
    return null;
  }

  // Park only tracks for this week. Book validates the live track, and these
  // off-screen drafts are rechecked here before ever becoming the live one.
  function restore(i,draft) {
    const t=Book.fresh(i);
    if(!draft||draft.i!==i||!Array.isArray(draft.history))return t;
    const level=Puzzles.levels[i];
    let left=Array.from(level.letters,(_,id)=>id);
    for(const move of draft.history){
      const res=Puzzles.judge(i,left,move?.ids);
      if(res.kind!=='ok'||res.word!==move.word)return Book.fresh(i);
      t.history.push({ids:move.ids.slice(),word:res.word});
      left=left.filter(id=>!move.ids.includes(id));
    }
    const last=t.history.length===level.words.length-1;
    const valid=arr=>Array.isArray(arr)&&arr.every(id=>left.includes(id))&&new Set(arr).size===arr.length;
    if(valid(draft.sel)&&(last||draft.sel.every((id,k)=>!k||id>draft.sel[k-1])))t.sel=draft.sel.slice();
    if(last){
      const text=ids=>Puzzles.norm(ids.map(id=>level.letters[id]).join(''));
      t.order=valid(draft.order)&&draft.order.length===left.length&&text(draft.order)!==text(left)
        ?draft.order.slice():Puzzles.wind(i,left);
    }
    if(level.words.includes(draft.shown))t.shown=draft.shown;
    t.declined=draft.declined===true;
    return t;
  }

  function start(w,s) {
    const now=calendar(), e=data();
    if(now.week!==w||(s===3&&!now.weekend))return open();
    if(marked(e,w,s))return view(w,s,false);
    if(e.week!==w)e.drafts={};
    else if(active()&&!marked(e,w,e.slot))e.drafts[e.slot]=db.event;
    const i=theme(w).ids[s];
    db.event=restore(i,e.drafts[s]);
    delete e.drafts[s];
    e.week=w;
    e.slot=s;
    act('page');
    play('event');
  }
  function complete() {
    if(db.mode!=='event'||!active())return false;
    const e=data(), {week,slot}=e;
    if(marked(e,week,slot))return false;
    // Credit the week of entry even if this puzzle was left open overnight.
    const track=restore(db.event.i,db.event);
    if(track.history.length!==Puzzles.levels[track.i].words.length)return false;
    e.marks[week]=mask(e,week)|(1<<slot);
    delete e.drafts[slot];
    return true; // game.js persists the finish and the mark in the same write
  }
  function subtitle() {
    const t=active(), s=data().slot;
    if(!t)return 'Альбом недели';
    return s===3?'Три детали':t.short+' · '+(s+1)+' из 3';
  }
  function clue() {
    const t=active();
    return t&&data().slot===3?t.details:Puzzles.levels[db.event?.i]?.clue||'';
  }
  function view(w,s,inArchive) {
    const i=theme(w).ids[s];
    if(!marked(data(),w,s))return open();
    dialog(Puzzles.levels[i].title,`<img class="large" src="art/${i}.webp" alt="${Puzzles.levels[i].words.join(', ')}">
      <p style="text-align:center"><strong>${Puzzles.levels[i].words.join(' · ')}</strong></p>
      <button data-week-return>${inArchive?'К коллекции':'К неделе'}</button>`);
    modal.querySelector('[data-week-return]').onclick=inArchive?archive:open;
  }
  function weeks(e) {
    return Object.keys(e.marks).map(Number)
      .filter(w=>Number.isSafeInteger(w)&&Math.abs(w)<100000&&mask(e,w)).sort((a,b)=>b-a);
  }
  function archive() {
    const e=data();
    dialog('Собранные недели',`<button data-week-return style="margin-top:14px">К этой неделе</button>`+weeks(e).map(w=>{
      const t=theme(w);
      return `<h3>${t.name}</h3><p>${range(w)}</p><section class="grid">`+
        t.ids.map((i,s)=>marked(e,w,s)?`<button style="margin:0;padding:4px;box-shadow:none;background:none;border:0" data-week-view="${w}:${s}">
          <img loading="lazy" src="art/${i}.webp" alt="">${t.names[s]}</button>`:'').join('')+'</section>';
    }).join(''));
    modal.querySelector('[data-week-return]').onclick=open;
    for(const btn of modal.querySelectorAll('[data-week-view]'))btn.onclick=()=>{
      const [w,s]=btn.dataset.weekView.split(':').map(Number);
      view(w,s,true);
    };
  }
  function open() {
    const e=data(), {week:w,weekend}=calendar(), t=theme(w);
    const count=t.ids.slice(0,3).filter((_,s)=>marked(e,w,s)).length;
    const rows=t.ids.map((i,s)=>{
      const done=marked(e,w,s);
      if(s===3&&!done&&!weekend)return '<p><b>Три детали</b> · По субботам и воскресеньям открывается особая загадка.</p>';
      const pending=e.week===w&&(e.slot===s&&active()||e.drafts[s]?.i===i);
      const label=s===3?'Три детали':(s+1)+' · '+t.names[s];
      const preview=done?`<img src="art/${i}.webp" style="width:44px;height:44px;object-fit:cover;border-radius:6px" alt="">`:'';
      return `<button data-week-slot="${s}" style="justify-content:flex-start;padding:5px 12px;text-align:left">${preview}
        <span>${label}${done?'<br><small>Собрано</small>':pending?'<br><small>Продолжить</small>':''}</span></button>`;
    }).join('');
    dialog('Альбом недели',`<p><b>${t.name} · ${count} из 3</b><br>${range(w)}</p>${rows}
      ${weeks(e).length?'<button data-week-archive>Собранные недели</button>':''}
      <button data-week-back>В меню</button>`);
    for(const btn of modal.querySelectorAll('[data-week-slot]'))
      btn.onclick=()=>start(w,Number(btn.dataset.weekSlot));
    const saved=modal.querySelector('[data-week-archive]');
    if(saved)saved.onclick=archive;
    modal.querySelector('[data-week-back]').onclick=menu;
  }
  globalThis.Weekly=Object.freeze({open,complete,subtitle,clue});
})();

