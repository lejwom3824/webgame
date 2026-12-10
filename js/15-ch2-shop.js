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
  quit:['에이, 보기만 하는 건 공짜여. 근데 너무 오래 보진 말고. 여기선 그거 갖고도 맞는 수가 있거든.','다음에 와. 그때까지 안 팔리면 자네 거여.'],poor:['주머니가 가볍구먼. 주식이라도 좀 굴려 봐.','외상은 안 돼. 미안혀.'],
  rer:['창고 좀 뒤져 보지. 잠깐만.','또? 허허, 돈 내는 사람 맘이지.'],sbuy:['좋아, 인정 한 장 샀구먼.','오를 거여. 아마도.'],swin:['거 봐, 내 말 듣길 잘했지?','이야, 오늘 저녁은 자네가 사.'],sloss:['흠… 수업료 낸 셈 쳐.','원래 오르락내리락하는 거여. 아마도.'],
  sup:['자네 갖고 있는 거 올랐더라? 지금 팔든 더 기다리든, 난 몰러.'],sdown:['자네 종목, 오늘 좀 안 좋더라. 기송관 문서 보다가 내가 다 놀랐어.'],fight:['진심이여? 그럼 도망은 못 가.'],kick:['목숨은 붙여서 내보내 주는 거여. 수업료로 5000실링은 받아 가고. 다신 그러지 마.']};
const RIT_BARK={rich:['은인님, 멋있어요! 저도 저거 쳐다보다가 맞았었는데.'],quit:['은인님, 그건 다음에 사요. 다음이 있으면요.'],poor:['제가 주운 나사라도 드릴까요? 다섯 개 있어요.'],sdown:['은인님, 종이가 싸졌대요. 그럼 더 많이 살 수 있는 거죠?']};
const mpick=a=>a[Math.floor(Math.random()*a.length)];
function showBark(who,tx){let b=$('#mbark');if(!b){b=document.createElement('div');b.id='mbark';$('#stage').appendChild(b)}const e=document.createElement('div');e.className='mb'+(who==='리테'?' rt':'');e.innerHTML=`<b>${who}</b><span>${tx}</span>`;b.appendChild(e);while(b.children.length>2)b.firstChild.remove();setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),400)},3800)}
function shopBark(k,line){const r=S.run;if(k==='rich'||k==='cheap')palEv('buy');else if(k==='quit')palEv('leave');if(!r||r.act!==2||r.mode!=='human')return;const l=line||(k&&MEL_BARK[k]?mpick(MEL_BARK[k]):'');if(!l)return;showBark('멜헬름',l);const p=r.pal;if(k&&p&&p.k==='girl'&&!p.away&&RIT_BARK[k]&&Math.random()<.6)setTimeout(()=>showBark('리테',mpick(RIT_BARK[k])),1300)}
function melRegion(n,delay){const r=S.run,F=r.flags,reg=n&&n.reg;if(!reg||reg==='C'||(r.pal&&r.pal.k==='girl')||!F.melIntro)return;F.melReg=F.melReg||{};F.reg=F.reg||{};
  if(F.melReg[reg]===1||!F.reg[reg]){F.melReg[reg]=2;F.reg[reg]=1;save();setTimeout(()=>shopBark(null,MEL_REGION[reg]),delay||1800)}}
function shopOnEnter(n){const r=S.run,key=(r.at&&r.at.node)+'|'+(r.floor||0);if(S.shopVisit===key)return;S.shopVisit=key;S.shopLook=false;S.shopBought=false;jmAct();jmNoteSync();save();if(r.mode!=='human')return;if(jmOn())setTimeout(()=>toast('기송관 음성','어서 오십시오, 이방인.'),700);
  const st=r.stock;if(st&&st.own){st.seen=st.seen||{};let best=0;for(const k in st.own){const p=st.p[k],s0=st.seen[k];if(s0){const ch=(p-s0)/s0;if(Math.abs(ch)>Math.abs(best))best=ch}}for(const k in st.own)st.seen[k]=st.p[k];
    if(best>=.15)setTimeout(()=>shopBark('sup'),600);else if(best<=-.15)setTimeout(()=>shopBark('sdown'),600)}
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
      <div class="ap-h">거래</div>
      <button class="svc trade" id="sStock"><b>주식</b><span>${stockLine(r)}</span></button>
      <button class="svc main" id="sLeave"><b>떠난다</b></button>
      <button class="svc danger" id="sFight" title="모든 공방이 적대한다"><b>전투</b></button></div></div></div>`;
  eqToggle(sc);$('#sStock').onclick=()=>featGuide('stock',()=>openStock(showShop2));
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
/* 주식 (V22) — 모의 주식 투자. 니다벨리르 5대 공방 5종목
   지도에서 한 막 이동할 때마다 1시간이 지나고 주가가 움직임 · 1장·2장 모든 상점에서 매수·매도
   V30.13.5 밸런스: 위험이 클수록 기대 수익도 큼(레미 안정 … 크리밀라 고위험), 오름세(drift)는 지도 이동으로 흐른 시간에만,
   시간 넘기기는 오름세 없이 출렁이기만 함 · 상점 한 번 들를 때마다 최대 24시간 · 매도 수수료 2% · 급등·급락은 종목마다 빈도·크기가 다르고 기대값 0
   (모의실험: 20막 보유 시 평균 레미 +2% · 스타인러 +4% · 아쉬부티 +5% · 크리뷔스 +7% · 크리밀라 +11%, 손해 볼 확률 40~47%) */
const STOCKS={remi:{base:120,vol:.015,drift:.002,jp:.01,js:.10},stein:{base:180,vol:.025,drift:.003,jp:.015,js:.15},ash:{base:240,vol:.035,drift:.0035,jp:.02,js:.18},kriv:{base:150,vol:.05,drift:.0045,jp:.03,js:.20},krim:{base:90,vol:.075,drift:.006,jp:.04,js:.25}};
const STOCK_FEE=.02,STOCK_SKIP=24;
const stockNet=(p,n)=>Math.floor(p*n*(1-STOCK_FEE));
const STOCK_HIST=48;
function ensureStock(r){if(!r.stock){const p={},hist={};for(const k in STOCKS){p[k]=Math.round(STOCKS[k].base*(.85+rnd()*.3));hist[k]=[p[k]]}r.stock={h:0,p,hist,own:{},log:[]}}return r.stock}
function stockTick(skip){const r=S.run;if(!r||r.act!==2)return;const st=ensureStock(r);st.h++;if(!skip)st.nat=(st.nat||0)+1;
  for(const k in STOCKS){const d=STOCKS[k],g=(rnd()+rnd()+rnd()-1.5)/.5*d.vol;let m=1+(skip?0:d.drift)+g;
    if(rnd()<d.jp)m*=rnd()<1/(2+d.js)?1+d.js:1/(1+d.js);st.p[k]=Math.max(Math.round(d.base*.1),Math.round(st.p[k]*m));const h=st.hist[k];h.push(st.p[k]);if(h.length>STOCK_HIST)h.shift()}jmHour()}
function stockSpark(h){const w=120,ht=34,lo=Math.min(...h),hi=Math.max(...h),sp=hi-lo||1;
  const pts=h.map((v,i)=>`${(i/(Math.max(1,h.length-1))*w).toFixed(1)},${(ht-2-(v-lo)/sp*(ht-4)).toFixed(1)}`).join(' ');
  const up=h[h.length-1]>=h[0];return`<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${up?'#9ad6c4':'#ee9a8e'}" stroke-width="2"/></svg>`}
function eqToggle(root){root.querySelectorAll('.shoppanel .eqcard').forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-expanded','false');const t=e=>{if(e.target.closest('button'))return;const o=c.classList.toggle('open');c.setAttribute('aria-expanded',o)};c.addEventListener('click',t);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t(e)}})})}
function stockLine(r){const st=ensureStock(r);let w=0,c=0;for(const k in st.own){w+=stockNet(st.p[k],st.own[k].n);c+=st.own[k].cost}return w?`평가 ${money(w)} · <em class="${w>=c?'up':'dn'}">${w>=c?'+':'-'}${money(Math.abs(Math.round(w-c)))}</em>`:`${st.h}시간째`}
function openStock(back){
  const r=S.run,st=ensureStock(r),m=$('#modal');m.hidden=false;
  let worth=0;for(const k in st.own)worth+=stockNet(st.p[k],st.own[k].n);
  if(st.skipNat!==(st.nat||0)){st.skipNat=st.nat||0;st.skipLeft=STOCK_SKIP}const left=st.skipLeft;
  const row=k=>{const h=st.hist[k],p=st.p[k],prev=h.length>1?h[h.length-2]:p,ch=prev?(p-prev)/prev*100:0,o=st.own[k]||{n:0,cost:0},avg=o.n?o.cost/o.n:0,pl=o.n?(stockNet(p,o.n)-o.cost):0,maxN=Math.floor(r.gold/p);
    return`<div class="stk"><div class="stk-h"><b>${WS2[k].n}</b><span class="stk-p">${money(p)}</span><span class="stk-c ${ch>0?'up':ch<0?'dn':''}">${ch>0?'▲':ch<0?'▼':'–'} ${Math.abs(ch).toFixed(1)}%</span></div>
      <div class="stk-m">${stockSpark(h)}<span>보유 ${o.n.toLocaleString()}주${o.n?` · 평균 ${money(Math.round(avg))} · 매도 시 ${money(stockNet(p,o.n))} · <em class="${pl>=0?'up':'dn'}">${pl>=0?'+':'-'}${money(Math.abs(Math.round(pl)))}</em>`:''}</span></div>
      <div class="stk-b"><span class="stk-l">매수</span>${[1,10,100].map(n=>`<button class="plate-btn buy" data-buy="${k}" data-n="${n}" ${maxN<n?'disabled':''}>${n}</button>`).join('')}<button class="plate-btn buy" data-buy="${k}" data-n="max" ${maxN<1?'disabled':''}>최대</button>
        <span class="stk-l">매도</span>${[1,10,100].map(n=>`<button class="plate-btn sell" data-sell="${k}" data-n="${n}" ${o.n<n?'disabled':''}>${n}</button>`).join('')}<button class="plate-btn sell" data-sell="${k}" data-n="all" ${o.n<1?'disabled':''}>전부</button></div></div>`};
  m.innerHTML=`<div class="panel" style="width:min(980px,100%)"><div class="maphead"><div><div class="psub">${st.h}시간째 · 보유 ${money(r.gold)}${worth?` · 평가 ${money(worth)}`:''}</div><div class="ptitle">주식</div></div><button class="btn-ghost" id="mClose">돌아가기</button></div>
    <div class="stks">${Object.keys(STOCKS).map(row).join('')}</div>
    <div class="stk-t"><span class="stk-l">시간 넘기기 · 남은 ${left}시간</span>${[1,6,24].map(h=>`<button class="plate-btn" data-skip="${h}" ${left<h?'disabled':''}>+${h}시간</button>`).join('')}<span class="stk-l">매도 수수료 2%</span><button class="linkbtn" id="stHelp">주식 설명</button></div></div>`;
  $('#stHelp').onclick=()=>featGuide('stock',()=>openStock(back),true);
  m.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>{const n=Math.min(+b.dataset.skip,st.skipLeft);if(n<1)return;st.skipLeft-=n;for(let i=0;i<n;i++)stockTick(true);jmAct();save();openStock(back)});
  $('#mClose').onclick=()=>{closeModal();back()};
  m.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(jmNoStock(b.dataset.buy))return toast('주식','이 공방의 주식은 지금 사고팔 수 없다');const k=b.dataset.buy,p=st.p[k],n=b.dataset.n==='max'?Math.floor(r.gold/p):+b.dataset.n;if(n<1||r.gold<p*n)return;
    r.gold-=p*n;const o=st.own[k]=st.own[k]||{n:0,cost:0};o.n+=n;o.cost+=p*n;st.seen=st.seen||{};st.seen[k]=p;save();renderTop();openStock(back);if(Math.random()<.6)shopBark('sbuy')});
  m.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{if(jmNoStock(b.dataset.sell))return toast('주식','이 공방의 주식은 지금 사고팔 수 없다');const k=b.dataset.sell,o=st.own[k];if(!o||!o.n)return;const n=b.dataset.n==='all'?o.n:Math.min(o.n,+b.dataset.n),p=st.p[k];
    const avg=o.cost/o.n,gain=stockNet(p,n)-avg*n;r.gold+=stockNet(p,n);o.cost-=avg*n;o.n-=n;if(!o.n)delete st.own[k];save();renderTop();openStock(back);shopBark(gain>=0?'swin':'sloss')});
}
const FG_KEY='ash-midgard-featguide-v1';
const FGUIDE={
  stock:['주식',['공방에 투자할 수 있어요. 지도에서 한 막 이동할 때마다 1시간이 지나고 주가가 변해요. 다 잃어도 괜찮아요. 그러면 더 잃을 것도 없으니까요.','레미 공방은 잘 움직이지 않는 대신 조금씩 오르고, 크리밀라 공방은 크게 출렁이는 대신 잘 풀리면 많이 올라요. 가끔 급등하거나 급락해요.','주식은 2장 니다벨리르에서만 거래해요. 산 주식은 모든 공방 상점과 암시장에서 팔 수 있어요. 팔 때 수수료 2%를 내므로, 평균가보다 2% 넘게 비싸게 팔아야 이득이에요. 그래프는 최근 48시간의 주가예요.','시간 넘기기로 이동하지 않고 시간을 보낼 수 있어요. 상점에 한 번 들를 때마다 24시간까지 넘길 수 있어요. 공방이 일해야 오르기 때문에, 넘긴 시간에는 주가가 오르내리기만 하고 오름세는 없어요.']],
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
