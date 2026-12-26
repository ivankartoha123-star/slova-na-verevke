const paths={
 menu:'M4 6H20 M4 12H20 M4 18H20',
 album:'M12 6Q8 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q16 3 12 6V21 M6 9L9 10 M15 10L18 9 M6 13L9 14 M15 14L18 13',
 undo:'M9 4L3 10L9 16 M4 10H14C22 10 23 21 13 21H10',
 hint:'M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17Z M10 20H14 M11 23H13 M10 9L12 11 14 9 M12 11V16',
 close:'M5 5L19 19 M19 5L5 19', next:'M4 12H20M13 5L20 12 13 19',ok:'M4 13L10 19 21 5',
 sun:'M7 12A5 5 0 1 1 17 12A5 5 0 1 1 7 12 M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4'
}
const icon=k=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
function cat(){
 return `<svg class="cat" viewBox="0 0 250 155" aria-hidden="true">
 <defs><linearGradient id="fur" x2=".35" y2="1"><stop stop-color="#ffbf52"/><stop offset="1" stop-color="#cd531a"/></linearGradient></defs>
 <ellipse cx="124" cy="134" rx="109" ry="11" fill="#795636" opacity=".28"/>
 <g class="back"><path fill="url(#fur)" d="M37 121C4 92 30 18 108 15Q197 9 209 100Q206 141 134 132Z"/>
 <path fill="#ba4819" d="M55 32q19 1 23 37q-11-19-33-28M69 25q22 0 25 30Q82 33 60 31M103 15q18 5 10 35q-2-26-19-33M24 72q29-13 42 13q-19-13-43-3"/></g>
 <g class="head"><path fill="url(#fur)" d="M127 76L127 28Q131 19 163 45Q180 40 193 48Q219 24 225 33L220 84C234 139 108 142 127 76"/>
 <path class="ear" fill="#ec841f" d="M127 65L127 28Q131 19 163 45L143 55Z M193 48Q219 24 225 33L222 70Z"/><path fill="#984721" d="M134 63L132 36L151 50M201 53L219 39L214 69M164 45l7 19 2-20M182 45l-4 18 11-16"/>
 <path fill="#fff0cb" d="M137 96Q153 96 174 79Q196 97 215 96Q207 126 172 125Q143 124 137 96"/>
 <g stroke="#45291e" fill="none" stroke-width="3" stroke-linecap="round"><path d="M141 78q10 10 19 0M190 78q9 10 19 0M164 99q7 6 11-2q3 8 11 1"/></g>
 <ellipse class="mouth" cx="175" cy="104" rx="9" ry="12" fill="#692c23"/>
 <path fill="#7a3021" d="M168 89Q175 85 182 89L175 97Z"/>
 <path stroke="#794621" fill="none" d="M150 91l-38-4M149 95l-39 5M198 92l39-2M197 96l40 9"/></g>
 <ellipse cx="184" cy="126" rx="27" ry="10" fill="#fff0ce"/>
 <g class="tail"><path d="M38 94Q53 146 159 120" stroke="#e37823" stroke-width="30" fill="none" stroke-linecap="round"/>
 <path d="M61 107l-11 24M89 114l-6 26M116 113l-1 26" stroke="#bc4e1b" stroke-width="9"/>
 <path d="M142 123l17-3" stroke="#fff1d2" stroke-width="29" stroke-linecap="round"/></g></svg>`
}
function line(sag){
 return `<svg width="100%" height="100%" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${['#523116','#bb793c','#ffda8c','#70411d'].map((c,i)=>`<path d="M-5 10 Q500 ${10+sag*2} 1005 10" fill="none" vector-effect="non-scaling-stroke" stroke="${c}" stroke-width="${[6,4.7,2.4,1.3][i]}" stroke-dasharray="${i===3?'2 4':'none'}"/>`).join('')}</svg>`
}
function life(ch,n){
 const garden=document.querySelector('#life')
 if(garden.dataset.scene===ch+'-'+n)return
 garden.dataset.scene=ch+'-'+n
 const visitor=ch===0?'<div class="visitor">'+cat()+'</div>':ch===1?
 '<div class="swifts">'+[1,2,3].map(k=>'<svg width="44" height="24" viewBox="0 0 44 24"><path d="M1 3 Q14 3 22 12 Q31 4 43 2 Q28 8 22 17 Q18 9 1 3" fill="#263e50"/></svg>').join('')+'</div>':
 '<div class="flies">'+Array.from({length:14},(_,k)=>'<i style="left:'+(k*37%100)+'%;top:'+(k*73%100)+'%;animation-delay:-'+k*1.35+'s"></i>').join('')+'</div>'
 const butterfly='<div class="butterfly"><i></i><b></b></div>'
 garden.innerHTML=(n>=3?visitor:'')+(n>=8&&ch!==2?butterfly:'')+(n>=6?'<div class="garland">'+[...Array(12)].map((_,i)=>'<i style="top:'+Math.round(Math.sin(i/11*Math.PI)*24)+'px;animation-delay:-'+i*.27+'s"></i>').join('')+'</div>':'')
}
function flourish(i){
 const type=i===1||i===14?'steam':i===5||i===6||i===17?'rain':i===19?'notes':[9,20,26,28,29].includes(i)?'stars':[10,11,12,16,21,22,23,24,25,27].includes(i)?'water':'petals'
 return '<div class="fx '+type+'">'+Array.from({length:10},(_,k)=>'<i style="--k:'+k+';left:'+(type==='steam'?42+k%4*4:6+k*9)+'%;top:'+(type==='steam'?42:type==='water'?62+k%3*11:10+k*23%70)+'%">'+(i===19?'♪':'')+'</i>').join('')+'</div>'
}


