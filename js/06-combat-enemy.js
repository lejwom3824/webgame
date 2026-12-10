"use strict";
/* ================= 적 카드 (V2.31.55.14) — 적도 플레이어와 같은 규칙: 덱·5장 드로우·코스트 3(3턴마다 +1)·턴이 넘어가야 다시 참
   행동 포인트(속도)는 몹마다 범위 안에서 턴마다 무작위, 카드 1장마다 -1, 0이 되면 남은 코스트로 몰아서 냄
   고르는 순서: 부정적 키워드를 거는 카드 → (코스트가 넉넉하면) 자신에게 이로운 카드 → 공격 → 방어는 맨 마지막 */
const FOE_FIN=new Set(['처단','삭제']);
const FOE_NEG=new Set(['고해 강요','백색의 불꽃','미스틸테인','증기 분사','냉매 투척','냉각통 내려놓기','시제품 시험','실패작 던지기','반려 서류','냉매 살포','해설','곡해','레바테인-타격','점화','정의 집행','낙인']);
function actCost(n){const a=ACT[n];if(!a)return 1;if(a.cost!=null)return a.cost;if(FOE_FIN.has(n))return 3;if(a.gim)return 2;return 1}
function actType(n){const a=ACT[n];if(!a)return'atk';if(a.k==='cmd')return a.rally?'sup':ACT[a.cmd]&&ACT[a.cmd].k==='def'?'def':'atk';if(a.neg)return'atk';if(a.k==='def')return'def';if(a.k==='atk'||FOE_NEG.has(n)||n==='정정')return'atk';return'sup'}
function actNeg(n){const a=ACT[n];return!!(a&&(a.vuln||a.pend||a.strip||a.neg||FOE_NEG.has(n)))}
function actReady(E,n){const a=ACT[n];if(!a)return true;if(a.ready&&!a.ready(E))return false;if(a.burstOnly&&!S.C.apBurst)return false;if(a.ult&&!E._burstArmed)return false;/* 궁극기는 예고(조건 충족 연출)가 먼저 나와야 씀 */
  if(a.exec)return S.C.mk.lv>=5;if(a.purge)return(E.purgeHits||0)>=3;return true}
/* ===== 궁극기 조건과 예고 (V2.32.64.15) ===== */
/* 궁극기 예고의 눈빛 — 오른쪽 눈 하나만, 캐릭터의 퍼스널 컬러 (이단심문관: 채도를 낮춘 황금빛 아이보리 · 노르드교: 채도를 낮춘 검붉은 색) */
const ULT_EYES={cultist:[240,360,[[111,134],[129,134]],'#a8564e'],inquisitor:[240,380,[[110,52],[130,52]],'#d6c9a4']};
function ultCond(E){const C=S.C;if(!C||!E||!alive(E)||!E.hand)return null;const hv=n=>E.hand.includes(n);
  if(hv('행동-처형 집행')&&C.mk&&C.mk.lv>=5)return'행동-처형 집행';
  if(hv('명령 이행-처단')&&(E.purgeHits||0)>=3)return'명령 이행-처단';
  if(hv('번제-밀어넣기')&&(C.pBurn||0)>=60)return'번제-밀어넣기';
  for(const n of E.hand){const a=ACT[n];if(a&&a.ult&&a.ultIf&&a.ultIf(E))return n}
  return null}
function ultCheck(){const C=S.C;if(!C||C.over)return;let any=false;
  for(const E of liveFoes()){const u=ultCond(E);
    if(u&&!E.ultArmed&&C.phase==='player'){E.ultArmed=u;if(E.key==='burner')ch1Polite(E,u);C.ultDark=C.turn;clog(`${E.name}: 궁극기 「${u}」 준비`,'e');try{sfx('ult')}catch(e){}setTimeout(()=>sitTry('1-6'),900);}
    else if(!u&&E.ultArmed)E.ultArmed=null;if(E.ultArmed)any=true}
  const E=C.E,el=$('#enemy'),FR=!!(E&&ENEMY_FRAMES[E.key]),dark=!FR&&any&&C.ultDark===C.turn;
  $('#ultShade').classList.toggle('on',dark);el.classList.toggle('ult',!!(E&&(E.ultArmed||E.ulting)));el.classList.toggle('ultdark',dark&&!!(E&&E.ultArmed));$('#hand').classList.toggle('ult-burn',any);
  /* 자세별 그림 적(이단심문관 · 이행자): 예고 자세 · 퍼스널 컬러로 맥박치는 가장자리 · 5초마다 십자 눈빛 (21-ult.js) */
  ultWarnSync(FR&&!E.ulting&&E.ultArmed?E:null);
  const art=E&&ENEMY[E.key]&&ENEMY_SVG[ENEMY[E.key].art]?ENEMY[E.key].art:null,ey=!FR&&(E&&ENEMY_IMG[E.key]?IMG_EYES[E.key]:art&&ULT_EYES[art]);
  el.querySelectorAll('.ult-eye').forEach((x,i)=>{if(!ey||!(E.ultArmed||E.ulting)||i>0){x.hidden=true;return}x.style.setProperty('--ec',ey[3]);const a=$('#eart'),W=a.offsetWidth,H=a.offsetHeight,sc=Math.min(W/ey[0],H/ey[1]),ox=(W-ey[0]*sc)/2,oy=H-ey[1]*sc,pt=ey[2][i];x.hidden=false;x.style.left=(ox+pt[0]*sc)+'px';x.style.top=(oy+pt[1]*sc)+'px'})}
function actText(n){const a=ACT[n];if(!a)return'';const p=[];if(a.d&&a.d.length)p.push(a.d.map(x=>`${DIE_NAME[x.t]} ${x.a===x.b?x.a:`${x.a}~${x.b}`}`).join(', '));
  if(a.vuln)p.push(`적중 시 취약 ${a.vuln}`);if(a.strip)p.push('방어도와 지속 효과 제거');if(a.gim&&GIM[a.gim])p.push(`${GIM[a.gim].n}: ${GIM[a.gim].t}`);if(a.tag)p.push(a.tag);if(a.desc)p.push(a.desc);if(a.mercy)p.push('남은 체력만큼');return p.join(' · ')}
const FOE_SEEN_K='midgard_foeSeen';let FOE_SEEN={};try{FOE_SEEN=JSON.parse(localStorage.getItem(FOE_SEEN_K)||'{}')||{}}catch(e){FOE_SEEN={}}
function foeSee(n){if(FOE_SEEN[n])return;FOE_SEEN[n]=1;try{localStorage.setItem(FOE_SEEN_K,JSON.stringify(FOE_SEEN))}catch(e){}}
const deckList=o=>{const out=[];for(const k in o)for(let i=0;i<o[k];i++)out.push(k);return out};
function foeActs(E){const d=ENEMY[E.key],r=S.run;if(E.trDeck)return E.trDeck.slice();
  if(E.tbDeck)return E.tbDeck.slice();
  if(E.deckO)return deckList(E.deckO);
  if(E.key==='bishop')return deckList(E.phase>=2?d.deck2:d.deck1);
  if(d.deck)return deckList(d.deck);
  if(d.order){let o=(E.phase===2&&d.order2?d.order2:d.order).slice();if(E.key==='priest'&&r&&r.flags&&r.flags.noTithe)o=o.filter(a=>a!=='공양 요구');if(has(E,'무모함')){const o2=o.filter(a=>ACT[a].k!=='def');if(o2.length)o=o2}return o}
  const pool={...d.acts};if(E.key==='priest'&&r&&r.flags&&r.flags.noTithe)delete pool['공양 요구'];if(has(E,'무모함'))for(const k in pool)if(ACT[k].k==='def'&&Object.keys(pool).length>1)delete pool[k];
  const tot=Object.values(pool).reduce((a,b)=>a+b,0)||1,out=[];for(const k in pool){const n=Math.max(1,Math.round(pool[k]/tot*8));for(let i=0;i<n;i++)out.push(k)}return out}
function foeBuildDeck(E){const src=foeActs(E);let deck=[];if(ENEMY[E.key].deck||E.key==='bishop'||E.tut)deck=src.slice();else if(ENEMY[E.key].order){while(deck.length<8)deck.push(...src,...src)}else deck=src.slice();
  E.fdeck=E.tbDeck?deck.slice().reverse():shuffle(deck);E.fdisc=[];E.hand=[];E.deckPh=E.phase||1;E.kinds=[...new Set(deck)]}
function foeDraw(E,n){for(let i=0;i<n;i++){if(!E.fdeck.length){if(!E.fdisc.length)break;E.fdeck=shuffle(E.fdisc);E.fdisc=[]}{const x=E.fdeck.pop();E.hand.push(x);if(S.C)foeSee(x)}}}
function foeRedeal(E){const n=Math.max(1,(E.hand||[]).length);foeBuildDeck(E);foeDraw(E,n)}
function foeRefill(E){const C=S.C;if(E.noAct){E.c=0;E.cMax=0;E.ap=0;E.apMax=0;E.used=E.used||[];return}if(!E.fdeck||(E.deckPh||1)!==(E.phase||1))foeBuildDeck(E);
  E.fdisc.push(...(E.hand||[]));E.hand=[];
  const gr=growth(C.turn),keep=E.key==='bishop'&&E.phase>=2;/* 보존: 총 드로우·총 코스트 고정 */
  E.cMax=E.tut?E.tbCost||3:keep?3:gr.e;E.c=E.cMax;E.wkF=0;if(eFracOn(E)&&E.c>0){E.c--;clog(`${E.name}: 골절 · 턴 시작 불씨 -1`,'e')}foeDraw(E,E.tut?E.tbDraw||5:keep?5:gr.d);
  if(E.apBase==null)E.apBase=E.apMax||(E.boss?10:E.tier==='elite'?6:5);const lo=Math.max(2,E.apBase-1),hi=E.apBase+1,dA=ENEMY[E.key].ap;
  E.apMax=E.trAp?E.trAp:E.tut?E.apBase:E.key==='bishop'?(E.phase>=2?3:5):dA?ri(dA[0],dA[1]):ri(lo,hi);if(E.retreat)E.apMax+=E.retreat;E.ap=E.pendAct?1:E.apMax+(C.turn===1&&eq('bind')?2:0);E.early=false;E.dmgTurn=0;E.used=E.used||[]}
/* V2.32.64.15 버그 수정: 뽑을 카드가 하나도 없을 때 드로우 카드(숨 고르기·망치 돌리기)를 내면 자기 자신을 다시 뽑아 끝없이 반복하며 적 턴이 멈추던 문제 */
const FOE_DRAW=new Set(['숨 고르기','망치 돌리기']);const foeDrawOk=(E,n)=>!FOE_DRAW.has(n)||(E.fdeck||[]).length+(E.fdisc||[]).length>0;
function foePick(E){if(E.key==='bishop')return bishopPick(E);const h=E.hand,c=E.c,isU=n=>!!(ACT[n]&&ACT[n].ult),ok=i=>(actCost(h[i])<=c||isU(h[i])&&c>0&&c>=Math.min(actCost(h[i]),E.cMax||0))&&actReady(E,h[i])&&foeDrawOk(E,h[i]);const idx=h.map((_,i)=>i).filter(ok);if(!idx.length)return-1;
  /* V2.35.74.20 카드 내는 순서: 예고한 궁극기 → 나에게 거는 카드 → 이로운 카드(낸 뒤 공격 한 장 낼 코스트가 남을 때) → 공격 → 방어, 같은 종류는 코스트 큰 것부터, 같으면 패 왼쪽부터 */
  {const u=idx.find(i=>isU(h[i]));if(u!=null)return u}
  {const eg=ENEMY[E.key]&&ENEMY[E.key].eager;if(eg&&S.C&&S.C.apBurst){const j=idx.find(i=>h[i]===eg);if(j!=null)return j}}
  const T=i=>actType(h[i]),big=a=>a.sort((x,y)=>actCost(h[y])-actCost(h[x])||x-y);
  if(has(E,'침착함')&&E.turn<=1){const d=big(idx.filter(i=>T(i)==='def'))[0];if(d!=null)return d}
  const neg=big(idx.filter(i=>T(i)!=='def'&&actNeg(h[i])));if(neg.length)return neg[0];
  const atkAll=h.map((_,i)=>i).filter(i=>T(i)==='atk'&&!actNeg(h[i])&&actReady(E,h[i])&&!isU(h[i]));
  for(const i of big(idx.filter(i=>T(i)==='sup'))){const rest=atkAll.map(j=>actCost(h[j]));if(!rest.length||c-actCost(h[i])>=Math.min(...rest))return i}
  const atk=big(idx.filter(i=>T(i)==='atk'));if(atk.length)return atk[0];
  const def=big(idx.filter(i=>T(i)==='def'));return def.length?def[0]:-1}
async function foeBurst(){const C=S.C,E=C.E,r=S.run;if(!E.hand)foeRefill(E);
  if((E.deckPh||1)!==(E.phase||1))foeRedeal(E);
  E._burstArmed=!!E.ultArmed&&!!ultCond(E);
  if(E.frozen||E.frozeSkip){toast('냉동',`${E.name}이(가) 얼어 카드를 낼 수 없다`);clog(`${E.name}: 냉동 — 이번 턴 카드를 낼 수 없음`,'e');return}
  let n=0;
  if(E.pendAct){const pn=E.pendAct;E.pendAct=null;E.intent=pn;renderCombat();await ch1Fire(E,pn);if(C.over||r.hp<=0||!alive(E))return}
  for(;;){if(C.over||r.hp<=0||!alive(E))return;if(n>=40){clog(`${E.name}: 한 번에 낼 수 있는 카드 수를 넘음`,'e');break}
    let k=foePick(E);if(k<0)break;const name=E.hand.splice(k,1)[0];if(ch1Declare(E,name))break;
    if(name==='견해 묻기'&&E.asked){E.fdisc.push(name);continue}
    if(!(ACT[name]&&ACT[name].ult)&&kvBlockFoe(E,name)){E.fdisc.push(name);n++;renderCombat();await wait(260);continue}
    {const c0=E.c;E.c=Math.max(0,E.c-actCost(name));E._spent={from:c0,to:E.c,n:name,t:Date.now()}}E.fdisc.push(name);E.intent=name;n++;foeSee(name);E.used.push({t:C.turn,n:name});renderCombat();costSpendFx(E);if(E.brandN&&E.brandN.includes(name)&&E.hp>1){const l=Math.min(3,E.hp-1);E.hp-=l;fxAt('enemy',`낙인 -${l}`,'self');clog(`${E.name}: 낙인 카드 「${name}」 · 체력 -${l}`,'e')}
    if(r.tutB&&S.tb)await tbPauseBox(`${E.name}이(가) 「${name}」을(를) 냅니다`,actText(name));
    if(E.stun){E.stun=false;toast('…!',`${E.name}이(가) 말문이 막혀 「${name}」 취소`);clog(`말문이 막힘: 「${name}」 취소`,'e');continue}
    const isUlt=!!(ACT[name]&&ACT[name].ult);if(isUlt){E.ulting=true;try{await foeUltFx(E,name)}catch(e){console.error(e)}E.ultArmed=null;E._burstArmed=false;ultCheck()}
    if(name==='뼈와 살의 해체학'&&!REDUCED){const en=$('#enemy');en.classList.add('hmopen');setTimeout(()=>en.classList.remove('hmopen'),1900);await wait(650)}
    if(isUlt)C.foeHit=0;try{await execAct(name)}finally{if(isUlt)await foeUltEnd(E,name)}if(isUlt&&!C.over)dmgTotal(C.foeHit||0,true);if(isUlt&&name==='명령 이행-처단')E.purgeHits=0;if(C.over||r.hp<=0)return;if(isUlt)ultGain(name);if(r.tutB)await wait(500)}
  if(!n)clog(`${E.name}: 남은 불씨로 낼 수 있는 카드가 없다`,'e');
  renderCombat()}

/* ===== 1장 키워드 (V2.32.58.14) — 표식·약점 노출·골절·약화·낙인 ===== */
const ROMAN=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];
const expoOn=()=>{const C=S.C;return!!(C&&C.mk&&C.mk.lv>0&&C.mk.expT===C.turn)};
const fracOn=()=>{const C=S.C;return!!(C&&C.fracEnd!=null&&C.turn<=C.fracEnd)};
function markHit(){const C=S.C,m=C.mk;if(m.lv>0&&m.expT!==C.turn){m.expT=C.turn;fxAt('player','약점 노출','info');clog('표식이 붙은 턴에 다시 맞음 → 약점 노출','e')}m.hitT=C.turn}
function forceMark(){const C=S.C,m=C.mk;if(m.lv<=0){m.lv=1;m.setT=C.turn;fxAt('player','표식Ⅰ','info');clog('표식 강제 부여: 이번 턴부터 표식Ⅰ','e')}else{m.lock=C.turn+2;clog(`표식 강제 부여: 그 뒤 2턴 동안 맞지 않아도 표식 유지`,'e')}}
function markTick(){const C=S.C,m=C.mk,P=C.turn-1;if(!m)return;
  if(m.lv<=0){if(m.hitT===P&&liveFoes().some(f=>f.nord)){m.lv=1;m.setT=C.turn;clog('표식Ⅰ이 붙었다','e')}return}
  if(m.expT===P||m.lock>=P||m.setT===P&&m.lock>=C.turn){m.lv=Math.min(5,m.lv+1);clog(`표식 단계 상승 → 표식${ROMAN[m.lv]}`,'e')}
  else{m.lv=0;m.lock=-9;clog('표식이 붙은 턴에 맞지 않아 표식이 사라졌다','e')}}
/* V2.33.65.16: 플레이어의 표식 (노르드교 조잡한 단검의 무기 특수 효과) — 적마다 따로 */
const pmkOf=E=>E.pmk||(E.pmk={lv:0,setT:-9,expT:-9,hitT:-9,lock:-9});
const pExpo=E=>{const C=S.C;return!!(C&&E&&E.pmk&&E.pmk.lv>0&&E.pmk.expT===C.turn)};
const pMarkMul=E=>E&&E.pmk&&E.pmk.lv?1+.1*E.pmk.lv:1;
function pMarkHit(E){const C=S.C;if(!E||C.phase!=='player')return;const m=pmkOf(E);if(m.lv>0&&m.expT!==C.turn){m.expT=C.turn;fxAt('enemy','약점 노출','info');clog(`${E.name}: 표식이 붙은 턴에 다시 맞음 → 약점 노출`)}m.hitT=C.turn}
function pForceMark(E){const C=S.C,m=pmkOf(E);if(m.lv<=0){m.lv=1;m.setT=C.turn;markChime(1);fxAt('enemy','표식Ⅰ','info');clog(`표식 강제 부여: ${E.name}에게 이번 턴부터 표식Ⅰ`)}else{m.lock=C.turn+2;clog('표식 강제 부여: 그 뒤 2턴 동안 맞지 않아도 표식 유지')}}
function pMarkTick(){const C=S.C,P=C.turn-1;if(!nordW())return;let up=0;for(const E of liveFoes()){const m=pmkOf(E);
  if(m.lv<=0){if(m.hitT===P){m.lv=1;m.setT=C.turn;up=Math.max(up,1);clog(`${E.name}에게 표식Ⅰ이 붙었다`)}continue}
  if(m.expT===P||m.lock>=P||m.setT===P&&m.lock>=C.turn){const o=m.lv;m.lv=Math.min(5,m.lv+1);if(m.lv>o)up=Math.max(up,m.lv);clog(`${E.name}: 표식 단계 상승 → 표식${ROMAN[m.lv]}`)}
  else{m.lv=0;m.lock=-9;clog(`${E.name}: 표식이 붙은 턴에 맞지 않아 표식이 사라졌다`)}}if(up)setTimeout(()=>markChime(up),350)}
/* V2.33.65.16: 궁극기 획득 — 적이 쓴 궁극기를 맞고 버티면(회피·방어로 버텨도) 1장, 같은 궁극기는 1장만 */
const ULT_GET={'행동-처형 집행':'u_exec','명령 이행-처단':'u_purge'};
function ultGain(name){const r=S.run,id=ULT_GET[name];if(!id||!r||r.mode!=='human')return;r.ults=r.ults||[];if(r.ults.includes(id))return;r.ults.push(id);addToDeck(id);clog(`궁극기 「${name}」을(를) 버텼다 → 「${CARDS[id].name}」 획득`,'h');toast('궁극기',`「${CARDS[id].name}」 — 맞고 버텨 얻었다 · 카드 보관함으로`);save()}
function badFx(){if(REDUCED)return;let v=$('#badfx');if(!v){v=document.createElement('div');v.id='badfx';stage.appendChild(v)}v.className='';void v.offsetWidth;v.className='on';try{sfx('hurt',.7)}catch(e){}setTimeout(()=>{const ch=[...document.querySelectorAll('#ppanel .chip.bad')].pop();if(ch){ch.classList.remove('slam');void ch.offsetWidth;ch.classList.add('slam')}},40)}
function buffBreak(who){const C=S.C;if(!C||REDUCED)return;const box=who==='player'?$('#ppanel .chips'):$('#echips');if(!box)return;const o=stage.getBoundingClientRect(),sc=S.scale||1;
  box.querySelectorAll('.chip').forEach(ch=>{if(!/^(힘|약화|허약|취약)/.test(chipText(ch)))return;const a=ch.getBoundingClientRect(),g=ch.cloneNode(true);g.classList.add('chipbreak');g.style.left=(a.left-o.left)/sc+'px';g.style.top=(a.top-o.top)/sc+'px';stage.appendChild(g);setTimeout(()=>g.remove(),760)})}
const eFracOn=E=>!!(E&&S.C&&E.fracEnd!=null&&S.C.turn<=E.fracEnd);
function eWkAdd(E,n){if(!E||!alive(E))return;if(has(E,'광신')){fxAt('enemy','광신 — 약화 무시','info');return}if(has(E,'의수')&&!E.prosth){E.prosth=true;fxAt('enemy','의수 — 약화 무시','info');return}
  E.wkF=(E.wkF||0)+n;fxAt('enemy',`약화 ${n}`,'info');clog(`훈계: ${E.name}에게 약화 ${n} (최종 위력 -${E.wkF})`)}
function eExcom(E){if(!E||!alive(E)||!E.hand||!E.hand.length){clog('파문 선고: 낙인을 찍을 카드가 없다');return}E.brandN=E.brandN||[];const cnt={};for(const n of E.hand)cnt[n]=(cnt[n]||0)+1;
  const ns=shuffle(Object.keys(cnt)).sort((a,b)=>cnt[b]-cnt[a]).filter(n=>!E.brandN.includes(n));if(!ns.length){clog('파문 선고: 낙인을 찍을 카드가 없다');return}
  E.brandN.push(ns[0]);toast('파문 선고',`${E.name}의 「${ns[0]}」 ${cnt[ns[0]]}장에 낙인`);clog(`파문 선고: ${E.name}의 「${ns[0]}」에 낙인 (낼 때마다 체력 -3)`)}
function pWkAdd(n){const C=S.C;C.pWkF=(C.pWkF||0)+n;fxAt('player',`약화 ${n}`,'info');badFx();clog(`훈계: 약화 ${n} (최종 위력 -${C.pWkF})`,'e')}
function excommunicate(){const C=S.C,cnt={},src=C.hand.length?C.hand:C.draw.length?C.draw:C.disc;for(const c of src){if(!CARDS[c.id])continue;(cnt[c.id]=cnt[c.id]||[]).push(c)}
  const ids=shuffle(Object.keys(cnt)).sort((a,b)=>cnt[b].length-cnt[a].length).filter(id=>cnt[id].some(c=>!C.brand.includes(c.uid)));
  if(!ids.length){clog('파문 선고: 낙인을 찍을 카드가 없다','e');return}
  const id=ids[0];cnt[id].forEach(c=>{if(!C.brand.includes(c.uid))C.brand.push(c.uid)});toast('파문 선고',`「${CARDS[id].name}」 ${cnt[id].length}장에 낙인`);clog(`파문 선고: 「${CARDS[id].name}」 ${cnt[id].length}장에 낙인 (사용할 때마다 체력 -3)`,'e')}
/* 명령 — 살아 있는 모든 에인헤랴르가 명령 이행 카드를 실행, 피해를 받은 턴의 에인헤랴르는 원호 방어(명령 이행-방패 세우기)만 */
async function doCommand(B,name,a){const C=S.C,r=S.run,ks=knAlive();
  if(a.rally){ks.forEach(k=>k.hurtT=-1);let n=0;for(let i=0;i<2;i++)if(addKnight(true))n++;toast('명령-전열 정리',n?`에인헤랴르 ${n}명 추가`:'에인헤랴르가 다시 명령을 따른다');clog(`명령-전열 정리: 피해를 받은 에인헤랴르가 다시 명령을 따름${n?` · ${n}명 추가 소환`:' (이미 7명)'}`,'e');renderCombat();return}
  if(!ks.length){clog(`${name}: 명령을 받을 에인헤랴르가 없다`,'e');return}
  for(const k of ks){if(C.over||r.hp<=0)return;if(!alive(k))continue;const act=k.hurtT===C.turn?'명령 이행-방패 세우기':a.cmd;
    await withFoe(k,()=>execAct(act));if(C.over||r.hp<=0)return}}
/* 보스 카드 고르기 — 1페이즈는 정해진 순서, 2페이즈는 행동 예측(상대 패를 읽음) */
function bishopPick(E){const C=S.C,h=E.hand,c=E.c,idx=h.map((_,i)=>i).filter(i=>actCost(h[i])<=c&&foeDrawOk(E,h[i])&&(h[i]!=='뼈와 살의 해체학'||C.apBurst)&&h[i]!=='명령-전열 정리');if(!idx.length)return-1;const f=n=>{const i=idx.find(j=>h[j]===n);return i==null?-1:i};let i;
  if((E.phase||1)<2){
    if((i=f('망치 돌리기'))>=0)return i;if(fracOn()&&(i=f('박 살'))>=0)return i;if((i=f('뼈와 살의 해체학'))>=0)return i;
    if(!fracOn()&&(i=f('으스러트리기'))>=0)return i;if((i=f('뜯어지는 강타'))>=0)return i;return idx[0]}
  const ks=knAlive();
  const pE=C.phase==='player'?C.energy:C.maxE,aff=x=>{const o=costOf(x);return o&&!o.none&&(o.e==null||o.e<=pE)};
  const canAtk=C.hand.some(x=>CARDS[x.id]&&CARDS[x.id].type==='atk'&&aff(x));
  if(canAtk){const pref=ks.some(k=>!k.block)?['명령-방패 세우기','명령-빈틈 노리기']:['명령-빈틈 노리기','명령-방패 세우기'];for(const n of pref)if((i=f(n))>=0)return i}
  for(const n of['명령-내려찍기','명령-베기','명령-빈틈 노리기','명령-방패 세우기'])if((i=f(n))>=0)return i;
  return idx[0]}

/* ================= enemy turn ================= */
async function enemyTurn(){
  const C=S.C,E=C.E,r=S.run;
  clog(`${E.name}의 턴`,'h');
  E.block=Math.floor(E.block/2);E.evaB=0;E.knightMax=0;a2EnemyTurnStart(E);
  if(has(E,'두꺼운 피부')){E.block+=4;fxAt('enemy','+4 방어도','block');clog('두꺼운 피부: 방어도 +4','e')}
  if(has(E,'광기')){E.hp-=3;fxAt('enemy','광기 -3','self');renderCombat();if(checkEnemy())return}
  if(E.boss&&E.phase>=2)for(const k of knAlive())k.block=Math.floor(k.block/2);
  E.turn++;
  if(E.apRec){const g=Math.min(E.apRec,Math.max(0,(E.cMax||0)-(E.c||0)));E.apRec=0;if(g>0){E.c+=g;clog(`${E.name}: 남은 거리가 0이 되어 불씨 +${g}`,'e');renderCombat()}}
  let acted=true;
  if(E.frozeSkip){E.frozeSkip=false;toast('냉동',`${E.name}이(가) 얼어 움직이지 못한다`);clog(`${E.name}: 냉동 — 이번 턴 카드를 낼 수 없음`,'e');acted=false}
  else if(E.viewSkip){E.viewSkip=false;toast('감상',`${E.name}이(가) 작품을 감상하느라 움직이지 않는다`);clog(`${E.name}: 감상 — 이번 턴 행동하지 않음`,'e');acted=false}
  else if(has(E,'겁쟁이')&&!E.coward&&E.hp<=E.maxHp*.3){E.coward=true;toast('겁쟁이','겁에 질려 행동하지 않는다');acted=false}
  if(acted){await foeBurst();if(C.over||r.hp<=0)return}
  if(C.over)return;
  buffBreak('enemy');E.weak=0;E.vuln=0;E.strF=0;
  if(E.boss&&E.phase>=2&&!C.over)knightUpkeep();
  /* 명령-전열 정리: 턴 종료 시에만, 패에 있으면 무조건 사용 */
  if(E.boss&&E.phase>=2&&!C.over&&E.hand&&E.hand.includes('명령-전열 정리')){const nm='명령-전열 정리';E.hand.splice(E.hand.indexOf(nm),1);E.fdisc.push(nm);E.intent=nm;foeSee(nm);E.used.push({t:C.turn,n:nm});renderCombat();await doCommand(E,nm,ACT[nm]);if(C.over||r.hp<=0)return}
  a2EnemyTurnEnd(E);
  if(E.hand){E.fdisc.push(...E.hand);E.hand=[]}
  renderCombat();
  await wait(200);
}
/* 기믹 (V27) — 정예·보스의 일부 공격에 붙는 조건. 의도에 표시되고, 지금 상태에 따라 예상 피해가 바로 바뀜
   대비: 방어도가 있으면 피해 -80%, 없으면 +100%
   간파: 이번 턴 회피 주사위로 회피를 올려 두었으면 반드시 빗나감, 아니면 반드시 적중하고 피해 +50%
   기세 꺾기: 이번 턴 그 적에게 최대 체력 15% 이상 피해를 주었으면 피해 -70%, 못 미치면 +50% */
const GIM={
  guard:{n:'대비',t:'방어도로 막으면 피해 -80% · 못 막으면 +100%',m:()=>S.C.block>0?.2:2,ok:()=>S.C.block>0},
  read:{n:'간파',t:'회피를 올려 두면 반드시 빗나감 · 아니면 반드시 적중, 피해 +50%',m:()=>S.C.evaB>0?0:1.5,ok:()=>S.C.evaB>0},
  stagger:{n:'기세 꺾기',t:'이번 턴 이 적에게 최대 체력 15% 이상 피해를 주면 피해 -70% · 아니면 +50%',m:()=>{const E=S.C.E;return(E.dmgTurn||0)>=E.maxHp*.15?.3:1.5},ok:()=>{const E=S.C.E;return(E.dmgTurn||0)>=E.maxHp*.15}},
};
const gimOf=E=>{const a=E&&ACT[E.intent];return a&&a.gim&&GIM[a.gim]?a.gim:null};
async function execAct(name){
  const C=S.C,E=C.E,r=S.run,a=ACT[name];
  toast(name,'');clog(`${E.name} · ${name}`,'e');
  if(E.boss&&BOSS_LINES[name]&&(!E.said[name]||ACT[name].mercy)){E.said[name]=1;say(BOSS_LINES[name])}
  await wait(260);
  if(a.strip){C.block=0;C.temper=0;fxAt('player','방어도·지속 효과 제거','info');clog('미스틸테인: 방어도와 지속 효과를 떼어냄','e')}
  if(E.wkT===C.turn&&E.wkN>0&&name!=='약점 노리기'&&expoOn()){E.wkN--;clog(`약점 노리기: 추가타 (남은 ${E.wkN}회)`,'e');await enemyStrike(A(15,25),{});if(r.hp<=0||C.over)return}
  if(a.k==='cmd'){await doCommand(E,name,a);E.last.push(name);if(E.last.length>2)E.last.shift();renderCombat();await wait(200);return}
  a2PreAct(E,name);if(a.pre)a.pre(E);let hit=false;
  if(a.k==='atk'){
    if(a.mercy){if(await enemyStrike(null,{mercy:true}))hit=true;if(r.hp>0&&!C.over){say(BOSS_LINES.survived)}}
    else for(const x of a.d){if(await enemyStrike(x,{gim:a.gim,purge:a.purge,expo:a.expo,shatter:a.shatter,exec:a.exec,fracX:a.fracX,accAdd:a.acc||0})!==false)hit=true;if(r.hp<=0||C.over){E.actX=1;return}}
    if(a.exec){C.mk.lv=0;C.mk.lock=-9;clog('처형 집행: 표식을 전부 소모','e')}
    if(a.frac&&hit){C.fracS=C.turn;C.fracEnd=C.turn+2;fxAt('player','골절','info');clog('골절: 2턴 동안 턴 시작 불씨 -1','e')}
    if(a.forceMark&&hit)forceMark();
    if(a.wkHunt){E.wkT=C.turn;E.wkN=3}
    if(a.selfVuln){applyEnemyStatus('vuln',a.selfVuln);fxAt('enemy',`취약 ${a.selfVuln}`,'info')}
    E.firstAtk=false;E.revenge=0;E.frost=false;
    if(a.vuln){if(hit){C.pVuln=Math.min(10,C.pVuln+a.vuln);fxAt('player',`취약 ${a.vuln}`,'info');badFx();clog(`적중 · 취약 ${a.vuln}`,'e')}else clog('빗나가 취약이 붙지 않음','e')}
  }
  if(name==='은빛 소환'&&E.boss){if(!knAlive(E).length)summonKnights();else{knAlive(E).forEach(k=>k.hp=k.max);fxAt('enemy','은빛 기사 회복','info')}}
  else if(a.k==='def'){for(const x of a.d){const v=rollDie(x);E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`방어 주사위 ${v} → 방어도 +${v} (현재 ${E.block})`,'e')}}
  if(a.fx&&!C.over&&r.hp>0)await a.fx(hit);
  E.actX=1;E.actFlat=0;a2AfterAct(E,name);a2FoeAct(E);
  if(a.pend)C.pend.push(a.pend);
  if(ENEMY[E.key].order||E.boss)E.idx++;
  E.last.push(name);if(E.last.length>2)E.last.shift();
  renderCombat();await wait(260);
}
/* 기입관의 공격은 주사위 하나당 내 최대 체력(전투 시작 때)의 정해진 범위 안으로 맞춤 — 대비(막으면 -80% · 못 막으면 +100%)는 그 뒤에 곱함
   서류 정리(주사위 2개): 하나당 [하한, 상한] · 삭제: [하한, 상한] */
const CLERK_HP={veasy:4000,easy:5000,normal:6000,hard:8000,vhard:10000};
const CLERK_DMG={veasy:{a:[.08,.15],b:[.20,.30]},easy:{a:[.08,.15],b:[.20,.35]},normal:{a:[.08,.20],b:[.25,.40]},hard:{a:[.10,.24],b:[.25,.45]},vhard:{a:[.10,.27],b:[.25,.50]}};
function clerkClamp(v,E){if(!E||E.key!=='clerk')return v;const C=S.C,r=S.run,T=CLERK_DMG[r.diff||'easy']||CLERK_DMG.easy,m=(C&&C.baseMax)||r.maxHp,R=E.intent==='삭제'?T.b:T.a;return Math.min(m*R[1],Math.max(m*R[0],v))}
/* 적의 공격 주사위 하나 — 같은 최종 데미지 공식과 명중 판정 */
async function enemyStrike(die,o={}){
  const C=S.C,E=C.E,r=S.run;
  if(C.palShield){C.palShield=false;await wait(500);fxAt('player','대신 맞음','info');clog('부상당한 노르드교 단원이 대신 맞고 쓰러졌다','e');return 0}
  if(palUp()&&!o.mercy&&rnd()<.25)return palHurt(die);
  if(E.key!=='bishop'&&!REDUCED&&!C.ultFx){const en=$('#enemy');en.classList.remove('lunge');void en.offsetWidth;en.classList.add('lunge');await wait(150);setTimeout(()=>en.classList.remove('lunge'),200)}
  const gm=o.gim&&GIM[o.gim];let ch=eHit(E,(o.accAdd||0)-(E.fog?10:0));if(E.fog){E.fog=0;clog(`${E.name}: 뜨거운 김 — 명중 -10%`,'e')}if(E.trAtk==='sure')ch=100;else if(E.trAtk==='miss')ch=0;let roll=E.tut?1:ri(1,100);
  if(gm&&o.gim==='read')ch=gm.ok()?0:100;
  const her=!!(S.run.flags&&S.run.flags.heresy);if(o.exec||(o.purge&&her))ch=100;
  /* V2.41.93.29 해수면: 회피에 실패한 공격을 턴마다 한 번 흘려 넘김 — 회피 불가 공격은 제외 */
  if(roll<=ch&&!E.tut&&!o.mercy&&!o.exec&&!(o.purge&&her)&&!(gm&&o.gim==='read')&&(C.evaB||0)>-900&&pasOn('sea')&&C.seaT!==C.turn){C.seaT=C.turn;roll=101;fxAt('player','해수면','info');clog('해수면: 회피 실패 → 흘려 넘김')}
  const r0=o.mercy?0:rollDie(die),v=o.mercy?0:eAdj(r0);
  let dmg=0,txt='';
  if(o.mercy){dmg=r.hp;txt=`남은 체력만큼 ${dmg}`}
  else{const f=formula(v,E.revenge+(E.actFlat||0),E.atk,eTraits(),pDefR(),{x:has(E,'무모함')&&E.firstAtk?2:1});const gx=gm&&o.gim!=='read'?gm.m():gm?1.5:1;dmg=Math.round(clerkClamp(f.fin*(E.dmgMul||1),E)*gx);txt=`${gm?`[${gm.n} ${gm.ok()?'성공':'실패'} ×${gx}] `:''}${E.dmgMul&&E.dmgMul!==1?`[전투 보정 ×${E.dmgMul}] `:''}공격 주사위 ${v}: ${f.text}`}
  if(!o.mercy&&gs('lateGuard')&&C.turn>=3)dmg=Math.round(dmg*.8);
  if(!o.mercy){let M=1;const tg=[];
    if(E.nord&&C.mk.lv){M*=1+.1*C.mk.lv;tg.push(`표식${ROMAN[C.mk.lv]} +${C.mk.lv*10}%`)}
    if(o.expo&&expoOn()){M*=1+o.expo;tg.push(`약점 노출 +${o.expo*100}%`)}
    if(o.fracX&&fracOn()){M*=1+o.fracX;tg.push(`골절 +${o.fracX*100}%`)}
    if(o.purge&&her){const m2=C.block>0?.5:5;M*=m2;tg.push(`처단 ×${m2}`)}
    if(E.key==='inquisitor'&&her){M*=1.25;tg.push('새겨진 본능-단죄 +25%')}
    if(M!==1){dmg=Math.round(dmg*M);txt=`[${tg.join(' · ')}] `+txt}}
  const critE=!o.mercy&&!E.tut&&roll<=ch&&rnd()*100<Math.max(0,eAccNow(E,o.accAdd))/10;if(critE){dmg=Math.round(dmg*1.5);txt='[치명타 ×1.5] '+txt}
  {const hit=roll<=ch,bb=Math.min(C.block,dmg);await diceFocus({foe:true,lb:o.mercy?`${E.name} · 안 아프게 빨리`:`${E.name} · 공격 주사위${gm?` · ${gm.n} ${gm.ok()?'성공':'실패'}`:''}`,a:o.mercy?0:die.a,b:o.mercy?0:die.b,r0:o.mercy?'—':r0,pow:o.mercy?'남은 체력':v,hit,ch,dmg:hit?dmg-bb:0,bl:hit?bb:0})}
  if(C.ultFx&&!C.ultFx.hitDone){C.ultFx.hitDone=true;try{await C.ultFx.impact()}catch(e){}}
  if(roll>ch){if(!o.mercy){spDodge(E);stDodge(E)}if(pt('gapSpot')&&!o.mercy&&!C.gapArm){C.gapArm=true;clog(`${PTRAIT.gapSpot.n}: 다음 공격 카드 명중률 +15%p`)}if(pt('dodgeE')&&!o.mercy&&C.dodgeFor!==C.turn+1){C.dodgeFor=C.turn+1;C.nextEnergy=(C.nextEnergy||0)+1;clog(`${PTRAIT.dodgeE.n}: 다음 턴 불씨 +1`)}fxAt('player','빗나감','miss');sfx('miss');swayFx();clog(`${o.mercy?'안 아프게 빨리':`공격 주사위 ${v}`} · 적중률 ${ch}% · 판정 ${roll} → 빗나감`,'miss e');palEv('dodge');await wait(240);if(C.parryN>0&&!C.over&&alive(E)){C.parryN--;clog('흘려 베기: 회피 성공 → 반격');C.fxCard='parry';await pStrike(A(90,120),{atk:pAtk(),label:'흘려 베기 반격'})}return false}
  if(!o.mercy&&dmg>0&&dmg<5&&eq('shell')){clog(`${txt} · 적중 → 막의 껍질이 튕겨냄 (5 미만)`,'e');fxAt('player','튕겨냄','block');await wait(200);return 0}
  if(E.nord)markHit();
  if(critE)fxAt('player','치명타','info');
  if(o.shatter&&C.block>0){const d2=dmg*2,b2=Math.min(C.block,d2);C.block-=b2;clog(`${txt} · 적중 → 파쇄: 방어도에만 2배 데미지 ${d2} · 방어도 ${b2} 깎임 (체력 피해 없음)`,'e');fxAt('player',`방어도 -${b2}`,'block');sfx('block');guardFx();renderCombat();await wait(260);return 0}
  const hadBlk=C.block>0,b=Math.min(C.block,dmg);C.block-=b;const loss=dmg-b;r.hp-=loss;stFoeHit(E,loss,hadBlk);if(hadBlk&&pt('glass')&&C.block>0){C.block=Math.floor(C.block/2);clog(`${PTRAIT.glass.n}: 남은 방어도 절반 → ${C.block}`)}if(loss>0&&pt('learned'))C.learnArm=true;if(loss>0)stillCheck();C.foeHit=(C.foeHit||0)+dmg;if(E.hand!==undefined&&(E.kinds||[]).includes('명령 이행-처단')){E.purgeHits=(E.purgeHits||0)+1;clog(`${E.name}: 적중 ${Math.min(3,E.purgeHits)}/3`,'e')}palEv(loss>0?(r.hp<r.maxHp*.3?'low':'hurt'):'block');
  /* V2.44 플레이어의 전격: 적중마다 추가 피해 · 냉동 중 피격: 깨짐 +2단계 */
  if(C.pEl>0&&r.hp>0){const n=C.pEl,b2=Math.min(C.block,n);C.block-=b2;r.hp-=n-b2;fxAt('player',`전격 -${n-b2}`,'self');clog(`자신의 전격 ${n} → 피해 ${n-b2}`,'e')}
  if(C.pFrozen){C.pCrack=Math.min(3,(C.pCrack||0)+2);C.pCrackT=C.turn;clog(`냉동 중 피격 — 깨짐 ${C.pCrack}단계`,'e')}
  if(loss>0&&r.hp>0){if(gs('hitSteam'))a2Give('steam',gs('hitSteam'));if(gs('hitEva'))C.evaNext=gs('hitEva');if(gs('hitHeal'))heal(r.maxHp*gs('hitHeal')/100)}
  clog(`${txt} · 적중률 ${ch}% · 판정 ${roll} → 적중${b?` · 방어도 ${b} 흡수`:''} · 피해 ${loss}`,'e');
  if(loss>0){const big=loss>=Math.max(20,r.maxHp*.12);fxAt('player',`-${loss}`,'self'+(big?' t2':''));flashHurt(big)}else{fxAt('player',`막음 ${b}`,'block');sfx('block');guardFx()}
  if(loss>0&&has(E,'굶주림')){const h=Math.min(3,E.maxHp-E.hp);if(h>0){E.hp+=h;fxAt('enemy',`+${h}`,'heal')}}
  if(C.pFrozen){C.pCrack=Math.min(3,(C.pCrack||0)+2);C.pCrackT=C.turn;fxAt('player',`깨짐 ${C.pCrack}단계`,'info')}
  renderCombat();
  if(r.hp<=0){r.hp=0;await wait(400);gameOver();return loss}
  if(C.recoil>0&&!C.over)fixedDmg(C.recoil,'반동');
  if(loss>0&&eq('dome')&&!C.over){r.dome=(r.dome||0)+loss;if(r.dome>=30){const n=r.dome;r.dome=0;clog(`열돔 주머니: 저장한 피해 ${n} 방출`);fixedDmg(n,'열돔 주머니')}}
  await wait(260);return loss;
}
function chooseIntent(){
  const C=S.C,E=C.E,d=ENEMY[E.key];
  if(E.boss)return bossIntent();
  /* V2.32.64.15 버그 수정: 덱으로 싸우는 적(1장 적)은 예전 행동 목록이 없음 — 침착함 특성이 붙으면 전투 시작 때 멈추던 문제 */
  if(d.deck||!d.acts&&!d.order){E.intent=null;return}
  if(d.order){
    let ord=(E.phase===2&&d.order2?d.order2:d.order).slice();
    if(E.key==='priest'&&S.run&&S.run.flags&&S.run.flags.noTithe)ord=ord.filter(a=>a!=='공양 요구');
    if(has(E,'무모함'))ord=ord.filter(a=>ACT[a].k!=='def');
    if(E.asked)ord=ord.filter(a=>a!=='견해 묻기');
    if(E.turn===0&&has(E,'침착함')){const df=ord.find(a=>ACT[a].k==='def');if(df){E.intent=df;E.idx=ord.indexOf(df);return}}
    E.intent=ord[((E.idx%ord.length)+ord.length)%ord.length];return}
  let pool={...d.acts};
  if(E.key==='priest'&&S.run&&S.run.flags&&S.run.flags.noTithe)delete pool['공양 요구'];
  if(has(E,'무모함'))for(const k in pool)if(ACT[k].k==='def')delete pool[k];
  if(E.turn===0&&has(E,'침착함')){const df=Object.keys(d.acts).find(k=>ACT[k].k==='def');if(df){E.intent=df;return}}
  if(E.last.length===2&&E.last[0]===E.last[1]&&Object.keys(pool).length>1)delete pool[E.last[0]];
  E.intent=wpick(pool);
}
function bossIntent(){
  const C=S.C,E=C.E,r=S.run;
  if(E.mercyCD===0&&r.hp<=r.maxHp*.25){E.intent='안 아프게 빨리';E.mercyCD=4;say(BOSS_LINES.mercy);E.idx--;return}
  if(E.phase===1){
    const ord=['미스틸테인','백색의 불꽃','공양의 칼'];
    let a=ord[((E.idx%3)+3)%3];
    if(a==='백색의 불꽃'&&E.noSpecial){E.wfSkip=!E.wfSkip;if(E.wfSkip){E.idx++;a=ord[E.idx%3]}}
    E.intent=a;return;
  }
  const ord=['공양의 칼','공양의 칼','은빛 소환','미스틸테인'];E.intent=ord[((E.idx%4)+4)%4];
}
function enterPhase2(why,silent){
  const C=S.C,E=C.E;if(E.phase>=2)return;
  E.phase=2;E.atk+=15;E.acc-=15;E.idx=0;
  clog('페이즈 2 · 단죄 — 공격레벨 +15, 명중 -15','e');
  if(!silent){toast('페이즈 2 · 단죄','');if(why==='hp')say(BOSS_LINES.p2hp)}
  if(C.turn>0&&E.intent!=='안 아프게 빨리')bossIntent();
}

