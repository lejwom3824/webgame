"use strict";
/* ================= title / end screens ================= */
const SET=(()=>{try{return Object.assign({shake:true,tips:true,sound:true},JSON.parse(localStorage.getItem('ash-midgard-settings')||'{}'))}catch(e){return{shake:true,tips:true,sound:true}}})();
function saveSet(){try{localStorage.setItem('ash-midgard-settings',JSON.stringify(SET))}catch(e){}}
/* UI 크기 — 작게(기본) · 크게 · 매우 크게. 패널 · 버튼 · 패 카드가 함께 커짐 */
const UI_SIZE={s:{n:'작게',z:1,cl:1,cp:1,m:1},l:{n:'크게',z:1.2,cl:1.15,cp:1.1,m:1.2},x:{n:'매우 크게',z:1.4,cl:1.3,cp:1.2,m:1.3}},UI_NEXT={s:'l',l:'x',x:'s'};
const CFS0={land:L.land.cfs,port:L.port.cfs},DROP0={land:L.land.dropY,port:L.port.dropY};let UIZ=1;
function applyUI(){if(typeof applyMinVis==='function')applyMinVis();const u=UI_SIZE[SET.ui]||UI_SIZE.s;UIZ=u.z;stage.style.setProperty('--uiz',u.z);stage.style.setProperty('--uic',u.cl);stage.style.setProperty('--uip',u.cp);stage.style.setProperty('--uim',u.m);if(u.z>1)stage.dataset.ui=SET.ui;else delete stage.dataset.ui;
  L.land.cfs=CFS0.land*u.cl;L.port.cfs=CFS0.port*u.cp;
  L.land.dropY=DROP0.land-23.6*CFS0.land*(u.cl-1)*.92;L.port.dropY=handPortY()-32;
  if(S.C&&S.screen==='combat'){positionScene();renderCombat();layoutHand()}}
function handPortY(){/* 전투 중에는 내 체력 패널 위에 간격 막대가 붙어 패를 그만큼 내림 */return L.port.H-127-156*UIZ-23.6*L.port.cfs+(S.screen==='combat'&&S.C&&!S.C.over?36:0)}
function openScreen(html,o={}){const sc=$('#screen');sc.hidden=false;sc.className=o.dim?'dim':'';sc.style.top=o.full?'0':'';sc.innerHTML=html;return sc}

/* 1. 타이틀 */
/* 시작 메뉴 항목 (V2.39.83.23 시안) — 고르면 양옆 선과 마름모 */
const mItem=(n,sub)=>`<i></i><em></em><span>${n}${sub?`<small>${sub}</small>`:''}</span><em></em><i></i>`;
function showTitle(o={}){setTimeout(guideShow,0);
  S.screen='title';S.run=null;S.C=null;hideCombatUI();renderTop();closeModal();
  $('#redout').className='';
  const menu=!!o.menu;S.titleMenu=menu;const cs=loadSave();
  viewFor('title');startTitleScene();
  const sc=openScreen(`<div class="ttl${menu?' menu':''}" id="ttl" ${menu?'':'tabindex="0" role="button" aria-label="시작"'}>
    ${menu?`<div class="ttl-menu" style="${o.animate&&!REDUCED?'animation-delay:.25s':''}">
      ${slotCount()?`<button class="mbtn" id="mCont">${mItem('이어하기',`세계선 ${slotCount()} / ${SLOT_MAX}`)}</button>`:''}
      ${false&&cs?`<button class="mbtn" id="mContC">이어하기 · 세계수 등반<small>${(CDIFF[cs.diff]||CDIFF.easy).n} · ${cs.act===2?`2장 니다벨리르 · ${cs.floor||0}막`:`${cs.floor} / ${ROWS}막`} · ${cs.mode==='dain'?'다인모드':`Lv ${cs.lvl}`}</small></button>`:''}
      <button class="mbtn pri" id="mClimb">${mItem('세계수 등반')}</button>
      <button class="mbtn" id="mOut">${mItem('게임 외','튜토리얼 · 훈련장 · 보관함 · 저장 기록 · 패치 내역')}</button>
      <button class="mbtn" id="mSet">${mItem('설정')}</button></div>`:`<div class="ttl-tap" id="ttlTap"><i></i><em></em><b>게임 시작</b><em></em><i></i></div>`}</div>`,{full:true});
  if(!menu){
    const el=$('#ttl');el.focus({preventScroll:true});
    const go=()=>{if(S.screen!=='title')return;showTitle({menu:true,animate:true})};
    el.addEventListener('click',go);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  }else{
    $('#mClimb').onclick=()=>{endTitleScene();climbStart()};$('#mOut').onclick=openOutMenu;$('#mSet').onclick=openSettings;
    if($('#mCont'))$('#mCont').onclick=()=>{endTitleScene();openSlots('load')};
    if(false)$('#mContC').onclick=()=>{S.run=migrateRun(cs);syncUID();transition(resumeAt)};
  }
}
