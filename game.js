'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const chapters=['Солнечный двор','Дача у реки','Огни у моря','Яблочный сад','Первый снег']
const {levels,solve,judge}=Puzzles, modal=$('#modal'), yard=$('#yard')
let hosted=false,db,final=false,gust,firstWind=false,ready=false,state,lvl,remaining,win,anim,focusId,tip='',idle,stamp,locked=false,preview=null,canSave=true,lastTap=0,lastID
const quiet=()=>db.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches
function persist(){canSave=Book.save(db)}
function act(name){Sfx.play(name)}
function pause(){Sfx.pause(locked||Platform.paused||document.hidden);yard.inert=!ready||locked||Platform.paused;modal.inert=locked||Platform.paused}
document.addEventListener('visibilitychange',pause);window.addEventListener('platformpause',pause)
for(const e of ['pointerdown','keydown']) document.addEventListener(e,()=>{if(!locked&&!Platform.paused)Sfx.unlock()},{passive:true})
function day(){let d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
function play(mode){focusId=null;lastID=null;db.mode=mode;preview=null;tip='';modal.close();persist();render()}
function daily(){
 if(db.date!==String(day())||!db.daily){db.date=String(day());db.daily=Book.fresh((day()*7+11)%levels.length)}
 play('daily')
}
function replay(i){db.replay=Book.fresh(i);play('replay')}
async function next(){
 if(locked)return
 if(preview!==null){preview=null;render();album();return}
 if(db.mode==='event'){Weekly.open();return}
 if(db.mode!=='main'){play('main');return}
 if(state.i===levels.length-1){album();return}
 const n=state.i+1
 if(hosted&&Ads.due(n)){
  locked=true;pause();persist()
  const load=document.createElement('div')
  load.className='loading'
  load.textContent='Открываем следующий двор…'
  yard.append(load)
  try{
   const pic=new Image();pic.src='art/'+n+'.webp'
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   await Ads.interstitial(n)
  }finally{load.remove();locked=false;pause()}
 }
 Ads.transition(n)
 db.main=Book.fresh(n);play('main')
}
function resetIdle(){
 clearTimeout(idle)
 $$('.nudge').forEach(e=>e.classList.remove('nudge'))
 if(!win&&state.i===0&&!state.history.length&&!state.sel.length)idle=setTimeout(()=>{
  if(!modal.open)$('[data-id="0"]')?.classList.add('nudge')
 },4900)
}
function render(slide=false){
 focusId=null;clearTimeout(gust);gust=null
 clearTimeout(stamp);clearTimeout(idle)
 const old=new Map($$('[data-id]').map(b=>[b.dataset.id,b.getBoundingClientRect()]))
 state=preview===null?db[db.mode]:Book.fresh(preview)
 const i=state.i,ch=Math.floor(i/10)
 lvl=levels[i]
 remaining=[...lvl.letters].map((_,id)=>id).filter(id=>!state.history.some(m=>m.ids.includes(id)))
 win=preview!==null||!remaining.length
 final=!win&&state.history.length===lvl.words.length-1
 firstWind=final&&!db.windSeen
 if(final&&!state.order.length)state.order=Puzzles.wind(i,remaining)
 if(firstWind){db.windSeen=true;persist()}
 $('#wind').hidden=!final
 $('#undo').disabled=false
 yard.className='chapter'+ch+(win?' won':'')
 yard.classList.toggle('still',quiet())
 yard.dataset.chapter=ch
 const label=preview!==null?'Из альбома':db.mode==='event'?Weekly.subtitle():db.mode==='bonus'?'Ещё открытка':db.mode==='daily'?'Открытка дня':db.mode==='replay'?'Повтор':chapters[ch]
 $('h1').textContent=label
 $('#name span').textContent=win&&db.mode==='main'&&preview===null&&i%10===9?'Глава собрана':win?lvl.title:'Двор '+(i%10+1)+' из 10'
 life(ch,db.album.filter(n=>Math.floor(n/10)===ch).length)
 $('#post').innerHTML='';$('#lines').innerHTML=''
 $('#undo').innerHTML=icon('undo')+'Отмена'
 $('#undo').hidden=preview!==null
 $('#hint').innerHTML=icon('hint')+'Подсказка'
 if(win){postcard();return}
 const stage=state.history.length;yard.classList.toggle('final',final);yard.classList.toggle('picture',!stage&&[11,14,18,21,24,31,34,41,43,46].includes(i))
 $('#riddle').className='stage'+stage+' slice'+(i%3)
 $('#riddle').innerHTML=i===0?cat():`<img alt="" src="art/${i}.webp">`
 const words=lvl.words.map(w=>state.history.some(m=>m.word===w)?'<strong>'+w+'</strong>':'<div class="slots" aria-label="'+w.length+' букв">'+'<i></i>'.repeat(w.length)+'</div>')
 $('#stitches').innerHTML=words.join('<b>·</b>')
 const W=yard.clientWidth,H=yard.clientHeight
 const n=remaining.length
 const two=n>Math.floor((W-10)/48)||n>6&&(ch>0||n>7)
 yard.classList.toggle('two',two)
 const split=two?Math.ceil(n/2):n
 const size=Math.max(48,Math.min((W-8)/Math.max(split,two?5:6),H*(two?.121:.177),two?109:154))
 const visible=final?state.order:remaining
 let rows=two?[visible.slice(0,split),visible.slice(split)]:[visible]
 $('#cloth .wire').innerHTML=line(28)
 rows.forEach((ids,row)=>{
  let div=document.createElement('div')
  div.className='rope'
  div.style.setProperty('--size',size+'px')
  div.innerHTML='<div class="twine">'+line(60)+'</div>'
  if(row===1&&i<=10&&!final)div.innerHTML+='<span class="return">↳</span>'
  ids.forEach((id,j)=>{
   let b=document.createElement('button')
   let x=(j-(ids.length-1)/2)*size
   let y=(.1+.6*(1-4*(x/(W*1.01))**2))*size*.55
   b.dataset.id=id
   b.className='letter'
   b.style.cssText='--x:'+x+'px;--y:'+y+'px;--tilt:'+[-4,3,-2,4,-3,3,1][id%7]+'deg;--delay:-'+id*.74+'s'
   b.innerHTML='<span><i class="pin"></i><b>'+lvl.letters[id]+'</b></span>'
   b.onclick=()=>pick(id)
   div.append(b)
  })
  $('#lines').append(div)
 })
 update()
 if(slide&&!quiet()){
  if(final){
   gust=setTimeout(()=>{gust=null},530)
   act('page')
  }
  $$('.letter').forEach(b=>{
   const r=old.get(b.dataset.id),d=b.getBoundingClientRect()
   if(final&&r){
    const dx=r.x-d.x,dy=r.y-d.y
    b.firstChild.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+(dx*.46+15)+'px,'+(dy*.5-(+b.dataset.id%2?34:-17))+'px) rotate(12deg)'},{transform:'translate(0,0) rotate(-4deg)'},{transform:'none'}],{duration:530,easing:'cubic-bezier(.27,.58,.29,1)'})
   }else if(r)b.firstChild.animate([{translate:(r.x-d.x)+'px '+(r.y-d.y)+'px'},{translate:'0px 0px'}],{duration:285,easing:'cubic-bezier(.15,.83,.3,1.08)'})
  })
  $$('.twine').forEach(b=>b.animate([{translate:'0 0'},{translate:'0 -8px'},{translate:'0 3px'},{translate:'0 0'}],{duration:390}))
 }
}
function update(){
 resetIdle()
 let sel=state.sel
 $$('.letter').forEach(b=>{
  b.setAttribute('aria-pressed',sel.includes(+b.dataset.id))
  b.classList.toggle('help',focusId===+b.dataset.id)
 })
 const s=sel.map(id=>lvl.letters[id]).join('')
 
 const msg=$('#message')
 msg.replaceChildren()
 if(s){
  const check=document.createElement('button')
  check.className='typed';check.textContent=s
  check.setAttribute('aria-label','Проверить слово '+s)
  check.innerHTML+=icon('ok')
  check.onclick=()=>validate(true)
  const clear=document.createElement('button')
  clear.innerHTML=icon('close');clear.setAttribute('aria-label','Снять выделение')
  clear.onclick=()=>{state.sel=[];tip='';focusId=null;act('unpick');persist();update()}
  msg.append(check,clear)
 }
 const defaults=final?(firstWind?'Ветер перемешал буквы. Собери слово в любом порядке':'Собери слово в любом порядке'):yard.classList.contains('picture')?'':state.i===0&&!state.history.length?'Сними слово <em>КОТ</em>':yard.classList.contains('two')&&state.i<=10&&!state.history.length?'Сначала верхняя верёвка, затем нижняя':state.history.length?'Что ещё на рисунке?':'Какие слова здесь спрятаны?'
 const revealed=state.shown&&!state.history.some(m=>m.word===state.shown)
 if(tip||!s){
  if(revealed&&!tip)tip='Сними слово '+state.shown
  const note=document.createElement('span');note.innerHTML=tip||defaults
  note.className=tip||final?'note':''
  msg.append(note)
 }
 $('#undo').disabled=!sel.length&&!state.history.length
}
function pick(id){
 if(locked||anim||gust||win||!remaining.includes(id))return
 const now=performance.now()
 if(lastID===id&&now-lastTap<235)return
 Ads.continued();lastTap=now;lastID=id;focusId=null;tip='';firstWind=false
 let s=state.sel
 if(s.includes(id)){s.splice(s.indexOf(id),1);act('unpick')}
 else if(!final&&id<s.at(-1)){tip='Собирай слева направо';act('wrong')}
 else {s.push(id);act('pick');validate(false)}
 if(!anim){persist();update()}
}
function validate(explicit){
 if(anim||win||locked||!state.sel.length)return
 const ids=state.sel.slice(),res=judge(state.i,remaining,ids)
 const longer=solve(state.i,remaining).some(m=>m.ids.length>ids.length&&ids.every((v,k)=>m.ids[k]===v))
 if(res.kind==='ok'&&(explicit||!longer)){
  state.history.push({ids,word:res.word});state.sel=[]
  if(state.history.length===lvl.words.length){
   if(db.mode==='event')Weekly.complete()
   else if(!db.album.includes(state.i))db.album.push(state.i)
  }
  persist();act('correct')
  tip='';focusId=null
  $('#message').textContent=res.word+' ✓'
  for(const id of ids)$('[data-id="'+id+'"]').classList.add('off')
  anim=setTimeout(()=>{anim=null;lastID=null;render(true)},quiet()?0:195)
  return
 }
 if(res.kind==='blocked'){tip='Остаток не сложится. Попробуй другую букву'}
 else if(res.kind==='extra'&&(explicit||!longer)){
  if(!db.extra.includes(res.word)){db.extra.push(res.word);tip='Записано на полях альбома';act('page')}
  else tip='Уже на полях альбома'
  if(final&&res.word==='НОС')tip='НОС — в альбоме. Что видит спящий кот?'
 }else if(explicit||ids.length>=(final?remaining.length:Math.max(...lvl.words.map(w=>w.length)))&&!longer){
  tip='Попробуй другую комбинацию';act('wrong')
 }
 if(explicit){persist();update()}
}
function undo(){
 if(preview!==null)return
 if(state.sel.length)state.sel.pop()
 else {state.history.pop();state.order=[]}
 act('undo');tip='';focusId=null;lastID=null;persist();render()
}
function selectedMove(){
 const moves=solve(state.i,remaining)
 if(!final)return moves.find(m=>state.sel.every((v,k)=>m.ids[k]===v))
 const choice=moves[0],used=state.sel
 const text=used.map(id=>lvl.letters[id]).join('')
 if(!choice||!Puzzles.norm(choice.word).startsWith(Puzzles.norm(text)))return
 const id=state.order.find(id=>!used.includes(id)&&Puzzles.norm(lvl.letters[id])===Puzzles.norm(choice.word[text.length]))
 if(id!==undefined)return {ids:used.concat(id),word:choice.word}
}
function hint(){
 modal.close()
 let choice=selectedMove()
 if(!choice){state.sel=[];choice=selectedMove()}
 if(!choice)return
 focusId=choice.ids[state.sel.length]
 tip=state.sel.length?'Выделена следующая буква':db.mode==='event'?Weekly.clue():lvl.clue
 act('hint');persist();update()
}
function againWind(){
 if(win||!final||gust||locked)return
 state.order=Puzzles.wind(state.i,remaining,state.order)
 firstWind=false;tip='';persist();render(true)
}
function help(){
 dialog('Подсказка','<p>'+(final?'После порыва ветра можно брать буквы в любом порядке.':'Выбирай буквы слева направо. Можно пропускать лишние.')+'</p><button id="free">Подсветить букву бесплатно</button><div id="ad"></div>')
 $('#free').onclick=hint
 if(state.shown){
  $('#ad').textContent='Открытое слово — '+state.shown
  return
 }
 offer('word',$('#ad'))
}
function bonusChoice(){
 return levels.findIndex((l,i)=>i!==state.i&&!db.album.includes(i)&&i!==db.main.i&&i!==db.main.i+1&&i!==db.daily?.i)
}
async function offer(kind,slot){
 const target=state,mode=db.mode,word=kind==='word',candidate=word?-1:bonusChoice()
 if(db.main.i<3||state.i<3||state.declined||preview!==null||(!word&&(candidate<0||db.bonus&&db.bonus.history.length<levels[db.bonus.i].words.length||db.meta.bonusDate===String(day()))))return
 if(hosted)slot.classList.add('reserve')
 if(!await Ads.offer(kind)||state!==target||!slot.isConnected||word&&!modal.open)return
 slot.innerHTML='<button class="watch">'+(word?'Показать слово за видео':'<img width="46" height="46" alt="" src="art/'+candidate+'.webp">Ещё одна открытка за видео')+'</button><small>Реклама · '+(word?'слово до конца задачи':'одна дополнительная задача')+'</small><button class="decline">Нет, спасибо</button>'
 slot.querySelector('.decline').onclick=()=>{target.declined=true;persist();if(word)slot.remove();else slot.textContent='Приятной игры!'}
 slot.querySelector('.watch').onclick=async()=>{
  if(locked||target!==state||mode!==db.mode||preview!==null)return
  const answer=word?(selectedMove()||solve(state.i,remaining)[0]).word:''
  locked=true;pause()
  try{
   if(!await Ads.reward(kind)){
    target.declined=true;persist()
    slot.textContent='Видео не завершено. Награда не выдана.'
    return
   }
   if(word){target.shown=answer;target.sel=[];tip='Сними слово '+answer}
   else{db.bonus=Book.fresh(candidate);db.meta.bonusDate=String(day());db.mode='bonus'}
   persist();Ads.grant(kind);modal.close()
   if(word)update();else {play('bonus');tip='Новая открытка открыта';update()}
  }finally{locked=false;pause()}
 }
}
function postcard(){
 const i=state.i
 $('#post').innerHTML=`<article><div class="painting"><img src="art/${i}.webp" alt="${lvl.title}">${i===0?cat():''}${flourish(i)}<div class="glint"></div></div>
 <div class="seal">${icon('sun')}<small>№ ${String(i+1).padStart(2,'0')}</small></div>
 <h2>${lvl.words.join(' · ')}</h2></article><button id="next">${preview!==null?'В альбом':db.mode==='event'?'К неделе':db.mode!=='main'?'К игре':i===levels.length-1?'Весь альбом':'Следующий двор'}${icon('next')}</button>`
 if(preview===null&&db.mode==='main'){
  const gift=courtyard.unlock(db.album.length)
  const peek=i%10>=8&&i<40
  if(gift||peek){
   const notice=document.createElement('button')
   notice.className='gift'
   notice.textContent=gift||'Дальше · '+chapters[Math.floor(i/10)+1]
   if(gift)notice.onclick=courtyard
   else notice.onclick=()=>dialog('Следующая глава','<h3>'+chapters[Math.floor(i/10)+1]+'</h3><img class="peek" src="art/bg'+(Math.floor(i/10)+1)+'.webp"><p>Новые открытки и новый гость во дворе.</p>')
   $('#post').append(notice)
  }
 }
 if(preview===null&&(db.mode==='daily'||(db.mode==='main'&&(i+1)%5===0&&!Ads.due(i+1)))){
  const slot=document.createElement('div');slot.className='dailyAd'
  $('#post').append(slot);offer('daily',slot)
 }
 $('#next').onclick=()=>{act('page');next()}
 $('#hint').innerHTML=icon('album')+'Альбом'
 if(!quiet())stamp=setTimeout(()=>act('stamp'),i===0?2080:1300)
}

function dialog(title,content){
 modal.innerHTML='<button class="close" aria-label="Закрыть">'+icon('close')+'</button><h2 id="modalTitle">'+title+'</h2>'+content
 modal.querySelector('.close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 modal.querySelector('.close').focus({preventScroll:true})
 modal.scrollTop=0
}
function menu(){
 act('page')
 dialog('Слова на верёвке',`
 <p>Касайся букв слева направо. Можно пропускать буквы. Последнее слово ветер перемешает. Тогда бери буквы в любом порядке. Крестик очищает выбор.</p>
 ${db.mode!=='main'||preview!==null?'<button id="resume">Вернуться в свой двор</button>':''}
 <button id="today">${icon('sun')} Открытка дня</button>
 <button id="week">Альбом недели</button>
 ${db.bonus?'<button id="bonus">Дополнительная открытка</button>':''}
 <button id="book">${icon('album')} Альбом · ${db.album.length} из 50</button>
 <label>Музыка<input id="music" type="range" min="0" max="1" step=".01" value="${db.music}"></label>
 <label>Двор<input id="amb" type="range" min="0" max="1" step=".01" value="${db.amb}"></label>
 <label>Эффекты<input id="fx" type="range" min="0" max="1" step=".01" value="${db.fx}"></label>
 <label>Меньше движения<input type="checkbox" id="quiet" ${db.quiet?'checked':''}></label>
 <p>${canSave?'Прогресс хранится в этом браузере.':'Хранилище недоступно. Прогресс останется только до закрытия страницы.'}</p>`)
 $('#resume')?.addEventListener('click',()=>play('main'))
 $('#today').onclick=daily;$('#week').onclick=Weekly.open;if($('#bonus'))$('#bonus').onclick=()=>play('bonus');$('#book').onclick=album
 for(let k of ['amb','fx','music'])$('#'+k).oninput=e=>{db[k]=+e.target.value;Sfx.set(db.amb,db.fx,db.music);persist()}
 $('#fx').onchange=()=>act('pick')
 $('#quiet').onchange=e=>{db.quiet=e.target.checked;yard.classList.toggle('still',quiet());persist()}
}
function album(){
 act('page')
 dialog('Альбом · '+db.album.length+' из 50','<button id="home">Мой двор</button>'+chapters.map((name,ch)=>'<h3>'+name+'</h3><section class="grid">'+
 levels.slice(10*ch,10*ch+10).map((lvl,j)=>{
  let i=ch*10+j
  return db.album.includes(i)?`<button data-card="${i}"><img loading="lazy" src="art/${i}.webp" alt="">${lvl.title}</button>`:`<div>${i+1}</div>`
 }).join('')+'</section>').join('')+'<h3>На полях</h3><p id="extras"></p>')
 $('#home').onclick=courtyard
 $('#extras').textContent=db.extra.join(' · ')||'Здесь появятся дополнительные слова.'
 $$('[data-card]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.card
  dialog(levels[i].title,`<img class="large" src="art/${i}.webp" alt=""><button id="view">Оживить открытку</button><button id="again">Сыграть заново</button><button id="back">В альбом</button>`)
  $('#view').onclick=()=>{preview=i;modal.close();render()}
  $('#again').onclick=()=>replay(i)
  $('#back').onclick=album
 })
}
modal.oncancel=e=>{if(locked)e.preventDefault()}
modal.onclose=()=>resetIdle()
document.addEventListener('keydown',e=>{
 if(!ready||Platform.paused||locked||modal.open||anim||gust||win)return
 if(e.key==='Escape'){state.sel=[];focusId=null;tip='';persist();update()}
 if(e.key==='Backspace'){e.preventDefault();undo()}
})
$('#menu').innerHTML=icon('menu')
$('#album').innerHTML=icon('album')+'<span>Альбом</span>'
$('#menu').onclick=menu;$('#album').onclick=album
$('#wind').onclick=againWind
$('#hint').onclick=()=>win?album():help()
$('#undo').onclick=undo
yard.addEventListener('click',e=>{if(!ready||anim||gust||locked||Platform.paused)e.stopImmediatePropagation()},true)
let resize
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(ready&&!anim&&!win)render()},90)})
pause()
Platform.init().catch(()=>'local').then(provider=>{
 hosted=provider!=='local'
 db=Book.load()
 ready=true;Sfx.set(db.amb,db.fx,db.music);pause()
 render()
})

