"use strict";
/* ================= 2장 시간 (V2.45) =================
   「카드구상」 · 2장 조율안 (2026-12-10 결정): 이동 1칸 10분, 전투 1턴 1분, 시간 보내기 10분마다 최대 체력 1%,
   여관은 거기에 1시간마다 4%를 더 회복 (1시간 10% · 8시간 80%), 여관은 1시간 단위로 머물고 값도 시간당
   중앙정부 문은 20시간이 넘으면 열림 · 문이 열린 뒤 바깥에 머물수록 압박 단계가 오름 (강제 진입 없음, 소유자 결정)
   ★ 상점 · 사건 시간, 여관 값, 단계별 인상률은 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) */
const T2={move:10,shop:20,event:20,turn:1,pass:.01,innPlus:.04,innHour:1000,door:20};
/* 압박 단계: 0 문 닫힘(0~20시간) · 1 20~30시간 · 2 30~40시간 · 3 40시간 이후 */
const T2_STAGE_PRICE=[1,1.15,1.3,1.5],T2_STAGE_INN=[1,1.5,2,3],T2_STAGE_N=['','문 열림','통제 강화','바깥 생활 붕괴'];
function t2Now(){const r=S.run;if(!r)return 0;const st=ensureStock(r);if(r.t2==null||r.t2<st.h*60)r.t2=st.h*60;return r.t2}
/* 시간을 보냄 — 1시간을 넘길 때마다 주가 · 자명종 · 문이 함께 움직임 */
function timeAdd(min,skip){const r=S.run;if(!r||r.act!==2||!(min>0))return;const st=ensureStock(r);t2Now();r.t2+=min;while(st.h<Math.floor(r.t2/60))stockTick(skip);try{renderTop()}catch(e){}}
function t2Stage(){const h=t2Now()/60;return h<20?0:h<30?1:h<40?2:3}
const t2Fmt=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),mm=m%60;return h?`${h}시간${mm?` ${mm}분`:''}`:`${mm}분`};
function t2DoorLeft(){const left=T2.door*60-t2Now();return left>0?`문까지 ${t2Fmt(left)}`:'곧 열림'}
/* 실시간 시계 (V3.0 · 통합본 18-3) — 평소(지도 · 상점 · 사건 · 여관)에는 실제 1초마다 1초씩 흐름. 전투는 턴마다 1분, 이동 · 시간 보내기 · 잠자기는 건너뜀.
   창이 가려졌거나 메뉴 · 대화 장면 · 화면 전환 중에는 멈춤. 1시간을 넘기면 주가 · 자명종 · 문이 함께 움직임. */
const t2FmtS=m=>{const t=Math.max(0,Math.floor(m*60+1e-6)),h=Math.floor(t/3600),mm=Math.floor(t%3600/60),ss=String(t%60).padStart(2,'0');return h?`${h}시간 ${mm}분 ${ss}초`:`${mm}분 ${ss}초`};
const T2_LIVE=new Set(['map','shop','event','rest']);
let t2Sv=0;
function t2Tick(){const r=S.run;if(!r||r.act!==2||!r.m2||!T2_LIVE.has(S.screen)||document.hidden||S.busy||S.modalLock)return;const md=$('#modal');if(md&&!md.hidden)return;if($('.vn-top'))return;
  const st=ensureStock(r);t2Now();r.t2+=1/60;
  if(st.h<Math.floor(r.t2/60)){while(st.h<Math.floor(r.t2/60))stockTick();try{jmDoor()}catch(e){}try{renderTop()}catch(e){}save();return}
  const c=$('#t2c');if(c)c.textContent=t2FmtS(r.t2)+' 경과';if(++t2Sv>=30){t2Sv=0;save()}}
setInterval(t2Tick,1000);
function t2Chip(){const r=S.run;if(!r||r.act!==2)return'';const s=t2Stage();return`<span class="tb-chip" id="t2c">${t2FmtS(t2Now())} 경과</span>${s?`<span class="tb-chip" style="color:${s>=2?'#ef9a8c':'var(--brass-hi)'}">${T2_STAGE_N[s]}</span>`:`<span class="tb-chip">${t2DoorLeft()}</span>`}`}
/* 문이 열린 뒤 물가 상승 · 친호도 낮은 공방부터 상점을 닫음 */
const t2PriceMul=()=>T2_STAGE_PRICE[t2Stage()];
function t2ShopClosed(ws){const s=t2Stage();if(s<2||!FAV_WS.includes(ws)||isFriend(ws)||S.run.guild===ws)return false;return favOf(ws)<(s>=3?70:30)}
/* 전투 시간 — 끝날 때 턴 수만큼 */
function t2Combat(C){if(!C||C.t2Done)return;C.t2Done=true;timeAdd((C.turn||1)*T2.turn)}
/* 시간 보내기 · 잠자기 — 10분마다 최대 체력 1% (30시간이 지나면 잠자기 회복 절반) */
function openPass(){const r=S.run,m=$('#modal');m.hidden=false;const per=r.maxHp*T2.pass,slow=t2Stage()>=2,amt=(min,sl)=>Math.max(1,Math.round(per*(min/10)*(sl&&slow?.5:1)));
  const opt=(min,lab,sleep)=>{const h=amt(min,sleep);return`<button class="choice" data-min="${min}" data-sl="${sleep?1:0}"><b>${lab}</b><span>${t2Fmt(min)} · 체력 +${h}${sleep&&slow?' · 통제 때문에 잠이 얕다':''}</span></button>`};
  m.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%)"><div class="maphead"><div><div class="psub">${t2Fmt(t2Now())} 경과 · 체력 ${r.hp} / ${r.maxHp}</div><div class="ptitle">시간 보내기</div></div><button class="btn-ghost" id="pClose">돌아가기</button></div>
    <div class="ptext">자리에 앉아 숨을 돌린다. 시간이 흐르는 동안 우편과 자명종도 함께 흐른다.</div>
    <div class="choices">${opt(10,'10분')}${opt(30,'30분')}${opt(60,'1시간')}${opt(480,'잠자기',true)}</div></div>`;
  $('#pClose').onclick=()=>{closeModal();showMap()};
  m.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{const min=+b.dataset.min,sl=b.dataset.sl==='1',h=amt(min,sl);
    r.hp=Math.min(r.maxHp,r.hp+h);timeAdd(min);jmAct();save();closeModal();toast(sl?'잠자기':'시간 보내기',`${t2Fmt(min)}이 지났다 · 체력 +${h}`);showMap()})}
/* 여관 — 1시간 단위, 1시간에 10% (시간 보내기 1% × 6 + 여관 4%), 값은 시간당, 문이 열린 뒤 단계마다 오름 */
function innPrice(){return Math.round(T2.innHour*T2_STAGE_INN[t2Stage()])}
function showInn(){const r=S.run;S.screen='shop';viewFor('shop');renderTop();hideCombatUI();const per=r.maxHp*(T2.pass*6+T2.innPlus),price=innPrice();
  const row=hrs=>{const cost=price*hrs,amt=Math.round(per*hrs),off=r.gold<cost||r.hp>=r.maxHp;return`<button class="choice" data-h="${hrs}" ${off?'disabled':''}><b>${hrs}시간 쉰다</b><span>${money(cost)} · 체력 +${amt}${r.gold<cost?' · 돈이 모자란다':''}</span></button>`};
  const sc=openScreen('',{dim:true});sc.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%)"><div><div class="psub">니다벨리르 · 1시간 ${money(price)}</div><div class="ptitle">여관</div></div><div class="ptext">상점인 줄 알았는데 침대가 놓여 있다. 주인이 시간당 값부터 부른다.</div>
    <div class="lines"><div><span>체력</span><b>${r.hp} / ${r.maxHp}</b></div><div><span>보유</span><b>${money(r.gold)}</b></div><div><span>시간</span><b>${t2Fmt(t2Now())} 경과</b></div></div>
    <div class="choices">${[1,2,4,8].map(row).join('')}<button class="choice" id="iLeave"><b>떠난다</b></button></div></div>`;
  sc.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const hrs=+b.dataset.h,cost=price*hrs;if(r.gold<cost||r.hp>=r.maxHp)return;r.gold-=cost;r.hp=Math.min(r.maxHp,r.hp+Math.round(per*hrs));timeAdd(hrs*60);jmAct();save();renderTop();showInn()});
  $('#iLeave').onclick=()=>{r.at=null;save();showMap()}}
