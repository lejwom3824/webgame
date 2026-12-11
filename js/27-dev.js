"use strict";
/* ================= 개발자 모드 (설정 → 개발자 모드) — 2장 시험용 =================
   2장 건너뛰기 · 공방 카드 넣기 · 2장 적과 바로 싸우기 · 체력/돈 · 전투 중 불씨/적 체력 */
const DEV_WS=['stein','kriv','ash','remi','krim'];
let devWs='stein',devN=1;
/* 개발자 도구를 쓴 등반은 flags.dev로 표시 (일반 기록과 구분) */
function devRunOk(act2){const r=S.run;if(!r||!r.deck){toast('개발자 모드','진행 중인 등반이 없다');return null}
  if(act2&&!(r.act===2&&r.m2)){toast('개발자 모드','2장 지도에 들어간 뒤에 쓸 수 있다');return null}r.flags=r.flags||{};r.flags.dev=1;return r}
function devWsCards(ws){return(WS2[ws]&&WS2[ws].cards||[]).filter(k=>CARDS[k])}
function devAct2Foes(tier){return Object.keys(ENEMY).filter(k=>ENEMY[k].act2&&ENEMY[k].tier===tier)}
function openDevMenu(){
  const m=$('#modal');m.hidden=false;const r=S.run,C=S.C,inC=!!(C&&!C.over);
  const btn=(id,b,s)=>`<button class="choice" id="${id}"><b>${b}</b>${s?`<span>${s}</span>`:''}</button>`;
  m.innerHTML=`<div class="spanel"><div class="shead"><button class="ibtn" id="mClose" aria-label="뒤로">${I_BACK}</button><h2>개발자 모드</h2></div>
    <div class="psub" style="margin:4px 0 8px">${r&&r.deck?`지금: ${r.act}장 · 체력 ${Math.round(r.hp)}/${Math.round(r.maxHp)} · 덱 ${r.deck.length}장`:'진행 중인 등반 없음'}</div>
    <div class="choices" style="display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto">
      ${btn('dvSkip','2장으로 건너뛰기','1장을 건너뛰고 낙하 장면부터 시작 (등반이 없으면 새로 만듦)')}
      ${btn('dvCards','2장 카드 넣기','공방별 카드를 덱에 1장씩 추가하거나, 덱을 그 공방 카드로 바꿈')}
      ${btn('dvFight','2장 적과 싸우기','일반 적 · 정예를 골라 바로 전투 (2장 지도에서)')}
      ${btn('dvHeal','체력 가득','현재 체력을 최대 체력까지')}
      ${btn('dvGold','돈 +100000','상점 시험용')}
      ${inC?btn('dvEnergy','불씨 99','이번 전투, 지금 턴만'):''}
      ${inC?btn('dvFoe1','적 체력 1','지금 전투의 모든 적'):''}
    </div></div>`;
  $('#mClose').onclick=()=>{const b=S.devBack;S.devBack=null;if(b)b();else closeModal()};
  $('#dvSkip').onclick=()=>{S.setBack=null;skipToA2();if(S.run&&S.run.flags){S.run.flags.dev=1;save()}};
  $('#dvCards').onclick=()=>{if(devRunOk())openDevCards()};
  $('#dvFight').onclick=()=>{if(devRunOk(true))openDevFight()};
  $('#dvHeal').onclick=()=>{const r=devRunOk();if(!r)return;r.hp=r.maxHp;save();try{renderTop()}catch(e){}toast('개발자 모드','체력 가득');openDevMenu()};
  $('#dvGold').onclick=()=>{const r=devRunOk();if(!r)return;r.gold=(r.gold||0)+100000;save();try{renderTop()}catch(e){}toast('개발자 모드','돈 +100000');openDevMenu()};
  if(inC){$('#dvEnergy').onclick=()=>{S.C.energy=99;try{renderCombat()}catch(e){}toast('개발자 모드','불씨 99')};
    $('#dvFoe1').onclick=()=>{for(const f of liveFoes())f.hp=1;try{renderCombat()}catch(e){}toast('개발자 모드','적 체력 1')}}
}
function openDevCards(){
  const m=$('#modal'),r=S.run,ids=devWsCards(devWs),have=id=>r.deck.filter(c=>c.id===id).length;
  const R={rare:'희귀',hero:'영웅'};
  m.innerHTML=`<div class="spanel" style="width:min(720px,100%)"><div class="shead"><button class="ibtn" id="mClose" aria-label="개발자 모드로">${I_BACK}</button><h2>2장 카드 넣기</h2></div>
    <div class="seg" role="radiogroup" aria-label="공방">${DEV_WS.map(k=>`<button role="radio" data-dw="${k}" aria-checked="${devWs===k}">${WS2[k].n.replace(' 공방','')}</button>`).join('')}</div>
    <div style="display:flex;gap:6px;margin:8px 0"><button class="btn-main" id="dvAll">전부 1장씩 추가 (${ids.length}장)</button><button class="btn-main" id="dvSwap">덱을 이 공방 카드로 바꾸기</button></div>
    <div class="psub">카드를 누르면 덱에 1장 추가 · 지금 덱 ${r.deck.length}장</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:4px;max-height:52vh;overflow:auto;margin-top:6px">
      ${ids.map(id=>{const d=CARDS[id];return`<button class="choice" data-dc="${id}" title="${String(d.text||'').replace(/"/g,'&quot;')}"><b>${d.name} <small>${d.cost} · ${R[d.rar]||d.rar||''}</small></b><span>${have(id)?`덱에 ${have(id)}장`:''}</span></button>`}).join('')}
    </div></div>`;
  $('#mClose').onclick=openDevMenu;
  m.querySelectorAll('[data-dw]').forEach(b=>b.onclick=()=>{devWs=b.dataset.dw;openDevCards()});
  m.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>{r.deck.push({uid:UID++,id:b.dataset.dc});save();toast('덱',`${CARDS[b.dataset.dc].name} 추가`);openDevCards()});
  $('#dvAll').onclick=()=>{for(const id of ids)r.deck.push({uid:UID++,id});save();toast('덱',`${WS2[devWs].n} 카드 ${ids.length}장 추가`);openDevCards()};
  $('#dvSwap').onclick=()=>confirmBox('덱 바꾸기',`지금 덱(${r.deck.length}장)을 지우고 ${WS2[devWs].n} 카드 ${ids.length}장으로 바꾼다.`,'바꾼다',()=>{r.deck=ids.map(id=>({uid:UID++,id}));save();toast('덱',`${WS2[devWs].n} 카드로 바꿈`);openDevCards()});
}
function openDevFight(){
  const m=$('#modal'),row=(t,ks)=>`<div class="psub" style="margin-top:8px">${t}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:4px">${ks.map(k=>`<button class="choice" data-df="${k}"><b>${ENEMY[k].name}</b><span>${ENEMY[k].ws?WS2[ENEMY[k].ws]?WS2[ENEMY[k].ws].n:ENEMY[k].ws:''}</span></button>`).join('')}</div>`;
  m.innerHTML=`<div class="spanel" style="width:min(720px,100%)"><div class="shead"><button class="ibtn" id="mClose" aria-label="개발자 모드로">${I_BACK}</button><h2>2장 적과 싸우기</h2></div>
    <div class="sopt"><span>일반 적 마릿수</span><div class="seg" role="radiogroup" aria-label="마릿수">${[1,2,3].map(n=>`<button role="radio" data-dn="${n}" aria-checked="${devN===n}">${n}</button>`).join('')}</div></div>
    <div style="max-height:58vh;overflow:auto">${row('일반 적',devAct2Foes('normal'))}${row('정예',devAct2Foes('elite'))}${row('보스',devAct2Foes('boss'))}</div></div>`;
  $('#mClose').onclick=openDevMenu;
  m.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>{devN=+b.dataset.dn;openDevFight()});
  m.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{const k=b.dataset.df,n=ENEMY[k].tier==='normal'?devN:1,r=S.run;
    S.setBack=null;closeModal();r.at={kind:'combat',enemies:[...Array(n)].map(()=>makeEnemy(k)),node:null,dev:true};save();transition(resumeAt)});
}
