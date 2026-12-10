"use strict";
/* ================= combat math (웹게임 문서: 전투 스탯 · 최종 데미지) ================= */
const hitChance=(acc,eva)=>clamp(Math.round(acc-(eva-50)),5,100);
/* V2.39.85.24 거리 = (남은 행동 포인트 − 1) ÷ (최대 행동 포인트 − 1), 1 멂 · 0 가까움 — 0이 되어 몰아서 낼 때와 최대 1이면 0
   거리 보정: 명중 +10 × (1 − 거리), 회피 −10 × (1 − 거리), 나와 그 적 모두 */
function distOf(E){const C=S.C;if(!E||E.noAct||!E.apMax)return 1;if(C&&C.apBurst&&C.E===E)return 0;if(E.apMax<=1)return 0;return clamp((E.ap-1)/(E.apMax-1),0,1)}
const distB=E=>10*(1-distOf(E));
/* 현장 사수 (이단심문관): 어떤 효과로도 명중률과 회피가 변경되지 않음 */
const holdF=E=>!!(E&&ENEMY[E.key]&&ENEMY[E.key].fieldHold);
/* V2.41.93.29 창 거리 보정: 창을 쥐면 명중 거리 보정이 +10 × 거리 (멀수록 높음), 회피는 그대로
   필살의 집념: 그 대상에 쌓인 명중률 · 일점집중: 이번 턴 명중률 */
const spearOn=()=>!!(S.run&&WCLS[S.run.weapon]==='창');
const pAccD=E=>spearOn()?10*distOf(E):distB(E);
const pAccX=E=>{const C=S.C;return(E&&E.fixAcc||0)+(C&&C.spAccT&&C.spAccT.t===C.turn?C.spAccT.v:0)};
const pHit=(E,add)=>hitChance(pAcc()+(add||0)+pAccD(E)+pAccX(E),holdF(E)?E.eva:E.eva+(E.evaB||0)-distB(E)-(E.numb||0));
const eAccNow=(E,add)=>holdF(E)?E.acc:enemyAcc()+(add||0)+distB(E);
const eHit=(E,add,evX)=>hitChance(eAccNow(E,add),pEva()+(evX||0)-distB(E));
/* V2.39.85.24 최종 데미지 = 반올림((위력 + 고정 추가) × 기본 배율 1.5 × 레벨 비율(공격레벨 ÷ 방어레벨) × (1 + 공격 % 합) × (1 + 취약·증기·깨짐 합) × 그 밖의 배율(표식·치명타 등))
   traits: {n,v,r} — r이 있으면 받는 쪽(취약·증기·깨짐), 없으면 공격 % 합 */
const DMG_BASE=1.5;
function formula(die,flat,atk,traits,def,o={}){
  const ta=traits.filter(x=>!x.r),tr=traits.filter(x=>x.r),as=ta.reduce((s,x)=>s+x.v,0),rs=tr.reduce((s,x)=>s+x.v,0);
  const A=Math.max(1,atk),D=Math.max(1,def),r0=A/D,ratio=o.ignoreDef?Math.max(1,r0):r0;
  const am=Math.max(0,1+as),vm=Math.max(0,1+rs),x=o.x||1;
  const raw=(die+flat)*DMG_BASE*ratio*am*vm*x,fin=Math.max(0,Math.round(raw));
  const lst=a=>a.map(t=>`${t.v<0?' − ':' + '}${+Math.abs(t.v).toFixed(2)} ${t.n}`).join('');
  const text=`(${die} + ${flat}) × ${DMG_BASE} × 레벨 ${A}/${D}${o.ignoreDef&&r0<1?' [방어레벨 무시 → 1]':''} = ${+ratio.toFixed(2)} × (1${lst(ta)}) × (1${lst(tr)})${x!==1?` × ${+x.toFixed(3)}`:''} = ${+raw.toFixed(2)} → ${fin}`;
  return{fin,raw,text,am};
}
const pt=k=>!!(S.run&&S.run.traits&&S.run.traits.includes(k));
/* 아직 쓸 만해: 전투당 처음 체력 25% 이하 */
function stillCheck(){const C=S.C,r=S.run;if(!C||!pt('stillGood')||C.stillDone||r.hp<=0||r.hp>r.maxHp*.25)return;C.stillDone=true;C.energy+=1;drawN(1);fxAt('player','아직 쓸 만해','info');clog(`${PTRAIT.stillGood.n}: 불씨 +1, 드로우 1`)}
/* V2.37.78.22: 특성의 % 효과는 최종 결과에 곱함 */
const leechOn=()=>pt('leech')&&S.run.hp<=S.run.maxHp*.5;
/* V2.39.85.24: 특성의 % 효과는 공격 % 합에 더함 (pTraits) */
const trMul=()=>1;
/* 특성으로 오르는 공격 위력 — 새로운/똑같은 카드 중첩, 아픈건 싫어서, 선택과 집중, 실드로 패기 */
const trPow=()=>{const C=S.C;if(!C)return 0;return((C.freshN||0)+(C.sameN||0)+(C.noHurtN||0))*2+(C.focusT===C.turn?(C.focusP||0):0)+(C.bashNow||0)+(C.stopNow||0)+(C.climaxNow||0)};
/* V2.33.65.16: 무기 — 노르드교 조잡한 단검 (모든 데미지 흡혈 +5% · 공격레벨 +2 · 무기 특수 효과 표식 · 노르드교 전용 카드) */
/* V2.43.97.32 무기 — 조잡한 일반 · 가공된 고급 · 멋들어진 희귀 (검·창·망치 공통) · 무기 피해 = 공격 주사위마다 더하는 고정 추가 데미지 (공격레벨과 별개)
   노르드교 무기 = 같은 단계 수치 + 표식 + 노르드교 전용 카드 */
const WEAPON={
  t_spear:{n:'훈련용 창',c:'창',g:'common',t:'훈련장 전용'},
  t_hammer:{n:'훈련용 망치',c:'둔기',g:'common',t:'훈련장 전용'},
  n_dagger:{n:'노르드교 조잡한 단검',c:'검',g:'common',atk:2,nord:1,t:'모든 데미지 흡혈 +5% · 공격레벨 +2 · 표식 · 노르드교 전용 카드'},
  n_spear:{n:'노르드교 가공된 창',c:'창',g:'adv',atk:1,wd:6,acc:6,nord:1,t:'공격레벨 +1 · 무기 피해 +6 · 명중 +6 · 표식 · 노르드교 전용 카드'},
  w_s1:{n:'조잡한 검',c:'검',g:'common',tier:1,wd:8,t:'무기 피해 +8'},
  w_s2:{n:'가공된 검',c:'검',g:'adv',tier:2,atk:1,wd:14,t:'공격레벨 +1 · 무기 피해 +14'},
  w_s3:{n:'멋들어진 검',c:'검',g:'rare',tier:3,atk:2,wd:20,t:'공격레벨 +2 · 무기 피해 +20'},
  w_p1:{n:'조잡한 창',c:'창',g:'common',tier:1,atk:1,acc:3,t:'공격레벨 +1 · 명중 +3'},
  w_p2:{n:'가공된 창',c:'창',g:'adv',tier:2,atk:1,wd:6,acc:6,t:'공격레벨 +1 · 무기 피해 +6 · 명중 +6'},
  w_p3:{n:'멋들어진 창',c:'창',g:'rare',tier:3,atk:2,wd:8,acc:10,t:'공격레벨 +2 · 무기 피해 +8 · 명중 +10'},
  w_h1:{n:'조잡한 망치',c:'둔기',g:'common',tier:1,atk:1,hb:3,t:'공격레벨 +1 · 가까울 때 공격하면 방어도 3'},
  w_h2:{n:'가공된 망치',c:'둔기',g:'adv',tier:2,atk:1,wd:4,hb:5,t:'공격레벨 +1 · 무기 피해 +4 · 가까울 때 공격하면 방어도 5'},
  w_h3:{n:'멋들어진 망치',c:'둔기',g:'rare',tier:3,atk:2,wd:6,hb:8,t:'공격레벨 +2 · 무기 피해 +6 · 가까울 때 공격하면 방어도 8'}};
for(const k in WEAPON){const w=WEAPON[k],cl=w.c==='검'?'검 계열':w.c==='창'?'창 계열 · 창 거리 보정':'둔기 계열 · 가까울 때만 공격';w.t=cl+' · '+w.t}
/* 카드마다 쓸 수 있는 무기: 물리적으로 불가능한 동작인 카드만 그 무기에서 막음, 목록에 없는 카드는 검·창·둔기 모두 */
const CARD_WPN={sp_butt:['창'],sp_counter:['창'],e_spin:['둔기'],e_anat:['둔기'],slash:['검','창'],ms_slash:['검','창'],double:['검','창'],parry:['검','창'],f_pi:['검','창'],stab:['검','창'],n_tear:['검','창']};
const MS_IDS=new Set(['ms_slash','ms_split','ms_flash','ms_kendo','ms_kendo2','f_pi','f_ryeo','f_dae','f_shin','f_yeon']),NORD_IDS=new Set(['n_weak','n_tear','n_force','u_exec']),SP_IDS=new Set(['sp_push','sp_first','sp_focus','sp_swirl','sp_zone','sp_tri','sp_pierce','sp_wave']);
const WCLS=new Proxy({},{get:(o,k)=>WEAPON[k]?WEAPON[k].c:undefined}),NORD_W={has:k=>!!(WEAPON[k]&&WEAPON[k].nord)};
const wNow=()=>{const r=S.run;return r&&r.mode==='human'&&WEAPON[r.weapon]||null},wpnAtk=()=>{const w=wNow();return w&&w.atk||0},wpnDmg=()=>{const w=wNow();return w&&w.wd||0},wpnAcc=()=>{const w=wNow();return w&&w.acc||0};
const hammerOn=()=>!!(S.run&&WCLS[S.run.weapon]==='둔기'),nordW=()=>!!(S.run&&S.run.mode==='human'&&NORD_W.has(S.run.weapon));
function wpnOk(id){const r=S.run;if(!r||r.mode!=='human'||r.tutB||!CARDS[id])return true;const w=r.weapon,cls=WCLS[w];if(!cls)return true;
  if(MS_IDS.has(id)&&cls!=='검')return false;if(SP_IDS.has(id)&&cls!=='창')return false;if(CARDS[id].hammer&&cls!=='둔기')return false;if(NORD_IDS.has(id)&&!NORD_W.has(w))return false;const a=CARD_WPN[id]||CARDS[id].wpn;return!a||a.includes(cls)}
const dagger=()=>!!(S.run&&S.run.mode==='human'&&S.run.weapon==='n_dagger');
const pAtk=()=>S.run.atk+gs('atk')+wpnAtk()+(S.C&&S.screen==='combat'?(S.C.forge?5:0)+(S.C.kvAtk||0):0),pDef=()=>S.run.def+gs('def');
const pDefR=()=>pDef();
const pAcc=()=>S.run.acc+wpnAcc()+(pt('accUp')?10:0)-(pt('accDown')?10:0)+gs('acc');
const pEva=()=>S.run.eva+(pt('evaUp')?10:0)-(pt('evaDown')?10:0)+gs('eva')+(S.C&&S.screen==='combat'?S.C.evaB+(S.C.evaMod||0)-(S.C.evaMinus||0)-5*(S.C.rot||0)-(S.C.pNumb||0):0);
function rollDie(d,player){
  if(S.run&&S.run.tutB)return Math.round((d.a+d.b)/2);
  let a=d.a,b=d.b;
  if(player&&d.t==='atk'){if(gs('dieWild')){a=Math.max(1,Math.round(a/2));b*=2}}
  let v=ri(a,b);
  if(S.C&&S.C.spinNow&&S.C.phase==='player'&&v<(a+b)/2){const v2=ri(a,b);clog(`운명의 실패: 주사위 ${v} → ${v2} (다시 굴림)`);v=v2}
  return v;
}
function pDieRange(d){let a=d.a,b=d.b;if(d.t==='atk'){if(gs('dieWild')){a=Math.max(1,Math.round(a/2));b*=2}}return[a,b]}
const atkScale=()=>1;
function pTraits(o={}){
  const C=S.C,E=C.E,t=[];
  if(C.pWeak>0)t.push({n:`허약 ${Math.min(10,C.pWeak)}`,v:+(-.1*Math.min(10,C.pWeak)).toFixed(2)});
  if(E.vuln>0&&true)t.push({n:`취약 ${Math.min(10,E.vuln)}`,v:+(.1*Math.min(10,E.vuln)).toFixed(2),r:1});
  /* V3.0 증기는 합연산 (소유자 결정 12월 10일): 받는 쪽 괄호가 아니라 열기와 같은 괄호에 더함 */
  if(E.steam)t.push({n:`증기 ${E.steam}`,v:+Math.min(2,.1*E.steam).toFixed(2)});
  if(E.crack)t.push({n:`깨짐 ${E.crack}단계`,v:.5*E.crack,r:1});
  if(C.heat>0)t.push({n:`열기 ${C.heat}`,v:2});
  if(pt('atkUp'))t.push({n:'폭력',v:.2});if(pt('atkDown'))t.push({n:'공격 주사위 데미지 감소',v:-.2});
  if(pt('smite'))t.push({n:'파괴력',v:.25});if(pt('dmgDown'))t.push({n:'데미지 감소',v:-.2});if(pt('pacifist'))t.push({n:'평화주의자',v:-.5});if(leechOn())t.push({n:'광전사',v:.1});
  if(o.wb)t.push({n:`가중치 ${o.wb}`,v:+(.1*o.wb).toFixed(2)});
  if(o.card&&!o.wArea&&pasOn('ilgyeok'))t.push({n:'일격필살',v:.3});
  return t;
}
function eTraits(){
  const C=S.C,E=C.E,t=[];
  if(E.weak>0&&true)t.push({n:`허약 ${Math.min(10,E.weak)}`,v:+(-.1*Math.min(10,E.weak)).toFixed(2)});
  if(C.pVuln>0)t.push({n:`취약 ${Math.min(10,C.pVuln)}`,v:+(.1*Math.min(10,C.pVuln)).toFixed(2),r:1});
  if(C.showT===C.turn)t.push({n:'전시 개막',v:.5});
  if(C.pSteam&&!gs('steamImm')&&stVulnX()>0)t.push({n:`증기 ${C.pSteam}${stVulnX()<1?' (절반)':''}`,v:+(Math.min(2,.1*C.pSteam)*stVulnX()).toFixed(2)});
  if(C.pCrack)t.push({n:`깨짐 ${C.pCrack}단계`,v:.5*C.pCrack,r:1});
  if(thrV('thrDef'))t.push({n:'실 — 막',v:-thrV('thrDef')});ashTaken(t);
  if(mpOn())t.push({n:'걸작',v:-.25});
  if(has(E,'용기')&&E.hp<=E.maxHp*.5)t.push({n:'용기',v:.2});
  if(has(E,'광기'))t.push({n:'광기',v:.2});
  if(has(E,'빈털터리'))t.push({n:'빈털터리',v:.1});
  return t;
}
function enemyAcc(){const E=S.C.E;if(holdF(E))return E.acc;if(E.key==='freezer'&&S.C.pFrozen)return 999;if(ACT[E.intent]&&ACT[E.intent].sure)return 999;return E.acc-(E.boss?E.human*5:0)-(E.frost?20:0)-(E.para?10:0)}
/* 예상 피해 범위 (카드·의도 표시용) */
function pPreview(c,d){
  const C=S.C,E=C.E,r=S.run,o=cardStrikeOpts(c);
  const[a,b]=pDieRange(d),sc=atkScale()*(o.scale||1);
  const nul=nulled(c),ms=masterOn()?3:1,oo={...o,nul};
  const lo=formula(Math.round(pAdj(a,oo,b)*sc*ms),o.flat,o.atk,pTraits(o),E.def,{ignoreDef:pt('pierceDef')||!!CARDS[c.id].pierce,x:(o.x||1)*trMul()}).fin;
  const hi=formula(Math.round(pAdj(b,oo,b)*sc*ms),o.flat,o.atk,pTraits(o),E.def,{ignoreDef:pt('pierceDef')||!!CARDS[c.id].pierce,x:(o.x||1)*trMul()}).fin;
  return{lo,hi,ch:CARDS[c.id].sure?100:pHit(E,CARDS[c.id].acc||0)};
}
function ePreview(d){
  const C=S.C,E=C.E,r=S.run,x=has(E,'무모함')&&E.firstAtk?2:1;
  const g=gimOf(E),gmx=g?(g==='read'?(GIM.read.ok()?0:1.5):GIM[g].m()):1,m=(E.dmgMul||1)*gmx;return{lo:Math.round(formula(eAdj(d.a),E.revenge,E.atk,eTraits(),pDefR(),{x}).fin*m),hi:Math.round(formula(eAdj(d.b),E.revenge,E.atk,eTraits(),pDefR(),{x}).fin*m),ch:g==='read'?(GIM.read.ok()?0:100):eHit(E)};
}
function applyEnemyStatus(k,n){
  const E=S.C.E;
  if(k==='weak'){
    if(has(E,'광신')){fxAt('enemy','광신 — 약화 무시','info');return}
    if(has(E,'의수')&&!E.prosth){E.prosth=true;fxAt('enemy','의수 — 약화 무시','info');return}
    E.weak=Math.min(10,E.weak+n);clog(`허약 ${n} 부여`)}
  if(k==='vuln'){if(has(E,'상처투성이')){fxAt('enemy','상처투성이 — 취약 무시','info');return}E.vuln+=n;clog(`취약 ${n} 부여`)}
}
/* 계산 로그 */
function clog(t,cls){const C=S.C;if(!C||!C.log)return;C.log.push([cls||'',t]);if(C.log.length>400)C.log.shift()}

