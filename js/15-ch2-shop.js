"use strict";
function shop2Price(base,kind){const r=S.run;let disc=0;if(eq('u_contract'))disc=Math.max(disc,.3);if(kind==='card'&&eq('u_plan'))disc=Math.max(disc,.4);if(kind==='food'&&eq('u_ticket'))disc=Math.max(disc,.5);
  if(r.flags.actF&&r.flags.actF.nextShop30&&S.run.shopDiscNow)disc=Math.max(disc,.3);
  return Math.round(base*.5*(1-disc)*(1+((r.flags.actF&&r.flags.actF.shopUp)||0))*t2PriceMul())}/* 2장 물가 50% 인하 */
function genShop2(n){const r=S.run;if(n.shop)return n.shop;
  const ws=regWS(n.reg||'C');const W=WS2[ws];/* 그 구역 공방 카드만 판매 */
  const nc=5+(eq('u_case')?1:0),ng=5+(eq('u_case')?1:0);
  const cards=shuffle(W.cards.slice()).slice(0,nc).map(id=>({id}));
  const gearPool=[...Object.keys(GEAR).filter(k=>GEAR[k].ws2===ws&&GEAR[k].nw).map(k=>({k,type:'gear'})),...Object.keys(EQUIP).filter(k=>EQUIP[k].ws2===ws&&EQUIP[k].nw&&!(r.equip||[]).includes(k)).map(k=>({k,type:'held'}))];
  const gear=shuffle(gearPool).slice(0,ng);
  r.shopN2=(r.shopN2||0)+1;
  n.shop={ws,cards,gear,rer:0};return n.shop}
/* ================= 상점 반응 (V37.26) — 2장 상점 주인 멜헬름, 리테가 있으면 리테도 ================= */
const MEL_BARK={rich:['허허, 통 크구먼! 그거 들고 오래 살아남아야 본전 뽑는 거여.','그걸 사네? 자네 오늘부터 단골이여.','잘 샀어. 환불은 없고.'],cheap:['소박하구먼. 그런 게 오래 가.','그거 하나면 되겠어? 아이고, 알았어.'],
  quit:['에이, 보기만 하는 건 공짜여. 근데 너무 오래 보진 말고. 여기선 그거 갖고도 맞는 수가 있거든.','다음에 와. 그때까지 안 팔리면 자네 거여.'],poor:['주머니가 가볍구먼. 일이라도 좀 해서 벌어 와.','외상은 안 돼. 미안혀.'],
  rer:['창고 좀 뒤져 보지. 잠깐만.','또? 허허, 돈 내는 사람 맘이지.'],sbuy:['좋아, 인정 한 장 샀구먼.','오를 거여. 아마도.'],swin:['거 봐, 내 말 듣길 잘했지?','이야, 오늘 저녁은 자네가 사.'],sloss:['흠… 수업료 낸 셈 쳐.','원래 오르락내리락하는 거여. 아마도.'],
  sup:['자네 갖고 있는 거 올랐더라? 지금 팔든 더 기다리든, 난 몰러.'],sdown:['자네 종목, 오늘 좀 안 좋더라. 기송관 문서 보다가 내가 다 놀랐어.'],fight:['진심이여? 그럼 도망은 못 가.'],kick:['목숨은 붙여서 내보내 주는 거여. 수업료로 5000실링은 받아 가고. 다신 그러지 마.']};
const RIT_BARK={rich:['은인님, 멋있어요! 저도 저거 쳐다보다가 맞았었는데.'],quit:['은인님, 그건 다음에 사요. 다음이 있으면요.'],poor:['제가 주운 나사라도 드릴까요? 다섯 개 있어요.'],sdown:['은인님, 종이가 싸졌대요. 그럼 더 많이 살 수 있는 거죠?']};
const mpick=a=>a[Math.floor(Math.random()*a.length)];
function showBark(who,tx){let b=$('#mbark');if(!b){b=document.createElement('div');b.id='mbark';$('#stage').appendChild(b)}const e=document.createElement('div');e.className='mb'+(who==='리테'?' rt':'');e.innerHTML=`<b>${who}</b><span>${tx}</span>`;b.appendChild(e);while(b.children.length>2)b.firstChild.remove();setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),400)},3800)}
function shopBark(k,line){const r=S.run;if(k==='rich'||k==='cheap')palEv('buy');else if(k==='quit')palEv('leave');if(!r||r.act!==2||r.mode!=='human')return;const l=line||(k&&MEL_BARK[k]?mpick(MEL_BARK[k]):'');if(!l)return;showBark('멜헬름',l);const p=r.pal;if(k&&p&&p.k==='girl'&&!p.away&&RIT_BARK[k]&&Math.random()<.6)setTimeout(()=>showBark('리테',mpick(RIT_BARK[k])),1300)}
function melRegion(n,delay){const r=S.run,F=r.flags,reg=n&&n.reg;if(!reg||reg==='C'||(r.pal&&r.pal.k==='girl')||!F.melIntro)return;F.melReg=F.melReg||{};F.reg=F.reg||{};
  if(F.melReg[reg]===1||!F.reg[reg]){F.melReg[reg]=2;F.reg[reg]=1;save();setTimeout(()=>shopBark(null,MEL_REGION[reg]),delay||1800)}}
function shopOnEnter(n){const r=S.run,key=(r.at&&r.at.node)+'|'+(r.floor||0);if(S.shopVisit===key)return;S.shopVisit=key;S.shopLook=false;S.shopBought=false;jmAct();jmNoteSync();save();if(r.mode!=='human')return;if(jmOn())setTimeout(()=>toast('기송관 음성','어서 오십시오, 이방인.'),700);
  melRegion(n)}
function showShop2(){
  const r=S.run,n=m3NodeOf(r.at)||m2Node(r.at.node);if(!r.at.layer&&n.reg&&n.reg!=='C'&&r.m2&&!(r.m2.known||{})[n.reg]){r.m2.known=r.m2.known||{};r.m2.known[n.reg]=1;a2GuideRegion(n.reg)}const sh=genShop2(n),W=WS2[sh.ws];S.screen='shop';viewFor('shop');renderTop();
  setTimeout(()=>palEv('shop'),350);
  if(r.flags.actF&&r.flags.actF.nextShop30&&!sh.disc30){sh.disc30=true;r.flags.actF.nextShop30=0}S.run.shopDiscNow=!!sh.disc30;
  const freeR=(eq('u_pass')&&!sh.rer)||(r.flags.actF&&r.flags.actF.freeRer>0);
  const rerCost=freeR?0:Math.round(1500*(sh.rer+1)*(eq('u_key')?.7:1));
  const gd=r.guild&&(r.guild===sh.ws||r.guild===regWS(n.reg))?.8:1;
  /* V2.30.51.14: 카드 값은 이전의 12분의 1 · 수입품(마지막 칸, 다른 공방 카드)은 20% 더 받음 */
  const cPrice=it=>Math.max(50,Math.round(shop2Price(CARD_PRICE2[it.id],CARDS[it.id].food?'food':'card')*gd/12*(it.imp?1.2:1)/50)*50);
  const gPrice=it=>Math.round(shop2Price(it.type==='gear'?GEAR[it.k].p:EQUIP[it.k].p,'gear')*gd);
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel shoppanel" style="width:min(1320px,100%)">
    <div class="maphead"><div><div class="psub">공방 상점 · 영웅 등급 이하${(r.flags.actF&&r.flags.actF.shopUp)?` · 가격 +${Math.round(r.flags.actF.shopUp*100)}%`:''}${sh.disc30?' · 영업부서 계약 -30%':''}${FAV_WS.includes(sh.ws)?` · 친호도 ${favOf(sh.ws)}${isFriend(sh.ws)?' · 친우':''}`:''}${gd<1?' · 입단 -20%':''}</div><div class="ptitle">${W.n}</div></div><div class="purse">보유 <b>${money(r.gold)}</b></div></div>
    <div class="shoplay"><div class="shopmain"><div class="ap-h">카드</div>
    <div class="cardrow shoprow">${sh.cards.map((it,i)=>{const p=cPrice(it);return`<div class="cardpick">${staticCard(it.id,false)}<span class="eqtag">${GRADE[cardGrade(it.id)]}${it.imp?' · 수입품':''}</span>${it.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn${r.gold<p?' dis':''}" data-bc="${i}">구매 <span class="price">${money(p)}</span></button>`}</div>`}).join('')}</div>
    <div class="ap-h">장비</div><div class="eqgrid shopgear">${sh.gear.length?'':'<div class="hint">진열된 장비가 없다</div>'}${sh.gear.map((it,i)=>{const p=gPrice(it),act=`<div class="eqact">${it.sold?'<span class="hint">판매됨</span>':`<button class="plate-btn${r.gold<p?' dis':''}" data-bg="${i}">구매 ${money(p)}</button>`}</div>`;return it.type==='gear'?gearCardHTML(it.k,act):`<div class="eqcard g-hero"><span class="eqtag">소유 효과</span><b>${EQUIP[it.k].n}</b><div class="eqt">${EQUIP[it.k].t}</div>${act}</div>`}).join('')}</div>
    </div><div class="shopside">
      <div class="ap-h">상점</div>
      <button class="svc${r.gold<rerCost?' dis':''}" id="sRer" title="카드"><b>새로고침</b><span class="price">${rerCost?money(rerCost):'무료'}</span></button>
      <button class="svc main" id="sLeave"><b>떠난다</b></button>
      <button class="svc danger" id="sFight" title="모든 공방이 적대한다"><b>전투</b></button></div></div></div>`;
  eqToggle(sc);
  bindStatic(sc);
  sc.querySelectorAll('.shoprow .cardpick,.shopgear .eqcard').forEach(e=>e.addEventListener('click',ev=>{if(!ev.target.closest('button'))S.shopLook=true}));
  const bought=(p,g0)=>{S.shopBought=true;shopBark(p>=g0*.5?'rich':Math.random()<.5?'cheap':null)};
  sc.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=sh.cards[+b.dataset.bc],p=cPrice(it);if(it.sold)return;if(jmNoBuy('card',+b.dataset.bc))return toast('상점','이 물건은 지금 살 수 없다');if(r.gold<p)return shopBark('poor');const g0=r.gold;r.gold-=p;it.sold=true;n.used=true;addToDeck(it.id);toast('카드',`「${CARDS[it.id].name}」 — 카드 보관함으로`);save();showShop2();bought(p,g0)});
  sc.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const it=sh.gear[+b.dataset.bg],p=gPrice(it);if(it.sold)return;if(jmNoBuy('gear',+b.dataset.bg))return toast('상점','이 물건은 지금 살 수 없다');if(r.gold<p)return shopBark('poor');const g0=r.gold;r.gold-=p;it.sold=true;n.used=true;save();setTimeout(()=>bought(p,g0),50);
    if(it.type==='held'){r.equip=r.equip||[];if(!r.equip.includes(it.k))r.equip.push(it.k);toast('소유 효과 장비',`「${EQUIP[it.k].n}」 — 장비 보관함에 있으면 효과가 난다`);save();showShop2()}else gainGear(it.k,showShop2)});
  $('#sRer').onclick=()=>{if(r.gold<rerCost)return shopBark('poor');r.gold-=rerCost;if(freeR&&!(eq('u_pass')&&!sh.rer)&&r.flags.actF.freeRer>0)r.flags.actF.freeRer--;sh.rer++;n.shop=null;const keep={rer:sh.rer,removed:sh.removed,removeCost:sh.removeCost,disc30:sh.disc30,ws:sh.ws};
    r.shopN2--;const ns=genShop2(n);Object.assign(ns,keep);n.shop=ns;
    const W2c=WS2[ns.ws];ns.cards=shuffle(W2c.cards.slice()).slice(0,5+(eq('u_case')?1:0)).map(id=>({id}));for(const i of jmKeepSlots())if(sh.cards[i]&&i<ns.cards.length)ns.cards[i]=sh.cards[i];save();showShop2();if(Math.random()<.5)shopBark('rer')};
  $('#sLeave').onclick=()=>{const q=S.shopLook&&!S.shopBought;showMap();if(q)shopBark('quit')};
  $('#sFight').onclick=()=>confirmBox('전투','이 버튼을 누르면 전투가 시작됩니다. 모든 공방이 적대하고 상점이 닫힙니다.','전투한다',()=>{favHit(sh.ws);r.hostile=true;toast('적대','모든 공방이 플레이어를 적대한다');shopBark('fight');r.at={kind:'combat',enemies:a2Group(sh.ws),node:n.id,noFlee:true,shopFight:true};save();transition(resumeAt)});
  shopOnEnter(n);
  if(r.at&&r.at.intro&&!r.flags.melIntro){r.flags.melIntro=1;r.at.intro=0;save();return showScene(sceneMelShop(),()=>{save();renderTop();showShop2();melRegion(n,900)},{lite:true})}
  if(!r.flags.melIntro){a2Guide('shop')}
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
