"use strict";
/* ================= 장면 연출 (위아래 검은 띠) =================
   cine(lines,done,opt) — lines:[[말하는 이,대사],…] 한 줄씩, 누르면 글자가 먼저 다 나오고 한 번 더 누르면 다음 줄
   opt.pic: 띠 사이에 깔 그림(HTML) */
function cine(lines,done,opt){opt=opt||{};const old=document.getElementById('cine');if(old)old.remove();
  const v=document.createElement('div');v.id='cine';
  v.innerHTML=`<div class="cn-pic">${opt.pic||''}</div><div class="cn-bar t"></div><div class="cn-bar b"><div class="cn-name"></div><div class="cn-tx"></div></div><button class="cn-skip">건너뛰기</button>`;
  stage.appendChild(v);S.modalLock=true;
  const nm=v.querySelector('.cn-name'),tx=v.querySelector('.cn-tx');let i=-1,k=0,cur='',tmr=0,over=false;
  const end=()=>{if(over)return;over=true;clearTimeout(tmr);S.modalLock=false;v.classList.add('out');setTimeout(()=>{v.remove();if(done)done()},REDUCED?0:450)};
  const step=()=>{k++;tx.textContent=cur.slice(0,k);if(k<cur.length)tmr=setTimeout(step,55)};
  const next=()=>{if(over)return;if(k<cur.length){clearTimeout(tmr);k=cur.length;tx.textContent=cur;return}
    i++;if(i>=lines.length)return end();nm.textContent=lines[i][0]||'';cur=lines[i][1];k=0;tx.textContent='';
    if(REDUCED){k=cur.length;tx.textContent=cur}else tmr=setTimeout(step,180)};
  v.onclick=next;v.querySelector('.cn-skip').onclick=e=>{e.stopPropagation();end()};
  requestAnimationFrame(()=>v.classList.add('on'));setTimeout(next,REDUCED?0:500)}
/* 1장 — 노른교 성직자를 처음 쓰러뜨린 뒤 */
function cineCurse(name,done){
  const pic=`<div class="cn-wall"></div><img class="cn-priest" src="img/foe/priest.webp" alt=""><svg class="cn-me" viewBox="0 0 200 420" aria-hidden="true"><path d="M100 18c20 0 34 16 34 38s-12 38-34 38-34-16-34-38 14-38 34-38zM46 420l6-200c2-60 18-104 48-104s46 44 48 104l6 200z"/></svg>`;
  cine([[name,'저를 살려놔도'],[name,'이미 낙인이 찍히셧답니다...?'],[name,'큰일나신거에요 당신..']],done,{pic})}
