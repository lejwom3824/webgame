"use strict";
/* ================= V3.0 레미 구역 · 크리밀라 공방 (전투 카드 구상 4장 · 5장, 12월 10일) =================
   · 레미: 먹고 강해지면 그때부터 공격한다 — 공격 카드는 포만감 3 이상일 때만 (배식 줄 다툼만 예외)
   · 크리밀라: 계속 부여하고 터뜨린다 — 전격(연타) · 소각(번짐) · 풍화(기폭) · 유예(늦게 오는 타격)
   ★ 수치는 Claude 임시 값 (docs/CH2_TEMP_VALUES.md). 유예 규칙(예약 → 턴마다 쌓임 → 기폭)은 Claude 가안 */

/* ── 레미: 포만감 조건 (든든히 먹고 나서기를 쓴 다음 턴 첫 공격은 조건 무시) ── */
function reFull(C){return(C.full||0)>=3||(C.reFreeT===C.turn&&!C.reFreeUsed)?null:'포만감이 3 이상이어야 사용할 수 있습니다'}

/* ── 크리밀라: 원소 걸기 — 마지막으로 건 원소(예열)와 실험 순서표를 같이 챙긴다 ── */
const KM_SEQ=['el','burn','weath'];
function kmHit(k,n,E){const C=S.C;E=E||C.E;if(!E||!alive(E)||n<=0)return;a2Hit(k,n,E);C.kmLast={t:C.turn,k,n};
  const o=C.kmOrd;if(o&&o.t===C.turn&&o.i<3&&KM_SEQ[o.i]===k){o.i++;if(o.i===3){clog('실험 순서표: 전격 → 소각 → 풍화 — 드로우 2');drawN(2)}}}
const kmKinds=E=>E?Math.min(4,['el','burn','weath','delay'].filter(k=>E[k]>0).length):0;

/* ── 내 턴 시작 (a2TurnStart에서 부름) ── */
function rkTurnStart(){const C=S.C;if(!C)return;
  if(C.reStuck){const s=C.reStuck;if(s.n>0&&!s.loss){const n=Math.min(5,Math.floor(s.blk/20));if(n){clog(`꽉 막힌 배식구: 막은 피해 ${s.blk} — 먹기 +${n}`);foodGain(null,n,true)}}C.reStuck=null}
  if(C.kmPlate){const s=C.kmPlate;if(s.n>0&&!s.loss&&s.E&&alive(s.E)){const k=[['pEl','el','전격'],['pBurn','burn','소각'],['pWeath','weath','풍화']].find(x=>C[x[0]]>0);
      if(k){clog(`절연판: 다 막았다 — 내 ${k[2]} ${C[k[0]]}을(를) ${s.E.name}에게 옮김`);a2Hit(k[1],C[k[0]],s.E);C[k[0]]=0}}C.kmPlate=null}
  if(C.kmCoil)for(let i=0;i<C.kmCoil;i++)kmHit('el',3);
  if(C.kmPre){const p=C.kmPre;C.kmPre=null;clog('예열: 지난 턴 마지막으로 건 원소를 절반만큼 한 번 더');kmHit(p.k,Math.max(1,Math.ceil(p.n/2)))}
  for(const f of liveFoes())if(f.delayQ&&f.delayQ.length){const n=f.delayQ.shift()||0;if(n>0){f.delay=(f.delay||0)+n;clog(`유예: ${f.name} 예약분 +${n} (현재 ${f.delay})`)}}
  C.reBite=0;C.reHide=0;C.reDish=0;C.kmVest=0;C.kmRust=0;C.kmSink=0;C.kmDodge=0}

/* ── 적이 나를 때렸다 (loss: 잃은 체력, hadBlk: 맞기 전에 방어도가 있었는가) ── */
function rkFoeHit(E,loss,hadBlk){const C=S.C;if(!E||!alive(E))return;const broke=hadBlk&&C.block<=0;
  if(C.reBite>0){C.reBite--;clog('한 입 더: 맞았다');foodGain(null,1,true)}
  if(C.reStuck){const s=C.reStuck;s.n++;s.loss+=loss;s.blk+=Math.max(0,(s.pb||0)-C.block);s.pb=C.block}
  if(C.reDish&&broke){C.reDish=0;clog('깨진 그릇: 방어도가 깨졌다');if(E.full>0){E.full--;foodSync(E,false)}foodGain(null,2,true)}
  if(C.kmVest)kmHit('el',3,E);if(C.kmRust)kmHit('weath',3,E);
  if(C.kmSink&&broke){C.kmSink=0;clog('달아오른 방열판: 방어도가 깨졌다');kmHit('burn',20,E)}
  if(C.kmPlate){C.kmPlate.n++;C.kmPlate.loss+=loss;C.kmPlate.E=E}}

/* ── 적의 공격을 피했다 ── */
function rkDodge(E){const C=S.C;if(!E||!alive(E))return;
  if(C.reHide){const n=Math.min(2,E.food||0);if(n){E.food-=n;clog(`배식대 뒤로 숨기: 피했다 — ${E.name}의 먹기 ${n}을 빼앗음`);foodGain(null,n,true)}else{clog('배식대 뒤로 숨기: 피했다 — 먹기 +1');foodGain(null,1,true)}C.reFoodX2=1}
  if(C.kmVest)kmHit('el',3,E);if(C.kmRust)kmHit('weath',3,E);
  if(C.kmDodge&&E.el>0){clog('방전 피하기: 피했다 — 전격이 터진다');shockOnHit(E)}
  if(C.kmPlate)C.kmPlate.E=C.kmPlate.E||E}

/* ── 적이 카드를 썼다 ── */
function rkFoeAct(E){const C=S.C;if(C&&C.kmScrape&&E&&alive(E)){E.weath=(E.weath||0)+C.kmScrape;clog(`깎여 나가는 표면: ${E.name} 풍화 +${C.kmScrape} (현재 ${E.weath})`)}}

/* ── 내가 카드를 낸 뒤 ── */
function rkAfter(c,d,ctx){const C=S.C;if(!C||C.over)return;
  if(C.reStuck)C.reStuck.pb=C.block;
  if(d.type==='atk'){if(C.rkSureN&&c.id!=='re_miss')C.rkSureN=0;
    if(d.needFull&&(C.full||0)<3&&C.reFreeT===C.turn)C.reFreeUsed=1}
  /* 음식 카드 덤: 배식대 뒤로 숨기(먹기 2배) · 긴 쇠스랑(먹기 +1) · 모양과 질감(회복 2배) */
  if(d.food||d.isFood){let ex=0;if(C.reFoodX2){ex+=d.food||0;C.reFoodX2=0;clog('연계 · 배식대 뒤로 숨기: 음식 카드 먹기 2배');linkCard('배식대 뒤로 숨기')}if(C.reFoodT>=C.turn)ex+=1;if(ex)foodGain(null,ex,true);
    if(d.heal&&C.reHealX&&C.reHealX.t===C.turn){C.reHealX=null;clog('모양과 질감: 음식 카드 회복 2배');heal(d.heal)}}}
