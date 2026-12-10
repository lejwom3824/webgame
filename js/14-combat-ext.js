"use strict";
/* ================= V19 · 여러 적 전투 (2장 일반 전투는 1~3명) ================= */
const foes=()=>{const C=S.C;if(!C)return[];return C.foes||(C.E?[C.E]:[])};
const alive=f=>f&&f.hp>0&&!f.fled&&!f.dead;
const liveFoes=()=>foes().filter(alive);
/* V2.39.86.27 적이 행동할 때 눈에 띄게 — 행동하는 적을 붉게 비추고 위에 띠를 띄움, 내 패는 어둡게 */
function foeActOn(f){const C=S.C;stage.classList.add('foeact');let b=$('#actban');if(!b){b=document.createElement('div');b.id='actban';stage.appendChild(b)}
  b.innerHTML=`<b>${f.name}</b><small>${C.apBurst?'남은 거리 0 · 남은 불씨로 행동':'행동'}</small>`;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function foeActOff(){stage.classList.remove('foeact');const b=$('#actban');if(b)b.classList.remove('on')}
async function withFoe(f,fn){const C=S.C,prev=C.E;C.E=f;renderCombat();foeActOn(f);
  try{return await fn()}finally{foeActOff();if(S.C===C&&!C.over){C.E=alive(prev)?prev:(liveFoes()[0]||prev);renderCombat()}}}
function setTarget(f){const C=S.C;if(!C||C.over||!alive(f))return;C.E=f;renderCombat()}
/* 가중치 (V2.39.89.29): 고른 대상 외에 가장 가까운 인원부터 그 수만큼 함께 공격, 모자라면 남는 가중치 1당 +10%
   개별 가중치 = 한 명씩 차례로(주사위·연출 따로) / 광역 가중치 = 한 번의 공격으로 동시에(주사위 한 번, 연출 한 번, 적중·방어는 적마다)
   대절단 = 광역 가중치 5 */
const AREA_W=new Set(['f_dae','sp_zone','sp_wave','h_sweep','hf_spin']);
function cardWeight(c){const id=c.id;if(CARDS[id]&&CARDS[id].allFoes)return 1;let w=id==='f_dae'||id==='sp_zone'?5:id==='sp_wave'?3:id==='hf_spin'?3:id==='h_sweep'?2:0;return w}
function weightTargets(c){const C=S.C,w=cardWeight(c);if(CARDS[c.id]&&CARDS[c.id].allFoes){const tg=[C.E,...liveFoes().filter(f=>f!==C.E)];return{tg,wb:0,area:tg.length>1}}if(!w)return{tg:[C.E],wb:0,area:false};
  const others=liveFoes().filter(f=>f!==C.E),tg=[C.E,...others.slice(0,w)];return{tg,wb:Math.max(0,w-others.length),area:AREA_W.has(c.id)&&tg.length>1}}
/* 적 그림 — 2장 공방 사람 · 경비원 · 공무원 (임시 실루엣) */
function a2SVG(art){
  const col={w_stein:'#b9703f',w_kriv:'#7fb0d6',w_remi:'#c9a35c',w_krim:'#a57fc9',w_ash:'#d6c27a',poor:'#7a746a',e_exam:'#b8b0a0',e_guard:'#5d7389',clerk:'#9a8a6a',surt:'#e0582c'}[art]||'#888';
  if(art==='clerk')return`<svg viewBox="0 0 240 360" preserveAspectRatio="xMidYMax meet"><ellipse class="pt-shadow" cx="120" cy="350" rx="100" ry="10" fill="#000" opacity=".5"/>
    <g class="pt pt-body" style="transform-origin:120px 348px"><g class="pt pt-armL" style="transform-origin:70px 120px"><path d="M70 120C40 110 20 70 30 40" stroke="#8a6a3a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="30" cy="38" r="12" fill="#a07a44"/></g><g class="pt pt-armR" style="transform-origin:170px 120px"><path d="M170 120c30-10 50-50 40-80" stroke="#8a6a3a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="210" cy="38" r="12" fill="#a07a44"/></g><path d="M120 40c-26 0-36 24-34 52-20 30-26 120-34 256h136c-8-136-14-226-34-256 2-28-8-52-34-52z" fill="${col}"/><g class="pt pt-head" style="transform-origin:120px 100px"><path d="M120 60c-17 0-23 18-21 36 3 15 39 15 42 0 2-18-4-36-21-36z" fill="#0b0b0d"/></g><g class="pt pt-item" style="transform-origin:120px 180px"><rect x="96" y="150" width="48" height="60" rx="4" fill="#e8dfca" opacity=".8"/><path d="M104 165h32M104 178h32M104 191h24" stroke="#5b4f3a" stroke-width="3"/></g></g></svg>`;
  const hat=art==='e_guard'?'<path d="M82 52h76l-8-20H90z" fill="#2b3644"/>':art==='e_exam'?'<rect x="92" y="34" width="56" height="14" rx="3" fill="#3e3a33"/>':art.startsWith('w_')?'<path d="M86 60c4-24 64-24 68 0z" fill="#3a3530"/>':'';
  return`<svg viewBox="0 0 240 360" preserveAspectRatio="xMidYMax meet"><ellipse class="pt-shadow" cx="120" cy="350" rx="90" ry="10" fill="#000" opacity=".5"/>
    <g class="pt pt-body" style="transform-origin:120px 348px"><path d="M120 36c-28 0-38 26-36 56-22 34-30 122-40 256h152c-10-134-18-222-40-256 2-30-8-56-36-56z" fill="${col}"/><path d="M120 36c-28 0-38 26-36 56-22 34-30 122-40 256h152c-10-134-18-222-40-256 2-30-8-56-36-56z" fill="#000" opacity=".28"/><g class="pt pt-head" style="transform-origin:120px 100px"><path d="M120 58c-18 0-24 20-22 38 3 16 41 16 44 0 2-18-4-38-22-38z" fill="#0b0b0d"/>${hat}</g><g class="pt pt-arms" style="transform-origin:120px 160px"><path d="M84 150c-14 40-8 72 16 82l20-6 20 6c24-10 30-42 16-82" fill="#000" opacity=".2"/></g></g></svg>`;
}
/* ================= V2.44 니다벨리르 키워드 — 「카드구상」 =================
   발동 4분류: ① 타격 연계(전격) ② 행동 반격(출혈) ③ 시간 경과(소각) ④ 직접 기폭(풍화·깨짐)
   직접(①④)은 처치 가능 · 간접(②③)은 피아 구분 없이 체력 1까지만 (체력 1 이하로 페이즈가 바뀌는 보스는 예외)
   플레이어 쪽 값은 S.C(p…), 적 쪽 값은 적 객체에 둠 · ★ 수치는 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) */
const BURN_CAP=300,BURN_DECAY=10,BLEED_CAP=30,NUMB_CAP=120,NUMB_DECAY=5,HEAT_CAP=2,FULL_CAP=5,FULL_HP=.06,FULL_BLOCK=10,WEATH_DECAY=.2,WATCH_CAP=3,MP_CHANCE=.2;
const NEGS=[['weak','약화',1],['vuln','취약',1],['el','전격',10],['burn','소각',20],['cool','냉매',1],['steam','증기',3],['bleed','출혈',2],['weath','풍화',3]];
function heatCap(isP){return isP?HEAT_CAP+(gs('heatMax')||0)+(S.C.heatCapAdd||0):(S.C.E&&ENEMY[S.C.E.key].heatMax)||2}
/* 소각 100당 냉매 1 — 100 단위 교환, 100 미만 소각은 공존, 중화로 줄어든 소각은 타다 남은 불씨를 만들지 않음 */
function neutCool(o,bk,n){const u=Math.min(n,Math.floor((o[bk]||0)/100));if(u){o[bk]-=u*100;clog(`냉매 ${u} — 소각 ${u*100} 중화`)}return n-u}
function neutBurn(o,ck,n){const u=Math.min(o[ck]||0,Math.floor(n/100));if(u){o[ck]-=u;clog(`소각 ${u*100} — 냉매 ${u} 중화`)}return n-u*100}
/* 플레이어에게 부여 */
function a2Give(k,n){const C=S.C;if(!C||n<=0)return;
  if(k==='steam'){n*=gs('steam2')?2:1;C.pSteam=(C.pSteam||0)+n;fxAt('player',`증기 +${n}`,'info');clog(`플레이어에게 증기 ${n} (현재 ${C.pSteam})`,'e');return}
  if(k==='cool'){if(gs('coolImm')){fxAt('player','보온 장갑 — 냉매 무시','block');return}n=neutCool(C,'pBurn',n);if(n<=0)return;
    C.pCool=(C.pCool||0)+n;fxAt('player',`냉매 +${n}`,'info');clog(`플레이어에게 냉매 ${n} (현재 ${C.pCool})`,'e');
    if(C.pCool>=3+(C.pFrzN||0)&&!C.pFrozen){if(C.kvInstT===C.turn){clog('본능: 냉매가 3 이상이지만 이번 턴은 빙결되지 않는다')}else{const now=C.phase==='player';C.pCool=0;C.pFrozen=true;C.pFrzN=(C.pFrzN||0)+1;C.pFrozenTurn=now?C.turn:C.turn+1;toast('빙결',now?'냉매를 전부 소모 — 냉동, 이번 턴은 더 행동할 수 없다':'냉매를 전부 소모 — 냉동, 다음 턴 동안 행동할 수 없다');clog(`냉매 3 이상 — 전부 소모하고 빙결 → 냉동 (${now?'이번 턴':'다음 내 턴'} 행동 불가)`,'e')}}return}
  if(k==='burn'){if(gs('burnImm')){fxAt('player','단열 외투 — 소각 무효','block');return}n=neutBurn(C,'pCool',n);if(n<=0)return;C.pBurn=Math.min(BURN_CAP,(C.pBurn||0)+n);fxAt('player',`소각 +${n}`,'info');return}
  if(k==='el'){C.pEl=(C.pEl||0)+n;fxAt('player',`전격 +${n}`,'info');return}
  if(k==='bleed'){C.pBleed=Math.min(BLEED_CAP,(C.pBleed||0)+n);fxAt('player',`출혈 +${n}`,'info');clog(`플레이어에게 출혈 ${n} (현재 ${C.pBleed})`,'e');return}
  if(k==='weath'){C.pWeath=(C.pWeath||0)+n;fxAt('player',`풍화 +${n}`,'info');return}
  if(k==='weak'){C.pWeak=Math.min(10,C.pWeak+n);fxAt('player',`허약 ${n}`,'info');badFx();return}
  if(k==='vuln'){C.pVuln=Math.min(10,C.pVuln+n);fxAt('player',`취약 ${n}`,'info');badFx();return}
}
/* 적 자신에게 */
function a2Self(k,n){const C=S.C,E=C.E;
  if(k==='heat'){const cap=heatCap(false),v=Math.min(cap,(E.heat||0)+n);E.heatGain=(E.heatGain||0)+(v-(E.heat||0));E.heat=v;fxAt('enemy',`열기 ${E.heat}`,'info');return}
  if(k==='steam'){E.steam=(E.steam||0)+n;return}
  if(k==='food'){foodGain(E,n,false);return}
}
/* 적에게 부여 (플레이어 카드·장비) */
function a2Hit(k,n,E=S.C.E){if(!E||n<=0)return;
  if(k==='cool'){if(S.C.kvAlarmT===S.C.turn&&!S.C.kvFlush){E.coolPend=(E.coolPend||0)+n;fxAt('enemy',`냉매 모음 ${E.coolPend}`,'info');clog(`냉각기 경보: 냉매 ${n} 모음 (모은 냉매 ${E.coolPend})`);return}
    n=neutCool(E,'burn',n);if(n<=0)return;E.cool=(E.cool||0)+n;
    if(E.apMax>0&&!E.noAct){const a0=E.ap;E.ap=Math.min(E.apMax,E.ap+n);if(E.ap>a0)clog(`냉매: ${E.name} 남은 거리 +${E.ap-a0}`)}
    clog(`냉매 ${n} 부여 (현재 ${E.cool})`);
    kvFreezeCheck(E);return}
  if(k==='steam'){E.steam=(E.steam||0)+n;clog(`증기 ${n} 부여 (현재 ${E.steam})`);return}
  if(k==='el'){E.el=(E.el||0)+n;fxAt('enemy',`전격 +${n}`,'info');clog(`전격 ${n} 부여 (현재 ${E.el})`);return}
  if(k==='burn'){n=neutBurn(E,'cool',n);if(n<=0)return;E.burn=Math.min(BURN_CAP,(E.burn||0)+n);fxAt('enemy',`소각 +${n}`,'info');clog(`소각 ${n} 부여 (현재 ${E.burn})`);return}
  if(k==='bleed'){E.bleed=Math.min(BLEED_CAP,(E.bleed||0)+n);fxAt('enemy',`출혈 +${n}`,'info');clog(`출혈 ${n} 부여 (현재 ${E.bleed})`);return}
  if(k==='weath'){E.weath=(E.weath||0)+n;fxAt('enemy',`풍화 +${n}`,'info');clog(`풍화 ${n} 부여 (현재 ${E.weath})`);return}
  if(k==='weak'||k==='vuln'){const pv=S.C.E;S.C.E=E;applyEnemyStatus(k,n);S.C.E=pv;return}
}
function a2RandNeg(diff){const E=S.C.E;let pool=NEGS;if(diff&&E.lastNeg)pool=NEGS.filter(x=>x[0]!==E.lastNeg);const[k,n,v]=(()=>{const p=pick(pool);return[p[0],p[1],p[2]]})();E.lastNeg=k;clog(`무작위 부정적 키워드: ${n} ${v}`,'e');a2Give(k,v)}
/* 적 턴에는 패가 비어 있으므로 다음 턴에 뽑을 덱 위 5장에서 고름 */
function a2SealRandom(t){const C=S.C,ok=c=>!CARDS[c.id].unplayable&&!C.seal[c.uid];let pool=C.hand.filter(ok);if(!pool.length)pool=C.draw.slice(-5).filter(ok);if(!pool.length)pool=C.disc.filter(ok);if(!pool.length)return;const c=pick(pool);C.seal[c.uid]=t;toast('봉인',`「${cardName(c.id,c)}」 ${t}턴 봉인`);clog(`봉인: 「${CARDS[c.id].name}」 ${t}턴 봉인`,'e')}
/* ── 간접 피해 (출혈 · 소각) ── */
const phaseFoe=E=>!!((E.boss&&E.phase===1)||(E.key==='clerk'&&E.phase!==2));
function withE(E,fn){const C=S.C,prev=C.E;C.E=E;try{return fn()}finally{if(alive(prev)||!alive(C.E))C.E=alive(prev)?prev:C.E}}
function pIndirect(n,lb){const C=S.C,r=S.run;if(n<=0)return 0;const b=Math.min(C.block,n);C.block-=b;const l=Math.min(n-b,Math.max(0,r.hp-1));r.hp-=l;
  fxAt('player',`${lb} -${l}`,'self');clog(`자신의 ${lb} ${n} (간접 · 체력 1 아래로 내려가지 않음)${b?` · 방어도 ${b} 흡수`:''} → 피해 ${l}`);return l}
/* 출혈 — 대상이 카드를 쓸(행동할) 때마다 출혈만큼 고정 피해, 그 뒤 출혈 +1 (자연 감소 없음, 지혈로만 제거) */
function bleedFoe(E){if(!E||!alive(E)||!(E.bleed>0)||S.C.over)return;const n=E.bleed;withE(E,()=>fixedDmg(n,'출혈',false,true));E.bleed=Math.min(BLEED_CAP,E.bleed+1)}
function bleedPlayer(){const C=S.C;if(!(C.pBleed>0))return;pIndirect(C.pBleed,'출혈');C.pBleed=Math.min(BLEED_CAP,C.pBleed+1)}
/* 풍화 — 플레이어가 카드를 낼 때마다 풍화가 있는 모든 적 +1 (상한 없음), 기폭하면 직접 피해, 절반이 남고 그 뒤 턴마다 20%씩 줄어듦 */
function weathPlay(){for(const f of liveFoes())if(f.weath>0)f.weath++}
function weathBlast(E,per){if(!E||!alive(E)||!(E.weath>0))return;const w=E.weath,n=w*per;E.weath=Math.floor(w/2);E.weathDecay=true;clog(`풍화 기폭: 풍화 ${w} × ${per} → 남은 풍화 ${E.weath}`);withE(E,()=>fixedDmg(n,'풍화 기폭'))}
/* 전격 — 공격이 적중할 때마다 전격만큼 추가 피해(직접), 턴 종료 시 마비로 바뀜 */
function shockOnHit(E){if(E&&alive(E)&&E.el>0&&!S.C.over)withE(E,()=>fixedDmg(E.el,'전격'))}
/* 턴 종료 (플레이어 턴 끝) — 전격 → 마비, 소각 고정 피해 → 타다 남은 불씨 */
function a2EndTick(){const C=S.C;
  for(const f of liveFoes()){if(C.over)break;
    if(f.el>0){f.numb=Math.min(NUMB_CAP,(f.numb||0)+f.el);clog(`${f.name}: 전격 ${f.el} → 마비 ${f.numb}`);f.el=0}
    if(f.burn>0&&alive(f)){const n=f.burn;const l=withE(f,()=>fixedDmg(n,'소각',false,true))||0;f.burn=Math.max(0,f.burn-BURN_DECAY);
      if(l>0){const g=Math.max(1,Math.floor(l/10));C.ember=(C.ember||0)+g;clog(`타다 남은 불씨 +${g} (현재 ${C.ember})`)}}}
  if(C.over)return;
  if(C.pEl>0){C.pNumb=Math.min(NUMB_CAP,(C.pNumb||0)+C.pEl);clog(`자신의 전격 ${C.pEl} → 마비 ${C.pNumb}`);C.pEl=0}
  if(C.pBurn>0){let n=eqW('kr_a')?Math.round(C.pBurn*.7):C.pBurn;if(eq('shell')&&n<5){clog(`막의 껍질: 소각 ${n} 튕겨냄`);n=0}if(n)pIndirect(n,'소각');C.pBurn=Math.max(0,C.pBurn-BURN_DECAY)}}
/* 깨짐 — 금이 감(1) → 깨짐(2) → 부서짐(3), 단계당 받는 피해 +50%, 다음 턴까지 */
function crackOn(E,n,why){if(!E||!alive(E))return;E.crack=Math.min(3,(E.crack||0)+n);E.crackT=S.C.turn;fxAt('enemy',`${['','금이 감','깨짐','부서짐'][E.crack]}`,'info');clog(`${why}: ${E.name} 깨짐 ${E.crack}단계`)}
/* ── 열기 · 단조 (스타인러) — 열기: 데미지 +200%, 턴마다 -1, 턴 종료 때 증기 10 이상이어야 유지, 유지된 턴마다 단조 +1
      단조 1당 기본 카드 위력 +5% · 무기 공격레벨 +2, 열기가 식으면 단조 초기화 ── */
function heatAdd(n,why){const C=S.C,v=Math.min(heatCap(true),(C.heat||0)+n);if(v>(C.heat||0)){C.heat=v;fxAt('player',`열기 ${v}`,'info');clog(`${why}: 열기 ${v} (데미지 +200%, 턴 종료 때 증기 10 이상이어야 유지)`)}}
/* 단조는 1 아니면 0 (통합본 3-11, 12월 10일 바뀜) — 열기가 없으면 사라짐 */
function forgeAdd(n,why){const C=S.C;if(C.forge)return;C.forge=1;fxAt('player','단조 활성화','info');clog(`${why}: 단조 활성화`)}
/* 턴 종료 (V3.0 · 전투 카드 구상 1-0-1) — 열기가 있으면 유지 조건(증기 10, 고지식 15)을 보고 턴당 -1, 그 뒤 증기 10을 써서 열기 1 (턴당 한 번)
   그래서 증기를 매 턴 10씩 대면 열기 1이 이어지고, 이어진 턴부터 단조가 켜진다 */
function heatEnd(){const C=S.C,had=(C.heat||0)>0,need=C.heatHold?15:10,free=C.stNoNeed===C.turn;
  if(had){
    if(!free&&(C.pSteam||0)<need){
      if(C.oldPlan&&(C.pSteam||0)>=5){C.oldPlan=0;C.pSteam-=5;clog('낡은 도면: 증기 5만 써서 열기를 유지')}
      else{C.heat=0;clog(`열기 소진 — 증기가 ${need} 미만`)}}
    if(C.heat>0){forgeAdd(1,'열기 유지');if(!C.heatHold&&!gs('heatKeep'))C.heat--}}
  if((C.pSteam||0)>=10&&(C.heat||0)<heatCap(true)){C.pSteam-=10;heatAdd(1,'턴 종료 · 증기 10 소모')}
  if(!C.heat&&C.forge){clog('열기가 식어 단조가 꺼졌다');C.forge=0}
  if(C.exhaustV&&C.pSteam>0&&alive(C.E)){const n=C.pSteam;C.pSteam=0;clog(`배기 밸브: 남은 증기 ${n}을 대상에게`);a2Hit('steam',n)}
  if(C.boilPipe)for(const f of liveFoes()){if(C.over)break;if(f.steam>0)withE(f,()=>fixedDmg(f.steam*4*C.boilPipe,'끓는 배관',false,true))}}
/* ── 크리뷔스 새 카드의 훅 (V3.0 · 전투 카드 구상 2-0-1, 2-0-2, 8-9) ──
   냉매가 걸린 쪽이 카드를 쓰면 막힌다: 남은 거리만 쓰고 코스트와 카드는 그대로, 막을 때마다 냉매 1 소모
   냉매 3 이상 → 전부 소모하고 빙결(키워드) → 냉동(상태, 행동 불가) → 냉동 중 맞으면 깨짐 +2
   정예·보스는 빙결 뒤 2턴 동안 다시 빙결되지 않음 (SKIP_IMM, 소유자 결정 12월 10일) */
const kvNeed=E=>3;
/* 냉동으로 치는 동안: 얼어서 아직 행동을 안 넘겼거나, 내 턴 끝에 얼었으면 다음 내 턴이 끝날 때까지 (그래야 다음 턴에 깨러 갈 수 있음) */
const isFroz=E=>!!(E&&(E.frozen||E.frozeSkip||(E.iceT!=null&&S.C&&E.iceT>=S.C.turn)));
function kvFreezeCheck(E){if(!E||!alive(E)||isFroz(E))return;const need=kvNeed(E);if((E.cool||0)<need)return;
  /* 정예 · 보스: 턴 넘기기에 걸린 뒤 2턴 면역 (소유자 결정 12월 10일) — 면역 중이면 냉매가 남아 카드를 막기만 함 */
  if(bigFoe(E)){if(E.skipImm!=null&&E.skipImm>=S.C.turn){clog(`${E.name}: 빙결 면역 (${E.skipImm-S.C.turn+1}턴 남음) — 냉매는 남는다`);return}E.skipImm=S.C.turn+SKIP_IMM}E.cool=0;E.frozen=true;E.iceT=S.C.kvFlush||S.C.phase!=='player'?S.C.turn+1:S.C.turn;E.frzN=(E.frzN||0)+1;fxAt('enemy','빙결','info');clog(`냉매 ${need} 이상 — 전부 소모하고 빙결 → ${E.name} 냉동 (다음 행동 불가)`)}
function coolRaw(E,n){if(!E||n<=0)return;E.cool=(E.cool||0)+n;clog(`냉매 ${n} 부여 (현재 ${E.cool})`);kvFreezeCheck(E)}
function kvFlushAll(){const C=S.C;if(C.kvAlarmT!==C.turn)return;C.kvFlush=true;try{for(const f of liveFoes())if(f.coolPend>0){const n=f.coolPend;f.coolPend=0;clog(`냉각기 경보: 모은 냉매 ${n}을 한 번에`);a2Hit('cool',n,f)}}finally{C.kvFlush=false}}
const kvBlockedIn=C=>{const L=C.kvBlk&&C.kvBlk.t===C.turn?C.kvBlk.u:[];return C.hand.find(x=>L.includes(x.uid))||null};
/* 내 카드가 냉매에 막히는지 — 막히면 true (playCardRaw가 남은 거리만 쓰고 끝냄) */
function kvBlockMe(c,d){const C=S.C;if(C.pBind&&!d.unplayable){C.pBind=0;fxAt('player','막힘','info');clog(`묶임: 「${d.name}」 막힘 — 남은 거리만 쓰고 불씨와 카드는 그대로`);return true}
  if(!(C.pCool>0)||d.noBlock||d.unplayable)return false;
  if(d.type==='atk'&&C.kvWallT===C.turn&&!C.kvWallUsed)return false;
  if(C.kvFree>0){C.kvFree--;C.kvFreeNow=true;clog('서리 방벽: 언 손이 풀렸다 — 이번 카드는 막히지 않고 남은 거리도 줄지 않음');return false}
  C.pCool--;C.kvBlkN=(C.kvBlkN||0)+1;if(!C.kvBlk||C.kvBlk.t!==C.turn)C.kvBlk={t:C.turn,u:[]};if(!C.kvBlk.u.includes(c.uid))C.kvBlk.u.push(c.uid);
  fxAt('player','막힘','miss');clog(`냉매: 「${d.name}」 막힘 — 남은 거리만 쓰고 불씨와 카드는 그대로 (내 냉매 ${C.pCool})`,'e');
  if(C.kvGlove)gainBlock(30*C.kvGlove,0,'전임자의 장갑');
  if(C.kvVet&&(C.kvAtk||0)<10){C.kvAtk=(C.kvAtk||0)+1;clog(`살아남은 연차: 공격레벨 +${C.kvAtk}`)}
  return true}
/* 적의 카드가 막히는지 (foeBurst) */
function kvBlockFoe(E,name){const C=S.C;let why=null;
  if(E.blockNext>0){E.blockNext--;why=E.blockWhy||'빙판';if(!E.blockNext)E.blockWhy=null}else if(E.cool>0){E.cool--;why='냉매'}
  if(!why)return false;
  fxAt('enemy','막힘','miss');clog(`${why}: ${E.name}의 「${name}」 막힘 — 불씨는 그대로${why==='냉매'?` (냉매 ${E.cool})`:''}`,'e');
  if(E.pipeT===C.turn)E.apCut=(E.apCut||0)+1;return true}
function kvTurnStart(){const C=S.C;
  if(C.kvRamp){if(C.kvRamp.n>0&&!C.kvRamp.loss){C.kvFree=(C.kvFree||0)+1;clog('서리 방벽: 다 막았다 — 다음에 막힐 카드 1장이 풀린다')}C.kvRamp=null}
  C.kvDoor=0;C.kvCoat=0;C.kvIce=0;C.kvWallUsed=false;
  for(const f of liveFoes()){if(f.apCut){const a0=f.ap;f.ap=Math.max(1,f.ap-f.apCut);if(f.ap<a0)clog(`긴 냉각관: ${f.name} 남은 거리 -${a0-f.ap}`);f.apCut=0}}
  if(C.kvCooler&&C.E&&alive(C.E)){const E=C.E;if(isFroz(E))crackOn(E,C.kvCooler,'꺼지지 않는 냉각기');else a2Hit('cool',C.kvCooler)}}
function kvDodge(E){const C=S.C;if(!E||!alive(E))return;
  if(C.kvDoor)a2Hit('cool',1,E);
  if(C.kvIce){E.blockNext=(E.blockNext||0)+1;C.kvSpear=1;clog(`빙판 미끄러지기: 피했다 — ${E.name}의 다음 카드 1장이 막힌다`)}}
function kvFoeHit(E,loss,hadBlk){const C=S.C;if(!E||!alive(E))return;
  if(C.kvRamp){C.kvRamp.n++;C.kvRamp.loss+=loss}
  if(C.kvDoor)a2Hit('cool',1,E);
  if(C.kvCoat&&hadBlk&&C.block<=0){C.kvCoat=0;clog('서리 낀 외투: 방어도가 깨졌다');a2Hit('cool',2,E)}}
/* 카드를 낸 뒤 — 얼음벽 쌓기 · 빙판 미끄러지기 연계 */
function kvAfter(c,d,ctx){const C=S.C;
  if(d.type==='atk'&&C.kvWallT===C.turn&&!C.kvWallUsed){C.kvWallUsed=true;if(ctx.hit){clog('얼음벽 쌓기: 첫 공격 적중 — 대상에게 냉매 2');a2Hit('cool',2)}}
  if(C.kvSpear&&d.wpn&&d.wpn.includes('창')&&ctx.hit){C.kvSpear=0;clog('연계 · 빙판 미끄러지기: 피한 다음 창 카드 적중 — 냉매 +1');a2Hit('cool',1)}}
/* ── 스타인러 새 카드의 훅 (V3.0) ── */
const stVulnX=()=>{const C=S.C,v=C&&C.stVuln;return v&&v.t===C.turn?v.x:1};
const hamFlat=d=>{if(!d.ham)return 0;const C=S.C,n=(d.d||[]).filter(x=>x.t==='atk').length+(d.moreHits?d.moreHits(C):0);return Math.round(((C.hamNext||0)+(C.hamNextT||0))/Math.max(1,n))};
async function stPre(c,d,ctx){const C=S.C,p=C.stPrev;ctx.prevId=p&&p.t===C.turn?p.id:null;const pd=ctx.prevId&&CARDS[ctx.prevId];ctx.afterHam=!!(pd&&pd.ham);if(d.pre)await d.pre(C,C.E,c,ctx);ashPre(c,d,ctx)}
function stFreeAP(c,d,ctx){const C=S.C;
  if(C.kvFreeNow){C.kvFreeNow=false;return true}
  if(ctx.slot==='def'){clog('순서 · 방어 칸: 남은 거리가 줄지 않음');return true}
  if(d.freeFn&&d.freeFn(C,ctx,c))return true;
  if(c.id==='st_cold'&&ctx.afterHam){clog('연계 · 식은 쇠 두드리기: 망치질 다음 — 버리지 않고 남은 거리도 줄지 않음');return true}
  if(d.ham&&C.hamFree){C.hamFree=0;clog('연계 · 맞받아치는 김: 맞은 다음 망치질 — 남은 거리가 줄지 않음');return true}
  return false}
function stAfter(c,d){const C=S.C;C.stPrev={id:c.id,t:C.turn};if(d.ham&&((C.hamNext||0)+(C.hamNextT||0))){C.hamNext=0;C.hamNextT=0}}
function stTurnStart(){const C=S.C;if(C.forge)C.forgeTurns=(C.forgeTurns||0)+1;
  if(C.stAnvil){if(C.stAnvil.n>0&&!C.stAnvil.loss){clog('모루 받치기: 다 막았다 — 증기 5, 다음 망치질 위력 +30');a2Give('steam',5);C.hamNext=(C.hamNext||0)+30}C.stAnvil=null}
  if(C.lidNext){clog('화덕 뚜껑 덮기: 뚜껑을 다시 연다');a2Give('steam',C.lidNext);C.lidNext=0}
  C.stHide=0;C.stCounter=0;C.stBoiler=0;C.hamNextT=0}
function stDodge(E){const C=S.C;kvDodge(E);ashDodge(E);if(C.stHide&&E&&alive(E)){clog('김 속으로 숨기: 피했다 — 대상에게 증기 5, 드로우 1');a2Hit('steam',5,E);drawN(1)}}
function stFoeHit(E,loss,hadBlk){const C=S.C;kvFoeHit(E,loss,hadBlk);ashFoeHit(E,loss,hadBlk);
  if(C.stAnvil){C.stAnvil.n++;C.stAnvil.loss+=loss}
  if(C.stCounter){a2Give('steam',2);if(!C.hamFree){C.hamFree=1;clog('맞받아치는 김: 다음 망치질은 남은 거리가 줄지 않음')}}
  if(C.stBoiler&&hadBlk&&C.block<=0){C.stBoiler=0;const n=C.pSteam||0;C.pSteam=0;if(n&&E&&alive(E)){clog(`터지는 보일러: 증기 ${n}을 터뜨린다`);withE(E,()=>fixedDmg(n*8,'터지는 보일러',false,true))}}}
const basicCard=id=>{const d=CARDS[id];return!!d&&!d.ws2&&!d.gen&&!['ult','special'].includes(d.rar)&&!msCls({...d,id})&&!/^(f_|sp_|hf_|u_)/.test(id)};
/* ── 먹기 · 포만감 (레미) — 먹기는 자연 소모 없음, 10이 될 때마다 10을 덜어 포만감 +1 (최대 5)
      포만감 1당 최대 체력 +6% (전투 중) · 플레이어는 턴 시작 방어 +10 ── */
function foodMaxOf(base,full){return Math.round(base*FULL_HP*(full||0))}
function foodSync(who,isP){const r=S.run;
  if(isP){const C=S.C;const want=foodMaxOf(C.baseMax||r.maxHp,C.full)*(gs('foodHp2')?2:1);const d=want-(C.foodAdd||0);if(!d)return;C.foodAdd=want;r.maxHp+=d;if(d>0)r.hp+=d;r.hp=Math.min(r.hp,r.maxHp);return}
  const E=who;E.baseMax=E.baseMax||E.maxHp;const want=foodMaxOf(E.baseMax,E.full);const d=want-(E.foodAdd||0);if(!d)return;E.foodAdd=want;E.maxHp+=d;if(d>0)E.hp+=d;E.hp=Math.min(E.hp,E.maxHp)}
function foodGain(who,n,isP){const C=S.C,o=isP?C:who;if(!isP)who.baseMax=who.baseMax||who.maxHp;else C.baseMax=C.baseMax||S.run.maxHp-(C.foodAdd||0);
  o.full=typeof o.full==='number'?o.full:0;o.food=Math.min(99,(o.food||0)+n);
  while(o.food>=10&&o.full<FULL_CAP){o.food-=10;o.full++;if(isP)toast('포만감',`포만감 ${o.full} · 최대 체력 +${Math.round(FULL_HP*100*o.full)}%`);else fxAt('enemy',`포만감 ${o.full}`,'info');clog(`먹기 10 → 포만감 ${o.full}`)}
  foodSync(who,isP);if(isP)fxAt('player',`먹기 +${n}`,'info');else fxAt('enemy',`먹기 +${n}`,'info')}
function foodTurn(who,isP){if(isP){const C=S.C;if(C.full>0)gainBlock(FULL_BLOCK*C.full,0,`포만감 ${C.full}`)}}
/* ── 예술적 감각 · 고갈 · 작품 (곡해파) — 같은 카드 3회 연속 또는 다른 카드 3회 연속 발동 시 1 (턴당 1, 최대 3)
      1당 드로우 +1·불씨 +1, 3이 되면 전부 소모하고 작품-준비 + 고갈 1~3턴 (고갈 동안 예술적 감각 못 얻음) ── */
function artOn(){const C=S.C;return!!(C&&C.artOn)}
/* V2.43.97.33 예술적 감각 패시브는 아카데미 교재(아이템)를 보유해야 해금 */
const acadOn=()=>!!(S.run&&(S.run.keep||[]).includes('acadbook'));
function artTrack(id){const C=S.C;if(!artOn()||!acadOn()||C.drain>0)return;const a=C.artSeq||(C.artSeq={last:null,same:0,diff:0});
  if(a.last===id){a.same++;a.diff=1}else{a.diff++;a.same=1}a.last=id;if(C.artExtra){C.artExtra=0;a.same++;a.diff++}
  if((a.same>=3||a.diff>=3)&&C.artGotT!==C.turn){a.same=0;a.diff=0;C.artGotT=C.turn;artAdd(1)}}
function artAdd(n){const C=S.C;if(C.drain>0){clog(`고갈 — 예술적 감각을 얻을 수 없다 (${C.drain}턴 남음)`);return}C.art=Math.min(3,(C.art||0)+n);
  fxAt('player',`예술적 감각 ${C.art}`,'info');clog(`예술적 감각 +${n} (현재 ${C.art})`);
  if(C.art>=3&&acadOn()){C.art=0;C.drain=ri(1,3);C.hand.push({uid:UID++,id:'art_wip',temp:true});toast('작품 준비',`작품-준비가 생겼다 · 고갈 ${C.drain}턴`);clog(`작품-준비 · 고갈 ${C.drain}턴`);settleHand()}}
const WORK_RANK={art_wip:1,art_done:2,art_mp:3};
const workList=()=>{const C=S.C;return C&&C.hand?C.hand.filter(c=>WORK_RANK[c.id]):[]};
const workTop=()=>Math.max(0,...workList().map(c=>WORK_RANK[c.id]));
/* 작품은 여러 장이어도 가장 높은 등급 1장만 적용 — 완성 이상이면 작품-완성 효과, 걸작이면 추가 효과 */
const masterOn=()=>workTop()>=2;
const mpOn=()=>workTop()>=3;
function workUp(w,why,mpCh=MP_CHANCE){const C=S.C,i=C.hand.indexOf(w);if(i<0)return;const mp=rnd()<mpCh;C.hand.splice(i,1);C.exh.push(w);C.hand.push({uid:UID++,id:mp?'art_mp':'art_done',temp:true});
  toast(why,mp?'걸작이 완성되었다':'작품-완성');clog(`${why}: 작품-준비 → ${mp?'걸작':'작품-완성'}`)}
/* 전시·소비 카드가 쓸 작품을 플레이어가 직접 고름 */
function pickWork(title,cancel){const ws=workList();if(!ws.length)return Promise.resolve(null);
  return new Promise(res=>{const m=$('#modal');m.hidden=false;S.modalLock=true;
    m.innerHTML=`<div class="panel" style="width:min(420px,100%)"><div class="ptitle">${title}</div><div class="choices">${ws.map((w,i)=>`<button class="plate-btn" data-wk="${i}">${CARDS[w.id].name}</button>`).join('')}${cancel?'<button class="plate-btn" data-wk="-1">고르지 않음</button>':''}</div></div>`;
    m.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{S.modalLock=false;closeModal();const i=+b.dataset.wk;if(i<0)return res(null);const w=ws[i],C=S.C;C.hand.splice(C.hand.indexOf(w),1);C.exh.push(w);clog(`「${CARDS[w.id].name}」 소멸`);res(w)})})}
/* ── 실 (방직파) — 실 카드: 불씨 0 · 남은 거리 소모 없음 · 턴당 1장 · 보존 · 패 한도를 넘길 수 있음 ── */
const THR_IDS=['thr_e','thr_d','thr_a','thr_g'];
function threadMake(n,why){const C=S.C;for(let i=0;i<n;i++){const id=pick(THR_IDS);C.hand.push({uid:UID++,id,temp:true});clog(`${why}: 「${CARDS[id].name}」`)}}
function threadFx(t){const C=S.C,add=(k,v)=>{C[k]=C[k]&&C[k].t===C.turn?{t:C.turn,v:C[k].v+v}:{t:C.turn,v}};
  if(t==='e'){C.energy+=1;fxAt('player','불씨 +1','info')}else if(t==='d')drawN(1);else if(t==='a'){add('thrAtk',.1);fxAt('player','데미지 +10%','info')}else if(t==='g'){add('thrDef',.1);fxAt('player','받는 피해 -10%','info')}}
const thrV=k=>{const C=S.C,o=C&&C[k];return o&&o.t===C.turn?o.v:0};
function threadWeave(){const C=S.C,ts=C.hand.filter(x=>THREAD.has(x.id)).slice(0,3);for(const t of ts){C.hand.splice(C.hand.indexOf(t),1);C.exh.push(t);threadFx(CARDS[t.id].thread)}clog(`실 엮기: ${ts.map(t=>CARDS[t.id].name).join(' + ')}`)}
/* ── 임시 카드 · 임시 불씨 (타다 남은 불씨로 당겨 옴) — 1턴 뒤 꺼짐, 임시 카드는 회색 테두리로 패 맨 왼쪽 ── */
function tempCard(id,why){const C=S.C;C.hand.unshift({uid:UID++,id,temp:true,tmpT:C.turn});toast(why,`임시 카드 「${CARDS[id].name}」 — 이번 턴이 지나면 꺼진다`);clog(`${why}: 임시 카드 「${CARDS[id].name}」`)}
/* ── 고증 · 관망 (보존파) — 연계 ①→②→③ 순서를 지킬 때마다 고증 +1, 틀린 카드를 내면 초기화 (실 카드·전투 중 생긴 카드는 제외)
      고증 1당 연계 카드 위력 +10%, 3 이상 최댓값 고정, 5 이상 필중
      관망: 카드를 한 장도 내지 않고 턴을 끝내면 고증 유지 · 패 유지 · 다음 턴 연계 카드 우선 추가 드로우 (연속 관망마다 +1, 최대 3) ── */
const loreX=(C,d)=>d.chain?1+.1*(C.lore||0):1;
function watchCheck(){const C=S.C;if(!C.loreOn)return false;
  const qn=C.quietN&&C.quietN.t===C.turn?C.quietN.n:0,cl=C.clothAt&&C.clothAt.t===C.turn&&C.clothAt.n===(C.cardsT||0);
  if((C.cardsT||0)-qn===0||cl){if(cl)clog('검은 옷감: 그 뒤로 카드를 안 썼다 — 관망');C.watchN=Math.min(WATCH_CAP,(C.watchN||0)+1);C.watchDraw=C.watchN;toast('관망',`고증 ${C.lore||0} 유지 · 패 유지 · 다음 턴 추가 드로우 ${C.watchN}`);clog(`관망: 고증 유지 · 패 유지 · 다음 턴 연계 카드 우선 드로우 +${C.watchN}`);
    if(C.vigil)gainBlock(40*C.vigil,0,'기다림의 자세');return true}
  C.watchN=0;return false}
function watchDrawNow(){const C=S.C,n=C.watchDraw||0;C.watchDraw=0;for(let i=0;i<n;i++){const want=C.order?C.order[C.ordStep||0]:null;
  let j=want?C.draw.findIndex(x=>CARDS[x.id].fac==='pres'&&ordKind(CARDS[x.id])===want):-1;if(j<0)j=C.draw.findIndex(x=>CARDS[x.id].fac==='pres');
  if(j>=0){C.hand.push(C.draw.splice(j,1)[0])}else drawOne()}if(n)settleHand()}
/* ================= 경비원 재정의 · 공무원 기록 ================= */
function cdef(c){const C=S.C,d=CARDS[c.id];const rd=C&&S.screen==='combat'&&C.redef&&C.redef[c.uid];if(!rd)return d;
  const o={...d,name:rd.name||d.name};if(rd.dc)o.cost=Math.max(0,(d.cost||0)+rd.dc);
  if(rd.swap&&d.d){o.d=d.d.map(x=>x.t==='atk'?{...x,t:'def'}:x.t==='def'?{...x,t:'atk'}:x);o.type=d.type==='atk'?'def':d.type==='def'?'atk':d.type}return o}
function redefine(n){const C=S.C;C.redef={};const pool=shuffle(C.hand.filter(c=>!CARDS[c.id].unplayable));
  for(const c of pool.slice(0,n)){const d=CARDS[c.id],ops=shuffle(['name','cost',...(d.d&&d.d.some(x=>x.t!=='eva')&&(d.type==='atk'||d.type==='def')?['swap']:[])]).slice(0,ri(1,2)),rd={};
    for(const o of ops){if(o==='name')rd.name=REDEF_NAME[c.id]||`재정의된 ${d.name}`;if(o==='cost')rd.dc=pick([-1,1]);if(o==='swap')rd.swap=true}
    if(!rd.name&&(rd.dc||rd.swap))rd.name=REDEF_NAME[c.id]||d.name;C.redef[c.uid]=rd;
    clog(`재정의: 「${d.name}」 → 「${rd.name}」${rd.dc?` · 불씨 ${rd.dc>0?'+1':'-1'}`:''}${rd.swap?' · 공격↔방어':''}`,'e')}
  if(n)toast('재정의',`패의 카드 ${Math.min(n,pool.length)}장이 재정의되었다`)}
const cardKind=d=>{const t=(d.d||[]).map(x=>x.t);return t.includes('atk')?'atk':t.includes('def')?'def':t.includes('eva')?'eva':null};
const KIND_N={atk:'공격',def:'방어',eva:'회피'};
function nulled(c){const C=S.C;if(!C||!C.nullKinds||!C.nullKinds.length)return false;const k=cardKind(cdef(c));return!!k&&C.nullKinds.includes(k)}
/* ================= 전투 시작·턴 훅 ================= */
function a2CombatStart(C){
  const r=S.run;C.baseMax=r.maxHp;C.ember=0;C.forge=0;C.heat=0;C.full=0;C.food=0;
  if(r.fSteam){const v=r.fSteam;r.fSteam=0;a2Give('steam',v);clog(`열기 필드: 쌓인 증기 ${v}`,'h')}
  setTimeout(()=>palEv('start'),650);
  C.artOn=r.deck.some(c=>CARDS[c.id]&&CARDS[c.id].ws2==='ash')||!!(r.next&&r.next.art);
  ashCombatStart(C);
  if(eq('own_st'))a2Give('steam',5);if(eq('own_as')){C.artOn=true;artAdd(1)}if(r.next&&r.next.draw0)C.drawN0=r.next.draw0;
  if(r.next){if(r.next.steam)a2Give('steam',r.next.steam);if(r.next.cool)a2Give('cool',r.next.cool);if(r.next.heat)heatAdd(r.next.heat,'이전 사건');
    if(r.next.art){C.artOn=true;artAdd(r.next.art)}if(r.next.food)foodGain(null,r.next.food,true)}
  if(gs('lunch')){for(let i=0;i<2;i++)C.hand.push({uid:UID++,id:'hardtack',temp:true});clog('도시락 통: 패에 레미 공방의 건빵 2장')}
  if(gs('beltNeg')){for(const E of liveFoes())for(let i=0;i<gs('beltNeg');i++){const[k,nm,v]=pick(NEGS);a2Hit(k,v,E);clog(`견습생의 공구띠: ${E.name}에게 ${nm} ${v}`)}}
  C.patent={};C.patentFree=r.flags.patentFree||null;
}
function a2EnergyMod(){const C=S.C;let e=0;if(C.art)e+=C.art;if(masterOn())e+=2;if(C.turn===1&&eq('u_boiler'))e+=2;return e}
function a2AfterDraw(){const C=S.C;
  {const cd=liveFoes().find(f=>f.key==='cadet');if(cd&&cd.hp<=cd.maxHp*.7&&!C.hand.some(c=>c.id==='persuade'||c.id==='opinion')){const id=(C.art||0)>0?'opinion':'persuade';C.hand.push({uid:UID++,id,temp:true});clog(`견습생이 흔들린다 — 패에 ${CARDS[id].name}`,'h')}}
  let more=(C.art||0)+(masterOn()?3:0)+(mpOn()?1:0)+(C.turn===1&&eq('u_memo')?2:0);if(more)drawN(more);
  watchDrawNow();ashAfterDraw();
  if(C.threadAuto)threadMake(C.threadAuto,'선택받은 실');
  if(C.drawMinus){const n=Math.min(C.drawMinus,C.hand.length);for(let i=0;i<n;i++){const c=C.hand.pop();if(c)C.draw.push(c)}clog(`해설: 드로우 -${n}`);C.drawMinus=0}
  if(C.pFrozen&&C.turn>=C.pFrozenTurn){toast('냉동','이번 턴에는 행동할 수 없다 — 턴을 끝낸다');clog('냉동: 이번 턴 행동 불가')}
  if(C.pViewT===C.turn){toast('감상 강요','이번 턴에는 작품을 감상한다 — 턴을 끝낸다');clog('감상 강요: 이번 턴 행동 불가')}
  if(gs('coil')&&(C.pSteam||0)>=10){C.pSteam-=10;a2Hit('cool',2);clog('냉각 코일: 증기 -10, 대상에게 냉매 2')}
  if(C.redefMore)redefine(C.redefMore),C.redefMore=0;
}
/* 턴 시작 (불씨 계산 전) — 냉매·마비·풍화 감소, 포만감 방어 */
function a2TurnStart(){const C=S.C;C.tmpE=0;stTurnStart();kvTurnStart();ashTurnStart();
  if(C.coldAuto&&alive(C.E))a2Hit('cool',C.coldAuto);if(C.foodAuto)foodGain(null,C.foodAuto,true);if(eq('own_kr')&&C.turn>=3)gainBlock(15,0,'오래된 근속 배지');
  if(C.pCool>0)C.pCool--;if(C.pNumb>0)C.pNumb=Math.max(0,C.pNumb-NUMB_DECAY);
  for(const f of liveFoes()){if(f.numb>0)f.numb=Math.max(0,f.numb-NUMB_DECAY);if(f.weathDecay&&f.weath>0)f.weath=Math.floor(f.weath*(1-WEATH_DECAY))}
  foodTurn(null,true);if(C.pCrack&&C.turn>(C.pCrackT||0)+1)C.pCrack=0}
/* 턴 종료 — 열기·단조, 작품, 고갈, 도망(적), 기록 */
async function a2EndTurn(){const C=S.C;kvFlushAll();ashEndTurn();
  if(C.steamArmor&&C.pSteam>=5)gainBlock(Math.floor(C.pSteam/5)*20*C.steamArmor,0,'증기 갑주');
  heatEnd();
  if(C.drain>0){C.drain--;if(!C.drain)clog('고갈이 끝났다 — 다시 예술적 감각을 얻을 수 있다')}
  /* 작품-준비 → 작품-완성 (드물게 걸작) */
  for(const w of C.hand.filter(c=>c.id==='art_wip'))if(rnd()<.05+rnd()*.15)workUp(w,'작품');
  if(C.pFrozen&&C.turn>=C.pFrozenTurn){C.pFrozen=false;clog('냉동이 풀렸다')}
  C.redef={};
  jcEndTurn();
  C.kindUse={};C.nullKinds=null;
  for(const E of liveFoes()){if((E.key==='cultist'||E.key==='poor')&&!E.noFlee&&E.hp<=E.maxHp*.5){
    if(E.key==='cultist'&&S.run.sit&&!sitSeen('flee')){sitMark('flee');await sitFlee(E)}
    E.fled=true;C.fledAny=true;clog(`${E.name} 도망침`,'e');await fleeAnim(E);toast(E.key==='poor'?'발악':'점조직',`${E.name}이(가) 도망쳤다`)}}
  if(!liveFoes().length){winCombat({fled:true});return true}
  if(!alive(C.E))C.E=liveFoes()[0];
  return false;
}
/* 적이 카드를 쓸 때 — 출혈 (행동 반격), 플레이어의 풍화 누적 */
function a2FoeAct(E){const C=S.C;bleedFoe(E);if(C.pWeath>0)C.pWeath++}
/* 적의 턴 시작·끝 (그 적이 C.E일 때) */
function a2EnemyTurnStart(E){
  if(E.frozen){E.frozen=false;E.frozeSkip=true}
}
function a2EnemyTurnEnd(E){const C=S.C;
  if(E.heat){const keep=E.heatGain||0;E.heat=Math.max(Math.min(E.heat,keep),E.heat-1)}E.heatGain=0;
  if((E.steam||0)>=10){E.steam-=10;const cap=heatCap(false);E.heat=Math.min(cap,(E.heat||0)+1);E.heatGain=1;clog(`${E.name}: 증기 10 소모 → 열기 +1`,'e')}
  if(E.cool>0)E.cool--;
  if(E.crack&&C.turn>(E.crackT||0))E.crack=0;
  foodTurn(E,false);
  if(E.wipT!=null){if(rnd()<.05+rnd()*.15){E.wipT=null;E.done=true;toast('작품 완성',`${E.name}의 공격 위력 +200%`);clog('작품 완성: 이후 공격 위력 +200%','e')}}
}
/* 적의 행동 기록 (수석 해설사: 같은 행동 3연속마다 예술적 감각 +1) */
function a2AfterAct(E,name){
  if(E.key==='weaver'){const pv=E.prevAct;E.prevAct=name;if(pv&&(E.key==='keeper'?pv===name:pv!==name)&&name!=='견해 묻기'&&E.wipT==null&&!E.done){E.art=(E.art||0)+1;const pn=E.key==='keeper'?'고증':'짜임새';fxAt('enemy',`${pn} · 예술적 감각 ${E.art}`,'info');clog(`${pn}: 예술적 감각 ${E.art}`,'e');
    if(E.art>=3){E.art=0;E.wipT=2;toast('작품 준비',`${E.name}이(가) 작품을 짜기 시작했다`)}}return}
  if(E.key!=='docent')return;E.seq=E.seq||{last:null,n:0};if(E.seq.last===name)E.seq.n++;else{E.seq.last=name;E.seq.n=1}
  if(E.seq.n>=3){E.seq.n=0;E.art=(E.art||0)+1;fxAt('enemy',`예술적 감각 ${E.art}`,'info');if(E.art>=3&&E.wipT==null&&!E.done){E.art=0;E.wipT=2;toast('작품 준비',`${E.name}이(가) 작품을 만들기 시작했다`)}}}
/* 견해 묻기 (V28) — 방직파 직조공이 전투에 한 번 묻는 선택지
   1 뿔: 전투 지속 / 2 평평한 곳: 예술적 감각 3 이상이거나 작품(작품 준비 · 작품-완성 카드, 또는 상대의 작품)이 있으면 처치 없이 전투 종료(실링만, 경험치 · 장비 탈취 없음)
   3 질문: 상대가 예술적 감각을 전부 소모해 분노 — 소모한 1당 공격 위력 +30% (0이어도 +30%) */
const VIEW_Q={
  weaver:{q:'이 실을 어디에다가 연결하는 게 좋을까요? 이방인인 당신에게는, 이 작품을 어디에 연결하는 것이 가장 아름다울까요?',
    c:[{b:'뿔처럼 보이는 곳을 가리킨다',r:'…나쁘지 않네요.',fx:'go'},
       {b:'평평한 곳에 줄을 박아 넣으라 지시한다',need:'art',r:'해-를리그, 당신도 그렇게 생각하는군요.',rf:'…글쎄요. 그건 아직 모르겠네요.',fx:'spare'},
       {b:'예술가이면서 남의 시선에 의존하는 거냐며 질문한다',r:'포르네르멜세, 이방인이 뭘 알겠어요.',fx:'rage'}]},
  keeper:{q:'자네에게 엄청나게 강한 유물을 얻을 기회가 있다면, 대가를 치르더라도 사용하겠나?',
    c:[{b:'사용한다',r:'대가는 그대의 목숨이라네.',fx:'doom'},
       {b:'사용하지 않겠다고 한다',r:'유물을 얻을 수 있는데 그 귀한 기회를 걷어차다니, 어리석군.',fx:'go'},
       {b:'얻기만 하고 사용하지 않겠다',need:'block50',hide:true,r:'…!',fx:'stun'}]}};
const viewArtOk=E=>{const C=S.C;return(C.art||0)>=3||C.hand.some(c=>c.id==='art_wip'||c.id==='art_done')||masterOn()||E.wipT!=null||!!E.done};
function askView(E){const C=S.C,V=VIEW_Q[E.key];if(!V||E.asked)return;E.asked=true;
  return new Promise(res=>{const m=$('#modal'),ok=viewArtOk(E),okB=(C.block||0)>=50,need=o=>o.need==='block50'?okB:ok;m.hidden=false;S.modalLock=true;
    m.innerHTML=`<div class="panel viewask"><div class="ptitle">견해 묻기</div><div class="psub">${E.name}</div><p class="vq">「${V.q}」</p>
      <div class="vopts">${V.c.map((o,i)=>o.hide&&!need(o)?'':`<button class="plate-btn vopt" data-view="${i}">${o.b}${o.need==='art'?`<span class="vneed ${ok?'ok':'ng'}">예술적 감각 3 이상 또는 작품 · ${ok?'충족':'미충족'}</span>`:''}</button>`).join('')}</div></div>`;
    m.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const o=V.c[+b.dataset.view];closeModal();
      if(o.fx==='stun'){say(o.r);clog(`견해 — ${o.b}: 「${o.r}」`,'e');E.stun=true;fxAt('enemy','말문이 막힘 · 다음 행동 취소','info');toast('…!',`${E.name}이(가) 말문이 막혀 다음 행동을 하지 못한다`);renderCombat();return res()}
      if(o.fx==='spare'&&!ok){say(o.rf);clog(`견해 — ${o.b}: 「${o.rf}」 (조건 미충족, 전투 지속)`,'e');return res()}
      say(o.r);clog(`견해 — ${o.b}: 「${o.r}」`,'e');
      if(o.fx==='spare'){E.fled=true;E.spared=true;toast('견해',`${E.name}이(가) 붓을 거두었다 — 처치하지 않고 끝남`);
        if(!liveFoes().length)winCombat({});else{C.E=liveFoes()[0];renderCombat()}}
      if(o.fx==='doom'){const r=S.run,n=Math.round(r.maxHp*.3);r.hp-=n;fxAt('player',`단죄 -${n}`,'self t2');flashHurt(true);toast('단죄',`대가 — 체력 -${n} (최대 체력 30%, 방어도 무시)`);clog(`단죄: 최대 체력 30% 트루 데미지 -${n}`,'e');renderCombat();if(r.hp<=0){r.hp=0;setTimeout(gameOver,400)}}
      if(o.fx==="rage"){const n=E.art||0;E.art=0;E.prevAct=null;const k=1+.3*Math.max(1,n);E.rage=(E.rage||1)*k;E.dmgMul=Math.round((E.dmgMul||1)*k*100)/100;
        fxAt('enemy',`분노 · 위력 +${Math.round((k-1)*100)}%`,'info');toast('분노',`${E.name}이(가) 예술적 감각 ${n}을(를) 모두 태워 분노했다 — 공격 위력 +${Math.round((k-1)*100)}%`);renderCombat()}
      res()})})}
/* 적이 쓰러질 때 — 남은 적이 있으면 대상만 바꿈 */
function foeDown(E){const C=S.C;if(E.dead)return false;if(E.dummy&&S.run&&S.run.train){E.hp=E.maxHp;E.block=0;fxAt('enemy','복구','heal');renderCombat();return false}E.dead=true;$('#enemy').classList.add('dead');
  if(E.boss&&C.foes&&C.foes.some(f=>f.knight)){C.foes=C.foes.filter(f=>!f.knight);clog('에인헤랴르가 물러난다','e')}
  const left=liveFoes();if(!left.length){winCombat({});return true}
  clog(`${E.name} 쓰러짐`,'h');toast('처치',`${E.name}`);
  setTimeout(()=>{if(S.C===C&&!C.over){$('#enemy').classList.remove('dead');C.E=alive(C.E)?C.E:liveFoes()[0];renderCombat()}},REDUCED?60:420);return true}
/* 공무원 '정의' (체력 50% 이하) */
function clerkCheck(E){return;/* V2.29.48.12: 정의(특성 바꾸기) 삭제 */
  const C=S.C,r=S.run;if(E.key!=='clerk'||E.defined||E.hp>E.maxHp*.5||E.hp<=0)return;E.defined=true;E.phase=2;E.idx=0;
  const negs=Object.keys(PTRAIT).filter(k=>PTRAIT[k].c<0&&!PTRAIT[k].hide&&!r.traits.includes(k));const nk=pick(negs);
  if(r.traits.length){const i=Math.floor(rnd()*r.traits.length);C.defOrig={i,k:r.traits[i]};r.traits[i]=nk;toast('정의',`자명종이 다시 정의했다 — 「${PTRAIT[C.defOrig.k].n}」 → 「${PTRAIT[nk].n}」 (이번 전투)`)}
  else{C.defAdd=nk;r.traits.push(nk);toast('정의',`자명종이 다시 정의했다 — 「${PTRAIT[nk].n}」 (이번 전투)`)}
  clog('정의: 페이즈 2 — 정정 → 삭제','e');E.intent='정정';foeRedeal(E);E.hand.unshift('정정')}
function a2CombatEnd(C){const r=S.run;if(!C||C.endDone)return;C.endDone=true;t2Combat(C);
  if(C.foodAdd){r.maxHp-=C.foodAdd;r.hp=Math.min(r.hp,r.maxHp);C.foodAdd=0}
  if(C.defOrig){r.traits[C.defOrig.i]=C.defOrig.k}if(C.defAdd){const i=r.traits.indexOf(C.defAdd);if(i>=0)r.traits.splice(i,1)}
  if(C.mealAtk){r.atk-=C.mealAtk;r.def-=C.mealAtk;C.mealAtk=0}
}
/* 카드를 쓴 뒤 (특허·예술적 감각·고증·출혈·풍화) */
function a2AfterPlay(c,d){const C=S.C;C.lastCardId=c.id;
  if(liveFoes().some(f=>f.key==='examiner')&&C.patentFree!==c.uid){C.patent[c.id]=(C.patent[c.id]||0)+1;if(C.patent[c.id]===2){toast('특허',`「${d.name}」에 특허가 걸렸다 — 이후 사용할 때마다 10000실링`);clog(`특허: 「${d.name}」`,'e')}}
  artTrack(c.id);
  const k=cardKind(d);if(k){C.kindUse=C.kindUse||{};C.kindUse[k]=(C.kindUse[k]||0)+1}
  weathPlay();bleedPlayer();
}
/* 카드 효과 (2장 공방 카드) — playCardRaw에서 부름 */
async function a2CardFx(c,ctx){const C=S.C,d=CARDS[c.id];
  if(d.fx)await d.fx(c,ctx);
  if(d.thread){C.thrT=C.turn;threadFx(d.thread)}
  if(d2food(c)){foodGain(null,d2food(c),true);if(gs('foodBlock'))gainBlock(gs('foodBlock'),0,'배식 국자')}
}
const d2food=c=>CARDS[c.id].food||0;

/* ================= 도망치기 (플레이어) — 1턴 소모 후 판정, 성공하면 보상 없이 도망 (노드는 미개척), 실패하면 그 턴만 상대 카드 값 2배 · 정예·보스는 불가 =================
   성공률 = 100 − ((상대 명중 − 20) − ((내 회피 + 20) − 50)) — 두 값을 합치는 식은 문서에 없어 적중률 공식을 뒤집어 씀 (임시), 5~95% */
function fleeChance(){const C=S.C;const acc=Math.max(...liveFoes().map(f=>{const pv=C.E;C.E=f;const a=enemyAcc();C.E=pv;return a}));
  return clamp(Math.round(100-((acc-20)-((pEva()+20)-50))),5,95)}
function canFlee(){const C=S.C;if(S.run&&S.run.train)return false;return!!(C&&!C.over&&!C.noFlee&&!(C.E&&C.E.rift)&&liveFoes().every(f=>f.tier==='normal')&&!C.rush&&!S.tb&&!S.run.tutB)}
function fleeTry(){const C=S.C;if(!canFlee()||C.phase!=='player'||S.busy||C.select)return;
  confirmBox('도망칠까요?',`이번 턴을 쓰고 주사위를 굴린다. 성공 ${fleeChance()}% — 성공하면 보상 없이 도망치고 이 막은 미개척으로 남는다. 실패하면 이번 턴 상대 카드 값이 2배가 된다.`,'도망친다',()=>{C.fleeTry=true;endTurn()})}
function fleeResolve(){const C=S.C;if(!C.fleeTry)return false;C.fleeTry=false;const ch=fleeChance(),roll=ri(1,100),ok=roll<=ch;
  clog(`도망치기 · 성공률 ${ch}% · 판정 ${roll} → ${ok?'성공':'실패'}`,'h');
  if(!ok){C.fleeX=2;toast('도망 실패','이번 턴 상대 카드 값 2배');return false}
  toast('도망쳤다','보상 없이 빠져나왔다');C.over=true;C.phase='over';S.busy=false;a2CombatEnd(C);const r=S.run;
  setTimeout(()=>{hideCombatUI();r.next=null;
    if(r.act===2){r.at=null;save();showMap()}
    else{const M=r.map,u=r.mapUndo;if(u){M.row=u.row;M.path.pop();M.opts=u.opts;M.shops=u.shops;r.floor=u.floor}r.at=null;save();showMap()}},REDUCED?60:500);return true}

/* ================= 난이도 (문서: 난이도) — 적 1레벨 기준 체력·공방렙 보정, 얻는 돈 ================= */
const diffEm=()=>{const D=CDIFF[(S.run&&S.run.diff)||'easy'];return D?D.em:1};
const diffGm=()=>{const D=CDIFF[(S.run&&S.run.diff)||'easy'];return D?D.gm:1};


/* V2.39.86.27 카드를 낼 때마다 적 행동 포인트 칸이 번쩍이며 -1 */
function apDropFx(){if(REDUCED)return;for(const g of document.querySelectorAll('#eplate .forbs2 .or.a,#foefigs .ufoe:not(.dead) .forbs2 .or.a')){g.classList.remove('drop');void g.offsetWidth;g.classList.add('drop');const m=document.createElement('span');m.className='apminus';m.textContent='-1';g.appendChild(m);setTimeout(()=>m.remove(),800)}}
