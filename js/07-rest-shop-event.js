"use strict";
/* ================= rest / shop / event ================= */
function showRest(){setTimeout(()=>sitTry('1-2'),600);
  S.screen='rest';renderTop();viewFor('rest');
  /* 휴식 (웹게임 문서): 최대 체력의 25% 회복 */
  const r=S.run;
  const mul=(pt('healDown')?.75:1)*(eqW('re_b')?1.25:1)*(1+(gs('restPct')+(eq('own_re')?10:0))/100);
  const amt=Math.round(r.maxHp*TUNE.restHeal*mul);
  const sc=openScreen('',{dim:true});
  const fem=rnd()<.5;
  sc.innerHTML=`<div class="panel restpanel" style="width:min(720px,100%)">
    <div class="ptitle">휴식</div><div class="psub">재가 덜 날리는 뿌리 아래, 모닥불가에 앉는다</div>
    ${restScene(fem)}
    <div class="restchat" id="rChat" hidden></div>
    <div class="choices" id="rChoices">
      <button class="choice" id="rHeal"><b>쉰다</b><span>체력 ${amt} 회복 (최대 체력의 25%)</span></button>
    </div>
</div>`;
  $('#rHeal').onclick=()=>{r.hp=Math.min(r.maxHp,r.hp+amt);showMap()};
  tutShow();
}
/* V32 휴식 화면: 모닥불가에 먼저 앉아 있던 사람(남자 또는 여자 무작위)과 이제 막 앉은 주인공 */
function restScene(fem){
  const hair=fem?'<path d="M-15 -78 Q-22 -50 -18 -30 L-10 -34 Q-12 -56 -6 -70 Z M15 -78 Q22 -50 18 -30 L10 -34 Q12 -56 6 -70 Z"/>':'';
  const sit=`<g class="rs-sit">${hair}<circle cx="0" cy="-74" r="13"/><path d="M-16 -60 Q-22 -30 -20 -6 L22 -6 Q24 -30 16 -60 Q0 -66 -16 -60 Z"/><path d="M-20 -8 Q10 -14 34 -4 L36 6 L-22 6 Z"/></g>`;
  const stand=`<g class="rs-stand">${hair}<circle cx="0" cy="-118" r="13"/><path d="M-15 -104 Q-20 -70 -17 -40 L17 -40 Q20 -70 15 -104 Q0 -110 -15 -104 Z"/><path d="M-12 -42 L-14 6 L-4 6 L0 -30 L4 6 L14 6 L12 -42 Z"/></g>`;
  return `<svg class="restscene" id="rScene" viewBox="0 0 640 210" role="img" aria-label="모닥불가에 앉은 두 사람">
    <defs><radialGradient id="rsGlow" cx="50%" cy="70%" r="55%"><stop offset="0" stop-color="#e48a46" stop-opacity=".55"/><stop offset="1" stop-color="#e48a46" stop-opacity="0"/></radialGradient></defs>
    <rect x="0" y="0" width="640" height="210" fill="#0d0f12"/><rect class="rs-glow" x="0" y="0" width="640" height="210" fill="url(#rsGlow)"/>
    <path d="M0 176 Q160 166 320 172 T640 170 L640 210 L0 210 Z" fill="#1a1612"/>
    <g class="rs-fire" transform="translate(320 176)"><path class="f1" d="M-22 0 Q-18 -30 -4 -52 Q0 -30 6 -44 Q16 -24 22 0 Z" fill="#e48a46"/><path class="f2" d="M-12 0 Q-8 -20 0 -34 Q8 -20 12 0 Z" fill="#ffd98f"/></g>
    <g class="rs-smoke" transform="translate(320 170)"><path d="M0 0 Q-10 -30 4 -60 Q16 -90 0 -120" fill="none" stroke="#8a8378" stroke-width="6" stroke-linecap="round"/></g>
    <path d="M296 178 L344 170 M298 170 L342 179" stroke="#2b2118" stroke-width="7" stroke-linecap="round"/>
    <g class="rs-other" fill="#060708" transform="translate(206 176)">${sit}${stand}</g>
    <g class="rs-me" fill="#060708" transform="translate(452 176) scale(-1 1)"><circle cx="0" cy="-70" r="13"/><path d="M-17 -56 Q-24 -28 -22 -6 L22 -6 Q24 -28 17 -56 Q0 -62 -17 -56 Z"/><path d="M-20 -8 Q8 -12 30 -2 L32 6 L-22 6 Z"/></g>
  </svg>`;
}
/* 상점 (웹게임 문서: 상점 · 상점 종류 · 카드•장비 탭)
   카드 구매 · 장비 구매 · 새로고침 — 상점 등급 이하만 진열
   미드가르드: 노점(일반) · 조잡한 공방(희귀) · 대장간(희귀), 상점 종류는 무작위 */
const SHOPS={stall:{n:'노점',g:'common'},crude:{n:'조잡한 공방',g:'rare'},smithy:{n:'대장간',g:'rare'}};
const SHOP_BY_PLACE={midgard:['stall','crude','smithy']};

/* 상점 종류 — 니다벨리르: 공방(영웅) 4곳 */
Object.assign(SHOPS,{
  w_kriv:{n:'크리뷔스 공방',g:'hero',ws:'w_kriv'},
  w_stein:{n:'스타인러 공방',g:'hero',ws:'w_stein'},
  w_ash:{n:'아쉬부티 공방',g:'hero',ws:'w_ash'},
  w_krim:{n:'크리밀라 공방',g:'hero',ws:'w_krim'}
});
Object.assign(SHOP_BY_PLACE,{nidavellir:['w_kriv','w_stein','w_ash','w_krim']});
/* 카드 등급: 일반덱 탭의 일반 → 일반, 고급 → 희귀, 희귀 → 영웅 */
/* V2.43.98.34 카드 등급 내부 이름 = 등급 이름 (일반 common · 고급 adv · 희귀 rare · 영웅 hero · 전설 legend) */
const CARD_GRADE={start:'common',common:'common',adv:'adv',rare:'rare',hero:'hero',legend:'legend'};
const cardGrade=id=>CARD_GRADE[CARDS[id].rar]||null;
const CARD_PRICE={ms_slash:85,f_pi:300,e_anat:300,slash:40,guard:40,breath:30,hardtack:20,stab:60,prayer:65,double:70,gap:75,shield:80,smash:90,ornament:220,steam:260,hook:320,mimic:380,temper:450};
const cardPrice=id=>CARD_PRICE[id]!=null?CARD_PRICE[id]:null;
const UPG_COST={common:70,rare:840,hero:10080};
const shopMul=()=>1+((S.run.flags&&S.run.flags.shopUp)||0);
function shopStock(type){
  const g=GRADE_RANK[SHOPS[type].g],m=shopMul();
  const pool=shuffle(Object.keys(CARDS).filter(id=>{const cg=cardGrade(id);return cg&&GRADE_RANK[cg]<=g&&cardPrice(id)!=null}));
  const ids=curPlace()==='midgard'?[...pool.filter(wpnOk).slice(0,4),...pool.filter(id=>!wpnOk(id)).slice(0,1)]:pool.slice(0,5);
  const cards=ids.map(id=>({id,price:Math.round(cardPrice(id)*m)}));
  const gear=shuffle(GEAR_KEYS.filter(k=>GRADE_RANK[GEAR[k].g]<=g)).slice(0,5).map(k=>({k,price:Math.round(GEAR[k].p*m)}));
  return{cards,gear};
}
function genShop(){
  const r=S.run;ensureGear(r);
  if(r.shop&&r.shop.at===r.floor&&r.shop.cards)return;
  r.shopN=(r.shopN||0)+1;const type=pick(SHOP_BY_PLACE[curPlace()]);
  r.shop={at:r.floor,type,...shopStock(type),rer:0};
  if(curPlace()==='midgard'&&r.mode==='human'&&!r.tut)r.shop.wpn=shopWeapon(r);
}
function showShop(){setTimeout(()=>sitTry('1-2'),600);
  S.screen='shop';viewFor('shop');
  const r=S.run;genShop();renderTop();
  const sh=r.shop,T=SHOPS[sh.type],rerCost=30*(sh.rer+1);
  if(sh.free){for(const it of[...(sh.cards||[]),...(sh.gear||[])])it.price=0}
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel shoppanel" style="width:min(1320px,100%)">
    <div class="maphead"><div><div class="psub">상점 · ${GRADE[T.g]} 등급 이하${(r.flags.shopUp||0)?' · 가격 +25%':''}</div><div class="ptitle">${T.n}</div></div><div class="purse">보유 <b>${money(r.gold)}</b></div></div>
    <div class="shoplay"><div class="shopmain"><div class="ap-h">카드</div>
    <div class="cardrow shoprow">${sh.cards.map((it,i)=>`<div class="cardpick${wpnOk(it.id)?'':' off'}">${staticCard(it.id,false)}<span class="eqtag">${GRADE[cardGrade(it.id)]}</span>${it.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn" data-bc="${i}" ${r.gold<it.price?'disabled':''}>구매 <span class="price">${it.price}</span></button>`}</div>`).join('')}</div>
    ${sh.wpn&&WEAPON[sh.wpn.k]?`<div class="ap-h">무기</div><div class="shopwpn"><div class="sw-i"><b>${WEAPON[sh.wpn.k].n}</b><span class="eqtag">${GRADE[WEAPON[sh.wpn.k].g]}</span><p>${WEAPON[sh.wpn.k].t}</p></div>${sh.wpn.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn" id="sWpn" ${r.gold<sh.wpn.price?'disabled':''}>구매 <span class="price">${money(sh.wpn.price)}</span></button>`}</div>`:''}
    </div><div class="shopside">
      <div class="ap-h">상점</div>
      <button class="svc" id="sRer" ${r.gold<rerCost||sh.free?'disabled':''} title="카드"><b>새로고침</b><span class="price">${sh.free?'주인이 없음':money(rerCost)}</span></button>
      <button class="svc main" id="sLeave"><b>떠난다</b></button></div></div></div>`;
  bindStatic(sc);eqToggle(sc);
  sc.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=sh.cards[+b.dataset.bc];if(r.gold<it.price||it.sold)return;
    const buy=()=>{r.gold-=it.price;it.sold=true;addToDeck(it.id);toast('카드',`「${CARDS[it.id].name}」 — 카드 보관함으로`);save();showShop()};
    if(wpnOk(it.id))return buy();
    const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="panel" style="width:min(460px,100%)"><div class="ptext">지금 무기로는 쓸 수 없습니다.</div><div class="choices" style="flex-direction:row;justify-content:center"><button class="plate-btn" id="wBuy">산다</button><button class="plate-btn" id="wNo">그만둔다</button></div></div>`;
    $('#wBuy').onclick=()=>{closeModal();buy()};$('#wNo').onclick=closeModal});
  sc.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const it=sh.gear[+b.dataset.bg];if(r.gold<it.price||it.sold)return;r.gold-=it.price;it.sold=true;save();gainGear(it.k,showShop)});
  if($('#sWpn'))$('#sWpn').onclick=()=>{const w=sh.wpn;if(!w||w.sold||r.gold<w.price)return;r.gold-=w.price;w.sold=true;wpnGive(w.k,'장비 보관함으로');showShop()};
  $('#sRer').onclick=()=>{if(r.gold<rerCost||sh.free)return;r.gold-=rerCost;sh.rer++;Object.assign(sh,shopStock(sh.type));save();showShop()};
  $('#sLeave').onclick=showMap;
  tutShow();
}
/* 전투 중 카드 고르기 창 (공방 · 안드바리의 액자 · 판자) */
function pickCardModal(title,sub,cards,skip='고르지 않는다'){
  return new Promise(res=>{const m=$('#modal');m.hidden=false;
    m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div><div class="ptitle">${title}</div><div class="psub">${sub}</div></div><button class="btn-ghost" id="pkSkip">${skip}</button></div>
      <div class="cardgrid">${cards.map(c=>`<div class="cardpick">${staticCard(c.id,false,c)}<button class="plate-btn" data-pk="${c.uid}">고르기</button></div>`).join('')}</div></div>`;
    bindStatic(m);
    m.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{closeModal();res(cards.find(c=>c.uid===+b.dataset.pk)||null)});
    $('#pkSkip').onclick=()=>{closeModal();res(null)}});
}
/* 장비 창 — 전투 중이면 사용형 장비를 여기서 씀 */
function openEquip(){
  const r=S.run,C=S.screen==='combat'?S.C:null,live=C&&!C.over&&C.phase==='player'&&!S.busy&&!C.select;
  ensureGear(r);const lock=!!C,tot=gearTotals();
  const slots=GSLOT_ORDER.flatMap(s=>r.gear[s].map((k,i)=>`<div class="gslot${k?' g-'+GEAR[k].g:' empty'}"><span class="eqtag">${GSLOT[s].n}${GSLOT[s].k>1?` ${i+1}`:''}${k?` · ${GRADE[GEAR[k].g]}`:''}</span>${k?`<b>${GEAR[k].n}</b><div class="eqt">${GEAR[k].t}</div>${lock?'':`<button class="plate-btn" data-off="${s}:${i}">벗어서 보관</button>`}`:'<i>비어 있음</i>'}</div>`)).join('')
    +`<div class="gslot empty weapon"><span class="eqtag">무기</span><i>${S.run&&S.run.weapon&&WEAPON[S.run.weapon]?WEAPON[S.run.weapon].n:'무기'}</i></div>`;
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(1180px,100%);max-height:100%;overflow:auto"><div class="maphead"><div><div class="ptitle">장비</div><div class="psub">장비 칸 8개 · 착용 ${wornGear(r).length} · 보관 ${r.bag.length}${lock?' · 전투 중에는 장비를 바꿀 수 없습니다':''}</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="gslots">${slots}</div>
    <div class="psub">${tot.length?'장비 합계 · '+tot.join(' · '):'착용한 장비가 없습니다.'}</div>
    <div class="ap-h">보관함</div>
    <div class="eqgrid">${r.bag.length?r.bag.map((k,j)=>gearCardHTML(k,lock?'':gearBlocked(k)?`<div class="eqact"><span class="hint">미드가르드에서는 착용할 수 없음</span></div>`:`<div class="eqact"><button class="plate-btn" data-wear="${j}">착용</button></div>`)).join(''):'<div class="hint">보관한 장비가 없습니다.</div>'}</div>
    </div>`;
  $('#mClose').onclick=closeModal;
  m.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{const[s,i]=b.dataset.off.split(':');const old=takeOff(r,s,+i);if(old)r.bag.push(old);save();renderTop();openEquip()});
  m.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{const j=+b.dataset.wear,k=r.bag[j],e=GEAR[k],sl=r.gear[e.s],free=sl.indexOf(null);if(gearBlocked(k))return;
    const put=i=>{r.bag.splice(j,1);const old=wearAt(r,k,e.s,i);if(old)r.bag.push(old);save();renderTop();openEquip()};
    if(free>=0||sl.length===1)return put(free>=0?free:0);
    m.querySelector('.panel').innerHTML=`<div class="maphead"><div><div class="psub">${GSLOT[e.s].n} 칸이 찼다</div><div class="ptitle">「${e.n}」 착용</div></div><button class="btn-ghost" id="wBack">돌아가기</button></div>
      <div class="choices">${sl.map((o,i)=>`<button class="choice" data-at="${i}"><b>${GSLOT[e.s].n} ${i+1} · 「${GEAR[o].n}」 대신 착용</b><span>${GEAR[o].t} · 벗은 장비는 보관함으로</span></button>`).join('')}</div>`;
    $('#wBack').onclick=openEquip;m.querySelectorAll('[data-at]').forEach(x=>x.onclick=()=>put(+x.dataset.at))});
}
/* ================= 운 주사위 판정 (웹게임 문서: 이벤트 판정) =================
   이벤트용 판정은 운 주사위(정36면체)로 함. P: 명중률, S: 이벤트에 따라 공격레벨 또는 방어레벨
   목표값 T = 36 - P/5 + 난이도 보정 · 최소값 M = 1 + (S ÷ 10, 소수점 버림), 최대 18
   주사위는 M~36 사이에서 나오고, T 이상이면 성공 · T가 M 이하면 굴리지 않고 무조건 통과 (궁니르는 무조건 통과)
   난이도 보정: 쉬움 -6, 보통 0, 어려움 +6 */
const DIFF={easy:{n:'쉬움',v:-6},normal:{n:'보통',v:0},hard:{n:'어려움',v:6}};
const LSTAT={atk:'공격레벨',def:'방어레벨',acc:null};
function luck(chk){
  const r=S.run,P=pAcc(),Sv=chk.s==='atk'?pAtk():chk.s==='def'?pDef():0;
  const T=36-P/5+DIFF[chk.d].v,M=Math.min(18,1+Math.floor(Sv/10))+(eqW('as_a')?2:0),need=Math.ceil(T);
  const auto=T<=M,pct=auto?100:need>36?0:Math.round((36-Math.max(need,M)+1)/(36-M+1)*100);
  return{P,Sv,T,M,need,auto,pct};
}
const chkLabel=(chk,L)=>`판정 · 명중률 ${L.P}%${LSTAT[chk.s]?` + ${LSTAT[chk.s]} ${L.Sv}`:' 단독'} · ${DIFF[chk.d].n} · ${L.auto?'무조건 통과':`성공 ${L.pct}%`}`;
function d36SVG(n,state){
  return`<svg class="d36 ${state||''}" viewBox="0 0 120 120" aria-hidden="true"><polygon class="d36o" points="60,4 108,32 108,88 60,116 12,88 12,32"/>
    <polygon class="d36i" points="60,22 92,41 92,79 60,98 28,79 28,41"/><path class="d36l" d="M60,4V22M108,32L92,41M108,88L92,79M60,116V98M12,88L28,79M12,32L28,41"/>
    <text x="60" y="62">${n}</text></svg>`;
}
/* ================= 일반 이벤트 (웹게임 문서: 일반 이벤트) ================= */
const PLACE={midgard:'미드가르드',nidavellir:'니다벨리르',asgard:'아스가르드'};
const GEV={};/* 일반 사건 표 — 2장 사건은 소유자가 쓴 적이 없어 전부 지움 (12월 11일). 1장 사건은 js/23-ch1-events.js 의 EV1 */
