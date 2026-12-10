"use strict";
/* ================= rendering ================= */
function rerender(){
  if(S.screen==='title')return showTitle({menu:S.titleMenu});
  if(S.screen==='climbPrep')return showClimbPrep();
  renderTop();
  if(S.screen==='combat'){positionScene();renderCombat();return}
  if(S.screen==='map')return showMap();
  if(S.screen==='shop')return S.run&&S.run.act===2?showShop2():showShop();
}
const HIC={deck:'<svg class="hic" viewBox="0 0 18 18" aria-hidden="true"><rect x="5" y="1.5" width="11" height="14" rx="2"/><rect x="2" y="3.5" width="11" height="13" rx="2" fill="#12151a"/></svg>',store:'<svg class="hic" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 7h14v9H2zM2 7l2-4.5h10L16 7M7 10.5h4"/></svg>'};
function dockEl(id){let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;$('#stage').appendChild(e)}return e}
function renderTop(){
  stage.classList.toggle('a2',!!(S.run&&S.run.act===2));
  if(!S.run)for(const id of['dockL','dockR']){const e=$('#'+id);if(e)e.hidden=true}
  const tb=$('#topbar');
  const r=S.run;if(!r){tb.hidden=true;return}tb.hidden=false;
  const need=expNeed(r.lvl),pct=Math.round(r.exp/need*100);
  tb.innerHTML=`<div class="tb-l"><span class="logo">재의 미드가르드</span>${r.act===2?`<span class="tb-chip">2장 · <b>니다벨리르</b></span>${t2Chip()}${r.hostile?'<span class="tb-chip" style="color:#ef9a8c">적대</span>':''}`:`<span class="tb-chip tb-ch"><b>1장 · 미드가르드</b></span><span class="tb-chip"><span class="tb-ticks" aria-hidden="true">${Array.from({length:ROWS},(_,i)=>`<i class="${i+1<r.floor?'on':i+1===r.floor?'now':''}${i+1===BOSS_ROW?' boss':''}"></i>`).join('')}</span><b>${r.floor}</b> / ${ROWS}막</span>`}</div>
   <div class="tb-r">${S.screen==='combat'?'':`<span class="tb-chip">체력 <b>${Math.max(0,r.hp)}</b>/${r.maxHp}</span>`}<span class="tb-chip"><b>${money(r.gold)}</b></span>
   <span class="tb-chip">Lv <b>${r.lvl}</b><i class="xp" title="경험치 ${r.exp} / ${need}"><i style="width:${pct}%"></i></i></span>
   ${['over','victory'].includes(S.screen)?'':'<button class="plate-btn" id="menuBtn" aria-label="메뉴">메뉴</button>'}</div>${S.screen==='combat'&&S.C?`<span class="tb-mid">${S.C.turn||1}턴</span>`:''}`;
  {const fight=S.screen==='combat',dl=dockEl('dockL'),dr=dockEl('dockR'),show=!['over','victory'].includes(S.screen);
    dl.className=dr.className=fight?'dock fight':'dock';dl.hidden=false;
    dl.innerHTML=`<button class="plate-btn big" id="deckBtn">${fight?HIC.deck:''}덱 ${r.deck.length}</button>${S.screen==='map'||fight?`<button class="plate-btn big" id="prepBtn">${fight?HIC.store:''}보관함 ${(r.store||[]).length}</button>`:''}${jmOn()?`<button class="plate-btn big${jmS().noteNew?' jm-new':''}" id="noteBtn">노트</button><button class="plate-btn big${mailS().nw?' jm-new':''}" id="mailBtn">우편함${mailS().nw?' '+mailS().nw:''}</button>`:''}`;
    dr.hidden=!show;dr.innerHTML=`${r.traits&&r.traits.length?`<button class="plate-btn" id="trBtn">특성 ${r.traits.length}</button>`:''}${show?`<button class="plate-btn auto${SET.auto?' on':''}" id="autoBtn" title="자동 전투 — 오른쪽 카드부터 쓸 수 있는 카드를 전부 쓰고 턴을 끝낸다" aria-pressed="${!!SET.auto}">AUTO${SET.auto?' · 켬':''}</button>`:''}`}
  $('#deckBtn').onclick=()=>openList('덱',[...r.deck].sort(deckSort));if($('#menuBtn'))$('#menuBtn').onclick=openGameMenu;if($('#autoBtn'))$('#autoBtn').onclick=autoToggle;if($('#prepBtn'))$('#prepBtn').onclick=openPrep;if($('#noteBtn'))$('#noteBtn').onclick=openNote;if($('#mailBtn'))$('#mailBtn').onclick=openMail;
  if($('#trBtn'))$('#trBtn').onclick=()=>{const m=$('#modal');m.hidden=false;
    m.innerHTML=`<div class="panel" style="width:min(720px,100%)"><div class="maphead"><div class="ptitle">주인공 특성</div><button class="btn-ghost" id="mClose">닫기</button></div>
      <div class="plist">${r.traits.map(k=>`<div><b>${PTRAIT[k].n}</b>${PTRAIT[k].t}</div>`).join('')}</div></div>`;$('#mClose').onclick=closeModal};
}
/* 정비 시간 — 노드가 끝나고 지도 화면에서 카드 보관함과 덱을 오가며 편성, 덱 최소 5장 */
const PREP_MIN=5;
/* 전투 중에도 정비를 열어 카드를 빼고 넣을 수 있음 — 바꾸면 이번 턴을 소모함 */
function prepSync(c,out){const C=S.C;if(!C||C.over)return;if(out){for(const p of[C.draw,C.disc,C.hand,C.exh]){const i=(p||[]).findIndex(x=>x.uid===c.uid);if(i>=0)p.splice(i,1)}}else C.draw.push(c)}/* V2.42.95.31 전투 중 보관함에서 넣은 카드는 버린 카드 더미가 아니라 뽑을 카드 맨 위 — 다음 턴에 바로 패로 */
/* 카드를 옮겨 다시 그려도 스크롤 위치 유지 — 보관함→덱은 덱이 늘어난 만큼 보관함 제목 기준으로 맞춤 */
const prepView=()=>{const a=$('#prepScroll'),d=$('#prepDeck');return a?{top:a.scrollTop,dt:d?d.scrollTop:0}:null};
/* 장비 보관함 — 왼쪽 사람 그림과 6칸, 오른쪽 빽빽한 칸. 전투 중에는 확인만, 소유 효과는 발동 중(황금빛) */
const prepTabs=(r,on)=>`<div class="gb-tabs"><button class="gb-tab${on==='card'?' on':''}" data-ptab="card">카드 보관함 ${(r.store||[]).length}</button><button class="gb-tab${on==='gear'?' on':''}" data-ptab="gear">장비 보관함 ${(r.bag||[]).length+(r.equip||[]).length+wornGear(r).length+(r.wbag||[]).length}</button>${isMate(r.pal)?`<button class="gb-tab${on==='pal'?' on':''}" data-ptab="pal">${MATE[r.pal.k].n}</button>`:''}</div>`;
const GB_FIG='<svg viewBox="0 0 150 430"><circle cx="75" cy="38" r="36"/><rect x="26" y="84" width="98" height="166" rx="26"/><rect x="0" y="92" width="24" height="154" rx="12"/><rect x="126" y="92" width="24" height="154" rx="12"/><rect x="34" y="230" width="38" height="196" rx="14"/><rect x="78" y="230" width="38" height="196" rx="14"/></svg>';
function openGearBag(){bagTalk();const r=ensureGear(S.run),m=$('#modal'),fight=S.screen==='combat'&&S.C&&!S.C.over;m.hidden=false;S.prepTab='gear';S.gearF=S.gearF||'all';
  const pal=isMate(r.pal)?r.pal:null;
  const sel=S.gearSel,slot=(s,x)=>{const k=r.gear[s][0];return`<button class="gb-slot${k?' on':''}${sel&&sel.s===s?' sel':''}" data-gs="${s}" style="${x}"${k&&!fight?` data-duid="s:${s}" data-dsrc="wear" data-dname="${GEAR[k].n}"`:''}><i>${GSLOT[s].n}</i><em>${k?GEAR[k].n:'비어 있음'}</em></button>`};
  const F=S.gearF,bag=r.bag.map((k,i)=>({k,i})).filter(x=>GEAR[x.k]&&(F==='all'||(F==='wp'?['rh','lh'].includes(GEAR[x.k].s):F==='ar'?!['rh','lh'].includes(GEAR[x.k].s):false))),own=(F==='all'||F==='own')?(r.equip||[]).filter(k=>EQUIP[k]):[];
  const cells=bag.map(x=>`<button class="gb-c${sel&&sel.i===x.i?' sel':''}" data-gi="${x.i}"${fight?'':` data-duid="b:${x.i}" data-dsrc="bag" data-dname="${GEAR[x.k].n}"`}><b>${GSLOT[GEAR[x.k].s].n}</b><span>${GEAR[x.k].n}</span></button>`).join('')+own.map(k=>`<button class="gb-c own${fight?' live':''}${sel&&sel.o===k?' sel':''}" data-go="${k}"><b>${fight?'발동 중':'소유'}</b><span>${EQUIP[k].n}</span></button>`).join('')+(F==='all'||F==='wp'?wbagOf(r).map((k,i)=>WEAPON[k]?`<button class="gb-c gwp${sel&&sel.w===i?' sel':''}" data-gw="${i}"><b>무기 · ${GRADE[WEAPON[k].g]||''}</b><span>${WEAPON[k].n}</span></button>`:'').join(''):'')+(r.keep||[]).filter(k=>KEEP_ITEM[k]).map(k=>`<button class="gb-c keep${sel&&sel.k===k?' sel':''}" data-gk="${k}"><b>귀속</b><span>${KEEP_ITEM[k].n}</span></button>`).join('')+'<div class="gb-c e"></div>'.repeat(Math.max(0,32-bag.length-own.length-wbagOf(r).length-(r.keep||[]).filter(k=>KEEP_ITEM[k]).length));
  let tip='';if(sel&&(sel.w!=null||sel.cw||sel.k)){const k=sel.k?null:sel.cw?r.weapon:wbagOf(r)[sel.w],e=sel.k?KEEP_ITEM[sel.k]:WEAPON[k];if(e)tip=`<div class="gb-tip"><h4>${e.n}</h4><p>${e.t}</p>${sel.k?'<small>귀속 · 버릴 수 없음</small>':sel.cw?'<small>장착 중인 무기</small>':fight?'<small>전투 중에는 확인만 할 수 있다</small>':r.train?'<small>훈련장에서는 바꿀 수 없다</small>':`<button class="plate-btn" id="gbWear">장착 · 쓰던 무기는 보관함으로</button>`}</div>`}else if(sel){const k=sel.s?r.gear[sel.s][0]:sel.o||r.bag[sel.i],e=sel.o?EQUIP[k]:GEAR[k];if(e)tip=`<div class="gb-tip"><h4>${e.n}</h4><p>${e.t}</p>${sel.o?`<small>소유 효과 · 착용하지 않아도 효과가 남</small>`:fight?'<small>전투 중에는 확인만 할 수 있다</small>':`<button class="plate-btn" id="gbAct">${sel.s?'벗기':'착용'}</button>`}</div>`}
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead">${prepTabs(r,'gear')}<button class="btn-ghost" id="mClose">닫기</button></div>
   <div class="gb-m"><div class="gb-fig" data-dz="wear">${GB_FIG}${slot('head','left:3%;top:4%')}${slot('body','left:3%;top:36%')}${slot('leg','left:3%;top:68%')}${slot('rh','right:3%;top:4%')}${slot('lh','right:3%;top:36%')}${slot('foot','right:3%;top:68%')}<button class="gb-wslot" id="gbWcur"><i>무기</i>${WEAPON[r.weapon]?WEAPON[r.weapon].n:'없음'}</button></div>
   <div class="gb-r"><div class="gb-fl">${[['all','전체'],['wp','무기'],['ar','방어구']].map(([k,n])=>`<button class="${F===k?'on':''}" data-gf="${k}">${n}</button>`).join('')}</div><div class="gb-g" data-dz="bag">${cells}${(r.keep||[]).includes('nred')?'<button class="gb-c keep" id="gbRed"><b>귀속</b><span>노르드교의 붉은 천</span></button>':''}</div>${tip}
   ${pal?`<div class="ap-h" style="margin-top:12px">${MATE[pal.k].n}의 장비<span class="dzhint">${fight?'전투 중에는 확인만 할 수 있다':'끌어다 놓으면 건네준다'}</span></div><div class="gb-g" data-dz="palgear" style="min-height:64px">${(pal.gear||[]).map((k,i)=>GEAR[k]?`<button class="gb-c"${fight?'':` data-duid="p:${i}" data-dsrc="palgear" data-dname="${GEAR[k].n}"`}><b>${MATE[pal.k].n}</b><span>${GEAR[k].n}</span></button>`:'').join('')||'<div class="hint">비어 있음</div>'}</div>`:''}</div></div></div>`;if($('#gbRed'))$('#gbRed').onclick=e=>{const b=e.currentTarget;b.classList.toggle('open');b.innerHTML=b.classList.contains('open')?'<b>귀속 · 버릴 수 없음</b><span>노르드교의 붉은 천</span><em>동료를 아낀 자의 최후</em>':'<b>귀속</b><span>노르드교의 붉은 천</span>'};
  bindPrepTabs(m);$('#mClose').onclick=()=>{S.gearSel=null;prepClose(fight)};
  m.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{S.gearF=b.dataset.gf;S.gearSel=null;openGearBag()});
  m.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{S.gearSel=r.gear[b.dataset.gs][0]?{s:b.dataset.gs}:null;openGearBag()});
  m.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>{S.gearSel={i:+b.dataset.gi};openGearBag()});
  m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.gearSel={o:b.dataset.go};openGearBag()});
  m.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>{S.gearSel={w:+b.dataset.gw};openGearBag()});m.querySelectorAll('[data-gk]').forEach(b=>b.onclick=()=>{S.gearSel={k:b.dataset.gk};openGearBag()});if($('#gbWcur'))$('#gbWcur').onclick=()=>{S.gearSel={cw:1};openGearBag()};if($('#gbWear'))$('#gbWear').onclick=()=>{const i=S.gearSel.w;S.gearSel=null;wpnEquip(i);renderTop();openGearBag()};
  if(!fight)bindDrag(m,(from,to,id)=>{const v=id.split(':')[1];
    const GL=s=>{if(jmGearLocked(s)){toast('장비','이 장비는 바꿀 수 없다');return true}return false};
    if(from==='bag'&&to==='wear'){const i=+v,k=r.bag[i];if(!k)return;if(GL(GEAR[k].s))return;r.bag.splice(i,1);const old=wearAt(r,k,GEAR[k].s,0);if(old)r.bag.push(old)}
    else if(from==='wear'&&to==='bag'){if(GL(v))return;const old=takeOff(r,v,0);if(old)r.bag.push(old)}
    else if(from==='bag'&&to==='palgear'&&pal){const i=+v,k=r.bag[i];if(!k)return;r.bag.splice(i,1);pal.gear.push(k);pal.first=pal.first||k;toast(MATE[pal.k].n,`「${GEAR[k].n}」 건넴`);palEv('give')}
    else if(from==='wear'&&to==='palgear'&&pal){if(GL(v))return;const old=takeOff(r,v,0);if(!old)return;pal.gear.push(old);pal.first=pal.first||old;toast(MATE[pal.k].n,`「${GEAR[old].n}」 건넴`);palEv('give')}
    else if(from==='palgear'&&(to==='bag'||to==='wear')&&pal){const i=+v,k=pal.gear[i];if(!k)return;if(to==='wear'&&GL(GEAR[k].s))return;pal.gear.splice(i,1);if(to==='wear'){const old=wearAt(r,k,GEAR[k].s,0);if(old)r.bag.push(old)}else r.bag.push(k)}
    else return;S.gearSel=null;save();renderTop();openGearBag()});
  if($('#gbAct'))$('#gbAct').onclick=()=>{if(jmGearLocked(sel.s||GEAR[r.bag[sel.i]].s))return toast('장비','이 장비는 바꿀 수 없다');if(sel.s){const old=takeOff(r,sel.s,0);if(old)r.bag.push(old)}else{const k=r.bag[sel.i],s=GEAR[k].s;r.bag.splice(sel.i,1);const old=wearAt(r,k,s,0);if(old)r.bag.push(old)}S.gearSel=null;save();renderTop();openGearBag()};
}
function bindPrepTabs(m){m.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{S.gearSel=null;S.prepTab=b.dataset.ptab;openPrep()})}
function prepClose(fight){closeModal();renderTop();if(fight){if(S.C.prepEdit){S.C.prepEdit=false;clog('전투 중 정비 — 이번 턴을 소모했다','h');renderCombat();endTurn()}else renderCombat()}}
/* 카드 보관함: 공격 · 방어 · 유틸로 나누고 그 안에서 희귀도로 나눔, 같은 카드는 패처럼 ×N으로 겹침 */
/* 보관함 끌어서 편성 (V37.26) — 마우스는 바로, 손가락은 잠깐 누른 뒤 끌기 */
function bindDrag(root,onDrop){root.querySelectorAll('[data-duid]').forEach(el=>{el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{if(e.button>0)return;const btn=e.target.closest('button');if(btn&&btn!==el&&el.contains(btn))return;
    const touch=e.pointerType!=='mouse',sx=e.clientX,sy=e.clientY;let g=null,over=null,armed=!touch,dead=false,ly=sy,scT=0;
    /* 끄는 중 위아래 끝에 가면 저절로 스크롤 — 포인터가 올라간 칸 */
    let lx=0;const auto=()=>{if(!g)return;const scr=[...root.querySelectorAll('.prep-scr')].find(x=>{const q=x.getBoundingClientRect();return lx>=q.left&&lx<=q.right});if(!scr)return;const rr=scr.getBoundingClientRect();if(ly>rr.bottom-70)scr.scrollTop+=16;else if(ly<rr.top+70)scr.scrollTop-=16};
    const holdT=touch?setTimeout(()=>{if(!dead){armed=true;el.classList.add('darm')}},220):0;
    const tm=ev=>{if(g&&ev.cancelable)ev.preventDefault()};el.addEventListener('touchmove',tm,{passive:false});
    const mv=ev=>{if(dead)return;const d=Math.hypot(ev.clientX-sx,ev.clientY-sy);
      if(!g){if(!armed){if(d>8){dead=true;clearTimeout(holdT)}return}if(d<10)return;g=document.createElement('div');g.className='dghost';g.textContent=el.dataset.dname||'';document.body.appendChild(g);el.classList.add('dsrc');el.classList.remove('darm');scT=setInterval(auto,30)}
      ly=ev.clientY;lx=ev.clientX;
      if(ev.cancelable)ev.preventDefault();g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';const tg=document.elementFromPoint(ev.clientX,ev.clientY),z=tg&&tg.closest('[data-dz]');if(over&&over!==z)over.classList.remove('dzon');over=z&&root.contains(z)?z:null;if(over)over.classList.add('dzon')};
    const up=()=>{clearTimeout(holdT);clearInterval(scT);el.classList.remove('darm');removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);el.removeEventListener('touchmove',tm);if(!g)return;g.remove();el.classList.remove('dsrc');if(over)over.classList.remove('dzon');
      const sw=e2=>{e2.stopPropagation();e2.preventDefault()};el.addEventListener('click',sw,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',sw,{capture:true}),80);
      if(over&&over.dataset.dz!==el.dataset.dsrc)onDrop(el.dataset.dsrc,over.dataset.dz,el.dataset.duid)};
    addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)})})}
const cardCat=id=>{const t=CARDS[id].type;return t==='atk'?'공격':t==='def'?'방어':'지원'};
const CF_LIST=['전체','공격','방어','지원'];
const cfBar=cur=>`<div class="cfilt" role="group" aria-label="분류">${CF_LIST.map(k=>`<button class="cfb${k===cur?' on':''}" data-cf="${k}" aria-pressed="${k===cur}">${k}</button>`).join('')}</div>`;
const cfPass=(c,f)=>!f||f==='전체'||cardCat(c.id)===f;
/* V2.42.96.31 카드 보관함 — 덱은 오른쪽 칸에 간략하게 */
const dkTxt=id=>String(CARDS[id].text||'').split('\n').join(' · ');
const dkGroups=list=>[...list.reduce((m,c)=>{const q=c.id+'|'+(c.mods||[]).join(',');if(!m.has(q))m.set(q,[]);m.get(q).push(c);return m},new Map()).values()];
const dkRow=(x,lock)=>{const c=x[0],C=CARDS[c.id];return`<div class="dkrow g-${cardGrade(c.id)||'unique'}" data-duid="${c.uid}" data-dsrc="deck" data-dname="${C.name}"><span class="dk-c">${C.cost??''}</span><span class="dk-n"><b>${C.name}${(c.mods||[]).length?' +':''}</b><i>${dkTxt(c.id)}</i></span>${x.length>1?`<span class="dk-k">×${x.length}</span>`:''}<button class="plate-btn" data-out="${c.uid}" ${lock?'disabled':''}>빼기</button></div>`};
function storeHTML(list){
  const cat=c=>cardCat(c.id),gr=c=>cardGrade(c.id)||'unique',RK=['common','adv','rare','hero','legend','myth','unique'],GN={common:'일반',adv:'고급',rare:'희귀',hero:'영웅',legend:'전설',myth:'신화',unique:'고유'};
  return['공격','방어','지원'].map(k=>{const a=list.filter(c=>cat(c)===k);if(!a.length)return'';
    return`<div class="prep-c">${k} ${a.length}장</div>`+RK.map(g=>{const b=a.filter(c=>gr(c)===g);if(!b.length)return'';const m=new Map();for(const c of b){const q=c.id+'|'+(c.mods||[]).join(',');if(!m.has(q))m.set(q,[]);m.get(q).push(c)}
      return`<div class="prep-g">${GN[g]}</div><div class="cardgrid" style="overflow:visible;height:auto;max-height:none">${[...m.values()].map(x=>{const ok=wpnOk(x[0].id);return`<div class="cardpick${x.length>1?' st-stack':''}${ok?'':' off'}" data-duid="${x[0].uid}" data-dsrc="store" data-dname="${CARDS[x[0].id].name}">${x.length>1?`<span class="st-n">×${x.length}</span>`:''}${staticCard(x[0].id,false,x[0])}${CARDS[x[0].id].ranged?'<span class="rtag">원거리 · 동료에게</span>':''}<button class="plate-btn" data-in="${x[0].uid}" ${ok?'':'disabled'}>덱으로</button></div>`}).join('')}</div>`}).join('')}).join('')}
function openPrep(v,anchor){if(!S.prepOpenT||Date.now()-S.prepOpenT>1500)bagTalk();S.prepOpenT=Date.now();if(S.prepTab==='pal'&&S.run.pal)return openPalTab();const r=S.run,m=$('#modal'),fight=S.screen==='combat'&&S.C&&!S.C.over;if(fight&&(S.busy||S.C.phase!=='player'||S.C.select))return;r.store=r.store||[];if(fight&&S.tb)return;m.hidden=false;
  if(S.prepTab==='gear')return openGearBag();
  const row=(c,act,lb,off)=>`<div class="cardpick">${staticCard(c.id,false,c)}<button class="plate-btn" data-${act}="${c.uid}" ${off?'disabled':''}>${lb}</button></div>`;
  const PF=S.prepF||'전체',dk=[...r.deck].filter(c=>cfPass(c,PF)).sort(deckSort),st=[...r.store].filter(c=>cfPass(c,PF)).sort(deckSort),palC=isMate(r.pal)?r.pal:null;
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div>${prepTabs(r,'card')}<div class="psub">${fight?'전투 중 정비 · 카드를 바꾸면 이번 턴이 끝난다':'정비 시간'} · 덱 ${r.deck.length}장 · 덱은 최소 ${PREP_MIN}장</div></div>${cfBar(PF)}<button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="prep-cols"><div id="prepScroll" class="prep-scr prep-l" data-dz="store"><div class="ap-h" id="prepStoreH">카드 보관함<span class="dzhint">끌어서 오른쪽 덱에 놓으면 편성</span></div>${storeHTML(st)||'<div class="hint">비어 있음</div>'}</div>
    <div id="prepDeck" class="prep-scr prep-r" data-dz="deck"><div class="dk-zone"><div class="ap-h">덱 ${r.deck.length}장<span class="dzhint">여기에 놓으면 덱으로</span></div><div class="dk-list">${dkGroups(dk).map(x=>dkRow(x,r.deck.length<=PREP_MIN)).join('')||'<div class="hint">비어 있음</div>'}</div></div>
    ${palC?`<div data-dz="pal" class="dk-zone dk-pal"><div class="ap-h">${MATE[palC.k].n}에게 준 카드 ${palC.cards.length}장<span class="dzhint">끌어다 놓으면 건네준다</span></div><div class="dk-list">${palC.cards.map(c=>`<div class="dkrow g-${cardGrade(c.id)||'unique'}" data-duid="${c.uid}" data-dsrc="pal" data-dname="${CARDS[c.id].name}"><span class="dk-c">${CARDS[c.id].cost??''}</span><span class="dk-n"><b>${CARDS[c.id].name}</b><i>${dkTxt(c.id)}</i></span><button class="plate-btn" data-pback2="${c.uid}">돌려받기</button></div>`).join('')||'<div class="hint">아직 없음 · 공격 카드를 주면 함께 공격한다</div>'}</div></div>`:''}</div></div></div>`;
  bindStatic(m);bindPrepTabs(m);$('#mClose').onclick=()=>prepClose(fight);
  m.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{S.prepF=b.dataset.cf;openPrep()});
  m.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{const view=prepView(),c0=r.deck.find(x=>x.uid===+b.dataset.out),c=jmDeckPick(c0);if(c0&&!c)return toast('덱','이 카드는 덱에서 뺄 수 없다');if(!c||r.deck.length<=PREP_MIN)return;r.deck.splice(r.deck.indexOf(c),1);r.store.push(c);if(fight){prepSync(c,true);S.C.prepEdit=true}tutEvent('prepOut');save();openPrep(view)});
  m.querySelectorAll('[data-in]').forEach(b=>b.onclick=()=>{const view=prepView(),c=r.store.find(x=>x.uid===+b.dataset.in);if(!c||!wpnOk(c.id))return;r.store.splice(r.store.indexOf(c),1);r.deck.push(c);if(fight){prepSync(c,false);S.C.prepEdit=true}tutEvent('prepIn');toast('덱',fight?`「${CARDS[c.id].name}」 뽑을 카드 맨 위로 · 다음 턴에 패로`:`「${CARDS[c.id].name}」 덱으로 · 덱 ${r.deck.length}장`);save();openPrep(view,true)});
  m.querySelectorAll('[data-pback2]').forEach(b=>b.onclick=()=>{const view=prepView(),c=palC.cards.find(x=>x.uid===+b.dataset.pback2);if(!c)return;palC.cards.splice(palC.cards.indexOf(c),1);r.store.push(c);save();openPrep(view)});
  bindDrag(m,(from,to,uid)=>{uid=+uid;const view=prepView(),L={deck:r.deck,store:r.store,pal:palC?palC.cards:null},a=L[from],b=L[to];if(!a||!b)return;let c=a.find(x=>x.uid===uid);if(!c)return;if(from==='deck'){c=jmDeckPick(c);if(!c)return toast('덱','이 카드는 덱에서 뺄 수 없다')}
    if(from==='deck'&&r.deck.length<=PREP_MIN){toast('덱',`덱은 최소 ${PREP_MIN}장이어야 한다`);return}
    if(to==='deck'&&!wpnOk(c.id))return;
    a.splice(a.indexOf(c),1);b.push(c);if(fight&&(from==='deck'||to==='deck')){prepSync(c,from==='deck');S.C.prepEdit=true}
    if(from==='deck'&&to==='store')tutEvent('prepOut');if(from==='store'&&to==='deck')tutEvent('prepIn');
    if(to==='pal'){const pk=S.run.pal.k;S.palLine=MATE_GIVE[pk]||'';palEv('give');toast(MATE[pk]?MATE[pk].n:'동료',`「${CARDS[c.id].name}」 건넴`)}
    save();openPrep(view,to==='deck')});
  if(v&&typeof v.top==='number'){const a=$('#prepScroll'),d=$('#prepDeck');if(a)a.scrollTop=v.top;if(d)d.scrollTop=v.dt}}
function showCombatUI(){$('#cui').hidden=false;$('#enemy').hidden=false;$('#enemy').className='';positionScene()}
function hideCombatUI(){try{ultReset()}catch(e){}{const b=document.getElementById('trFxBtn');if(b)b.remove()}{const b=document.getElementById('trBotBtn');if(b)b.remove()}stSheet(null);palRender(false);for(const k of['#dockL','#dockR']){const e=$(k);if(e){e.style.top='';e.style.bottom=''}}if(S.screen!=='title')endTitleScene();{document.querySelectorAll('.knfig').forEach(k=>k.hidden=true)}$('#foebar').hidden=true;{const bx=$('#foefigs');if(bx){bx.hidden=true;bx.innerHTML=''}const o=L[S.orient];if(o.ex0!=null){o.ex=o.ex0;o.ew=o.ew0;o.eh=o.eh0}}const df=$('#dfocus');if(df)df.hidden=true;$('#tut').hidden=true;stage.removeAttribute('data-tut');$('#cui').hidden=true;$('#enemy').hidden=true;$('#hand').innerHTML='';handEls.clear();hideSpeech();$('#prompt').hidden=true}
const EFEET0={land:L.land.efeet,port:L.port.efeet};
function positionScene(){
  const o=L[S.orient],en=$('#enemy');
  /* 적은 그림의 바닥선에 발을 딛음 */
  const gnd=S.screen==='combat'&&S.bg==='view'?sceneGround():null;
  o.efeet=(gnd?clamp(gnd,S.orient==='land'?560:560,S.orient==='land'?700:800):EFEET0[S.orient])-(S.orient==='port'?(UIZ-1)*180-(L.port.H-1600)*.3:0);
  if(S.orient==='port'){const ex=L.port.H-1600;o.eh=440+ex*.4;o.ew=Math.round(330*o.eh/440)}
  en.style.width=o.ew+'px';en.style.height=o.eh+'px';en.style.left=(o.ex-o.ew/2)+'px';en.style.top=(o.efeet-o.eh)+'px';
  const sp=$('#speech');
  if(S.orient==='land'){sp.style.left=(o.ex+o.ew/2+10)+'px';sp.style.top=Math.max(230,o.efeet-o.eh+60)+'px';sp.style.right='';sp.style.bottom=''}
  else{sp.style.left='24px';sp.style.top='250px';}
}
const ICON={
  atk:'<svg viewBox="0 0 24 24"><path d="M4 20 15 9M14 4l6 6-3 1-4-4zM3 17l4 4" stroke="#f0b8ae" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  def:'<svg viewBox="0 0 24 24"><path d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" fill="#a6bfd1"/></svg>',
  debuff:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="#b9a7d6" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#b9a7d6"/></svg>',
  curse:'<svg viewBox="0 0 24 24"><path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#7d6a98"/></svg>',
  mercy:'<svg viewBox="0 0 24 24"><path d="M12 2c3 5 6 7 6 12a6 6 0 0 1-12 0c0-5 3-7 6-12z" fill="#fff"/></svg>',
};
/* V32.20.2.6 은빛 기사 그림 — 보스 옆에 서서 보스 대신 피해를 받음 */
function renderKnight(){[0,1].forEach(i=>{const kf=$('#knightFig'+(i?'2':''));if(kf){kf.hidden=true;kf.className='knfig'}});return;const C=S.C,E=C&&C.E;[0,1].forEach(i=>{const kf=$('#knightFig'+(i?'2':''));if(!kf)return;
  const k=E&&E.boss&&S.screen==='combat'&&!C.over&&E.kns?E.kns[i]:null;if(!k){kf.hidden=true;kf.className='knfig';return}
  const o=L[S.orient],w=o.ew*.62,h=o.eh*.72,land=S.orient==='land',off=o.ew*(land?.78:.62);kf.style.width=w+'px';kf.style.height=h+'px';kf.style.left=(o.ex+(i?off:-off)-w/2)+'px';kf.style.top=(o.efeet+16-h)+'px';
  const art=kf.querySelector('.kn-art');if(!art.dataset.k){art.dataset.k=1;art.innerHTML=ENEMY_SVG.inquisitor||''}
  kf.querySelector('.kn-bar i').style.width=clamp(k.hp/k.max*100,0,100)+'%';kf.querySelector('.kn-bar em').textContent=`${k.hp} / ${k.max}`;kf.querySelector('.kn-st').textContent=k.hp>0&&k.stun>=C.turn?'다음 턴 행동 불가':'';
  if(kf.hidden){kf.hidden=false;kf.className='knfig in'}kf.classList.toggle('dead',k.hp<=0)})}
function knightHitAnim(i){const a=$(`#knightFig${i?'2':''} .kn-art`);if(!a||REDUCED)return;a.classList.remove('hit');void a.offsetWidth;a.classList.add('hit')}
function renderEnemy(){
  const C=S.C,E=C.E;renderKnight();
  const art=$('#eart');
  if(art.dataset.k!==E.key){art.dataset.k=E.key;art.classList.toggle('still',false);art.innerHTML=false?`<div class="bwrap"><img class="bbody" alt="${E.name}" src="${BISHOP_BODY}"><img class="bface" alt="" src="${BISHOP_FACE.neutral}" data-f="neutral"></div>`:ENEMY_IMG[E.key]?imgArt(E.key,E.name):(ENEMY_SVG[ENEMY[E.key].art]||a2SVG(ENEMY[E.key].art))}
  bishopFace();
  $('#intent').innerHTML='';
  const chips=foeChipsOf(E);
  const pct=clamp(E.hp/E.maxHp*100,0,100);
  const ep=$('#eplate');ep.innerHTML=`<div class="ename">${E.name}${E.sub?`<small>${E.sub}</small>`:''}<small>Lv ${E.lv}</small></div>
    <div class="ebar${pct<=25?' low':''}"><i style="width:${pct}%"></i>${costIn(E)}<span>${Math.max(0,E.hp)} / ${E.maxHp}</span>${E.block?`<b class="blk">${E.block}</b>`:''}</div><div id="echips" class="chips uchips">${chips.join('')}</div>`;
  requestAnimationFrame(()=>{const en=$('#enemy');if(en)en.style.setProperty('--ph',(ep.offsetHeight+14)+'px')});
  renderFoeBar();
}
function renderPlayer(){
  const C=S.C,r=S.run;
  const chips=[];
  if(C.evaB)chips.push(stChip('eva',`+${C.evaB}`,`회피 +${C.evaB}`));
  if(C.pWeak)chips.push(kwChip('frail',C.pWeak,`허약 ${C.pWeak}`));
  if(C.pWkF)chips.push(kwChip('weak',C.pWkF,`약화 ${C.pWkF} · 위력 -${C.pWkF}`));
  if(C.pStr)chips.push(kwChip('str',C.pStr,`힘 ${C.pStr} · 위력 +${C.pStr}`));
  if(C.freshN)chips.push(stChip('fresh',C.freshN,`${PTRAIT.fresh.n} ${C.freshN} · 위력 +${C.freshN*2}`));
  if(C.sameN)chips.push(stChip('same',C.sameN,`${PTRAIT.same.n} ${C.sameN} · 위력 +${C.sameN*2}`));
  if(C.noHurtN)chips.push(stChip('noHurt',C.noHurtN,`${PTRAIT.noHurt.n} ${C.noHurtN} · 위력 +${C.noHurtN*2}`));
  if(C.focusT===C.turn&&C.focusP)chips.push(stChip('focus',`+${C.focusP}`,`${PTRAIT.focus.n} · 위력 +${C.focusP}`));
  if(C.stopArm)chips.push(stChip('stopHere','+20',`${PTRAIT.stopHere.n} · 이번 턴 첫 공격 카드 위력 +20`));
  if(C.gapArm)chips.push(stChip('gapSpot','+15',`${PTRAIT.gapSpot.n} · 다음 공격 카드 명중률 +15%p`));
  if(C.learnArm)chips.push(stChip('learned','+50%',`${PTRAIT.learned.n} · 다음 방어 카드 방어도 +50%`));
  if(C.bashPend)chips.push(stChip('bash',`+${C.bashPend}`,`${PTRAIT.bash.n} · 첫 공격 위력 +${C.bashPend}`));
  if(leechOn())chips.push(stChip('leech','',PTRAIT.leech.n,'bad'));
  if(C.parryN)chips.push(stChip('parry',C.parryN,`흘려 베기 · 반격 ${C.parryN}`));
  if(r.ults&&r.ults.includes('u_purge')&&C.pPurge)chips.push(stChip('purge',`${Math.min(3,C.pPurge)}/3`,`처단 ${Math.min(3,C.pPurge)}/3`,'brass'));
  if(C.mk&&C.mk.lv)chips.push(kwMark('me',C.mk.lv,`표식${ROMAN[C.mk.lv]} · 받는 데미지 +${C.mk.lv*10}%${C.mk.lock>=C.turn?' · 유지':''}`));
  if(expoOn())chips.push(kwChip('expose','','약점 노출'));
  if(fracOn())chips.push(kwChip('fracture',C.fracEnd-C.turn+(C.turn>C.fracS?1:0),`골절 · 턴 시작 불씨 -1 (${C.fracEnd-C.turn+(C.turn>C.fracS?1:0)}턴)`));
  if(S.run.flags&&S.run.flags.heresy&&(S.run.act||1)===1)chips.push(stChip('heresy','','이단 표식','bad'));
  if(C.pVuln)chips.push(kwChip('vuln',C.pVuln,`취약 ${C.pVuln}`));
  if(C.pEl)chips.push(kwChip('shock',C.pEl,`전격 ${C.pEl}`));
  if(C.pBurn)chips.push(kwChip('burn',C.pBurn,`소각 ${C.pBurn}`));
  if(C.temper)chips.push(stChip('temper',C.temper*25,`단련 +${C.temper*25}`,'steel'));
  if(C.recoil)chips.push(stChip('recoil',C.recoil,`반동 ${C.recoil}`));
  if(C.hold)chips.push(stChip('hold','','버팀'));
  if(C.ashBonus)chips.push(stChip('ash',`+${C.ashBonus}`,`재의 흔적 · 다음 카드 +${C.ashBonus}`));
  if(C.nextEnergy)chips.push(stChip('nextE',`+${C.nextEnergy}`,`다음 턴 불씨 +${C.nextEnergy}`));if(C.nextDraw)chips.push(stChip('nextD',`+${C.nextDraw}`,`다음 턴 드로우 +${C.nextDraw}`));if(C.lockDisc&&C.lockDisc.length){const t=Math.min(...C.lockDisc.map(x=>x.t))-C.turn;chips.push(stChip('fuse',t,`합성 재료 ${t}턴 뒤 복귀`,'steel'))}
  if(C.pas){if(C.pas.storm!=null)chips.push(stChip('storm','',`몰아치는 격류${pasOn('storm')?'':' · 다음 턴부터'}`,'#9fdcff',!pasOn('storm')));if(C.pas.legend)chips.push(stChip('legend',legendLv(),`전설 ${legendLv()}단계${pasOn('legend')?` · ${C.pas.legend.dmg}/${Math.min(2000,(legendLv()+1)*1000)}`:' · 다음 턴부터'}`,'brass',!pasOn('legend')));if(C.pas.trance!=null)chips.push(stChip('trance','',`무아지경${pasOn('trance')?'':' · 다음 턴부터'}`,'#cfe0f0',!pasOn('trance')));for(const[k,n,col]of[['zone','권역','#f1e2c4'],['ilgyeok','일격필살','#ffd27a'],['fixate','필살의 집념','#f6efe2'],['sea','해수면','#9fdcff'],['rot','회전률','#e8d6b0'],['chainF','연쇄골절','#d9c3a5'],['inertia','관성의 법칙','#cfd8e2'],['heavy','천근','#b9a48a']])if(C.pas[k]!=null)chips.push(stChip(k,'',`${n}${pasOn(k)?'':' · 다음 턴부터'}`,col,!pasOn(k)));if(C.rot)chips.push(stChip('rot',C.rot,`회전 ${C.rot} · 공격 +${C.rot*10}% · 회피 -${C.rot*5}`,'#e8d6b0'))}
  if(noBlk())chips.push(stChip('noBlk',C.noBlkT-C.turn+1,`방어도 획득 불가 ${C.noBlkT-C.turn+1}턴`,'bad'));
  if(C.discount)chips.push(stChip('discount','','파편 장식 · 다음 카드 -1'));
  if(C.blockDebt)chips.push(stChip('blockDebt',`-${C.blockDebt}`,`방어도 감소 -${C.blockDebt}`,'bad'));
  if(C.pSteam)chips.push(kwChip('steam',C.pSteam,`증기 ${C.pSteam}`));if(C.heat)chips.push(kwChip('heat',C.heat,`열기 ${C.heat} · 데미지 +200% · 턴 종료 때 증기 10 이상이어야 유지`));if(C.forge)chips.push(`<span class="chip brass">단조 활성화 · 공방 카드가 아닌 카드 +25% · 공격레벨 +5</span>`);
  if(C.pViewT>=C.turn)chips.push(`<span class="chip bad">감상 강요 · ${C.pViewT===C.turn?'이번':'다음'} 턴 행동 불가</span>`);
  if(C.pCool)chips.push(kwChip('cool',C.pCool,`냉매 ${C.pCool} · 카드를 쓰면 막힘 (남은 거리만 쓰고 냉매 -1) · ${3+(C.pFrzN||0)}이면 빙결 · 턴마다 -1`));if(C.pFrozen)chips.push(kwChip('frozen','','빙결 — 냉동: 행동할 수 없음'));if(C.pCrack)chips.push(kwChip('crack',C.pCrack,`깨짐 ${C.pCrack}단계`));
  if(C.art)chips.push(kwChip('art',C.art,`예술적 감각 ${C.art}`));if(masterOn())chips.push(kwChip('work','',mpOn()?'걸작':'작품-완성'));if(C.drain)chips.push(`<span class="chip bad">고갈 ${C.drain}턴</span>`);
  if(C.pEl)chips.push(kwChip('shock',C.pEl,`전격 ${C.pEl}`));if(C.pNumb)chips.push(kwChip('numb',C.pNumb,`마비 ${C.pNumb} · 회피 -${C.pNumb}`));if(C.pBurn)chips.push(kwChip('burn',C.pBurn,`소각 ${C.pBurn} (체력 1까지)`));if(C.pBleed)chips.push(`<span class="chip bad">출혈 ${C.pBleed} · 카드를 낼 때마다 피해</span>`);if(C.pWeath)chips.push(`<span class="chip bad">풍화 ${C.pWeath}</span>`);
  if(C.ember)chips.push(`<span class="chip brass">타다 남은 불씨 ${C.ember}</span>`);if(C.loreOn&&C.order)chips.push(`<span class="chip good" title="보존파 순서 — 맞는 칸: 공격 최댓값 고정 · 방어 남은 거리 안 줄음 · 지원 드로우 1">순서 ${C.order.map((k,i)=>i===(C.ordStep||0)?`[${SLOT_N[k]}]`:SLOT_N[k]).join(' → ')}${C.lore?` · 고증 ${C.lore}`:''}</span>`);if(C.weaving)chips.push(`<span class="chip brass">엮는 중 · 공격받으면 격노</span>`);if(C.rageArm)chips.push(`<span class="chip bad">격노 · 다음 공격 피해 +100%, 명중 +30%</span>`);if(C.angryNext)chips.push(`<span class="chip bad">분노 · 다음 공격 피해 +50%</span>`);if(C.furyT===C.turn)chips.push(`<span class="chip bad">분노 · 이번 턴 공격 피해 +40%</span>`);if(C.moodOn&&C.mood)chips.push(`<span class="chip ${C.mood==='joy'?'good':'bad'}">조울 · ${C.mood==='joy'?'감동: 드로우 +1, 방어도 +30%':'분노: 공격 피해 +30%, 받는 피해 +15%'}</span>`);if(C.linkP&&C.linkP.t>=C.turn&&alive(C.linkP.E))chips.push(`<span class="chip good">실로 잇기 · ${C.linkP.E.name}</span>`);if(C.interpT===C.turn)chips.push(`<span class="chip good">해석 카드 1.5배</span>`);if(C.watchN)chips.push(`<span class="chip good">관망 ${C.watchN}</span>`);if(thrV('thrAtk'))chips.push(`<span class="chip good">실 · 데미지 +${Math.round(thrV('thrAtk')*100)}%</span>`);if(thrV('thrDef'))chips.push(`<span class="chip good">실 · 받는 피해 -${Math.round(thrV('thrDef')*100)}%</span>`);
  if(C.food||C.full)chips.push(`<span class="chip good">먹기 ${C.food||0}/10${C.full?` · 포만감 ${C.full}`:''}</span>`);
  if(C.nullKinds&&C.nullKinds.length)chips.push(`<span class="chip bad">무효: ${C.nullKinds.map(k=>KIND_N[k]).join('·')}</span>`);
  const pct=clamp(r.hp/r.maxHp*100,0,100);
  $('#ppanel').innerHTML=`${gapBarHTML()}<div class="pp-name">일반인<small>Lv ${r.lvl}</small></div>
    <div class="pp-hp"><div class="pbar${pct<=25?' low':''}"><i style="width:${pct}%"></i><span>${Math.max(0,r.hp)} / ${r.maxHp}</span></div></div>
    <div class="pp-row">${(C.maxE<=8?`<div class="orb eorbs" title="불씨 ${C.energy} / ${C.maxE}">${Array.from({length:Math.max(C.maxE,C.energy)},(_,k)=>`<i class="${k<C.energy?(k>=C.maxE?'on ex':'on'):''}"></i>`).join('')}<b class="ecnt">불씨 ${C.energy} / ${C.maxE}</b></div>`:`<div class="orb" title="불씨">${C.energy}<small>/${C.maxE}</small></div>`)}
      <div class="shield${C.block?'':' zero'}"><b>${C.block}</b>방어도</div></div>
    ${chips.length?`<div class="chips">${chips.join('')}</div>`:''}`;
  {const pp=$('#ppanel');pp.onclick=e=>{if(e.target.closest('.chip'))return;openMePanel()}}
  pilesHTML(C,C.phase==='enemy'?'적의 차례':'턴 종료',C.phase!=='player'||C.over||!!C.select,endTurn);
  palRender();palWatch();dockFit();
}
/* 오른쪽 아래: 뽑을 카드 · 버린 카드 · 소멸 · 계산 로그 · 턴 종료 */
/* 자동 전투 (V31.16.5) — 켜 두면 패의 오른쪽 카드부터, 지금 쓸 수 있는 카드를 전부 쓰고 턴을 끝냄 (설정에 남음) */
let AUTO_RUN=false;
async function autoLoop(){if(AUTO_RUN)return;AUTO_RUN=true;const skip=new Set();let lt=-1;
  try{while(SET.auto){
    if(S.screen!=='combat')break;const C=S.C;if(!C||C.over||C.dead)break;
    if(S.tb){SET.auto=false;saveSet();toast('자동 전투','튜토리얼 중에는 쓸 수 없다');renderCombat();break}
    await wait(240);if(S.C!==C||C.over||!SET.auto)break;
    if(C.phase!=='player'||S.busy||(!$('#modal').hidden&&!$('#modal').classList.contains('side'))||!$('#veil').hidden)continue;
    if(C.turn!==lt){lt=C.turn;skip.clear()}
    if(C.select){if(C.select.type==='toss'){finishToss();continue}if(C.select.type==='discard'){C.select.pick=C.hand.slice(-overHand()).map(x=>x.uid);finishDiscard();continue}if(C.hand.length)doSelect(C.hand[0]);else C.select=null;continue}
    const st=handStacks();let did=false;
    for(let i=st.length-1;i>=0;i--){const c=st[i].cards[st[i].cards.length-1];if(skip.has(c.uid))continue;if(canPlay(c))continue;
      {if(C.E&&!alive(C.E)){const f=liveFoes()[0];if(f)C.E=f}await playStack([c.uid])}
      if(C.hand.includes(c))skip.add(c.uid);did=true;break}
    if(!did&&SET.auto&&S.C===C&&C.phase==='player'&&!S.busy&&!C.over&&!C.select)await endTurn()
  }}finally{AUTO_RUN=false}}
function autoToggle(){if(!SET.auto&&S.tb&&S.screen==='combat'){toast('자동 전투','튜토리얼 중에는 쓸 수 없다');return}SET.auto=!SET.auto;saveSet();toast('자동 전투',SET.auto?'켬 — 전투에서 오른쪽 카드부터 쓸 수 있는 카드를 전부 쓴다':'끔');renderTop();if(S.screen==='combat')renderCombat();if(SET.auto)autoLoop()}
function pilesHTML(C,label,dis,onEnd){
  const tutA=S.screen==='combat'&&!!S.tb;
  $('#piles').innerHTML=`<div class="pcol"><div class="pilex">${S.screen==='combat'?`<button class="plate-btn" id="pFlee" ${dis||!canFlee()?'disabled':''} title="${canFlee()?'1턴을 쓰고 주사위로 도망친다':'정예·보스 전투에서는 도망칠 수 없다'}">도망치기</button>`:''}<button class="plate-btn" id="pExh">소멸 ${C.exh.length}</button>${C.log?'<button class="plate-btn" id="pLog">계산 로그</button>':''}${S.screen==='combat'&&S.run&&((S.run.equip||[]).length||C.tempEq)?`<button class="plate-btn" id="pEq">장비${C.spinArm||C.flaskArm?' ●':''}${C.plank?' · 판자 1':''}</button>`:''}</div>
    <div class="pilegrp"><button class="pile" id="pDraw">뽑을 카드<b>${C.draw.length}</b></button><button class="pile" id="pDisc">버린 카드<b>${C.disc.length}</b></button></div></div>
    <button id="endTurn" ${dis?'disabled':''}>${label}</button>`;
  $('#pDraw').onclick=()=>openList('뽑을 카드 더미',[...C.draw].sort(deckSort),'순서는 섞여 있습니다');
  $('#pDisc').onclick=()=>openList('버린 카드 더미',[...C.disc]);
  $('#pExh').onclick=()=>openList('소멸한 카드',[...C.exh],'이번 전투 동안 덱에서 제외');
  if(C.log)$('#pLog').onclick=openLog;
  if($('#pEq'))$('#pEq').onclick=openEquip;
  $('#endTurn').onclick=onEnd;if($('#pFlee'))$('#pFlee').onclick=fleeTry;
  if(SET.auto&&!AUTO_RUN&&!tutA)setTimeout(autoLoop,60);
}
function openLog(){
  const C=S.C;if(!C||!C.log)return;const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div><div class="ptitle">계산 로그</div><div class="psub">주사위 · 최종 데미지 공식 · 적중률 · 판정 · 방어도 흡수 · 최종 피해</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="logl" id="logl">${C.log.map(([c,t])=>`<div class="${c}">${t}</div>`).join('')}</div></div>`;
  $('#mClose').onclick=closeModal;const l=$('#logl');l.scrollTop=l.scrollHeight;
}
/* 아픈건 싫어서: 어떤 방식이든 체력이 줄면 0 */
function hurtWatch(){const C=S.C,r=S.run;if(!C||!r)return;if(C.hpSeen!=null&&r.hp<C.hpSeen){C.hurtR=true;if(C.noHurtN){C.noHurtN=0;clog(`${PTRAIT.noHurt.n}: 체력이 줄어 0`)}}C.hpSeen=r.hp}
function renderCombat(){if(!S.C||S.screen!=='combat')return;hurtWatch();setTimeout(ultReadyMark,0);settleHand();renderEnemy();ultCheck();renderPlayer();renderHand();renderTop();showSelectPrompt();try{gapRender()}catch(e){}}

