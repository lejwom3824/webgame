"use strict";
/* ================= 사건 고르기 · 사건 결과 · 카드 정렬 — 2장 사건 글은 전부 지움 (소유자 12월 11일: 2장 사건은 쓴 적 없음) ================= */
const curPlace=()=>S.run&&S.run.act===2?'nidavellir':'midgard';
function pickEvent(reg){const r=S.run,all=Object.keys(GEV).filter(k=>GEV[k].place===curPlace()&&(!reg||!GEV[k].zone||GEV[k].zone==='C'||GEV[k].zone===reg));let left=all.filter(k=>!r.flags.events.includes(k));if(!left.length)left=all;return pick(left)}

function hpFloor(){return 1}
/* 이벤트 결과 적용 — 순서대로, 화면이 필요한 것(전투 등)은 끝나면 다음으로 */
function runFx(list,done,notes=[]){
  const r=S.run;if(!list.length){if(notes.length)toast('사건',notes.join(' · '));return done()}
  const[op,a,b]=list[0],next=()=>runFx(list.slice(1),done,notes);
  const deckFixed=()=>{if(!notes.includes('신화덱은 고정되어 있어 카드가 바뀌지 않는다'))notes.push('신화덱은 고정되어 있어 카드가 바뀌지 않는다')};
  switch(op){
    case'goldRaw':r.gold=Math.max(0,r.gold+a);return next();
    case'gold':{let v=a;if(v>0){if(eq('u_badge'))v=Math.round(v*1.5);v=Math.round(v*diffGm())}r.gold=Math.max(0,r.gold+v);return next()}
    case'card':for(let i=0;i<(b||1);i++)addToDeck(a);return next();
    case'hp':r.hp=Math.max(hpFloor(),Math.min(r.maxHp,r.hp+a));return next();
    case'hpPct':r.hp=Math.max(hpFloor(),Math.min(r.maxHp,r.hp+Math.round(r.maxHp*a/100)));return next();
    case'maxHp':r.maxHp=Math.max(1,r.maxHp+a);r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next();
    case'removeId':{const c=r.deck.find(x=>x.id===a);if(c){r.deck.splice(r.deck.indexOf(c),1);notes.push(`「${CARDS[a].name}」 제거`)}else notes.push(`덱에 ${CARDS[a].name}이(가) 없다`);return next()}
    case'gear':{if(!gearOf(a).length)return next();const k=pick(gearOf(a));notes.push(`장비 「${GEAR[k].n}」 (${GRADE[a]})`);return gainGear(k,next)}
    case'mimirCost':{if(r.mode==='human'){const k=1+a/100;r.base1=r.base1*k;r.maxHp=Math.max(1,Math.round(r.maxHp*k))}else r.maxHp=Math.max(1,r.maxHp+b);r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next()}
    case'traitSwap':{if(!r.traits||!r.traits.length){notes.push('바뀔 특성이 없다');return next()}const i=Math.floor(rnd()*r.traits.length),old=r.traits[i];
      const pool=Object.keys(PTRAIT).filter(k=>!PTRAIT[k].hide&&!r.traits.includes(k)&&!PT_CONFLICT.some(p=>p.includes(k)&&p.some(q=>q!==k&&r.traits.includes(q)&&q!==old)));
      if(pool.length){const nk=pick(pool);r.traits[i]=nk;if(old==='hpUp'||old==='hpDown'||nk==='hpUp'||nk==='hpDown'){const m0=hpMulOf(r.traits.map(k=>k===nk?old:k)),m1=hpMulOf(r.traits);r.base1=r.base1/m0*m1;r.maxHp=Math.max(1,Math.round(r.maxHp/m0*m1));r.hp=clamp(r.hp,1,r.maxHp)}
        notes.push(`특성 「${PTRAIT[old].n}」 → 「${PTRAIT[nk].n}」`)}return next()}
    case'next':r.next=r.next||{};r.next[a]=(r.next[a]||0)+b;return next();
    case'act':{const F=r.act===2?(r.flags.actF=r.flags.actF||{}):r.flags;F[a]=(F[a]||0)+b;return next()}
    case'rename':{return pickFromDeck('이름이 바뀔 카드를 고른다 (효과는 그대로)',c=>{const sc=openScreen('',{dim:true});
      sc.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="ptitle">아이의 이름</div><div class="psub">「${cardName(c.id,c)}」의 새 이름</div><input id="nmIn" maxlength="12" value="${pick(['이름 없는 것','정의된 것','창구의 이름','새로 불린 것'])}" style="font:inherit;font-size:22px;padding:10px;border-radius:8px;border:1px solid #ffffff40;background:#0d0e10;color:var(--bone)"><div class="choices"><button class="btn-main" id="nmOk">이 이름으로</button></div></div>`;
      $('#nmOk').onclick=()=>{const v=($('#nmIn').value||'').trim();if(v)c.nick=v;notes.push(`「${CARDS[c.id].name}」 → 「${c.nick||CARDS[c.id].name}」`);save();next()}},next)}
    case'wsCard':{const id=pick(Object.keys(CARD_PRICE2));addToDeck(id);notes.push(`「${CARDS[id].name}」`);return next()}
    case'wsGear':{const k=pick(Object.keys(GEAR).filter(x=>GEAR[x].ws2===a));notes.push(`장비 「${GEAR[k].n}」`);return gainGear(k,next)}
    case'rareCard':{const id=pick(S.run.act===2?Object.keys(CARD_PRICE2).filter(x=>CARDS[x].rar==='rare'):Object.keys(CARD_PRICE).filter(x=>CARDS[x]&&CARDS[x].rar==='rare'&&wpnOk(x)));addToDeck(id);notes.push(`「${CARDS[id].name}」`);return next()}
    case'loseArm':{ensureGear(r);const sl=r.gear.rh.map((k,i)=>k?i:-1).filter(i=>i>=0);if(!sl.length){notes.push('착용 중인 팔 장비가 없다');return next()}const i=pick(sl),old=takeOff(r,'rh',i);notes.push(`「${GEAR[old].n}」을(를) 건넸다`);return next()}
    case'sellFull':{ensureGear(r);const list=[...GSLOT_ORDER.flatMap(s=>r.gear[s].map((k,i)=>k?{k,s,i}:null).filter(Boolean)),...r.bag.map((k,j)=>({k,j}))];if(!list.length){notes.push('맡길 장비가 없다');return next()}
      const sc=openScreen('',{dim:true});sc.innerHTML=`<div class="panel" style="width:min(980px,100%)"><div class="ptitle">감정사</div><div class="psub">장비 1개를 원래 가격 100%로 판다</div><div class="eqgrid">${list.map((x,n)=>gearCardHTML(x.k,`<div class="eqact"><button class="plate-btn" data-sl="${n}">판다 · ${money(GEAR[x.k].p)}</button></div>`)).join('')}</div><button class="btn-ghost" id="slNo">그만둔다</button></div>`;
      sc.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{const x=list[+b.dataset.sl];if(x.s)takeOff(r,x.s,x.i);else r.bag.splice(r.bag.indexOf(x.k),1);r.gold+=GEAR[x.k].p;notes.push(`「${GEAR[x.k].n}」 +${money(GEAR[x.k].p)}`);save();next()});$('#slNo').onclick=next;return}
    case'fav':return next();/* 친호도 삭제 — 예전 저장의 사건용 */
    case'wsCardOf':{const id=pick(WS2[a].cards.filter(x=>CARD_PRICE2[x]));addToDeck(id);notes.push(`「${CARDS[id].name}」 — 카드 보관함으로`);return next()}
    case'keep':{const r=S.run;r.keep=r.keep||[];if(!r.keep.includes(a))r.keep.push(a);notes.push(`「${(KEEP_ITEM[a]||{n:a}).n}」 획득`);return next()}
    case'cardN':{const id=Object.keys(CARDS).find(x=>CARDS[x].name===a);if(id){addToDeck(id);notes.push(`「${a}」 — 카드 보관함으로`)}return next()}
    case'maxPct':{r.maxHp=Math.max(1,r.maxHp+Math.round(r.maxHp*a/100));r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next()}
    case'stock':{return next()}/* 주식 삭제 */
    case'evFight':{const E=makeEnemy(a);r.at={kind:'combat',enemy:E,evb:b||[]};save();if(notes.length)toast('사건',notes.join(' · '));return transition(resumeAt)}
    case'fight':{const E=makeEnemy(a);if(b&&b.noFlee)E.noFlee=true;r.at={kind:'combat',enemy:E};save();if(notes.length)toast('사건',notes.join(' · '));return transition(resumeAt)}
  }
  next();
}
function showEventKey(k){setTimeout(()=>sitTry('1-2'),600);
  const r=S.run;if(!GEV[k]){k=pickEvent();if(!k)return showMap();r.at={kind:'event',ev:k};save()}
  S.screen='event';renderTop();viewFor('map');const ev=GEV[k];ev._rr=0;
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel evpanel" style="width:min(800px,100%)"><div><div class="psub">사건 · ${PLACE[ev.place]}${ev.zone?` · ${ev.zone==='C'?'공통':zoneName(ev.zone)}`:''}</div><div class="ptitle">${ev.title}</div></div>
    <div class="ptext">${ev.text}</div><div class="choices">${ev.choices.map((c,i)=>{const L=c.chk&&luck(c.chk),poor=c.cost&&r.gold<c.cost;
      return`<button class="choice" data-i="${i}" ${poor?'disabled':''}><b>${c.b}</b>${c.chk?`<i class="chk${L.auto?' auto':L.pct<35?' low':''}">${chkLabel(c.chk,L)}</i><span>성공: ${c.ok.s}<br>실패: ${c.ng.s}${poor?' — 실링이 모자라다':''}</span>`:`<span>${c.s}${poor?' — 실링이 모자라다':''}</span>`}</button>`}).join('')}</div></div>`;
  sc.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const c=ev.choices[+b.dataset.i];r.flags.events.push(k);jmAct();
    if(!c.chk)return runFx(c.fx,showMap);rollLuck(ev,c)});
}
/* 운 주사위를 굴리는 화면 */
function rollLuck(ev,c){
  const L=luck(c.chk),roll=L.auto?null:ri(L.M,36),ok=L.auto||roll>=L.need,res=ok?c.ok:c.ng;
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%);align-items:center;text-align:center"><div><div class="psub">${ev.title} · ${c.b}</div><div class="ptitle">운 주사위</div></div>
    <div class="dwrap" id="dw">${d36SVG(L.auto?'—':L.M,'rolling')}</div>
    <div class="lines" style="min-width:min(420px,100%)"><div><span>최소값 M</span><b>${L.M}</b></div><div><span>목표값 T</span><b>${L.auto?`${L.need} (M 이하 · 무조건 통과)`:`${L.need} 이상`}</b></div></div>
    <div class="dres" id="dres" hidden></div><button class="btn-main" id="dGo" hidden>계속</button></div>`;
  const fin=()=>{const dw=$('#dw');if(!dw)return;dw.innerHTML=d36SVG(L.auto?'✓':roll,ok?'ok':'ng');sfx(ok?'diceOk':'diceNg',.6);
    const dr=$('#dres');dr.hidden=false;dr.className='dres '+(ok?'ok':'ng');dr.innerHTML=`<b>${L.auto?'판정 없이 통과':ok?'성공':'실패'}</b><span>${res.s}</span>`;
    const go=$('#dGo');go.hidden=false;go.onclick=()=>runFx(res.fx,ev.back||showMap);go.focus({preventScroll:true});
    if(!ok&&eq('u_cert')&&!ev._rr){ev._rr=1;const b2=document.createElement('button');b2.className='btn-ghost';b2.textContent='교육 수료증 — 다시 굴린다';b2.onclick=()=>rollLuck(ev,c);go.after(b2)}};
  if(L.auto||REDUCED)return fin();
  let n=0;const tick=()=>{const dw=$('#dw');if(!dw)return;if(n++>=16)return fin();dw.innerHTML=d36SVG(ri(L.M,36),'rolling');sfx('diceTick',.3);setTimeout(tick,40+n*6)};tick();
}
/* 신화 빌드로 바뀔 때 (V30.14.5) — 공격레벨·방어레벨·최대 체력은 그 신의 기준 수치와 지금 주인공의 수치(장비 제외) 중 높은 쪽. 신화를 얻고 약해지지 않게 */
/* 사건으로 죽었을 때 — 기본 게임 오버 화면 */
function eventDeath(text){
  const r=S.run;deathSave();S.screen='over';renderTop();
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center"><div class="psub">세계수 등반</div><div class="ptitle">쓰러졌다</div><div class="ptext">${text}</div>
    <div class="lines" style="min-width:min(420px,100%)"><div><span>도달한 막</span><b>${r.floor} / ${ROWS}</b></div><div><span>처치</span><b>${r.kills}</b></div><div><span>레벨</span><b>${r.lvl}</b></div></div>
    ${deathBtns()}</div>`;
  deathBind();
}
function eventPanel(title,sub,text,choices){
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="width:min(760px,100%)"><div><div class="psub">${sub}</div><div class="ptitle">${title}</div></div>
    <div class="ptext">${text}</div><div class="choices">${choices.map((c,i)=>`<button class="choice" data-i="${i}"><b>${c.b}</b><span>${c.s}</span></button>`).join('')}</div></div>`;
  sc.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{jmAct();choices[+b.dataset.i].f()});
}
function pickFromDeck(title,onPick,onBack,list){
  const r=S.run,sc=openScreen('',{dim:true});
  const cards=[...(list||r.deck)].sort(deckSort);
  sc.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div class="ptitle">${title}</div><button class="btn-ghost" id="pkBack">돌아가기</button></div>
    <div class="cardgrid">${cards.length?cards.map(c=>`<div class="cardpick">${staticCard(c.id,false,c)}<button class="plate-btn" data-uid="${c.uid}">고르기</button></div>`).join(''):'<div class="hint">고를 수 있는 카드가 없습니다</div>'}</div></div>`;
  bindStatic(sc);
  sc.querySelectorAll('[data-uid]').forEach(b=>b.onclick=()=>onPick(r.deck.find(c=>c.uid===+b.dataset.uid)));
  $('#pkBack').onclick=onBack;
}
const RAR_ORDER={ult:-2,mastery:-1,start:1,common:2,adv:3,rare:4,hero:5,legend:6};
/* V2.43.98.33 카드 정렬: 공격 → 방어 → 지원, 범용 → 검·창 → 창 → 둔기 → 노르드교 → 공방 → 숙련도·궁극기, 등급, 코스트, 이름 */
const TYPE_ORDER={atk:0,def:1,skill:2,power:2};
const famOf=id=>{const d=CARDS[id],w=(typeof CARD_WPN!=='undefined'&&CARD_WPN[id])||[];if(d.rar==='mastery'||d.rar==='ult')return 7;if(d.ws2)return 6;if(d.nord)return 5;if(d.hammer)return 4;if(d.spear||(w.length===1&&w[0]==='창'))return 3;if(d.sword||w.includes('검'))return 2;return 1};
const cardName0=id=>typeof CARDS[id].name==='string'?CARDS[id].name:id;
const deckSort=(a,b)=>{const A=CARDS[a.id],B=CARDS[b.id];return((TYPE_ORDER[A.type]??3)-(TYPE_ORDER[B.type]??3))||(famOf(a.id)-famOf(b.id))||((RAR_ORDER[A.rar]??9)-(RAR_ORDER[B.rar]??9))||((A.cost||0)-(B.cost||0))||cardName0(a.id).localeCompare(cardName0(b.id),'ko')};

