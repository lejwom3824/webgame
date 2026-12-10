"use strict";
/* ================= 공방 대련장 (V2.30.51.14) =================
   각 지역 끝의 공방 막. 언제든 그만둘 수 있고, 지면 체력 1로 나옴. 이기면 그 공방 카드 3장 중 1장과 실링.
   정예에게 도전 — 공방마다 한 번만 이길 수 있고, 이기면 그 공방의 값비싼 카드 중에서 고름. 적대로 이어지지 않고 경험치도 없음. */
const SPAR_FOE={stein:['mech'],kriv:['porter'],remi:['server'],ash:['weaver','keeper'],krim:['appr']};
const SPAR_ELITE={stein:'elder',kriv:'freezer',ash:'fate'};/* 레미 공방은 정예가 없음 */
function openSpar(){const r=S.run,M=r.m2,n=M.nodes[M.cur];if(!n||n.kind!=='ws'||S.busy)return;const ws=regWS(n.reg),W=WS2[ws],ek=SPAR_ELITE[ws];r.flags.sparWon=r.flags.sparWon||{};const done=!!r.flags.sparWon[ws];
  const go=elite=>{const key=elite?ek:pick(SPAR_FOE[ws]||['appr']);stockTick();r.at={kind:'combat',enemies:[makeEnemy(key)],node:n.id,spar:{ws,elite:!!elite},gokDone:true};save();transition(resumeAt)};
  S.screen='event';
  eventPanel(`${W.n} 대련장`,'언제든 그만둘 수 있다','공방 사람들이 몸을 푸는 자리다. 여기서는 누구도 죽지 않는다.',[
    {b:'대련한다',s:'이기면 이 공방의 카드 하나와 실링',f:()=>go(false)},
    ...(ek?[done?{b:`${ENEMY[ek].name}`,s:'이미 이겼다',f:()=>openSpar()}:{b:`${ENEMY[ek].name}에게 도전한다`,s:'이기면 이 공방의 값비싼 카드 하나와 큰 실링 · 한 번만 이길 수 있다',f:()=>go(true)}]:[]),
    {b:'나간다',s:'',f:()=>{r.at=null;save();showMap()}}])}
function sparLeave(){const C=S.C,r=S.run;if(!C||C.over)return;C.over=true;C.phase='over';S.busy=false;a2CombatEnd(C);hideCombatUI();r.at=null;r.next=null;save();toast('대련','그만두고 나왔다');showMap()}
function showInn(){const r=S.run;S.screen='shop';viewFor('shop');renderTop();hideCombatUI();const amt=Math.round(r.maxHp*INN_HEAL),off=r.gold<INN_COST||r.hp>=r.maxHp;
  const sc=openScreen('',{dim:true});sc.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%)"><div><div class="psub">니다벨리르</div><div class="ptitle">여관</div></div><div class="ptext">상점인 줄 알았는데 침대가 놓여 있다. 주인이 값부터 부른다.</div>
    <div class="lines"><div><span>체력</span><b>${r.hp} / ${r.maxHp}</b></div><div><span>보유</span><b>${money(r.gold)}</b></div></div>
    <div class="choices"><button class="choice" id="iRest" ${off?'disabled':''}><b>쉰다</b><span>${money(INN_COST)} · 체력 +${amt} · ${INN_HOURS}시간이 지남${r.hp>=r.maxHp?' · 체력이 가득 찼다':r.gold<INN_COST?' · 돈이 모자란다':''}</span></button><button class="choice" id="iLeave"><b>떠난다</b></button></div></div>`;
  $('#iRest').onclick=()=>{if(r.gold<INN_COST||r.hp>=r.maxHp)return;r.gold-=INN_COST;r.hp=Math.min(r.maxHp,r.hp+amt);for(let i=0;i<INN_HOURS;i++)stockTick();jmAct();save();renderTop();showInn()};
  $('#iLeave').onclick=()=>{r.at=null;save();showMap()}}
/* 2장 승리 — 업데이트 대기 */
function showAct2Victory(gold,lines,loot){S.screen='victory';renderTop();const r=S.run,sc=openScreen('',{dim:true});lines=lines||[];
  sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center;max-width:720px"><div class="psub">2장 · 니다벨리르</div><div class="ptitle">기록하는 공무원을 쓰러뜨렸다</div>
    <div class="lines" style="min-width:min(420px,100%)">${gold?`<div><span>실링</span><b>+${money(gold)} · 보유 ${money(r.gold)}</b></div>`:''}${lines.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}${loot?`<div><span>장비 탈취</span><b>${GEAR[loot].n}</b></div>`:''}<div><span>처치</span><b>${r.kills}</b></div><div><span>남은 체력</span><b>${r.hp} / ${r.maxHp}</b></div><div><span>레벨</span><b>${r.lvl}</b></div></div>
    <div class="hint">노트에 찍혀 있던 도장이 전부 떨어져 나갔다.</div><div class="hint">3장은 아직 준비 중입니다 (업데이트 대기).</div><button class="btn-main" id="goT">처음으로</button></div>`;
  $('#goT').onclick=()=>showTitle({menu:true});}
/* 니다벨리르 배경 (임시) — 철제 돔 */
function drawNida(g,t){const cv=g.canvas,W=cv.width,H=cv.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#14171b');gr.addColorStop(.55,'#22262b');gr.addColorStop(1,'#0c0d0f');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='#3a3f46';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.ellipse(W/2,H*1.05,W*(.25+i*.09),H*(.75+i*.04),0,Math.PI,2*Math.PI);g.stroke()}
  g.strokeStyle='#2c3036';g.lineWidth=2;for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(W/2,H*1.05-H*.95);g.lineTo(W/2+i*W*.12,H);g.stroke()}
  g.fillStyle='rgba(255,180,90,.06)';for(let i=0;i<14;i++){const x=(i*137+t*.01)%W,y=H*.7+Math.sin(t/900+i)*8;g.fillRect(x,y,3,60)}
  const v=g.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=v;g.fillRect(0,0,W,H)}

