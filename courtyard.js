/* A little home for the five companions.  Placing a decoration is a preview
   until the player accepts it.  No preview data goes to the saved book. */
(() => {
  'use strict';
  const ink='#392e29', cream='#fff3d3', ginger='#e98230', rust='#b34c21', slate='#344659';
  const path=(color,d,outline='#493023',w=1.6)=>`<path fill="${color}" d="${d}" stroke="${outline}" stroke-width="${w}"/>`;
  const line=(d,color=ink,w=2)=>path('none',d,color,w);
  const dot=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const eye=(x,y)=>dot(x,y,3.8)+dot(x-1,y-1.6,1.3,'white');
  const svg=art=>`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="90" rx="38" ry="5.5" fill="#341708" opacity=".23"/>${art}</svg>`;

  const cat=svg(`
    <g class="cy-tail">
      ${line('M60 82Q94 94 90 60Q89 55 84 54',ink,15)}
      ${line('M60 82Q94 94 90 60Q89 55 84 54',ginger,12)}
      ${line('M81 73l11 4 M83 65l13 1',rust,4)}
      ${line('M90 60Q89 55 84 54',cream,12)}
    </g>
    ${path(ginger,'M25 51 C18 66 8 85 25 89 H67 C91 83 63 45 53 43Z')}
    ${path(cream,'M23 52Q28 90 39 88Q58 72 56 49Z','none')}
    ${line('M67 61l-7 5M72 69l-10 3',rust,4)}
    ${path(cream,'M29 81Q20 78 19 88Q24 92 34 89L34 82M47 81Q39 83 41 90Q50 93 56 89L55 80')}
    <g class="cy-head">
      ${path(ginger,'M13 34L14 10Q25 12 32 22Q43 18 51 21Q59 13 68 10L67 35Q82 58 45 62C10 64 1 50 13 34Z')}
      ${path('#f3ab99','M17 17L19 30L26 24Z M63 17L55 24L63 29Z','none')}
      ${path(rust,'M31 22L37 32L37 21M40 21L44 32L47 20M50 21L51 30L56 22','none')}
      ${path(cream,'M17 49Q32 47 41 35Q44 47 63 49Q60 61 41 61Q26 61 17 49','none')}
      ${eye(27,39)+eye(54,39)}
      ${path('#9e422e','M37 46Q41 44 45 46L41 50Z')}
      ${line('M41 50Q39 55 34 52M41 50Q44 55 48 52M22 48L4 44M22 51L4 53M58 48L76 45M58 51L75 54',ink,1.5)}
    </g>`);

  const duck=svg(`
    ${path('#e7952c','M39 78V87L28 90Q20 96 45 91L46 78M60 80V88L51 92Q61 96 68 91L66 79')}
    ${path('#d19e61','M54 46Q74 55 93 43Q98 77 63 84Q14 91 19 56L23 40Z')}
    ${path('#87482b','M21 45L53 41L41 76L45 84Q7 82 21 45','none')}
    <g class="cy-wing">
       ${path('#9b765b','M42 67C39 51 61 47 87 59Q63 86 42 67Z')}
       ${line('M54 65Q65 71 77 63','#284c73',6)}
       ${line('M51 69Q62 75 75 69',cream,2)}
    </g>
    ${line('M22 49Q35 59 51 48',cream,6)}
    ${path('#236754','M50 49C45 34 59 20 37 14Q13 10 14 35Q16 57 50 49Z')}
    ${path('#488764','M16 28Q23 10 40 19Q28 20 16 28','none')}
    ${path('#ffc045','M18 32L3 37Q3 46 25 40L29 37Z')}
    ${eye(27,28)}
  `);

  const gull=svg(`
    ${line('M50 67V88L41 90M65 67V88H56','#9e4d21',4)}
    ${path(cream,'M32 17Q45 18 44 36Q48 45 94 47Q78 77 43 75C18 72 15 57 15 34Q13 15 32 17Z')}
    ${path('#f5b534','M16 29L1 35L18 37L24 34Z')}
    ${eye(27,28)}
    <g class="cy-flight">
      ${path('#9eb9c4','M37 52Q39 35 58 43Q67 46 97 48Q68 77 42 60Z')}
      ${path(slate,'M72 47L95 48L73 61L78 54L68 58Z','none')}
      ${line('M42 53Q48 61 63 59',cream,3)}
    </g>`);

  const hedgehog=svg(`
    ${line('M42 79L37 90M74 80L72 90','#4c3726',8)}
    <g class="cy-spines">
      ${path('#844c2f','M24 50L17 36L29 39L25 25L40 30L40 17L53 24L60 13L67 27L78 22L78 37L90 35L85 48L98 50L89 59L96 71L83 72Q82 88 30 82Z')}
      ${line('M40 38l4 4M54 31l4 6M66 36l1 7M77 46l-4 4M83 56l-3 2M77 68l-6 2M59 51l-1 6M61 69l-4 3','#e6bb7c',3)}
      <g class="cy-apple">${dot(59,18,11,'#cc3c2b')+dot(56,15,3,'#ffb273')}
      ${line('M60 11L57 2','#694724',3)+path('#668036','M59 8Q62 1 74 5Q67 14 59 8')}</g>
    </g>
    ${path('#f1c68e','M6 67Q22 62 25 48Q39 36 49 55Q59 80 67 83Q17 89 6 67Z')}
    ${dot(8,67,5)+eye(31,60)+dot(40,69,4,'#e59769')}
    ${line('M17 73Q25 76 27 72')}
    ${path('#e69a72','M40 51Q41 38 50 44Q56 54 46 57')}
  `);

  const bullfinch=svg(`
    ${line('M39 76L39 89H29M52 77V89H45','#4c3627',3.3)}
    ${path('#213947','M58 54L97 83L93 88L60 79Z')}
    ${path('#e05338','M17 41Q14 16 40 16Q57 17 59 36Q86 59 66 76C34 94 7 70 17 41Z')}
    ${path(cream,'M27 72Q54 79 65 54L72 73Q57 88 27 77Z','none')}
    ${path('#253645','M17 42Q11 19 34 15Q53 12 60 35Q36 28 27 48Z')}
    ${path('#44372e','M18 28Q13 28 6 35L20 39Z')}
    ${eye(29,30)}
    <g class="cy-feathers">
      ${path(slate,'M43 40Q64 31 80 75Q45 69 43 40Z')}
      ${path('#83969b','M44 41Q62 29 71 54L51 56Z','none')}
      ${line('M53 56L69 53',cream,4)}
    </g>
  `);

  const animals = [
    [3, 'Рыжий кот', 'Кот приветливо машет хвостом.', cat],
    [13, 'Утка', 'Утка встряхнула крыльями.', duck],
    [23, 'Чайка', 'Чайка взлетела навстречу ветру.', gull],
    [33, 'Ёж', 'Ёж подбросил яблоко.', hedgehog],
    [43, 'Снегирь', 'Снегирь подпрыгнул на месте.', bullfinch]
  ];

  const petal = (x,y,c)=>[0,1,2,3,4].map(k=>dot(x+7*Math.cos(k*1.257),y+7*Math.sin(k*1.257),6,c)).join('')+dot(x,y,4,'#ffe8a0');
  const pots = svg(
    line('M46 66L30 32M49 66L54 21M51 66L73 38','#397748',4)+
    path('#59813b','M49 60Q19 63 13 41Q38 40 49 60M53 60Q66 37 88 54Q68 71 53 60')+
    petal(28,31,'#df4434')+petal(54,22,'#bb2849')+petal(74,38,'#f97545')+
    path('#bb532b','M23 57L33 89H67L77 57Z')+
    path('#df8045','M24 59L34 88H55L53 57Z','none')+
    line('M30 74H68','#fff1ce',4)+path('#ef9857','M19 54H81V64H19Z'));
  const lantern = svg(
    dot(50,56,40,'#ffda6555')+line('M38 31Q27 8 50 7Q73 8 62 31','#35473d',5)+
    path('#f6a42f','M27 35H73L67 81H33Z')+path('#ffe38c','M32 38H57L55 79H37Z','none')+
    path('#fff8cb','M50 47Q68 73 50 75Q35 72 50 47Z','none')+
    path('#35534a','M17 37L42 18H58L83 37ZM24 89L33 78H67L76 89Z')+
    line('M48 38V78','#35534a',4));
  const windmill = svg(
    path('#ece0b5','M34 41L27 90H74L63 41Z')+path('#a04b26','M21 42L50 21L78 42Z')+
    path('#593e2e','M44 90V77Q50 67 57 77V90Z')+
    [0,90,180,270].map(x=>`<g transform="rotate(${x},50,44)">${path('#d0803d','M50 42L43 9L55 5L58 29Z')+line('M48 14L51 28','#fff4d6',3)}</g>`).join('')+dot(50,44,7));
  const boat=svg(
    path('#255762','M5 64H95L72 87H27Z')+
    line('M18 73H82','#fff4ce',4)+line('M48 65V10','#7b4a2e',4)+
    path(cream,'M42 14L15 58H42Z')+path('#db5735','M54 19Q78 27 86 56H54Z')+
    path('#eab346','M50 10L69 16L50 20Z'));
  const can=svg(
    line('M41 54Q31 13 65 16Q91 19 85 53','#2c6756',8)+
    path('#388572','M32 80L6 42L13 37L38 59V41H88V87H33Z')+
    path('#5faf98','M40 45H65V82H40Z','none')+
    line('M36 42H87M35 86H87M5 46L19 32','#e6b145',6)+
    petal(60,64,'#fff6df'));
  const house=svg(
    path('#c48742','M21 87V42L50 17L80 42V87Z')+
    line('M33 37V84M66 37V84','#91502b',3)+
    path('#97332b','M9 39L50 7L91 39L85 48L50 21L15 48Z')+
    path('#fff8df','M10 37L49 4L92 37Q83 45 77 35L55 20Q49 13 41 24L20 39Q14 44 10 37')+
    dot(50,51,13)+line('M43 71H57',cream,6)+line('M15 89H85','#754731',6));
  const ornaments = [
    [5,'Герань',pots],[9,'Фонарь',lantern],[17,'Мельница',windmill],
    [26,'Кораблик',boat],[36,'Лейка',can],[47,'Скворечник',house]
  ];
  const spots=['Слева','В центре','Справа'];
  const unlock=count=>{
    const item=[...animals,...ornaments].find(a=>a[0]===count);
    return item?'Мой двор · '+item[1]:'';
  };

  function courtyard() {
    const n=db.album.length;
    const friends=animals.filter(a=>a[0]<=n);
    const next=animals[friends.length];
    const slots=spots.map((_,i)=>{
      const id=db.meta?.yard?.slots?.[i];
      return Number.isInteger(id)&&ornaments[id]?.[0]<=n?id:null;
    });
    let selected=null, position=0;
    const status=next?`${next[1]} придёт за ${next[0]} ${next[0]===13?"открыток":"открытки"}.`:'Вся компания в сборе!';
    dialog('Мой двор',`
      <section id="cy" class="${quiet()?'cy-quiet':''}">
        <button data-yard-back>В альбом</button>
        <div class="cy-land">
          <div class="cy-garden"></div>
          ${friends.map(([,label,,art],i)=>`<button data-pet="${i}" aria-label="${label}">${art}</button>`).join('')}
        </div>
        <div class="cy-notice" role="status">${n>=3?'Коснись зверька. ':''}${status}</div>
        <div class="cy-name"><strong>Украшения</strong> ${ornaments.filter(a=>a[0]<=n).length} из ${ornaments.length}</div>
        <div class="cy-tray">${ornaments.map(([count,label,art],i)=>`
          <button data-ornament="${i}" aria-label="${label}${count>n?', за '+count+' открыток':''}" aria-pressed="false" title="${label}">${art}
          ${count>n?'<span class="cy-lock" aria-hidden="true"></span>':''}</button>`).join('')}
        </div>
        <div class="cy-status" aria-live="polite"></div>
        <div class="cy-editor" hidden>
          <div class="cy-positions">${spots.map((s,i)=>`<button data-spot="${i}">${s}</button>`).join('')}</div>
          <div class="cy-actions"><button data-cancel>Отмена</button><button data-apply></button></div>
        </div>
      </section>`);
    const el=modal.querySelector('#cy');
    const one=q=>el.querySelector(q);
    const many=q=>[...el.querySelectorAll(q)];
    const say=msg=>{one('.cy-notice').textContent=msg;};
    function paint(message) {
      const shown=[...slots], editing=selected!==null;
      const saved=slots.indexOf(selected);
      if(editing){
        if(saved!==-1)shown[saved]=null;
        shown[position]=selected;
      }
      one('.cy-garden').innerHTML=shown.map((id,i)=>id===null?'':`<span data-placed="${id}" style="left:${[19,50,81][i]}%" class="${editing&&i===position?'cy-preview':''}">${ornaments[id][2]}</span>`).join('');
      for(const b of many('[data-ornament]')){
        const id=+b.dataset.ornament;
        b.setAttribute('aria-pressed',String(selected===id));
        b.classList.toggle('cy-used',slots.includes(id));
      }
      one('.cy-editor').hidden=!editing;
      const info=one('.cy-status');
      if(!editing){
        info.textContent=message||'Выбери украшение для примерки.';
        return;
      }
      const [limit,label]=ornaments[selected];
      for(const b of many('[data-spot]')){
        const i=+b.dataset.spot;
        b.setAttribute('aria-pressed',String(i===position));
        b.setAttribute('aria-label',spots[i]+(slots[i]===null?'':', '+ornaments[slots[i]][1]));
      }
      const apply=one('[data-apply]');
      apply.hidden=limit>n;
      const here=slots[position];
      const other=here!==null&&here!==selected;
      apply.textContent=saved===position?'Снять':other?'Заменить':saved!==-1?'Перенести':'Поставить';
      info.textContent=limit>n?`${label} · нужно ${limit} открыток, собрано ${n}`:
        label+(other?' · вместо «'+ornaments[here][1]+'»':saved===position?' уже во дворе':' · выбери место');
    }
    one('[data-yard-back]').onclick=album;
    for(const b of many('[data-pet]'))b.onclick=()=>{
      const i=+b.dataset.pet;
      act(['hint','unpick','page','pick','hint'][i]);
      say(animals[i][2]);
      if(quiet())return;
      b.classList.remove('cy-alive');
      void b.offsetWidth;
      b.classList.add('cy-alive');
    };
    for(const b of many('[data-ornament]'))b.onclick=()=>{
      act('pick');
      const id=+b.dataset.ornament;
      selected=selected===id?null:id;
      if(selected!==null){
        const prev=slots.indexOf(selected), empty=slots.indexOf(null);
        position=prev>=0?prev:empty>=0?empty:position;
      }
      paint();
      if(selected!==null)one('.cy-editor').scrollIntoView({block:'nearest'});
    };
    for(const b of many('[data-spot]'))b.onclick=()=>{
      position=+b.dataset.spot; act('pick'); paint();
    };
    function closeEditor(message){
      const id=selected; selected=null; paint(message);
      one('[data-ornament="'+id+'"]').focus({preventScroll:true});
      modal.scrollTop=0;
    }
    one('[data-cancel]').onclick=()=>{act('unpick');closeEditor();};
    one('[data-apply]').onclick=()=>{
      if(selected===null||ornaments[selected][0]>n)return;
      const prev=slots.indexOf(selected), remove=prev===position;
      if(prev!==-1)slots[prev]=null;
      if(!remove)slots[position]=selected;
      db.meta??={};
      db.meta.yard={slots:[...slots]};
      persist();act(remove?'undo':'correct');
      closeEditor(remove?'Украшение снято.':'Чтобы снять, выбери его ещё раз.');
    };
    paint();
  }
  courtyard.unlock=unlock;
  globalThis.courtyard=courtyard;
})();

