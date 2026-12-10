"use strict";
/* ================= player turn ================= */
async function startPlayerTurn(){
  const C=S.C,r=S.run;if(C.over)return;
  C.tossTurn=0;
  if(pt('noHurt')&&C.turn>=1){if(!C.hurtR&&(C.noHurtN||0)<10){C.noHurtN=(C.noHurtN||0)+1;clog(`${PTRAIT.noHurt.n}: 공격 위력 +${C.noHurtN*2}`)}}C.hurtR=false;
  C.bashNow=0;C.bashPend=0;if(pt('bash')){const b=Math.floor((C.block||0)*.5);if(b>0){C.bashPend=b;clog(`${PTRAIT.bash.n}: 이번 턴 첫 공격 카드 공격 위력 +${b}`)}}
  C.turn++;C.phase='player';C.block=C.hold?C.block:Math.floor(C.block/2);C.hold=false;C.blockGot=false;C.recoil=0;C.freeAP=0;C.discount=false;C.evaB=C.evaNext||0;C.evaNext=0;C.hitsTurn=0;C.atkRow=0;
  /* 코스트·드로우 증가는 전투 안에서만 — 전투가 끝나면 기본값으로 */
  r.turns=(r.turns||0)+1;const gr=growth(C.turn);C.maxE=gr.e;C.drawN=gr.d;if(pt('light')&&r.deck.length<=10)C.drawN++;
  if(pt('proud'))C.maxE++;if(pt('dull'))C.maxE=Math.max(0,C.maxE-1);if(pt('keepUp'))C.drawN++;if(pt('lagBehind'))C.drawN--;if(pt('unready')&&C.turn===1)C.drawN-=2;if(C.drawPen){C.drawN-=C.drawPen;clog(`다음 턴 드로우 -${C.drawPen}`);C.drawPen=0}C.drawN=Math.max(0,C.drawN);
  C.cardsT=0;C.distT=[];C.pickyT=false;C.atkT=false;C.defT=false;C.improT=false;C.firstAtkT=false;C.lastCost=null;C.stopArm=C.stopNext||0;C.stopNext=0;
  linkTurn();
  clog(`${C.turn}턴 · 불씨 ${C.maxE} · 드로우 ${C.drawN}`,'h');markTick();pMarkTick();C.parryN=0;
  C.ultDark=null;for(const f of liveFoes()){f.ultArmed=null;foeRefill(f);if(!f.noAct)clog(`${f.name} · 불씨 ${f.c} / ${f.cMax} · 남은 거리 ${f.apMax}`,'h')}
  a2TurnStart();
  {const gb=gs('blockTurn')+(C.turn===1?gs('block0')+gs('blockFirst'):0);if(gb>0&&!noBlk()){C.block+=gb;clog(`장비 방어도 +${gb} (현재 ${C.block})`);fxAt('player',`+${gb} 방어도`,'block')}}
  if(C.lockDisc&&C.lockDisc.length){C.disc.push(...C.lockDisc.filter(x=>x.t<=C.turn).map(x=>x.c));C.lockDisc=C.lockDisc.filter(x=>x.t>C.turn)}
  C.energy=Math.max(0,C.maxE+C.nextEnergy+(C.costMod||0)+(C.turn===1?(C.cost1||0)+gs('cost1'):0)+a2EnergyMod());C.nextEnergy=0;
  {const lg=legendLv();if(lg){C.energy+=lg;C.legendDraw=lg;fxAt('player',`전설 · 불씨 +${lg}`,'info');clog(`전설 ${lg}단계: 불씨 +${lg}, 드로우 +${lg}`)}}
  if(C.turn>C.fracS&&C.turn<=C.fracEnd&&C.energy>0){C.energy--;fxAt('player','골절 · 불씨 -1','info');clog('골절: 턴 시작 불씨 -1')}
  if(C.flaskDebt){const p=Math.min(C.energy,C.flaskDebt);C.energy-=p;clog(`미미르의 물병: 불씨 ${C.flaskDebt} 지불${p<C.flaskDebt?` (남은 불씨가 모자라 ${p}만 지불)`:''}`);C.flaskDebt=0}
  if(C.flaskHp){r.hp=Math.max(1,r.hp-C.flaskHp);fxAt('player',`물병 -${C.flaskHp}`,'self');clog(`미미르의 물병: 체력 ${C.flaskHp} 지불`);C.flaskHp=0}
  if(C.steinBlock){gainBlock(C.steinBlock,0,'스타인러 공방');C.steinBlock=0}
  if(C.drawN0&&C.turn===1)C.drawN+=C.drawN0;drawTurn();if(C.nextDraw){drawN(C.nextDraw);C.nextDraw=0}if(C.legendDraw){drawN(C.legendDraw);C.legendDraw=0}a2AfterDraw();if(C.turn>1)setTimeout(()=>palEv('turn'),300);
  /* 튜토리얼 둘째 턴: 합성·소멸·버림을 해 볼 수 있게 패를 정해 줌 (이 전투에만 있는 카드, 덱에는 들어가지 않음) */
  tbTurn();tbEv('turn');
  if(pt('penDraw')&&C.turn>1&&C.hand.length){const c=pick(C.hand);C.hand.splice(C.hand.indexOf(c),1);C.disc.push(c);toast('패널티 드로우',`「${CARDS[c.id].name}」을(를) 버렸다`)}
  renderCombat();tutShow();
  if(r.hp<=0)return gameOver();
  if(C.pend.length){await wait(350);await resolvePending();}
  renderCombat();
}
/* 패 최대 12장 — 넘으면 플레이어가 골라서 버림 (settleHand) */
function drawOne(){
  const C=S.C;
  if(!C.draw.length){if(!C.disc.length)return null;C.draw=shuffle(C.disc);C.disc=[];}
  const c=C.draw.pop();C.hand.push(c);return c;
}
function drawTurn(){const C=S.C;let got=0,guard=0;while(got<(C.drawN||5)&&guard++<40){if(!drawOne())break;got++}}
function drawN(n){n=Math.max(0,n);for(let i=0;i<n;i++)drawOne()}
function settleHand(){const C=S.C;if(!C||C.over||C.phase!=='player')return;const fz=fusionOpen()?handStacks().filter(x=>x.fuse).length*2:0;if(!C.select&&C.hand.length-fz>MAX_HAND)C.select={type:'discard'}}
async function resolvePending(){
  const C=S.C,E=C.E,pend=C.pend;C.pend=[];
  for(const p of pend){
    if(p==='discard'&&C.hand.length){const c=pick(C.hand);C.hand.splice(C.hand.indexOf(c),1);C.disc.push(c);toast('고해 강요',`「${CARDS[c.id].name}」을(를) 버렸다`)}
    if(p==='burn'&&C.hand.length){const c=pick(C.hand);C.hand.splice(C.hand.indexOf(c),1);C.exh.push(c);toast('백색의 불꽃',`「${CARDS[c.id].name}」이(가) 타 버렸다`)}
    if(p==='steal'){
      const pool=C.hand.filter(c=>!CARDS[c.id].unplayable);
      if(pool.length){const cost=c=>CARDS[c.id].cost||0;
        pool.sort((a,b)=>cost(b)-cost(a));const c=pool[0];C.hand.splice(C.hand.indexOf(c),1);C.stolen=(C.stolen||[]);C.stolen.push(c);
        toast('검날 떼어내기',`「${CARDS[c.id].name}」을(를) 빼앗아 휘둘렀다`);renderCombat();await wait(300);await enemyUseCard(c.id);}
    }
    renderCombat();await wait(250);
    if(S.run.hp<=0)return gameOver();
  }
}
async function enemyUseCard(id){
  const d=CARDS[id],C=S.C,E=C.E;
  for(const x of d.d||[]){
    if(x.t==='def'){const v=rollDie(x);E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`${E.name} 방어 주사위 ${v} → 방어도 +${v}`,'e')}
    else if(x.t==='eva'){const v=rollDie(x);E.evaB+=v;clog(`${E.name} 회피 주사위 ${v} → 회피 +${v}`,'e')}
    else{await enemyStrike(x);if(S.run.hp<=0)return}
  }
}

/* card cost */
function costOf(c){
  const d=cdef(c),C=S.C,r=S.run;
  if(d.unplayable)return{none:true};
  if(d.unplayable)return{hp:0,pct:0};
  const lt=0,up=0;
  let e=Math.max(0,(c.id==='f_yeon'&&C?1+C.hand.filter(x=>x!==c).length:(d.cost||0))-lt)+up;if(c.id==='weave2'&&C&&!C.hand.some(x=>x!==c&&CARDS[x.id]&&CARDS[x.id].name.includes('실')))e=0;if(C&&d.costFn)e+=d.costFn(C,c);if(C&&C.brand&&C.brand.includes(c.uid))e+=1;/* 낙인 = 이단세: 그 전투 코스트 +1 */if(C&&C.discount)e=Math.max(0,e-1);if(C&&d.ham&&C.hamDiscT===C.turn)e=Math.max(0,e-1);if(c.free)e=0;
  return{e,down:(C&&C.discount&&d.cost>0)||lt>0};
}
function canPlay(c){
  const d=CARDS[c.id],C=S.C,r=S.run;
  if(d.unplayable)return'사용할 수 없는 카드입니다';
  if(C.seal[c.uid]>0)return'봉인된 카드입니다';
  {const jw=jcDeny(c);if(jw)return jw}
  if(C.pFrozen&&C.turn>=C.pFrozenTurn)return'냉동 — 이번 턴에는 행동할 수 없습니다';
  if(C.pViewT===C.turn)return'감상 강요 — 이번 턴에는 작품을 감상합니다';
  if(C.noWs&&CARDS[c.id].ws2===C.noWs)return'계약 파기 전투 — 계약한 공방의 카드는 사용할 수 없습니다';
  const trF=!!(r&&r.train&&r.tFree);
  if(!trF){
  if(d.nord&&!nordW())return'노르드교 무기가 있어야 쓸 수 있습니다';
  if(d.hammer&&!hammerOn())return'망치가 있어야 쓸 수 있습니다';
  if(d.wpn&&!d.wpn.includes(WCLS[r.weapon]))return`${d.wpn.join('이나 ')}이 있어야 쓸 수 있습니다`;
  {const hw=hamDeny(c);if(hw)return hw}
  if(c.id==='u_exec'&&!(C.E&&C.E.pmk&&C.E.pmk.lv>=1))return'대상에게 표식이 있어야 사용할 수 있습니다';
  if((SP_IDS.has(c.id)||c.id==='sp_butt'||c.id==='sp_counter')&&!spearOn())return'창이 있어야 쓸 수 있습니다';
  if(c.id==='sp_butt'&&!(C.E&&C.E.apMax>0&&C.E.ap/C.E.apMax<=.3))return'남은 거리가 30% 이하일 때 사용할 수 있습니다';
  if(c.id==='sp_counter'&&!(C.E&&C.E.apMax>0&&C.E.ap===1))return'대상 남은 거리가 1일 때 사용할 수 있습니다';
  if(c.id==='e_anat'&&!(C.E&&C.E.apActN>0))return'상대가 행동 포인트 소모로 한 번 이상 행동해야 사용할 수 있습니다';
  if(c.id==='u_purge'&&(C.pPurge||0)<3)return`아직 쓸 수 없다 · ${Math.min(3,C.pPurge||0)}/3`;
  }
  if(d.canFn){const w=d.canFn(C);if(w)return w}
  const k=costOf(c);
  if(k.hp!=null){if(r.hp<=k.hp)return'체력이 부족합니다';}
  else if(k.e>C.energy&&!C.flaskArm&&!(r.train&&r.tInf))return'불씨가 부족합니다';
  return null;
}
function removeHandEl(uid){const el=stackOf(uid);if(!el)return;el._uids=el._uids.filter(x=>x!==uid);if(!el._uids.length){el.classList.add('gone');setTimeout(()=>el.remove(),220);for(const[k,v]of handEls)if(v===el)handEls.delete(k)}}
/* 카드 한 장의 공격 주사위에 공통으로 붙는 값 */
function cardStrikeOpts(c){
  const C=S.C,E=C.E,r=S.run,d=CARDS[c.id];
  const flat=C.temper*25+(d.type==='atk'?(C.ashBonus||0):0)+(d.flatFn?d.flatFn(C,E):0)+hamFlat(d)+(d.type==='atk'&&C.lateDmg?C.lateDmg*5*C.turn:0)
    +(d.type==='atk'?gs('flat')+((r.flags.actF&&r.flags.actF.atkFlat)||0):0)+(d.type==='atk'?wpnDmg():0);
  return{flat,atk:pAtk(),pierce:!!d.pierce,leech:false,onHit:d.onHitBleed||d.onHitEl?()=>{if(d.onHitBleed)a2Hit('bleed',d.onHitBleed);if(d.onHitEl)a2Hit('el',d.onHitEl)}:null,x:(1+.1*(C.rot||0))*loreX(C,d)*(1+thrV('thrAtk'))*(C.forge&&basicCard(c.id)?1.25:1)*((c.id==='hook'&&C.blockGot)?2:1)*(d.xFn?d.xFn(C,E):1)*ashX()*(gs('dmg2')?2:1)*linkDmgX(),scale:1};
}
/* 카드 사용 중 오류가 나도 조작이 멈추지 않게 (S.busy가 남아 드로우·턴 종료가 막히는 것 방지) */
async function playCard(uid){const c0=S.C&&S.C.hand.find(x=>x.uid===uid);if(S.tb&&c0){const st=tbStep();if(st&&st.m==='play')S.tb.lock=true}try{return await playCardRaw(uid)}catch(e){console.error(e);clog('오류: '+e.message,'e');toast('오류',e.message)}finally{S.busy=false;if(S.C)S.C.hamSelf=false;if(S.C&&!S.C.over)renderCombat();if(c0&&S.C&&!S.C.hand.includes(c0))setTimeout(()=>tbEv('played',c0.id),60)}}
async function playCardRaw(uid,o={}){
  const C=S.C,r=S.run,E=C.E;
  const c=C.hand.find(x=>x.uid===uid);if(!c)return;
  const why=canPlay(c);if(why){toast('',why);layoutHand();return}
  S.busy=true;
  const d=cdef(c),k=costOf(c),ctx={killed:false},U=!o.reuse;
  /* V3.0 냉매: 내 카드가 막힘 — 남은 거리만 쓰고 불씨와 카드는 그대로 */
  if(U&&kvBlockMe(c,d)){renderCombat();layoutHand();if(!o.noTick&&!C.over&&r.hp>0)await apTick(1);return}/* U: 사용시 효과는 카드를 낼 때 한 번만, 재사용은 타격시 효과만 */
  if(C.flaskArm&&!c.free&&((k.hp!=null&&k.hp>0)||(k.hp==null&&k.e>0))){C.flaskArm=false;
    if(k.hp!=null){C.flaskHp=(C.flaskHp||0)+k.hp*2;clog(`미미르의 물병: 체력 소모 없이 사용 — 다음 턴 체력 ${k.hp*2} 지불`)}
    else{C.flaskDebt=(C.flaskDebt||0)+k.e*2;clog(`미미르의 물병: 불씨 없이 사용 — 다음 턴 불씨 ${k.e*2} 지불`)}fxAt('player','미미르의 물병','info')}
  else if(k.hp!=null){if(!c.free){r.hp-=k.hp;if(k.hp)fxAt('player',`-${k.hp}`,'self')}}else if(!c.free&&!(r.train&&r.tInf))C.energy-=k.e;
  if(U&&C.patent&&C.patent[c.id]>=2&&C.patentFree!==c.uid&&liveFoes().some(f=>f.key==='examiner')&&!c.free){palBark('patent','방금 돈이 나갔어요! 왜요?');if(r.gold>=10000){r.gold-=10000;fxAt('player','특허 -10000실링','self');clog('특허: 10000실링 지불')}else{const l=Math.max(1,Math.round(r.maxHp*.04));r.hp=Math.max(1,r.hp-l);fxAt('player',`특허 -${l}`,'self');clog(`특허: 실링이 모자라 체력 ${l} (최대 체력 4%) 지불`)}}
  if(U&&C.spinArm){C.spinArm=false;C.spinNow=true}
  if(U&&c.id!=='ornament')C.discount=false;
  if(U&&pt('brand')){r.hp-=3;fxAt('player','낙인 -3','self')}
  if(U){C.cardsT=(C.cardsT||0)+1;if(pt('greed')&&C.cardsT>=4){const l=Math.ceil(r.maxHp*.02);r.hp-=l;fxAt('player',`${PTRAIT.greed.n} -${l}`,'self');clog(`${PTRAIT.greed.n}: 체력 ${l} 소모`);stillCheck()}
    C.distT=C.distT||[];if(!C.distT.includes(c.id))C.distT.push(c.id);if(pt('picky')&&C.distT.length>=4&&!C.pickyT){C.pickyT=true;C.drawPen=(C.drawPen||0)+1;clog(`${PTRAIT.picky.n}: 다음 턴 드로우 -1`)}
    const ce=k.e!=null?k.e:(k.pct||0);C.climaxNow=pt('climax')&&d.type==='atk'&&C.lastCost!=null&&ce>C.lastCost?15:0;if(C.climaxNow)clog(`${PTRAIT.climax.n}: 공격 위력 +15`);C.lastCost=ce;
    C.critP=0;C.firstNow=d.first&&C.cardsT===1?d.first:0;if(C.firstNow)clog(`${cardName(c.id,c)}: 이번 턴 첫 카드 — 적중 시 치명타`);
    C.stopNow=0;C.accNow=0;if(d.type==='atk'){if(C.critNext){C.critP=C.critNext;C.critNext=0;clog(`휘감기: 이번 카드 치명타 확률 +${C.critP}%p`)}if(C.stopArm){C.stopNow=20;C.stopArm=0;clog(`${PTRAIT.stopHere.n}: 공격 위력 +20`)}if(pt('hurry')&&!C.firstAtkT)C.accNow-=15;C.firstAtkT=true;if(C.gapArm){C.accNow+=15;C.gapArm=false;clog(`${PTRAIT.gapSpot.n}: 명중률 +15%p`)}}
    if(d.type==='atk')C.atkT=true;if(d.type==='def')C.defT=true;if(pt('impro')&&C.atkT&&C.defT&&!C.improT){C.improT=true;drawN(1);clog(`${PTRAIT.impro.n}: 드로우 1`)}}
  C.hand.splice(C.hand.indexOf(c),1);removeHandEl(uid);
  if(U){const pid=C.lastCid;if(pid!=null){if(pt('fresh'))C.freshN=pid!==c.id?Math.min(10,(C.freshN||0)+1):0;if(pt('same'))C.sameN=pid===c.id?Math.min(10,(C.sameN||0)+1):0}C.lastCid=c.id}
  if(U&&d.type==='atk'&&C.bashPend>0){C.bashNow=C.bashPend;C.bashPend=0}
  const dblOn=U&&pt('dbl')&&d.type==='def'&&liveFoes().some(f=>!f.noAct&&f.ap===1);if(dblOn)clog(`${PTRAIT.dbl.n}: 방어도 2배`);
  const learnOn=U&&d.type==='def'&&C.learnArm;if(learnOn){C.learnArm=false;clog(`${PTRAIT.learned.n}: 방어도 획득량 +50%`)}
  C.fxCard=d.type==='atk'||(d.d||[]).some(x=>x.t==='atk')?c.id:null;if(o.reuse)C.fxRe=(C.fxRe||0)+1;else{C.fxN=0;C.fxRe=0}if(!C.fxCard&&(d.type==='def'||d.type==='skill'||d.type==='power'))castFx(d.type==='def'?'def':'skill');
  clog(`▸ ${cardName(c.id,c)}${k.hp!=null?` (체력 ${k.hp})`:` (불씨 ${k.e})`}`,'h');
  renderCombat();
  /* 기입관: 한 턴에 같은 카드 3번째 사용 — 효과도 피해도 없이 자물쇠 */
  if(U&&jcPlay(c)){if(!c.temp&&!c.fusedTmp)C.disc.push(c);jcAfter();renderCombat();if(!o.noTick&&!C.over&&r.hp>0)await apTick(1);return}
  if(U)await stPre(c,d,ctx);
  hamBefore(c,U);
  const lkShield=U&&c.id==='shpush'&&linkShieldFree(),lkFree=U?(linkPlay(c,d)||stFreeAP(c,d,ctx)):false;/* 연계 (V3.0) */
  const so=cardStrikeOpts(c);if(d.type==='atk'){C.ashBonus=0}
  // 주사위 순서: 카드에 적힌 순서 → 연타 복제 → 주인공 특성 추가 주사위
  const seq=[];for(const x of d.d||[])seq.push([{...x,lb:DIE_NAME[x.t]}]);
  let dice=seq.flat();const first=(d.d||[]).find(x=>x.t==='atk');
  if(d.moreHits){const n=d.moreHits(C);for(let i=0;i<n;i++)dice.push({...dice[0]})}
  if((d.maxFn&&d.maxFn(C))||ctx.slot==='atk'){dice=dice.map(x=>x.t==='atk'?{...x,a:x.b}:x);clog(`${d.name}: 최댓값 고정`)}
  const nul=nulled(c);if(nul){C.nullCount=(C.nullCount||0)+1;clog('기록: 무효로 정의된 카드 — 주사위 값 0','e')}
  if(c.id==='c_whirl'){const n=await pickToss(3,'잿빛 회오리');const x=dice[0];for(let i=0;i<n;i++)dice.push({...x,lb:'재사용'})}
  if(C.hamBlk)dice=dice.map(x=>x.t==='atk'?{...x,t:'def',lb:'방어 주사위'}:x);
  let hadAtk=false,hitAny=false,gained=0;C.cardDmg=0;C.cardHit=0;
  if(U&&!nul&&!o.reuse&&CUT_ART[c.id])await fusionCut(c.id);
  if(U&&!nul)spBefore(c.id);
  if(U&&c.id==='shpush'&&!nul){const v=Math.round((C.block||0)*.5);if(!lkShield)C.block-=v;dice=[{...A(v,v),lb:'공격'}];fxAt('player',lkShield?'방패 연계':`방어도 ${v} 소모`,'info');clog(lkShield?`방패 밀기: 방패 세우기 연계 — 방어도를 소모하지 않고 ${v}로 공격`:`방패 밀기: 방어도 ${v} 소모 → 공격 ${v}`);renderCombat()}
  let shinAcc=0;if(U&&c.id==='f_shin'&&!nul){shinAcc=C.block||0;C.block=0;fxAt('player',`방어도 ${shinAcc} 소모`,'info');clog(`신검합일: 방어도 ${shinAcc} 소모 → 명중률 +${shinAcc}%`);renderCombat();await shinSuck(shinAcc)}
  if(U&&c.id==='f_yeon'&&!nul){const rest=C.hand.slice(),n=rest.length;tossCards(rest);tutEvent('toss');const v=50+10*n;dice=[];for(let i=0;i<=n;i++)dice.push({...A(v,v),lb:i?'재사용':'공격'});clog(`연속절단: 패 ${n}장 버림 · 공격 ${v} · 재사용 ${n}번`);C.yeonFast={n,i:0,dt:500/Math.max(1,n)}}
  const storm=U&&!nul&&(d.type==='atk'||(d.d||[]).some(x=>x.t==='atk'))&&pasOn('storm')&&rnd()<.25;C.lastStorm=storm;C.stormFx=false;if(storm){fxAt('player','몰아치는 격류','info');clog('몰아치는 격류: 남은 거리 감소 2배, 데미지 2배')}
  const ultFx=U&&d.rar==='ult'&&!nul;if(ultFx)await ultDash(c.id);
  /* V2.39.85.24 치명타: 모든 공격 카드, 적중한 공격마다 굴림 — 치명타 관련 카드 명중률 ÷ 3, 그 밖 ÷ 10, ×1.5 */
  C.critAny=false;const critCard=!!d.crit;C.fxTot=dice.filter(x=>x.t==='atk').length;
  for(const x of dice){
    if(C.over)break;
    if(x.t==='atk'){hadAtk=true;const W=weightTargets(c),wArea=!!cardWeight(c),aR=W.area&&!masterOn()?rollDie(x,true):null;let aN=0;for(const f of W.tg){if(C.over)break;if(!alive(f))continue;const prev=C.E;C.E=f;const aQ=W.area&&aN++>0;
        if(await pStrike(x,{...so,card:true,wArea,critForce:!!C.firstNow,critAdd:C.firstNow||0,critP:C.critP||0,scale:(so.scale||1)*(x.sc||1)*(storm?2:1),critCard,label:W.area?`${x.lb||'공격'} · 광역 ${W.tg.length}명`:x.lb,r0:aR,quick:aQ,wb:W.wb,nul,sure:!!d.sure||!!(d.sureFn&&d.sureFn(C,f)),shatter:!!d.shatter,shPass:!!d.shPass,accAdd:(d.acc||0)+(d.accFn?d.accFn(C,ctx):0)+shinAcc+(C.accNow||0)})){hitAny=true;if(U&&d.apPush&&alive(f)&&!f.noAct&&f.apMax>0){const a0=f.ap;f.ap=Math.min(f.apMax,f.ap+d.apPush);if(f.ap>a0){clog(`${f.name}: 남은 거리 +${f.ap-a0}`);knockFx(f,f.ap-a0);renderCombat()}}}
        if(f.dead||f.hp<=0){ctx.killed=true;if(gs('killEat')&&!C.over)foodGain(null,gs('killEat'),true);}
        if(!C.over&&alive(prev))C.E=prev}}
    else if(x.t==='def')gained+=gainBlock(Math.round((nul?0:(d.defFn?d.defFn(C,rollDie(x)):rollDie(x)))*(dblOn?2:1)*(learnOn?1.5:1)),0,'방어 주사위');
    else{const v=nul?0:rollDie(x),add=Math.min(v,Math.max(0,EVA_DICE_CAP-C.evaB));C.evaB+=add;
      clog(`회피 주사위 ${v} → 회피 +${add}${add<v?' (한 턴 최대 +30)':''} · 적의 적중률 ${eHit(C.E)}%`);fxAt('player',`회피 +${add}`,'info');renderCombat()}
  }
  if(!C.over)hamAfter(c,hitAny,hadAtk);C.curHam=false;
  C.spinNow=false;C.yeonFast=null;if(C.shinBlade){C.shinBlade.remove();C.shinBlade=null}if(ultFx)await ultBack();
  if(!nul&&TOTAL_IDS.has(c.id))dmgTotal(C.cardHit||0);
  const silent=false;
  if(!C.over&&!silent){
    const ok=!hadAtk||hitAny;
    const st=[['weak',d.weak],['vuln',d.vuln]].filter(x=>x[1]);
    if(ok)st.forEach(([k,n])=>applyEnemyStatus(k,n));else if(st.length)clog('공격 주사위가 모두 빗나가 적중 시 효과가 발동하지 않음');
    if(U)if(d.hold)C.hold=true;
    if(U)if(d.heal)heal(d.heal*((d.ws2==='remi'&&eqW('kr_b'))?2:1)*((c.id==='hardtack'&&gs('lunch'))?2:1));
    if(!(o.reuse>2)){if(d.draw)drawN(d.draw);if(d.gainE)C.energy+=d.gainE}
    if(critCard&&C.critAny&&c.id==='ms_flash'){drawN(1);clog('일섬 · 치명타: 드로우 +1')}
    if(U){C.pas=C.pas||{};const PS={f_ryeo:['storm','몰아치는 격류'],f_dae:['legend','전설'],f_shin:['trance','무아지경'],sp_zone:['zone','권역'],sp_tri:['ilgyeok','일격필살'],sp_pierce:['fixate','필살의 집념'],sp_wave:['sea','해수면'],...HM_PAS}[c.id];
      if(PS&&C.pas[PS[0]]==null){C.pas[PS[0]]=PS[0]==='legend'?{t:C.turn,dmg:0}:C.turn;clog(`${PS[1]}: 다음 턴부터 적용`)}
      if(c.id==='f_shin'){C.noBlkT=C.turn+2;clog('신검합일: 2턴간 방어도 획득 불가')}}
    if(U)switch(c.id){
      case'steam':C.nextEnergy+=2;break;
      case'mimic':if(!hitAny)gainBlock(100,0,'어딘가의 무구');break;
      case'ornament':C.discount=true;break;
      case'temper':C.temper++;break;
      case'tidy':{const n=await pickToss(3,'정리');if(n)drawN(n);tutEvent('toss');break}
      case'parry':{C.evaB+=10;C.parryN=(C.parryN||0)+1;fxAt('player','회피 +10','info');clog('흘려 베기: 이번 턴 회피 +10 · 회피에 성공하면 반격');break}
      case'c_est':if(hitAny){C.pStr=(C.pStr||0)+20;fxAt('player','힘 +20','info');clog(`견적 내기: 힘 +20 (최종 위력 +${C.pStr})`)}break;
      case'c_stance':C.pStr=(C.pStr||0)+20;fxAt('player','힘 +20','info');clog(`자세잡기: 힘 +20 (최종 위력 +${C.pStr})`);break;
      case'n_weak':if(C.E){C.E.pwkT=C.turn;C.E.pwkN=3}break;
      case'n_force':if(hitAny&&C.E&&alive(C.E))pForceMark(C.E);break;
      case'e_admon':eWkAdd(C.E,d.admon);break;
      case'e_excom':eExcom(C.E);break;
      case'e_charge':C.pVuln=Math.min(10,(C.pVuln||0)+d.selfVuln);fxAt('player',`취약 ${d.selfVuln}`,'info');clog(`무리한 돌격: 자신에게 취약 ${d.selfVuln}`);break;
      case'e_crush':if(hitAny&&C.E&&alive(C.E))hamFrac(C.E,2,'으스러트리기');break;
      case'u_exec':if(C.E&&C.E.pmk){C.E.pmk.lv=0;C.E.pmk.lock=-9;clog('처형 집행: 표식을 전부 소모')}break;
      case'u_purge':C.pPurge=0;clog('처단: 적중 수가 0으로 돌아감');break;
      default:break;
    }
    if(U){ctx.hit=hitAny;ctx.hadAtk=hadAtk;await a2CardFx(c,ctx)}
    if(U)switch(c.id){
    }
  }
  /* 카드가 가는 곳: 지속 → 지속 더미 / 소멸 → 소멸 더미 / 그 외 → 버린 카드 더미 */
  C.bashNow=0;C.stopNow=0;C.climaxNow=0;C.accNow=0;C.critP=0;C.firstNow=0;C.lastAtkHit=d.type==='atk'&&hitAny;
  const exhaust=d.exhaust||c.temp;
  if(d.type==='power')C.powers.push(c);
  else if(exhaust){C.exh.push(c);clog(`「${CARDS[c.id].name}」 소멸`);tutEvent('exh');}
  else if(c._back){delete c._back;C.hand.push(c);clog(`「${CARDS[c.id].name}」 패로 돌아옴`)}
  else{C.disc.push(c)}
  if(U){stAfter(c,d);kvAfter(c,d,ctx);ashAfter(c,d,ctx);linkAfter();a2AfterPlay(c,d);C.lastKind=cardKind(d)||d.type;C.useN=C.useN||{};C.useN[c.id]=(C.useN[c.id]||0)+1}
  S.busy=false;
  if(d.type==='atk'||(d.d||[]).some(x=>x.t==='atk'))tutEvent('atk');
  if((d.d||[]).some(x=>x.t==='def'))tutEvent('def');
  {const ty=(d.d||[]).map(x=>x.t);if(!ty.includes('atk')){if(ty.includes('eva'))palEv('eva');else if(ty.includes('def'))palEv('def')}}
  if(!C.over){renderCombat();if(r.hp<=0)gameOver()}
  if(U&&hadAtk&&!C.over&&!C.dead&&r.hp>0)await palHit();
  {const T=C.E;if(U&&c.id!=='n_weak'&&T&&alive(T)&&T.pwkT===C.turn&&T.pwkN>0&&pExpo(T)&&!C.over&&r.hp>0){T.pwkN--;clog(`약점 노리기: 추가타 (남은 ${T.pwkN}회)`);await pStrike(A(15,25),{atk:pAtk(),label:'약점 노리기 추가타'})}}
  if(U&&!C.over&&!C.dead&&r.hp>0){const mc=msCls({...d,id:c.id});if(mc)await masteryUse(mc)}
  /* 검도-변화: 같은 카드가 패에 있으면 행동 포인트 없이 재사용, 재사용 코스트·드로우는 최대 2 */
  if(c.id==='ms_kendo2'&&!o.reuse){for(let n=1;;n++){if(C.over||C.dead||r.hp<=0)break;const dup=C.hand.find(x=>x.id==='ms_kendo2'&&!canPlay(x));if(!dup)break;clog('발도술 재사용','h');await playCardRaw(dup.uid,{noTick:true,reuse:n})}}
  /* 물과 기름과 비누: 세 번째 카드 효과를 한 번 더 (임시 사본, 불씨 · 남은 거리 없이) */
  if(U&&C.soapGo&&!C.over&&!C.dead&&r.hp>0){const id=C.soapGo;C.soapGo=null;const cp={uid:UID++,id,temp:true,free:true,soapCopy:true};C.hand.push(cp);clog('물과 기름과 비누: 한 번 더','h');await playCardRaw(cp.uid,{noTick:true})}
  if(!o.reuse)tutEvent('play');
  if(U&&!C.over)jcAfter();
  if(!o.noTick&&!d.noAP&&!C.over&&!C.dead&&r.hp>0){if(lkFree){}else if(C.freeAP>0&&c.id!=='quick'){C.freeAP--;clog('속사: 남은 거리 줄지 않음')}else await apTick(storm?2:1)}
  if(U&&!C.over&&!C.dead&&r.hp>0&&C.E&&C.E.pendPhase&&C.phase==='player'){S.busy=false;await endTurn()}/* 순수유물주의자: 체력 0이면 즉시 턴 종료 후 회복 */
}
/* 숙련도: 레벨 1일 때만, 검 계열 사용 횟수를 합쳐서 셈 — 단계마다 별도의 공방렙 +1, 체력 값 +1% (히든 보너스, 알림 없음) */
const MS_STEP=[10,20,30,40,50];
const STANCE=[{id:'ms_kendo2',k:'발도술',q:'목덜미를 세워 턱을 아래로 당겨 검을 뽑아낸다'},{id:'ms_kendo',k:'검도',q:'검을 비스듬히 하여 몸을 보호하게 검을 잡는다'},{id:'ms_flash',k:'일섬',q:'자세를 당장이라도 뛰쳐나갈수있게 다리에 힘을 준상태로 검을 역수로 쥔다'},{id:'ms_split',k:'갈라내기',q:'팔을 강하게 핀상태로 손잡이가 으스러질정도로 검을 강하게 잡는다'}];
/* V2.43.97.32 숙련도는 무기 종류(검·창·둔기)마다 따로 쌓이고 같은 종류의 다른 무기로 바꿔도 이어짐 · 합성은 한 번 열리면 무기를 바꿔도 열려 있음 */
const SP_STANCE=[{id:'sp_push',k:'밀어내기',q:''},{id:'sp_first',k:'선제격',q:''},{id:'sp_focus',k:'일점집중',q:''},{id:'sp_swirl',k:'휘감기',q:''}];
const HM_STANCE=[{id:'hm_spin',k:'회전 견제',q:''},{id:'hm_lift',k:'들어 올리기',q:''},{id:'hm_throw',k:'던져 찍기',q:''},{id:'hm_drop',k:'내려부수기',q:''}];
const MS_CLS={'검':{key:'ms',st:()=>STANCE,fz:'갈라내기×3은 해체 검식, 일섬×3은 대절단, 검도×3은 신검합일, 발도술×3은 연속절단'},
  '창':{key:'msP',st:()=>SP_STANCE,fz:'밀어내기×3은 권역 선포, 선제격×3은 삼격, 일점집중×3은 필중의 집념, 휘감기×3은 사분활 파도'},
  '둔기':{key:'msH',st:()=>HM_STANCE,fz:'회전 견제×3은 진회전, 들어 올리기×3은 대강타, 던져 찍기×3은 관성 연타, 내려부수기×3은 천근추'}};
const msOf=(r,cls='검')=>{const k=MS_CLS[cls].key;return r[k]||(r[k]={uses:0,step:0,got:[],stance:null})};
const msCls=d=>{const w=S.run&&WCLS[S.run.weapon];if(!w)return null;if(w==='검'&&d.sword)return'검';if(w==='창'&&(d.spear||(CARD_WPN[d.id]||[]).includes('창')))return'창';if(w==='둔기'&&d.hammer)return'둔기';return null};
async function masteryUse(cls){const r=S.run;if(!cls||r.mode!=='human'||r.lvl!==1)return;if(r.tutB||r.train)return;const m=msOf(r,cls);m.uses+=cls==='창'&&r.flags&&r.flags.spBook?2:1;
  while(m.step<5&&m.uses>=MS_STEP[m.step]){m.step++;r.atk++;r.def++;const a=Math.round(r.base1*.01);r.maxHp+=a;r.hp+=a;save();
    if(m.step<=4){await sitTry('1-7');await stanceWindow(m.step,cls)}else{const first=!fusionOpen0();r.fuseOpen=1;if(first)await sitTry('1-8');await fuseOpenWindow(cls)}if(S.C&&!S.C.over)renderCombat()}}
/* V2.32.64.15: 자세를 고르면 그 자세 카드 3장이 덱에 새로 추가되고, 이전 자세 카드는 덱에 그대로 남음 */
function swapStance(id,cls='검'){const r=S.run,m=msOf(r,cls),C=S.C;
  for(let i=0;i<3;i++){const c={uid:UID++,id};r.deck.push(c);if(C&&!C.over)C.disc.push({uid:c.uid,id})}
  m.stance=id;if(!m.got.includes(id))m.got.push(id);save();palEv('stance',true)}
function stanceWindow(step,cls='검'){const r=S.run,m=msOf(r,cls),box=$('#modal'),L=MS_CLS[cls].st();return new Promise(res=>{box.hidden=false;S.modalLock=true;$('#tut').hidden=true;
  const tag=o=>m.stance===o.id?'사용 중':m.got.includes(o.id)?'이전에 선택함':'';
  const done=()=>{S.modalLock=false;closeModal();tutEvent('stance');res()};
  box.innerHTML=`<div class="panel stance"><div class="st-h"><div class="psub">${cls} 숙련도 ${step}단계</div><div class="ptitle">뭔가 새로운 자세가 떠올랐다...</div>${step===1?`<div class="psub">${cls} 카드를 총 10, 20, 30, 40, 50회 쓰면 한 단계씩 오릅니다. 단계가 오르면 네 자세 중 하나를 고릅니다. 고른 자세의 카드 3장이 덱에 새로 들어오고, 쓰던 카드는 그대로 남습니다. 한 번 고른 자세는 다시 고를 수 없습니다. 숙련도 카드는 주황색으로 빛납니다.</div>`:''}</div>
    <div class="st-cross">${L.map(o=>{const t=tag(o),c=CARDS[o.id];return`<button class="st-opt" data-st="${o.id}" ${t?'disabled':''}><b>${o.k}</b>${o.q?`<span class="st-q">${o.q}</span>`:''}<span class="st-c">불씨 ${c.cost} · ${c.text.replace(/\n/g,', ')}</span>${t?`<em>${t}</em>`:''}</button>`}).join('')}<div class="st-hub">${step}단계</div></div></div>`;
  box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{swapStance(b.dataset.st,cls);done()})})}
function fuseOpenWindow(cls='검'){const box=$('#modal');return new Promise(res=>{box.hidden=false;S.modalLock=true;
  box.innerHTML=`<div class="panel stance"><div class="st-h"><div class="psub">${cls} 숙련도 5단계</div><div class="ptitle">합성</div></div><div class="ptext">같은 카드 3장이 패에 모이면 합성 카드 1장이 됩니다. ${MS_CLS[cls].fz}입니다.<br>쓴 뒤 합성 카드와 재료 3장은 2턴 동안 패에서 빠지고, 합성 카드의 패시브는 다음 턴부터 그 전투 동안 붙습니다.</div><div class="choices" style="flex-direction:row;justify-content:center"><button class="btn-main" id="fzOk">확인</button></div></div>`;
  $('#fzOk').onclick=()=>{S.modalLock=false;closeModal();res()}})}
/* 일반 몹이 쓰는 같은 카드를 10번 보면 그 카드를 훔침 — 정예·보스 제외, 공격·방어 행동만 */

/* 카드 1장 사용 → 적 행동 포인트 -1. 0이 되면 곧바로 행동하고 다시 채워져 횟수 제한 없이 계속 행동. 턴 종료 시 1 이상이면 0으로 만들고 다음 행동 1회 후 초기화 */
async function apTick(n=1){
  const C=S.C,r=S.run;if(!C||C.over||C.dead||C.phase!=='player')return;ch1CardTick();
  if(pt('offbeat')&&C.offT!==C.turn){C.offT=C.turn;clog(`${PTRAIT.offbeat.n}: 이번 카드는 적 남은 거리를 줄이지 않음`);renderCombat();return}
  /* 카드 결과를 본 다음 박자에 간격이 줄어듦 */
  if(!REDUCED&&!C.yeonFast)await wait(200);if(!S.C||S.C!==C||C.over||C.dead)return;
  const ready=[];for(const E of liveFoes()){if(E.noAct)continue;const hs=ENEMY[E.key]&&ENEMY[E.key].hasty;let m=n;if(hs&&Math.random()<hs){m++;fxAt('enemy','성급함','info');clog(`${E.name} · 성급함: 남은 거리 1 더 줄어듦`,'e')}const ap0=E.ap;E.ap-=m;if(pasOn('zone'))zoneTick(E,ap0,m);if(ap0===1&&E.ap<=0&&pt('myTurn')&&C.lastAtkHit&&C.myTurnT!==C.turn){C.myTurnT=C.turn;C.energy+=1;fxAt('player','아직 내 차례야','info');clog(`${PTRAIT.myTurn.n}: 불씨 1 회복`)}while(E.ap<=0){ready.push(E);E.ap+=Math.max(1,E.apMax)}}
  ready.forEach(E=>E.apShow0=true);
  renderCombat();apDropFx();if(!ready.length){if(!r.tutB)setTimeout(()=>{if(S.C&&S.C.phase==='player'&&!S.busy)sitTry('1-11')},700);return}
  S.busy=true;C.phase='enemy';
  if(S.tb){const k=ready.map(E=>E.ap);ready.forEach(E=>E.ap=0);renderCombat();await tbHold('ap0');ready.forEach((E,i)=>E.ap=k[i]);renderCombat()}
  for(const E of ready){if(C.over||C.dead||r.hp<=0)break;if(!alive(E))continue;clog(`${E.name}의 남은 거리가 0이 되었다 — 남은 불씨로 카드를 낸다`,'h');
    if(E.key==='bishop'&&E.phase>=2){E.c=E.cMax;clog('간절한 기도: 남은 거리 0 — 불씨를 최대로 회복','e')}
    await wait(300);C.apBurst=true;C.burstF=E;E.apActN=(E.apActN||0)+1;try{await withFoe(E,()=>foeBurst())}finally{C.apBurst=false;C.burstF=null;E.apShow0=false;renderCombat()}
    if(E.apRecT!==C.turn){E.apRecT=C.turn;E.apRec=Math.floor((E.apMax||0)/3)}}
  ready.forEach(E=>E.apShow0=false);
  if(C.over||C.dead||r.hp<=0){S.busy=false;return}
  C.phase='player';if(C.pend.length){await wait(250);await resolvePending()}
  S.busy=false;renderCombat();
}
/* 공격 주사위 하나: 굴림 → 명중 판정 → 최종 데미지 공식 → 방어도 */
/* 주사위 연출 (V26) — 주사위가 굴러간 뒤 위력과 피해를 가운데에 크게 보여 주고 나서 공격이 들어감 · 누르면 빨리 넘김 · 설정에서 끔 */
let DF_T=0,DF_SKIP=false;
async function diceFocus(o){
  if(REDUCED||SET.dfocus===false||S.screen!=='combat')return;
  const now=performance.now(),tbS=!!(S.run&&S.run.tutB),fast=!tbS&&now-DF_T<1400,K=tbS?2.3:1;DF_SKIP=false;const w=ms=>DF_SKIP?Promise.resolve():wait(ms);
  let el=$('#dfocus');if(!el){el=document.createElement('div');el.id='dfocus';stage.appendChild(el);el.addEventListener('pointerdown',()=>{DF_SKIP=true})}
  el.hidden=false;el.className='dfocus '+(o.foe?'foe':'me');
  el.innerHTML=`<div class="df-lb">${o.lb}</div><div class="df-row"><div class="df-die">${d36SVG(o.a,'rolling')}</div><div class="df-info"><div class="df-pow"></div><div class="df-res"></div></div></div>`;
  const die=el.querySelector('.df-die');
  for(let i=0,n=fast?3:7;i<n;i++){die.innerHTML=d36SVG(ri(o.a,o.b),'rolling');if(i%2===0)sfx('miss',.2);await w(fast?40:50)}
  die.innerHTML=d36SVG(o.r0,o.hit?'ok':'ng');
  el.querySelector('.df-pow').innerHTML=`<span>주사위 ${o.r0}${o.a!==o.b?` <small>(${o.a}~${o.b})</small>`:''}</span><span>위력 <b>${o.pow}</b></span>`;
  await w((fast?150:280)*K);
  const res=el.querySelector('.df-res');res.className='df-res '+(o.hit?(o.dmg>0?'hit':'blk'):'miss');
  res.innerHTML=o.hit?`<em>적중률 ${o.ch}%</em><b>${o.dmg>0?o.dmg:`막힘 ${o.bl}`}</b><em>${o.dmg>0?(o.bl?`피해 · 방어도 ${o.bl} 흡수`:'피해'):'방어도가 모두 막음'}</em>`:`<em>적중률 ${o.ch}%</em><b>빗나감</b>`;
  sfx(o.hit?(o.dmg>0?'hit':'block'):'miss',.5);
  await w((fast?280:520)*K);
  el.classList.add('out');DF_T=performance.now();await wait(120);el.hidden=true;el.classList.remove('out');
}
async function pStrike(die,o={}){
  const C=S.C,E=C.E,r=S.run;if(C.over)return false;
  const tf=tutForce(),ms=masterOn(),r0=ms?pDieRange(die)[1]:o.r0!=null?o.r0:rollDie(die,true),gp=gapP(o.atk!=null?o.atk:pAtk(),E.def),sw=(C.pStr||0)-(C.pWkF||0)+trPow(),v0=o.nul?0:Math.max(0,r0+gp+sw),v=Math.round(v0*atkScale()*(o.scale||1)*(ms?3:1));
  const vs=(o.nul?`${r0}→0 [무효]`:`${r0}${gp?` + 공방렙 차이 ${gp}`:''}${C.pStr?` + 힘 ${C.pStr}`:''}${C.pWkF?` − 약화 ${C.pWkF}`:''}${trPow()?` + 특성 ${trPow()}`:''}${ms?' [작품-완성 최대치 ×3]':''}`)+(v!==v0&&!o.nul?` → ${v}`:'');
  const ch=o.sure?100:pHit(E,o.accAdd),roll=ri(1,100),lb=o.label||'공격';
  const lz=leechOn(),hit=tf?tf.hit:r.tutB?true:roll<=ch,crit=hit&&!o.nul&&!tf&&!r.tutB&&(!!o.critForce||rnd()*100<Math.max(0,pAcc()+(o.accAdd||0)+pAccD(E)+pAccX(E))/(o.critCard?3:10)+(o.critP||0)),f=hit?formula(v,o.flat||0,o.atk!=null?o.atk:pAtk(),pTraits(o),E.def,{ignoreDef:pt('pierceDef'),x:(o.x||1)*pMarkMul(E)*trMul()*(crit?1.5+(o.critAdd||0):1)}):null,shz=hit&&o.shatter&&E.block>0,bl=hit?(shz?Math.min(E.block,f.fin*2):o.pierce?0:Math.min(E.block,f.fin)):0,loss=hit&&!shz?f.fin-bl:shz&&o.shPass&&f.fin*2>E.block?Math.round((f.fin-E.block/2)*.5):0;if(shz)C.shBroke=(C.shBroke||0)+bl;
  if(!C.yeonFast&&!o.quick){const rg=pDieRange(die);await diceFocus({lb:`${lb} 주사위 → ${E.name}`,a:rg[0],b:rg[1],r0,pow:v,hit,ch,dmg:loss,bl})}
  if(C.over)return false;
  const CK=o.quick?null:await cardCut(hit),hp0=E.hp/Math.max(1,E.maxHp);if(C.over)return false;
  if(hit&&C.lastStorm&&!C.stormFx){C.stormFx=true;stormWhirl()}
  const spA=!!E.spAtk;if(o.card)E.spAtk=true;
  if(!hit){fxAt('enemy','빗나감','miss');sfx('miss');clog(`${lb} 주사위 ${vs} · 적중률 ${ch}% · 판정 ${roll} → 빗나감`,'miss');palEv('miss');renderCombat();await wait(C.yeonFast||o.quick?0:170);return false}
  E.block-=bl;E.hp-=loss;E.dmgTurn=(E.dmgTurn||0)+loss;ashLinkHit(E,loss);mobHit(E,loss,bl);C.cardDmg=(C.cardDmg||0)+loss;C.cardHit=(C.cardHit||0)+bl+loss;hurtFace(loss);if(bl)knightCheck();
  if(crit){C.critAny=true;fxAt('enemy','치명타','info');critFx()}
  if(o.card)hamHit(E);
  if(o.card&&pasOn('fixate')&&spA){const a0=E.fixAcc||0;E.fixAcc=Math.min(50,a0+5);if(E.fixAcc>a0)clog(`필살의 집념: ${E.name}에 대한 명중률 +${E.fixAcc}%p`)}
  clog(`${lb} 주사위 ${vs}: ${crit?'[치명타 ×1.5] ':''}${f.text} · 적중률 ${ch}% · 판정 ${roll} → 적중${o.pierce?' · 관통':''}${bl?` · 방어도 ${bl} 흡수`:''} · 피해 ${loss}`);
  palEv(loss>=E.maxHp*.2?'big':'hit');const tier=impactEnemy(loss,bl,CK);hpLag(hp0,E.hp/Math.max(1,E.maxHp));
  fxAt('enemy',bl&&!loss?`막힘 ${bl}`:String(loss),bl&&!loss?'block':(tier>=2?'t'+tier:'')+(crit&&loss?' crit':''));
  if(!C.yeonFast&&!o.quick)await hitStop(tier,CK&&loss>0?(CK.K.stop||0):0);hitEnemyAnim(false);C.hitsTurn++;
  if(loss>0&&has(E,'복수심'))E.revenge=Math.min(10,E.revenge+2);
  if(o.leech&&loss>0)heal(loss*.2);
  if(dagger()&&loss>0)heal(loss*.05);if(nordW())pMarkHit(E);
  C.pPurge=(C.pPurge||0)+1;
  if(loss>0&&pasOn('legend'))C.pas.legend.dmg+=loss;
  if(loss>0&&pasOn('trance')){const tb=Math.round(loss*.1);if(tb>0)gainBlock(tb,0,'무아지경')}
  if(lz&&loss>0){const ex=Math.round(f.fin*.1/Math.max(.1,f.am)),h=Math.min(ex,loss);if(h>0){heal(h);clog(`${PTRAIT.leech.n}: 추가 피해 ${h} 회복`)}}
  if(gs('leech10')&&loss>0)heal(loss*.1);
  if(gs('coolHit'))a2Hit('cool',1);
  if(gs('drawHit')&&rnd()<.25)drawN(1);
  if(gs('frostCrack')&&(isFroz(E))){E.crack=Math.min(3,(E.crack||0)+1);E.crackT=C.turn}
  if(o.onHit)o.onHit(loss);
  if(pt('elOn')){E.el+=3}
  if(isFroz(E))crackOn(E,2,'냉동 중 피격');
  if(gs('frostHit')&&rnd()<.5)a2Hit('cool',1);
  if(pt('burnOn')){E.burn=Math.min(BURN_CAP,E.burn+5)}
  if(pt('vulnOn'))applyEnemyStatus('vuln',1);
  if(o.card)shockOnHit(E);
  renderCombat();
  if(checkEnemy())return true;
  await wait(C.yeonFast?0:150);return true;
}
/* 신검합일 뒤 방어도 획득 불가 · 합성 고유 카드 패시브 (사용 다음 턴부터 그 전투 동안, 중복 없음) */
const noBlk=()=>{const C=S.C;return !!(C&&C.noBlkT&&C.turn<=C.noBlkT)};
/* V2.41.93.29 창 숙련도 효과 */
function spBefore(id){const C=S.C,E=C.E;
  if(id==='sp_focus'){const v=10+Math.round(10*distOf(E));C.spAccT=C.spAccT&&C.spAccT.t===C.turn?{t:C.turn,v:C.spAccT.v+v}:{t:C.turn,v};fxAt('player',`명중률 +${v}%p`,'info');clog(`일점집중: 이번 턴 명중률 +${v}%p`)}
  else if(id==='sp_swirl'){C.evaB+=15;C.swirlA=C.swirlA&&C.swirlA.t===C.turn?{t:C.turn,n:C.swirlA.n+1}:{t:C.turn,n:1};fxAt('player','회피 +15','info');clog('휘감기: 이번 턴 회피 +15 · 회피에 성공하면 다음 공격 카드 치명타 확률 +15%p')}
  else if(id==='sp_wave'){C.evaB+=30;C.waveT=C.turn;fxAt('player','회피 +30','info');clog('사분활 파도: 이번 턴 회피 +30 · 회피에 성공할 때마다 그 적 남은 거리 +1')}
  else return;renderCombat()}
function spDodge(E){const C=S.C;
  if(C.swirlA&&C.swirlA.t===C.turn&&C.swirlA.n>0){C.swirlA.n--;C.critNext=(C.critNext||0)+15;clog('휘감기: 회피 성공 → 다음 공격 카드 치명타 확률 +15%p')}
  if(C.waveT===C.turn&&E&&alive(E)&&E.apMax>0){const a0=E.ap;E.ap=Math.min(E.apMax,E.ap+1);if(E.ap>a0){clog(`사분활 파도: ${E.name} 남은 거리 +1`);knockFx(E,1)}}}
/* 권역: 남은 거리가 최대의 절반 이하인 적은 한 칸 다가올 때마다 최대 체력 2% (보스 1%) */
function zoneTick(E,ap0,m){let n=0;for(let i=1;i<=m;i++){const a=ap0-i;if(a>=0&&a<=E.apMax/2)n++}if(!n||!alive(E))return;
  const C=S.C,v=Math.max(1,Math.round(E.maxHp*(E.boss?.01:.02)))*n,prev=C.E;C.E=E;try{fixedDmg(v,'권역')}finally{if(alive(prev))C.E=prev}}
const pasOn=k=>{const C=S.C,p=C&&C.pas&&C.pas[k];return p!=null&&C.turn>(typeof p==='object'?p.t:p)};
const legendLv=()=>{const C=S.C;return pasOn('legend')?Math.min(2,Math.floor((C.pas.legend.dmg||0)/1000)):0};
function gainBlock(v,add,label){
  const C=S.C;if(noBlk()){clog(`${label}: 방어도 획득 불가 (신검합일)`);return 0}let b=v;if(pt('defUp'))b=Math.round(b*1.25);if(pt('defDown'))b=Math.round(b*.75);if(gs('blockPct'))b=Math.round(b*(1+gs('blockPct')/100));b=ashBlockX(b);b+=add||0;
  let debt='';if(C.blockDebt>0){const k=Math.min(C.blockDebt,b);C.blockDebt-=k;b-=k;debt=` (방어도 감소 -${k})`}
  C.block+=b;if(b>0)C.blockGot=true;clog(`${label} ${v}${b!==v?` → ${b}`:''}${debt} · 방어도 +${b} (현재 ${C.block})`);
  if(b>0)fxAt('player',`+${b} 방어도`,'block');renderCombat();return b;
}
/* 고정 피해: 공식·명중을 건너뛰지만 방어도에 막힘 / 트루 데미지: 방어도도 무시 */
/* indirect: 출혈·소각 같은 간접 피해 — 체력 1 아래로 내려가지 않음 (체력 0에 페이즈가 바뀌는 보스는 예외) */
function fixedDmg(n,label,trueD,indirect){
  const C=S.C,E=C.E;if(C.over||n<=0)return 0;
  let b=0;if(!trueD){b=Math.min(E.block,n);E.block-=b}let l=n-b;if(indirect&&!phaseFoe(E))l=Math.min(l,Math.max(0,E.hp-1));E.hp-=l;if(E.hp<=0)E.dotKill=true;if(dagger()&&l>0)heal(l*.05);hurtFace(l);if(b)knightCheck();
  clog(`${label} ${n} (${trueD?'트루 데미지':indirect?'간접 피해 · 체력 1까지':'고정 피해'} · 공식 없음)${b?` · 방어도 ${b} 흡수`:''} → 피해 ${l}`);
  fxAt('enemy',`${label} ${l}`,'info');if(l>0){const o=L[S.orient];sparks(o.ex,o.efeet-o.eh*.55,8);sfx('hit',.7)}hitEnemyAnim(false);renderCombat();checkEnemy();return l;
}
function heal(n){
  const r=S.run,C=S.C;if(C&&C.foes&&r.maxHp<1)return;let a=Math.round(n*(1)*(pt('healDown')?.75:1)*(1+gs('healPct')/100));
  const act=Math.min(r.maxHp-r.hp,a);if(act<=0)return;
  r.hp+=act;fxAt('player',`+${act}`,'heal');
}
function checkEnemy(){
  const C=S.C,E=C.E;if(C.over)return true;
  if(E.boss&&E.phase===1&&E.hp<=0){E.hp=1;if(!E.pendPhase){E.pendPhase=E.phase+1;clog('체력 0 — 즉시 턴 종료, 페이즈 2','e')}renderCombat();return false}
  if(E.key==='clerk'&&E.phase!==2&&E.hp<=0){E.hp=1;if(!E.pendPhase){E.pendPhase=2;clog('체력 0 — 즉시 턴 종료, 페이즈 2','e')}renderCombat();return false}
  if(E.hp<=0){E.hp=0;if(liveFoes().length)palEv('kill');return foeDown(E)}
  return false;
}
async function endTurn(){
  const C=S.C,r=S.run;if(!C||C.phase!=='player'||S.busy||C.over||C.select||tutLocked('end'))return;
  C.phase='enemy';S.busy=true;C.ultDark=null;ultCheck();
  const E=C.E;
  clog('턴 종료','h');tutEvent('end');
  inertiaEnd();
  if(E&&(E.boss||E.key==='clerk')&&E.pendPhase)await bossPhaseCut();
  if(eqW('st_b')&&C.energy>0){C.steinBlock=C.energy*3;clog(`스타인러 공방: 남은 불씨 ${C.energy} → 다음 턴 방어 ${C.steinBlock}`)}
  if(pt('empty')&&!C.hand.length){C.nextEnergy+=1;clog(`${PTRAIT.empty.n}: 다음 턴 불씨 +1`)}
  if(pt('emptyFear')&&!C.hand.length){C.drawPen=(C.drawPen||0)+1;clog(`${PTRAIT.emptyFear.n}: 다음 턴 드로우 -1`)}
  if(pt('stopHere')&&C.energy>=1){C.stopNext=1;clog(`${PTRAIT.stopHere.n}: 다음 턴 첫 공격 카드 공격 위력 +20`)}
  const watched=watchCheck();
  C.hand=C.hand.filter(x=>{if(x.tmpT!=null&&x.tmpT<=C.turn){clog(`임시 카드 「${CARDS[x.id].name}」 꺼짐`);return false}return true});
  const keepF=x=>watched||!!CARDS[x.id].keep;
  const kept=C.hand.filter(keepF);C.disc.push(...C.hand.filter(x=>!keepF(x)));C.hand=kept;
  buffBreak('player');C.pWeak=0;C.pVuln=0;C.pStr=0;C.pWkF=0;
  for(const k in C.seal){C.seal[k]--;if(C.seal[k]<=0)delete C.seal[k]}
  renderCombat();
  // 전격 → 마비 · 소각 간접 피해 → 타다 남은 불씨 (자신은 체력 1까지)
  a2EndTick();
  if(!C.over&&!alive(C.E))C.E=liveFoes()[0]||C.E;
  if(C.over){S.busy=false;return}
  renderCombat();
  if(r.hp<=0){S.busy=false;return gameOver()}
  if(await a2EndTurn()){S.busy=false;return}
  if(fleeResolve())return;
  await wait(380);
  if(r.tutB&&S.tb)await tbPauseBox('이제 적의 차례입니다');
  for(const f of liveFoes()){if(C.over||r.hp<=0)break;if(f.noAct)continue;await withFoe(f,()=>enemyTurn())}
  C.fleeX=0;
  S.busy=false;
  if(!C.over&&r.hp>0)startPlayerTurn();
}


