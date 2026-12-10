"use strict";
function shop2Price(base,kind){const r=S.run;let disc=0;if(eq('u_contract'))disc=Math.max(disc,.3);if(kind==='card'&&eq('u_plan'))disc=Math.max(disc,.4);if(kind==='food'&&eq('u_ticket'))disc=Math.max(disc,.5);
  if(r.flags.actF&&r.flags.actF.nextShop30&&S.run.shopDiscNow)disc=Math.max(disc,.3);
  return Math.round(base*.5*(1-disc)*(1+((r.flags.actF&&r.flags.actF.shopUp)||0))*t2PriceMul())}/* 2장 물가 50% 인하 */
function genShop2(n){const r=S.run;if(n.shop)return n.shop;
  const ws=regWS(n.reg||'C');const W=WS2[ws];/* 그 구역 공방 카드만 판매 */
  const nc=5+(eq('u_case')?1:0),ng=5+(eq('u_case')?1:0);
  const cards=shuffle(W.cards.slice()).slice(0,nc).map(id=>({id}));
  const gearPool=[...Object.keys(GEAR).filter(k=>GEAR[k].ws2===ws&&GEAR[k].nw).map(k=>({k,type:'gear'}))];
  const gear=shuffle(gearPool).slice(0,ng);
  r.shopN2=(r.shopN2||0)+1;
  n.shop={ws,cards,gear,rer:0};return n.shop}
/* ================= 상점 반응 (V37.26) — 2장 상점 주인 멜헬름, 리테가 있으면 리테도 ================= */
function shopOnEnter(n){const r=S.run,key=(r.at&&r.at.node)+'|'+(r.floor||0);if(S.shopVisit===key)return;S.shopVisit=key;S.shopLook=false;S.shopBought=false;jmAct();jmNoteSync();save();if(r.mode!=='human')return;if(jmOn())setTimeout(()=>toast('기송관 음성','어서 오십시오, 이방인.'),700);
}
function showShop2(){
  const r=S.run,n=m3NodeOf(r.at)||m2Node(r.at.node);if(!r.at.layer&&n.reg&&n.reg!=='C'&&r.m2&&!(r.m2.known||{})[n.reg]){r.m2.known=r.m2.known||{};r.m2.known[n.reg]=1;a2GuideRegion(n.reg)}const sh=genShop2(n),W=WS2[sh.ws];S.screen='shop';viewFor('shop');renderTop();
  if(r.flags.actF&&r.flags.actF.nextShop30&&!sh.disc30){sh.disc30=true;r.flags.actF.nextShop30=0}S.run.shopDiscNow=!!sh.disc30;
  const freeR=(eq('u_pass')&&!sh.rer)||(r.flags.actF&&r.flags.actF.freeRer>0);
  const rerCost=freeR?0:Math.round(1500*(sh.rer+1)*(eq('u_key')?.7:1));
  const gd=r.guild&&(r.guild===sh.ws||r.guild===regWS(n.reg))?.8:1;
  /* V2.30.51.14: 카드 값은 이전의 12분의 1 · 수입품(마지막 칸, 다른 공방 카드)은 20% 더 받음 */
  const cPrice=it=>Math.max(50,Math.round(shop2Price(CARD_PRICE2[it.id],CARDS[it.id].food?'food':'card')*gd/12*(it.imp?1.2:1)/50)*50);
  const gPrice=it=>Math.round(shop2Price(GEAR[it.k].p,'gear')*gd);
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel shoppanel" style="width:min(1320px,100%)">
    <div class="maphead"><div><div class="psub">공방 상점 · 영웅 등급 이하${(r.flags.actF&&r.flags.actF.shopUp)?` · 가격 +${Math.round(r.flags.actF.shopUp*100)}%`:''}${sh.disc30?' · 영업부서 계약 -30%':''}${FAV_WS.includes(sh.ws)?` · 친호도 ${favOf(sh.ws)}${isFriend(sh.ws)?' · 친우':''}`:''}${gd<1?' · 입단 -20%':''}</div><div class="ptitle">${W.n}</div></div><div class="purse">보유 <b>${money(r.gold)}</b></div></div>
    <div class="shoplay"><div class="shopmain"><div class="ap-h">카드</div>
    <div class="cardrow shoprow">${sh.cards.map((it,i)=>{const p=cPrice(it);return`<div class="cardpick">${staticCard(it.id,false)}<span class="eqtag">${GRADE[cardGrade(it.id)]}${it.imp?' · 수입품':''}</span>${it.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn${r.gold<p?' dis':''}" data-bc="${i}">구매 <span class="price">${money(p)}</span></button>`}</div>`}).join('')}</div>
    <div class="ap-h">장비</div><div class="eqgrid shopgear">${sh.gear.length?'':'<div class="hint">진열된 장비가 없다</div>'}${sh.gear.map((it,i)=>{const p=gPrice(it),act=`<div class="eqact">${it.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn${r.gold<p?' dis':''}" data-bg="${i}">구매 ${money(p)}</button>`}</div>`;return gearCardHTML(it.k,act)}).join('')}</div>
    </div><div class="shopside">
      <div class="ap-h">상점</div>
      <button class="svc${r.gold<rerCost?' dis':''}" id="sRer" title="카드"><b>새로고침</b><span class="price">${rerCost?money(rerCost):'무료'}</span></button>
      <button class="svc main" id="sLeave"><b>떠난다</b></button>
      <button class="svc danger" id="sFight" title="모든 공방이 적대한다"><b>전투</b></button></div></div></div>`;
  eqToggle(sc);
  bindStatic(sc);
  sc.querySelectorAll('.shoprow .cardpick,.shopgear .eqcard').forEach(e=>e.addEventListener('click',ev=>{if(!ev.target.closest('button'))S.shopLook=true}));
  const bought=(p,g0)=>{S.shopBought=true;};
  sc.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=sh.cards[+b.dataset.bc],p=cPrice(it);if(it.sold)return;if(jmNoBuy('card',+b.dataset.bc))return toast('상점','이 물건은 지금 살 수 없다');if(r.gold<p)return toast('상점','실링이 모자라다');const g0=r.gold;r.gold-=p;it.sold=true;n.used=true;addToDeck(it.id);toast('카드',`「${CARDS[it.id].name}」 — 카드 보관함으로`);save();showShop2();bought(p,g0)});
  sc.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const it=sh.gear[+b.dataset.bg],p=gPrice(it);if(it.sold)return;if(jmNoBuy('gear',+b.dataset.bg))return toast('상점','이 물건은 지금 살 수 없다');if(r.gold<p)return toast('상점','실링이 모자라다');const g0=r.gold;r.gold-=p;it.sold=true;n.used=true;save();setTimeout(()=>bought(p,g0),50);
    gainGear(it.k,showShop2)});
  $('#sRer').onclick=()=>{if(r.gold<rerCost)return toast('상점','실링이 모자라다');r.gold-=rerCost;if(freeR&&!(eq('u_pass')&&!sh.rer)&&r.flags.actF.freeRer>0)r.flags.actF.freeRer--;sh.rer++;n.shop=null;const keep={rer:sh.rer,removed:sh.removed,removeCost:sh.removeCost,disc30:sh.disc30,ws:sh.ws};
    r.shopN2--;const ns=genShop2(n);Object.assign(ns,keep);n.shop=ns;
    const W2c=WS2[ns.ws];ns.cards=shuffle(W2c.cards.slice()).slice(0,5+(eq('u_case')?1:0)).map(id=>({id}));for(const i of jmKeepSlots())if(sh.cards[i]&&i<ns.cards.length)ns.cards[i]=sh.cards[i];save();showShop2();};
  $('#sLeave').onclick=()=>{const q=S.shopLook&&!S.shopBought;showMap();};
  $('#sFight').onclick=()=>confirmBox('전투','이 버튼을 누르면 전투가 시작됩니다. 모든 공방이 적대하고 상점이 닫힙니다.','전투한다',()=>{favHit(sh.ws);r.hostile=true;toast('적대','모든 공방이 플레이어를 적대한다');r.at={kind:'combat',enemies:a2Group(sh.ws),node:n.id,noFlee:true,shopFight:true};save();transition(resumeAt)});
  shopOnEnter(n);
  a2Guide('shop')
}
/* 주식은 삭제 (소유자 결정 12월 10일). r.stock은 2장 시간(시) 세는 데만 씀 — 예전 저장에 남은 주식은 그때 값으로 실링으로 돌려줌 */
function eqToggle(root){root.querySelectorAll('.shoppanel .eqcard').forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-expanded','false');const t=e=>{if(e.target.closest('button'))return;const o=c.classList.toggle('open');c.setAttribute('aria-expanded',o)};c.addEventListener('click',t);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t(e)}})})}
function ensureStock(r){if(!r.stock)r.stock={h:0};const st=r.stock;
  if(st.own&&st.p){let g=0;for(const k in st.own)g+=Math.floor((st.p[k]||0)*(st.own[k].n||0));if(g>0){r.gold=(r.gold||0)+g;try{toast('주식 정리',`가지고 있던 주식을 ${money(g)}에 정리했다`)}catch(e){}}}
  delete st.own;delete st.p;delete st.hist;delete st.log;delete st.seen;delete st.skipLeft;return st}
function stockTick(skip){const r=S.run;if(!r||r.act!==2)return;const st=ensureStock(r);st.h++;if(!skip)st.nat=(st.nat||0)+1;jmHour()}
const FG_KEY='ash-midgard-featguide-v1';
const FGUIDE={
};
function fgSeen(){try{return JSON.parse(localStorage.getItem(FG_KEY)||'{}')}catch(e){return{}}}
function featGuide(k,then,force){const g=FGUIDE[k];if(!g)return then&&then();const seen=fgSeen();if(seen[k]&&!force)return then&&then();
  seen[k]=1;try{localStorage.setItem(FG_KEY,JSON.stringify(seen))}catch(e){}
  const m=$('#modal');m.hidden=false;let i=0;
  const draw=()=>{m.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="maphead"><div><div class="psub">튜토리얼 · ${i+1} / ${g[1].length}</div><div class="ptitle">${g[0]}</div></div><button class="btn-ghost" id="fgSkip">건너뛰기</button></div>
    <div class="ptext">${g[1][i]}</div><div class="choices"><button class="btn-main" id="fgNext">${i<g[1].length-1?'다음':'알겠다'}</button></div></div>`;
    const end=()=>{closeModal();then&&then()};$('#fgSkip').onclick=end;$('#fgNext').onclick=()=>{if(i<g[1].length-1){i++;draw()}else end()}};draw()}
/* 사건 — 방향(구역)별 사건과 공통 사건 */
/* 계약-공방 — 전투 없이 10개 이상의 노드를 거쳤다면, 방향에 맞는 공방(낙하 때 고른 방향)에서 카드와 물건을 지원받음 (이벤트 글은 작성 예정) */
/* 공방 친호도 — 최대 100, 사건과 선택지로만 오름, 50이면 입단 제의, 100을 찍으면 친우(70 이상이면 유지) */
