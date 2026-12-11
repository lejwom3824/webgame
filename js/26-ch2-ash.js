"use strict";
/* ================= V3.0 아쉬부티 공방 (전투 카드 구상 3장, 12월 10일) =================
   파벌마다 따로 돈다 (3-0-1 [확정])
   · 방직파: 실로 묶고(대상의 다음 카드 1장 막힘), 꿰고, 잇고, 벤다 · 하루 종일 엮다가 방해받으면 격노 (3-0-2)
   · 곡해파: 납치 → 다가와 해설 → 물러나 기다림 → 감동 또는 분노 (3-0-3)
   · 보존파: 순서 3칸(공격 · 방어 · 지원)을 무작위로 뽑고 그대로 쓴다 (3-0-4, 3-0-4-1 가안)
   ★ 수치는 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) */

/* ── 턴 넘기기 (감상 강요 · 빙결 등) — 정예 · 보스는 한 번 걸리면 SKIP_IMM턴 동안 같은 류에 안 걸림 (소유자 결정 12월 10일) ── */
const SKIP_IMM=2;
const bigFoe=E=>!!(E&&(E.boss||E.tier==='elite'||E.tier==='boss'||(ENEMY[E.key]&&['elite','boss'].includes(ENEMY[E.key].tier))));
function foeSkip(E,why){const C=S.C;if(!E||!alive(E))return false;
  if(bigFoe(E)&&(E.skipImm!=null&&E.skipImm>=C.turn)){fxAt('enemy','면역','block');clog(`${why}: ${E.name}은(는) 아직 버틴다 (면역 ${E.skipImm-C.turn+1}턴 남음)`);return false}
  E.viewSkip=true;if(bigFoe(E))E.skipImm=C.turn+SKIP_IMM;fxAt('enemy',why,'info');clog(`${why}: ${E.name}은(는) 다음 턴 행동하지 않는다`);return true}

/* ── 묶임 (방직파) — 대상의 다음 카드 1장 막힘, 이번 턴과 다음 턴 동안 "묶인 대상" ── */
const isBound=E=>!!(E&&E.boundT!=null&&S.C&&E.boundT>=S.C.turn);
function ashBind(E,why){const C=S.C;if(!E||!alive(E))return;E.boundT=C.turn+1;E.blockNext=(E.blockNext||0)+1;E.blockWhy='묶임';fxAt('enemy','묶임','info');clog(`${why}: ${E.name} 묶임 — 다음 카드 1장 막힘`)}
function ashUnbind(E){if(!E)return;E.boundT=null;if(E.blockWhy==='묶임'&&E.blockNext>0){E.blockNext--;E.blockWhy=null}}

/* ── 작품 만들기 (카드 효과) — 아카데미 교재가 없으면 잠겨서 안 생김 (3-0-5) ── */
function workMake(n,why,id='art_wip'){const C=S.C;if(!acadOn()){clog(`${why}: 작품이 잠겨 있다 (아카데미 교재 필요)`);return 0}
  for(let i=0;i<n;i++)C.hand.push({uid:UID++,id,temp:true});toast(why,`${CARDS[id].name} ${n}장`);clog(`${why}: ${CARDS[id].name} ${n}장`);settleHand();return n}
/* 패에서 실 카드 · 작품 중 1장을 골라 소모 */
async function pickHandUse(title,ok,cancel=true){const C=S.C,L=C.hand.filter(ok);if(!L.length)return null;
  const x=L.length===1&&!cancel?L[0]:await pickCardModal(title,'고른 카드는 소멸한다',L,cancel?'고르지 않는다':'');
  if(!x||!C.hand.includes(x))return null;C.hand.splice(C.hand.indexOf(x),1);C.exh.push(x);clog(`「${CARDS[x.id].name}」 소멸`);return x}

/* ── 실 엮기 — 패의 실 카드를 최대 3장 소모해 효과를 한 번에 (실 카드 턴당 1장 제한과 별개)
      now가 아니면 효과를 다음 턴 시작에 받음 (턴 종료 때 엮는 실 감은 팔) ── */
function ashWeave(why,now=true){const C=S.C,ts=C.hand.filter(x=>THREAD.has(x.id)).slice(0,3);if(!ts.length)return 0;
  for(const t of ts){C.hand.splice(C.hand.indexOf(t),1);C.exh.push(t);if(now)threadFx(CARDS[t.id].thread);else(C.weaveNext=C.weaveNext||[]).push(CARDS[t.id].thread)}
  fxAt('player','실 엮기','info');clog(`${why} · 실 엮기: ${ts.map(t=>CARDS[t.id].name).join(' + ')}${now?'':' (다음 턴 시작에)'}`);return ts.length}

/* ── 보존파 순서 3칸 ── */
const SLOT_N={atk:'공격',def:'방어',sup:'지원'};
const ordKind=d=>d.type==='atk'?'atk':d.type==='def'?'def':'sup';
function ordRoll(why){const C=S.C;C.order=shuffle(['atk','def','sup']);C.ordStep=0;clog(`${why}: 순서 ${C.order.map(k=>SLOT_N[k]).join(' → ')}`)}
/* 낸 카드가 순서에 맞는지 — 맞으면 칸 규칙 (공격 = 최댓값 고정, 방어 = 남은 거리 안 줄음, 지원 = 드로우 1) · 한 바퀴 = 고증 +1 · 틀리면 고증 0 */
function ordPlay(c,d,ctx){const C=S.C;if(!C.loreOn||!C.order||THREAD.has(c.id)||d.gen||c.temp||d.quiet)return;
  const want=C.order[C.ordStep||0],k=ordKind(d);
  if(k===want){ctx.slot=k;C.slotNow=true;C.ordStep=(C.ordStep||0)+1;clog(`순서 ${C.ordStep}칸 · ${SLOT_N[k]} — ${({atk:'최댓값 고정',def:'남은 거리가 줄지 않음',sup:'드로우 1'})[k]}`);
    if(C.ordStep>=3){C.ordStep=0;C.lore=(C.lore||0)+1;fxAt('player',`고증 ${C.lore}`,'info');clog(`순서 한 바퀴 — 고증 ${C.lore}`)}return}
  if(C.loreSaveT===C.turn){C.loreSaveT=-9;clog(`고증 바로잡기: 순서가 틀렸지만 고증 ${C.lore||0} 유지`);return}
  if(C.lore||C.ordStep)clog(`순서가 깨짐 (${SLOT_N[want]} 차례에 ${SLOT_N[k]}) — 고증 ${C.lore||0} → 0`);C.lore=0;C.ordStep=0}

/* ── 카드를 내기 전 (stPre에서 부름) — 격노 · 분노 · 조울 · 해석 배율, 순서 칸 ── */
function ashPre(c,d,ctx){const C=S.C;C.slotNow=false;let x=1;
  ordPlay(c,d,ctx);
  if(d.type==='atk'){
    if(C.rageArm){x*=2;C.accNow=(C.accNow||0)+30;C.rageArm=0;clog('격노: 이번 공격 피해 +100%, 명중 +30%')}
    if(C.angryNext){x*=1.5;C.angryNext=0;clog('분노: 이번 공격 피해 +50%')}
    if(C.furyT===C.turn){x*=1.4;clog('반응 기다리기 · 분노: 피해 +40%')}
    if(C.moodOn&&C.mood==='fury')x*=1.3;}
  if(d.interp&&C.interpT===C.turn){x*=1.5;clog('한발 물러서기: 해석 카드 효과 1.5배')}
  C.ashX=x}
const ashX=()=>{const C=S.C;return C&&C.ashX||1};
/* 받는 피해 · 방어도 (조울) */
function ashTaken(t){const C=S.C;if(C.moodOn&&C.mood==='fury')t.push({n:'조울 · 분노',v:.15,r:1})}
function ashBlockX(b){const C=S.C;return C&&C.moodOn&&C.mood==='joy'?Math.round(b*1.3):b}

/* ── 카드를 낸 뒤 (kvAfter 옆에서 부름) ── */
function ashAfter(c,d,ctx){const C=S.C;C.ashX=1;
  if(ctx.slot==='sup')drawN(1);C.slotNow=false;
  if(d.type==='atk')C.atkCardT=C.turn;
}

/* ── 턴 시작 · 끝 ── */
function ashTurnStart(){const C=S.C;
  if(C.weaveNext&&C.weaveNext.length){const L=C.weaveNext;C.weaveNext=null;clog('실 감은 팔: 엮어 둔 실을 받는다');for(const t of L)threadFx(t)}
  if(C.armNext){threadMake(C.armNext,'실 감은 팔');C.armNext=0}
  if(C.weaving){threadMake(1,'하루 종일 엮기');if(C.hand.filter(x=>THREAD.has(x.id)).length>=3)ashWeave('하루 종일 엮기')}
  if(C.moodOn){C.mood=C.mood==='joy'?'fury':'joy';fxAt('player',C.mood==='joy'?'감동':'분노','info');clog(`조울: 이번 턴 ${C.mood==='joy'?'감동 — 드로우 +1, 방어도 +30%':'분노 — 공격 피해 +30%, 받는 피해 +15%'}`)}
  if(C.blade){if(!C.blade.got&&C.blade.n>0&&!C.blade.loss){clog('실에 걸린 칼날: 다 막았다 — 실 카드 1장');threadMake(1,'실에 걸린 칼날')}C.blade=null}
  C.armT=null;C.snapOn=0}
function ashAfterDraw(){const C=S.C;if(C.moodOn&&C.mood==='joy')drawN(1)}
function ashEndTurn(){const C=S.C;
  if(C.armT===C.turn&&C.atkCardT!==C.turn){clog('실 감은 팔: 이번 턴 공격하지 않았다');ashWeave('실 감은 팔',false);C.armNext=(C.armNext||0)+2}}
/* 상대 공격을 피함 */
function ashDodge(E){const C=S.C;if(C.blade&&!C.blade.got){C.blade.got=true;clog('실에 걸린 칼날: 피했다 — 실 카드 1장');threadMake(1,'실에 걸린 칼날')}}
/* 상대 공격에 맞음 (방어도로 막은 것 포함) */
function ashFoeHit(E,loss,hadBlk){const C=S.C;
  if(C.blade){C.blade.n++;C.blade.loss+=loss}
  if(C.weaving){C.weaving=0;C.rageArm=1;toast('격노','엮기를 방해받았다 — 다음 공격 카드 피해 +100%, 명중 +30%');clog('하루 종일 엮기: 방해받아 엮기가 끊겼다 — 격노')}
  if(C.snapOn&&hadBlk&&C.block<=0){C.snapOn=0;C.rageArm=1;toast('격노','끊어진 실타래 — 다음 공격 카드 피해 +100%, 명중 +30%');clog('끊어진 실타래: 방어도가 깨졌다 — 격노')}
  const L=C.linkP;if(L&&L.t>=C.turn&&loss>0&&L.E&&alive(L.E)){const n=Math.round(loss*.3);if(n){clog(`실로 잇기: 받은 피해의 30%를 ${L.E.name}도 받는다`);withE(L.E,()=>fixedDmg(n,'실로 잇기',false,true))}}}
/* 적이 맞은 피해 — 이어진 다른 적도 30% (pStrike에서 부름) */
function ashLinkHit(E,loss){const C=S.C;if(!E||loss<=0||!E.linkTo||E.linkT<C.turn||C.ashLinking)return;const o=E.linkTo;if(!alive(o))return;const n=Math.round(loss*.3);if(!n)return;
  C.ashLinking=true;try{clog(`실로 잇기: ${E.name}이(가) 받은 피해의 30%를 ${o.name}도 받는다`);withE(o,()=>fixedDmg(n,'실로 잇기',false,true))}finally{C.ashLinking=false}}
/* 전투 시작 — 보존파 카드가 덱에 있으면 순서를 뽑음 */
function ashCombatStart(C){const r=S.run;C.loreOn=r.deck.some(c=>CARDS[c.id]&&CARDS[c.id].fac==='pres');if(C.loreOn)ordRoll('보존파');
  C.weaving=0;C.rageArm=0;C.angryNext=0;C.moodOn=0;C.mood=null;C.linkP=null}
/* 앞에 넣음 — 뒤에 넣으면 다른 /분노/ 설명이 먼저 걸림 */
STATUS_INFO.unshift([/^방어도 무시/,'대상의 방어도를 무시하고 체력에 피해'],[/^격노/,'다음 공격 카드 피해 +100% · 명중 +30%'],[/^묶임/,'다음 카드 1장 막힘'],[/^조울 · 감동/,'드로우 +1 · 방어도 +30%'],[/^조울 · 분노/,'공격 피해 +30% · 받는 피해 +15%']);
/* V3.7.21.12 카드 키워드 설명 (취약 설명과 같은 양식) — 코드의 실제 효과 기준. 뒤에 넣어 이미 있는 설명을 가리지 않음 */
STATUS_INFO.push([/^골절/,'턴 시작 시 불씨 -1'],[/^낙인/,'낙인 카드는 이번 전투 동안 코스트 +1'],[/^파쇄/,'대상에게 방어도가 있으면 방어도에만 2배 데미지 · 체력 피해 없음'],
  [/^가중치/,'고른 대상 외에 가까운 순서로 그 수만큼 함께 공격 · 대상이 모자라면 남는 가중치 1당 +10%'],[/^지속/,'사용 후 전투 동안 효과 유지'],[/^소멸/,'사용 후 이번 전투에서 제외'],
  [/^단조/,'열기가 유지되면 활성화 · 기본 카드 위력 +25% · 열기가 식으면 꺼짐'],[/^포만감/,'먹기 10마다 포만감 +1 · 최대 5 · 포만감 1당 최대 체력 +6%, 턴 시작 시 방어도 +10'],
  [/^빙결/,'냉매 3이면 빙결 · 다음 행동 불가'],[/^실 엮기/,'패의 실 카드를 최대 3장 소모 · 그 효과를 한 번에 받음'],[/^걸작/,'작품-완성 효과에 더해 받는 피해 -25% · 드로우 +1'],
  [/^고증/,'정해진 순서대로 카드를 낼 때마다 +1 · 순서가 틀리면 0 · 고증 1당 순서 카드 위력 +10% · 3 이상 최댓값 고정 · 5 이상 필중'],
  [/^관망/,'카드를 내지 않고 턴 종료 시 고증 유지 · 패 유지 · 다음 턴 드로우 +1 (연속 시 최대 +3)'],
  [/^풍화/,'카드를 낼 때마다 +1 · 기폭하면 수치만큼 피해'],[/^유예/,'기폭하면 수치만큼 피해 · 예약된 유예는 턴마다 쌓임']);
