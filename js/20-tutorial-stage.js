"use strict";
/* ================= 튜토리얼 개편 (V2.39.82.22) — 문서 화면과 튜토리얼 탭 =================
   기초 튜토리얼: 단계로 나눔(0-1 카드 보기 · 0-2 공격하기 · 0-3 버프 · 0-4 적의 차례 · 0-5 방어와 턴 종료), 단계마다 제목 화면, 위쪽 진행 표시
   할 행동은 표시로 알려 줌(누르기 · 끌어서 체력바에 놓기 + 손가락 움직임), 카드 뒤집기는 직접 누름, 내 공격 결과와 적의 카드마다 멈춤
   상황 튜토리얼(1-x): 상황 튜토리얼을 켠 판에서 처음 그 상황이 될 때 한 번씩 · 정예 소개는 튜토리얼 판에서만
   튜토리얼 목록: 게임 외 → 튜토리얼에서 골라 진행 · 세계수 등반은 처음인 것 같을 때만 튜토리얼로 넘어갈지 물음 */
const TB_STAGES=[['0-1','카드 보기'],['0-2','공격하기'],['0-3','버프'],['0-4','적의 차례'],['0-5','방어와 턴 종료']];
const SIT_LIST=[
  ['1-1','지도',['갈래 중 하나를 골라 다음 막으로 나아갑니다.','5막과 10막은 정예, 15막은 보스입니다.','12막부터 15막까지는 한 길입니다. 12막 전투, 13막 휴식, 14막 전투, 15막 보스.']],
  ['1-2','휴식·상점·사건',['휴식 막에서는 최대 체력의 25%를 회복합니다.','상점 막에서는 실링으로 카드를 삽니다.','사건 막에서는 선택지를 골라 결과를 받습니다.']],
  ['1-3','보상과 보관함',['전투에서 이기면 실링과 카드 보상을 받습니다.','얻거나 산 카드는 보관함으로 갑니다. 덱에 넣어야 전투에서 쓸 수 있습니다.','왼쪽 아래 덱·보관함 버튼으로 편성합니다.']],
  ['1-4','여러 적 전투',['공격 카드를 끌어 놓은 적이 대상이 됩니다.','적을 누르면 그 적의 상태창이 열립니다.','쓰러진 적의 자리는 뒤의 적이 채웁니다.']],
  ['1-5','적의 패시브',['적마다 가진 능력이 있습니다.','적을 누르면 상태창 아래쪽에서 패시브를 볼 수 있습니다.']],
  ['1-6','적의 궁극기 예고',['화면이 어두워지고 적의 눈이 빛나면 적이 궁극기를 준비한 것입니다.','적이 카드를 낼 때 궁극기가 가장 먼저 나옵니다.']],
  ['1-7','숙련도와 자세',['검 카드를 쓸 때마다 숙련도가 오릅니다.','단계가 오르면 자세를 고르고, 고른 자세 카드 3장이 덱에 들어옵니다.']],
  ['1-8','합성 카드',['숙련도 5단계부터 같은 카드 3장이 패에 모이면 합성 카드 1장이 됩니다.','갈라내기는 해체 검식, 일섬은 대절단, 검도는 신검합일, 발도술은 연속절단이 됩니다.','쓴 뒤 합성 카드와 재료 3장은 2턴 동안 패에서 빠집니다.','합성 카드의 패시브는 다음 턴부터 그 전투 동안 붙습니다.']],
  ['1-9','정예 소개 · 이단심문관',null,'inquisitor'],
  ['1-10','정예 소개 · 노르드교 이행자',null,'nordJudge'],
  ['1-11','남은 거리와 명중',['상대가 가까울수록 나와 상대 모두 명중이 오르고 회피가 내려갑니다.','남은 거리가 1이면 가장 가깝고, 남은 거리가 가득 차 있으면 가장 멉니다.']],
];
const TBL_KEY='ash-midgard-tutdone-v2',TBASK_KEY='ash-midgard-tbask-v1';
const tbLDone=()=>{try{return JSON.parse(localStorage.getItem(TBL_KEY)||'{}')}catch(e){return{}}};
const tbLMark=k=>{try{const o=tbLDone();o[k]=1;localStorage.setItem(TBL_KEY,JSON.stringify(o))}catch(e){}};
const sitTutOn=()=>SET.sitTut!==false;

/* ---- 단계 제목 · 내 공격 결과 · 직접 뒤집기를 기존 단계 목록에 끼워 넣음 ---- */
(function(){
  const st=(code)=>({m:'say',stage:code});
  const res={m:'say',pre:()=>wait(250),hl:()=>$('#eplate .ebar'),tf:()=>{const C=S.C;return C&&C.cardDmg>0?`적중했습니다. 데미지 ${C.cardDmg}.`:'빗나갔습니다. 데미지가 들어가지 않았습니다.'}};
  const flip=id=>({m:'flip',pre:()=>wait(200),hl:()=>TH.card(id),w:'flip'});
  const fix=(list,fn)=>{const out=fn(list.slice());list.length=0;list.push(...out)};
  fix(TB1,a=>{
    const i7=a.findIndex(x=>x.w==='mePanel'),iRes=a.findIndex(x=>x.m==='play'&&x.id==='slash'),iGap=a.findIndex(x=>x.pre&&/gap/.test(String(x.pre))&&x.m==='say'),
      iBr=a.findIndex(x=>x.pre&&/breath/.test(String(x.pre))),iSt=a.findIndex(x=>x.m==='say'&&x.hl&&/c_stance/.test(String(x.hl)));
    const vuln=a.findIndex(x=>x.m==='say'&&!x.t&&x.post===tbUnaim);if(vuln>=0)a[vuln].t='취약이 붙어 받는 데미지가 커졌습니다.';
    const aim=a.findIndex(x=>x.post===tbUnaim&&x.t&&/가할 데미지/.test(x.t));if(aim>=0)a[aim].t='카드를 적에게 가져가면 상대에게 가할 데미지가 미리 보입니다.';
    const o=[];a.forEach((x,i)=>{if(i===0)o.push(st('0-1'));if(i===i7)o.push(st('0-2'));if(i===iSt)o.push(st('0-3'));if(i===iGap)o.push(flip('gap'));if(i===iBr)o.push(flip('breath'));o.push(x);if(i===iRes)o.push(res)});return o});
  fix(TB2,a=>{
    const iSh=a.findIndex(x=>x.hl&&/shield/.test(String(x.hl))),iFl=a.findIndex(x=>x.m==='say'&&x.pre&&/tbFlip\('slash'/.test(String(x.pre)));
    const o=[];a.forEach((x,i)=>{if(i===0)o.push(st('0-4'));if(i===iSh)o.push(st('0-5'));if(i===iFl)o.push(flip('slash'));o.push(x)});return o});
})();
/* 단계 목록에서 지금 단계 */
function tbStageNow(){const T=S.tb;if(!T)return null;for(let j=T.i;j>=0;j--){const x=T.list[j];if(x&&x.stage)return x.stage}return T.stage0||null}
/* 위쪽 진행 표시 + 건너뛰기 */
function tbProg(){let p=$('#tbprog');const T=S.tb;if(!T||T.kind!=='basic'){if(p)p.hidden=true;return}
  if(!p){p=document.createElement('div');p.id='tbprog';stage.appendChild(p);p.addEventListener('pointerdown',e=>e.stopPropagation(),true);p.addEventListener('click',e=>{if(e.target.closest('#tbSkip')){e.stopPropagation();tbSkip()}},true)}
  const cur=tbStageNow(),k=TB_STAGES.findIndex(x=>x[0]===cur),h=`<span class="tp-t">기초 튜토리얼 · ${cur||''} ${k>=0?TB_STAGES[k][1]:''}</span><span class="tp-d">${TB_STAGES.map((x,i)=>`<i class="${i<k?'on':i===k?'now':''}"></i>`).join('')}</span><button id="tbSkip">건너뛰기</button>`;
  if(p._h!==h){p._h=h;p.innerHTML=h}p.hidden=false}
setInterval(tbProg,200);
/* 적의 차례 · 적이 낸 카드마다 멈춤 — 누르면 계속 */
function tbPauseBox(title,sub){const T=S.tb;if(!T||REDUCED&&false)return Promise.resolve();T.paused=true;tbDraw();
  const b=document.createElement('div');b.id='tbpause';b.innerHTML=`<div class="tpb"><b>${title}</b>${sub?`<span>${sub}</span>`:''}<em>누르면 계속</em></div>`;stage.appendChild(b);
  return new Promise(res=>{const go=e=>{e.stopPropagation();e.preventDefault();b.remove();if(S.tb===T){T.paused=false;tbDraw()}res()};setTimeout(()=>b.addEventListener('pointerdown',go),350)})}
/* 건너뛰기 */
function tbSkip(){const T=S.tb;if(!T)return;S.tb=null;tbDraw();const C=S.C;if(C)C.over=true;S.busy=false;hideCombatUI();$('#tbpause')?.remove();
  if(S.tbMenu){tbMenuBack();return}
  setTutDone(true);S.run=null;S.C=null;S.tbHands=null;S.hero=S.hero0;S.hero0=null;const f=S.tbDone;S.tbDone=null;f?f():transition(showClimbPrep)}
function tbMenuBack(){S.tbMenu=false;S.tb=null;S.run=null;S.C=null;S.tbHands=null;S.hero=S.hero0;S.hero0=null;S.busy=false;hideCombatUI();transition(()=>{showTitle({menu:true});endTitleScene();openTutMenu()})}
/* 목록에서 고른 단계만 진행 */
function tbLesson(code){const n=['0-1','0-2','0-3'].includes(code)?1:2,L=n===1?TB1:TB2,i0=L.findIndex(x=>x.stage===code);let i1=L.findIndex((x,j)=>j>i0&&x.stage);if(i1<0)i1=L.length;
  const part=L.slice(i0,i1);S.hero0=S.hero;S.run=tbHero();S.tbMenu=code;S.tbDone=null;const r=S.run;r.hp=r.maxHp;S.tbN=n;const E=tbFoe(n);
  if(code==='0-3'){E.hp=Math.min(E.hp,tbDmg(60))}
  r.at={kind:'combat',enemy:E};S.tbHands=n===1?{1:code==='0-3'?['slash','c_stance','breath']:['slash','slash','gap','gap','breath','c_stance']}:{1:['guard','slash','slash','slash','slash'],2:['slash','slash']};
  transition(()=>{resumeAt();setTimeout(()=>tbStart(part,{kind:'basic',end:()=>{tbLMark(code);tbMenuBack()}}),700)})}
/* 상황 튜토리얼 카드 */
function sitCardHTML(code){const it=SIT_LIST.find(x=>x[0]===code);if(!it)return'';const[,n,lines,foe]=it;
  if(foe){const d=ENEMY[foe],E=makeEnemy(foe),pas=(d.passives||[]).map(p=>Array.isArray(p)?p:[p.n||p.name||p,p.t||p.text||'']),ult=Object.keys(d.deck||{}).find(k=>ACT[k]&&ACT[k].ult);
    return`<div class="sitc foe"><div class="sit-h"><span>${code}</span><b>${n}</b></div><div class="sit-foe"><div class="sit-art">${imgArt(foe,E.name)}</div><div class="sit-info">
      <div class="sit-nm">${E.name}<small>${E.sub?E.sub+' · ':''}정예 · Lv ${E.lv}</small></div>
      ${pas.map(([pn,pt])=>`<div class="sit-row"><b>${pn}</b><span>${pt||(typeof statusRule==='function'?statusRule(pn):'')}</span></div>`).join('')}
      ${ult?`<div class="sit-row ult"><b>궁극기 · ${ult.split('-').slice(1).join('-')||ult}</b><span>${actText(ult)}</span></div>`:''}</div></div></div>`}
  return`<div class="sitc"><div class="sit-h"><span>${code}</span><b>${n}</b></div>${lines.map(l=>`<p>${l}</p>`).join('')}</div>`}
function sitShow(code,o={}){return new Promise(res=>{const m=$('#modal');m.hidden=false;S.modalLock=true;
  m.innerHTML=`<div class="panel sitp" style="width:min(${SIT_LIST.find(x=>x[0]===code)[3]?760:560}px,100%)">${sitCardHTML(code)}<div class="choices" style="flex-direction:row;justify-content:center;margin-top:14px"><button class="btn-main" id="sitOk">${o.menu?'목록으로':'확인'}</button></div></div>`;
  $('#sitOk').onclick=()=>{S.modalLock=false;closeModal();tbLMark(code);res()}})}
/* 판 안에서: 상황 튜토리얼을 켠 판이고 아직 안 본 칸이면 한 번 */
async function sitTry(code){const r=S.run;if(!r||!r.sit||r.tutB||r.train||S.tb||!sitTutOn()||sitSeen(code))return;
  if((code==='1-9'||code==='1-10')&&!r.tutRun)return;/* 정예 소개는 튜토리얼 판에서만 */
  sitMark(code);await sitShow(code)}
/* 튜토리얼 목록 (게임 외 → 튜토리얼) */
function openTutMenu(){const m=$('#modal');m.hidden=false;const D=tbLDone();
  const row=(c,n)=>`<button class="tlrow${D[c]?' done':''}" data-tl="${c}"><i>${c}</i><b>${n}</b><em>${D[c]?'완료':''}</em></button>`;
  m.innerHTML=`<div class="panel tlpanel" style="width:min(760px,100%)"><div class="maphead"><div><div class="psub">게임 외</div><div class="ptitle">튜토리얼</div></div><button class="btn-ghost" id="tlX">닫기</button></div>
    <div class="tlgrp"><div class="tlh">0 · 기초</div>${TB_STAGES.map(([c,n])=>row(c,n)).join('')}</div>
    <div class="tlgrp"><div class="tlh">1 · 미드가르드</div>${SIT_LIST.map(([c,n])=>row(c,n)).join('')}</div>
    <div class="tlgrp"><div class="tlh">2 · 니다벨리르</div><div class="hint" style="text-align:left">2장이 열리면 채워진다</div></div></div>`;
  $('#tlX').onclick=()=>{closeModal();openOutMenu()};
  m.querySelectorAll('[data-tl]').forEach(b=>b.onclick=async()=>{const c=b.dataset.tl;if(c.startsWith('0-')){closeModal();endTitleScene();tbLesson(c)}else{await sitShow(c,{menu:true});openTutMenu()}})}
/* 게임 외 — 튜토리얼 · 훈련장 · 보관함 */
function openOutMenu(){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div class="ptitle">게임 외</div><button class="btn-ghost" id="ogX">닫기</button></div><div class="choices">
    <button class="choice" id="mTut"><b>튜토리얼</b><span>0 기초 · 1 미드가르드 — 골라서 진행</span></button>
    <button class="choice" id="mTrain"><b>훈련장</b><span>모든 카드를 써 볼 수 있다 · 봇 상태 조절 · 정예 처치 · 본 게임과 별개</span></button>
    <button class="choice" id="mLinks"><b>연계</b><span>${Object.keys(linkSeen()).length?`${Object.keys(linkSeen()).length}개 발견`:'아직 발견한 연계가 없다'}</span></button>
    <button class="choice" id="mVault"><b>보관함</b><span>${memoSeen().length?`${memoSeen().length}장`:'아직 모은 것이 없다...'}</span></button>
    <button class="choice" id="mSlots"><b>저장 기록</b><span>세계선 ${slotCount()} / ${SLOT_MAX}</span></button>
    <button class="choice" id="mPatch"><b>패치 내역</b><span>${PATCH[0][0]}</span></button>
    <button class="choice" id="mCred"><b>소리 출처</b><span>효과음을 만든 사람들</span></button>
    <button class="choice" id="mDev"><b>개발자 모드</b><span>2장 건너뛰기 · 카드 넣기 · 적 고르기</span></button></div></div>`;
  $('#mSlots').onclick=()=>openSlots('manage',openOutMenu);$('#mPatch').onclick=()=>openPatch(openOutMenu);$('#mDev').onclick=()=>{S.devBack=openOutMenu;openDevMenu()};
  $('#mCred').onclick=openCredits;$('#ogX').onclick=closeModal;$('#mTut').onclick=openTutMenu;$('#mTrain').onclick=()=>{closeModal();endTitleScene();openTrain()};$('#mVault').onclick=()=>{closeModal();openVault(openOutMenu)};$('#mLinks').onclick=()=>{closeModal();openLinks(openOutMenu)}}
/* 소리 출처 — 받아 쓴 효과음의 제목 · 만든 사람 · 라이선스 (CC BY 는 표기가 조건) */
function openCredits(){const m=$('#modal');m.hidden=false;const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  m.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="maphead"><div class="ptitle">소리 출처</div><button class="btn-ghost" id="crX">돌아가기</button></div><div class="choices">${SFX_CREDIT.map(c=>`<div class="choice" style="cursor:default"><b>${esc(c[0])}</b><span>“${esc(c[1])}” — ${esc(c[2])} · ${esc(c[3])} · ${esc(c[4])}</span></div>`).join('')}</div></div>`;$('#crX').onclick=openOutMenu}
/* 세계수 등반: 처음인 것 같을 때만 튜토리얼로 넘어갈지 물음 */
const tbAsked=()=>{try{return localStorage.getItem(TBASK_KEY)==='no'}catch(e){return false}};
function climbStart(){if(tutDone()||tbAsked()){S.sitOn=sitTutOn();S.tutRun=false;return transition(showClimbPrep)}tbAsk()}
