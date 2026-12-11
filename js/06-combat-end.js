"use strict";
/* ================= combat end ================= */
function winCombat(res){const C=S.C,r=S.run;if(C.over)return;try{sfx('foeDown')}catch(e){}
  const back=ULT_ON?ultBack():Promise.resolve();
  if(!r.tutB&&foes().some(f=>f.tier==='boss')&&!REDUCED){C.over=true;C.phase='over';S.busy=true;back.then(bossFinish).then(()=>{S.busy=false;r.train?trEnd():winCombatGo(res)});return}
  if(r.train){C.over=true;C.phase='over';back.then(()=>setTimeout(trEnd,REDUCED?100:700));$('#enemy').classList.add('dead');return}
  winCombatGo(res)}
function winCombatGo(res){
  const C=S.C,r=S.run;C.over=true;C.phase='over';
  if(r.tutB){S.busy=false;$('#enemy').classList.add('dead');setTimeout(()=>{hideCombatUI();tbAfterWin()},REDUCED?100:1100);return}
  S.busy=false;a2CombatEnd(C);
  const lines=[];r.next=null;
  $('#enemy').classList.add('dead');$('#foebar').hidden=true;
  if(C.select){C.select=null;$('#prompt').hidden=true}
  const all=foes(),killed=all.filter(f=>(f.dead||f.hp<=0)&&!f.fled),fled=all.filter(f=>f.fled&&!f.spared),spared=all.filter(f=>f.spared);
  const top=all.find(f=>f.tier==='boss')||all.find(f=>f.tier==='elite')||all[0];
  if(r.act===2&&killed.length&&!(C.atInfo&&C.atInfo.evb))r.flags.a2Felled=1;
  if((r.act||1)===1&&killed.some(f=>(f.key==='priest'||f.key==='burner')&&!f.tut)&&!r.flags.heresy){r.flags.heresy=1;lines.push(['이단 표식','노른교 신자를 무력화했다'])}
  const curseBy=(r.act||1)===1&&!r.flags.curseSeen?killed.find(f=>f.key==='priest'&&!f.tut):null;if(curseBy)r.flags.curseSeen=1;
  for(const E of killed){
    r.kills++;if(E.key==='cadet')r.flags.cadetGone=1;
    if(pt('killHeal')){const h=Math.min(r.maxHp-r.hp,Math.round(r.maxHp*.05));if(h>0){r.hp+=h;lines.push([PTRAIT.killHeal.n,`체력 +${h}`])}}
  }
  if(killed.length&&eqW('re_a')&&r.hp>0){const h=Math.min(3,r.maxHp-r.hp);if(h>0){r.hp+=h;lines.push(['레미 공방',`체력 +${h}`])}}
  if(killed.length&&top.tier==='elite'&&!top.rwNormal&&eq('u_basket')){const h=Math.min(r.maxHp-r.hp,Math.round(r.maxHp*.2));if(h>0){r.hp+=h;lines.push(['야식 바구니',`체력 +${h}`])}}
  /* 전투 보상: 1장 일반 100~300 · 정예 500~1500 · 보스 3000 / 2장 일반 2000~5000 · 정예 10000~50000 · 보스 30~100단화(임시 해석) */
  let gold=0;
  if(spared.length)lines.push([spared.every(f=>f.key==='connector')?'전시 종료':'견해',`${spared.map(f=>f.name).join(', ')} — 처치하지 않고 끝남 · 실링만 받음 (경험치 없음)`]);
  if(killed.length||spared.length){const a2=r.act===2,T=a2?TUNE.gold2:TUNE.gold,tr=top.tier==='boss'?'boss':top.tier==='elite'&&!top.rwNormal?'elite':'normal';
    gold=Array.isArray(T[tr])?ri(...T[tr]):T[tr];
    const gk=killed.length?killed:spared;
    if(gk.every(f=>f.key==='poor')&&a2)gold=Math.round(gold*.5);
    if(gk.every(f=>has(f,'빈털터리')))gold=0;
    if(gk.some(f=>has(f,'부유함')))gold=Math.round(gold*1.5);
    const gp=gs('goldPct');if(gp)gold=Math.round(gold*(1+gp/100));
    if(tr!=='normal'&&eq('u_bounty'))gold=Math.round(gold*1.5);
    gold=Math.round(gold*diffGm())}
  if(fled.length&&!killed.length)lines.unshift(['도망','도망쳤다 — 보상 실링 없음']);
  else if(fled.length)lines.push(['도망',`${fled.map(f=>f.name).join(', ')} — 도망친 몫은 보상 없음`]);
  const evb=C.atInfo&&C.atInfo.evb;if(evb){gold=0;lines.push(['이벤트 전투','적대로 이어지지 않는다'])}
  r.gold+=gold;
  let killEx=0;if(!evb&&r.act===2&&r.mode==='human'){const dir=killed.filter(E=>!E.dotKill);killEx=dir.reduce((s,E)=>s+expFor(E.lv,r.lvl),0)}
  const loot=[];
  const info=C.atInfo||{};let then=null;
  if(top.key==='bishop')then='fall';else if(top.key==='clerk')then='win2';else if(info.rush!=null)then='rush';else if(info.ev1)then='ev1';
  if(r.act===2&&info.node!=null&&r.m2){const n=m3NodeOf({node:info.node,layer:info.layer});if(n)n.cleared=true}
  const chase=fled.length?JSON.parse(JSON.stringify(fled)):null;
  setTimeout(()=>{
    hideCombatUI();
    if(then==='win2')return showAct2Victory(gold,lines,loot[0]);
    if(evb)runFx(evb,()=>{});r.at={kind:'reward',gold,lines,loot,then,fledAll:!killed.length&&fled.length>0,rush:info.rush,chase,node:info.node,ev1:info.ev1||null,killEx,cards:evb?[]:info.bdeep?wsRewardCards(info.bdeep,true):rewardCards()};save();
    {const ck=curseBy?'win':typeof cutAfterWin==='function'?cutAfterWin(r,top):null;if(ck&&typeof cutScene==='function'){save();return cutScene(ck,()=>showReward(gold,lines,loot))}}
    showReward(gold,lines,loot);
  },REDUCED?100:900);
}
/* 장별 카드 (소유자 지시 12월 10일): 1장 미드가르드 카드는 1장에서만, 2장 니다벨리르 공방 카드는 2장에서만 나옴 */
function rewardCards(){if(S.run&&S.run.act===2)return shuffle(Object.keys(CARD_PRICE2).filter(id=>CARDS[id]&&CARDS[id].rar==='rare')).slice(0,3);
  const pool=Object.keys(CARDS).filter(id=>{const g=cardGrade(id);return g&&cardPrice(id)!=null&&GRADE_RANK[g]<=GRADE_RANK.rare});return shuffle(pool).slice(0,3)}
/* 공방 건물 깊은 층 보상 — 그 공방 카드 중 비싼 6장에서 3장 */
function wsRewardCards(ws,elite){const W=WS2[ws];if(!W)return[];let pool=W.cards.slice();if(elite){pool.sort((a,b)=>(CARD_PRICE2[b]||0)-(CARD_PRICE2[a]||0));pool=pool.slice(0,6)}return shuffle(pool).slice(0,3)}
function showReward(gold,lines,loot){setTimeout(()=>sitTry('1-3'),700);
  S.screen='reward';renderTop();viewFor('map');
  const loots=(Array.isArray(loot)?loot:[loot]).filter(k=>typeof k==='string'&&GEAR[k]);/* V15 저장(카드 보상)은 무시 */
  const lt=loots.length>0,at=S.run.at||{};
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="align-items:center">
    <div class="ptitle">승리</div>
    <div class="lines" style="min-width:min(520px,100%)">${gold?`<div><span>실링</span><b>+${gold.toLocaleString()}</b></div>`:at.fledAll?'<div class="nogold"><span>실링</span><b></b></div>':''}${lines.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    ${at.cards&&at.cards.length&&!at.picked?`<div class="psub">카드 보상 — 하나를 골라 카드 보관함으로</div><div class="cardrow shoprow">${at.cards.map((id,i)=>`<div class="cardpick">${staticCard(id,false)}<button class="plate-btn" data-rw="${i}">고른다</button></div>`).join('')}</div>`:''}
    ${at.killEx&&!at.killDone?`<div class="psub">상대를 어떻게 할까</div><div class="choices" style="flex-direction:row;justify-content:center"><button class="plate-btn" id="rwSub">제압한다</button><button class="plate-btn" id="rwKill">살해한다</button></div>`:''}
    <div class="choices" style="flex-direction:row;justify-content:center"><button class="btn-main" id="goR">${lt?'가져간다':at.then==='fall'?'세계수 아래로':at.then==='rush'?'다음 상대':'계속'}</button>${at.chase?`<button class="plate-btn" id="goChase">따라잡기 — 도망친 ${at.chase.map(f=>f.name).join(', ')}</button>`:''}</div></div>`;
  sc.querySelectorAll('[data-rw]').forEach(b=>b.onclick=()=>{const id=at.cards[+b.dataset.rw];S.run.store=S.run.store||[];S.run.store.push({uid:UID++,id});at.picked=true;toast('카드',`「${CARDS[id].name}」 — 카드 보관함으로`);tutEvent('rwcard');save();showReward(gold,lines,loot)});bindStatic(sc);
  if($('#rwSub'))$('#rwSub').onclick=()=>{at.killDone=true;save();showReward(gold,lines,loot)};
  if($('#rwKill'))$('#rwKill').onclick=()=>{const ls=[];gainExp(at.killEx,ls);at.killDone=true;lines.push(...ls);lines.push(['살해','시체로 남는다']);S.run.flags.slain=true;save();showReward(gold,lines,loot)};
  const chain=(ks,fin)=>ks.length?gainGear(ks[0],()=>chain(ks.slice(1),fin)):fin();
  $('#goR').onclick=()=>chain(loots,afterReward);
  if($('#goChase'))$('#goChase').onclick=()=>chain(loots,startChase);
  tutShow();
}

