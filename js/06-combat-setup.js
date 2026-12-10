"use strict";
/* ================= combat setup ================= */
function has(E,t){return E.traits.includes(t)}
function makeEnemy(key){
  const d=ENEMY[key];const lv=Array.isArray(d.lv)?ri(d.lv[0],d.lv[1]):d.lv;const HPR2={mech:[750,952],porter:[727,923],server:[840,1067],appr:[637,807],poor:[615,778]},HPF2={elder:1619,masterA:1619,masterB:1619,freezer:1619,carrier:1520,tuner:1619,fate:1619,warp:1520,vigil:1720,connector:2200,zoneChief:1794,observer:1794,clerk:4300};
  if(!d.hpR&&HPR2[key])d.hpR=HPR2[key];
  /* 문서에 체력 범위가 따로 적힌 적은 그 범위를 레벨에 맞춰 나눔 (이단심문관 308~422) */
  let maxHp=HPF2[key]||(d.hpR?Math.round(d.hpR[0]+(d.hpR[1]-d.hpR[0])*(lv-d.lv[0])/(d.lv[1]-d.lv[0])):hpAt(d.st?ri(d.st.hp[0],d.st.hp[1]):d.hp1,lv));
  /* V3.0 2장 체력 (소유자 지시 12월 10일) — 확정 체력 공식 그대로: 레벨 L 체력 = 1레벨 체력 × (1 + 누적 LvHP% / 100) + 10 × (L − 1)
     공식은 안 건드리고 레벨(일반 40~59, 정예 60~80)과 적마다의 1레벨 체력만 올림. 옛 고정 체력표(HPR2·HPF2)는 2장 일반·정예에 안 씀 */
  if(d.act2&&d.tier!=='boss')maxHp=hpAt(d.hp1,lv);
  /* 보스: 35레벨 몸(체력 공식) + 장비 체력 */
  const gearHp=d.gear?Math.round(d.gear.reduce((n,g)=>n+g.hp,0)*(d.gearX?d.gearX():1)):0;
  const E={key,name:d.names?pick(d.names):d.name,sub:d.sub||'',tier:d.tier,lv,maxHp,hp:0,atk:d.st?ri(d.st.atk[0],d.st.atk[1])+lvAB(lv):d.atkFix||lvAB(lv)+(d.ab||0),def:d.st?ri(d.st.def[0],d.st.def[1])+lvAB(lv):d.atkFix||lvAB(lv)+(d.ab||0),acc:d.acc,eva:d.eva,nord:!!d.nord,block:0,evaB:0,weak:0,vuln:0,el:0,burn:0,traits:[],
    frost:false,revenge:0,firstAtk:true,turn:0,prosth:false,coward:false,fled:false,intent:null,idx:0,last:[],boss:key==='bishop',steam:0,heat:0,cool:0,crack:0,food:0};
  const nT=d.tier==='normal'?ri(0,1):d.tier==='elite'?ri(1,2):0;
  const names=Object.keys(TRAITS);
  while(E.traits.length<nT){const t=pick(names);if(E.traits.includes(t))continue;
    if(TRAIT_CONFLICT.some(p=>p.includes(t)&&p.some(q=>q!==t&&E.traits.includes(q))))continue;E.traits.push(t)}
  E.traits.forEach(t=>TRAITS[t].ap&&TRAITS[t].ap(E));
  if(d.fieldHold){E.acc=d.acc;E.eva=d.eva}
  if(key==='priest'&&S.run&&S.run.flags&&S.run.flags.priestAtk)E.atk+=S.run.flags.priestAtk;
  if(key==='mech'&&S.run&&S.run.flags&&S.run.flags.actF&&S.run.flags.actF.mechAtk)E.atk+=S.run.flags.actF.mechAtk;
  /* 난이도: 적 1레벨 기준 체력·공방렙 보정 (정예·보스 포함, 그 런 동안) */
  {const em=diffEm();if(em!==1){E.maxHp=Math.round(E.maxHp*em);E.atk=Math.round(E.atk*em);E.def=Math.round(E.def*em)}}
  /* 행동 포인트 — 주인공이 카드 1장을 쓸 때마다 1 소모, 0이 되면 곧바로 행동 (시작 평균 5, 보스 10) */
  E.apMax=d.apMax||(d.tier==='boss'?10:d.tier==='elite'?6:5);E.ap=E.apMax;
  {const tb=TUNE.cb,a=(S.run&&S.run.act)||1,t=E.tier||'normal',fl=(S.run&&S.run.floor)||0,rp=a===1&&tb.ramp?Math.min(1,Math.max(0,fl-1)/tb.ramp):1,mk=v=>1+((v||1)-1)*rp;
    E.maxHp=Math.round(E.maxHp*mk((tb.hp[a]||{})[t]));E.dmgMul=Math.round(((a===1?(tb.dmg[a]||{})[t]:mk((tb.dmg[a]||{})[t]))||1)*1000)/1000}
  /* 기입관: 페이즈당 체력은 난이도별 고정값 (V2.29.49.12) */
  if(key==='bishop')E.maxHp=Math.round(BISHOP_HP*diffEm());/* 순수유물주의자: 페이즈당 3000 */
  if(key==='clerk'){E.bodyHp=hpAt(d.hp1,lv);E.gearHp=gearHp;E.maxHp=E.bodyHp+gearHp}
  E.hp=E.maxHp;
  if(E.boss){Object.assign(E,{phase:1,anger:0,human:0,p2turns:0,mercyCD:-1,wfSkip:false,said:{},baseAcc:E.acc,kn:null,pendPhase:0});
  }
  return E;
}
/* 은빛 기사가 살아 있으면 보스가 받는 피해를 기사가 대신 받음 (전투 시작 때 적을 복사하므로 여기서 연결) */
function bossGuard(E){let _hp=E.hp;Object.defineProperty(E,'hp',{enumerable:true,configurable:true,get(){return _hp},set(v){if(v<_hp&&knAlive(E).length){_hp-=knightTake(_hp-v);return}_hp=v}})}
function startCombat(E0){try{ultReset()}catch(e){}
  const r=S.run;heavySync(r);
  const draw=shuffle(r.deck.map(c=>({uid:c.uid,id:c.id})));
  const foeList=Array.isArray(E0)?E0:[typeof E0==='string'?makeEnemy(E0):E0];
  const C={E:foeList[0],foes:foeList,draw,hand:[],disc:[],exh:[],powers:[],
    energy:0,maxE:3,drawN:5,nextEnergy:0,block:0,evaB:0,pWeak:0,pVuln:0,pEl:0,pBurn:0,temper:0,discount:false,
    pend:[],seal:{},brand:[],turn:0,mk:{lv:0,setT:-9,expT:-9,hitT:-9,lock:-9},fracS:-9,fracEnd:-9,pWkF:0,phase:'player',over:false,select:null,recoil:0,hold:false,ashBonus:0,
    blockDebt:pt('blockDebt')?5:0,freshN:0,sameN:0,noHurtN:0,lastCid:null,hurtR:false,bashPend:0,bashNow:0,hitsTurn:0,log:[],
    evaMod:(r.next&&r.next.eva)||0,costMod:(r.next&&r.next.cost)||0,cost1:(r.next&&r.next.cost1)||0};
  if(C.E.tut){C.E.intent=null}
  for(const f of C.foes){if(f.apMax==null){f.apMax=f.boss?10:f.tier==='elite'?6:5}f.ap=f.apMax;f.early=false}
  C.atInfo={rush:r.at&&r.at.rush!=null?r.at.rush:null,laev:!!(r.at&&r.at.laev),node:r.at?r.at.node:null,evb:r.at&&r.at.evb?r.at.evb:null,ev1:(r.at&&r.at.ev1)||null,shopFight:!!(r.at&&r.at.shopFight),layer:(r.at&&r.at.layer)||null,bfight:(r.at&&r.at.bfight)||null,bdeep:(r.at&&r.at.bdeep)||null,bws:r.at&&r.at.bfight?regWS(r.at.bfight):null,patrol:!!(r.at&&r.at.patrol)};C.rush=C.atInfo.rush;C.noFlee=!!(r.at&&r.at.noFlee);if(C.E&&C.E.riftHp){C.E.maxHp=C.E.hp=C.E.riftHp;C.E.riftHp=0}palStart();C.noWs=C.rush===2&&r.rushWs?r.rushWs:null;
  C.eqUsed={};C.wsUse={};
  if(eqW('km_b')){const pool=EQ_ALL.filter(k=>!EQUIP[k].ws&&!EQUIP[k].held&&!(r.equip||[]).includes(k));if(pool.length)C.tempEq=pick(pool)}
  S.C=C;S.screen='combat';viewFor('combat');
  if(C.tempEq)clog(`크리밀라 공방: 이번 전투 동안 「${EQUIP[C.tempEq].n}」 효과를 얻음`,'h');
  
  const sc=$('#screen');sc.hidden=true;sc.innerHTML='';sc.style.top='';
  $('#hand').innerHTML='';handEls.clear();
  showCombatUI();
  const E=C.E;
  for(const f of C.foes)clog(`전투 시작 · ${f.name} Lv ${f.lv} · 체력 ${f.maxHp} · 공격레벨 ${f.atk} · 방어레벨 ${f.def} · 명중 ${f.acc} · 회피 ${f.eva}`,'h');
  if(C.noWs)toast('계약 파기 전투',`이 전투에서는 ${WS2[C.noWs].n} 카드를 쓸 수 없다`);
  if(E.boss){say(BOSS_LINES.start)}
  if(r.next){const t=[];if(r.next.eva)t.push(`회피 ${r.next.eva}`);if(r.next.cost)t.push(`불씨 ${r.next.cost}`);if(r.next.cost1)t.push(`첫 턴 불씨 +${r.next.cost1}`);if(t.length){toast('사건의 여파',t.join(' · '));clog('사건의 여파: '+t.join(' · '))}}
  a2CombatStart(C);
  for(const f of C.foes)if(f.boss)bossGuard(f);for(const f of C.foes)ch1Guard(f);
  for(const f of C.foes){C.E=f;chooseIntent()}C.E=C.foes[0];
  startPlayerTurn();sitCheck();
}

