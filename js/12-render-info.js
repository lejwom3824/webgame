"use strict";
/* ================= modal lists & enemy info ================= */
function openList(title,cards,note,f='전체'){
  const m=$('#modal');m.hidden=false;const L2=cards.filter(c=>cfPass(c,f));
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div><div class="ptitle">${title}</div><div class="psub">${cards.length}장${note?` · ${note}`:''} · 카드를 누르면 뒤집힌다</div></div>${cfBar(f)}<button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="cardgrid">${L2.length?L2.map(c=>staticCard(c.id,false,c)).join(''):'<div class="hint">비어 있습니다</div>'}</div></div>`;
  bindStatic(m);$('#mClose').onclick=closeModal;$('#mClose').focus();
  m.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>openList(title,cards,note,b.dataset.cf));
}
function closeModal(){const m=$('#modal'),fz=$('#fczoom');if(fz){fz.hidden=true;fz.innerHTML=''}m.hidden=true;m.innerHTML='';m.classList.remove('scn','scn-sky','scn-dark','scn-lite','side');document.querySelectorAll('.aside').forEach(x=>x.classList.remove('aside'));S.modalLock=false}

/* 적 상태창 (V2.31.55.14) — 적을 누르면 림버스처럼 적이 옆으로 비켜서고 상태창이 열림 */
/* V2.39.86.27 적 행동 포인트·코스트를 크게 — 행동 포인트는 남은 수를 큰 숫자와 둥근 게이지로, 코스트는 큰 불씨 구슬과 숫자로 */
function foeOrbs(f){if(f.noAct)return'';const ap=Math.max(0,f.ap||0),c=Math.max(0,f.c||0),cm=f.cMax||0,w=ap===1&&S.C&&S.C.phase==='player';
  /* 행동 포인트는 바닥 블록과 간격 막대로 보임 — 여기는 코스트만 */
  return`<div class="forbs2${w?' warn':''}"><div class="or c"><span class="pips">${[...Array(Math.max(cm,c))].map((_,i)=>`<i class="${i<c?'on':''}"></i>`).join('')}</span><span class="lb">불씨<small>${c} / ${cm}</small></span></div>${w?'<em class="apwarn">곧 행동</em>':''}</div>`}
const FK_COL={atk:'#a8473b',def:'#3c6a96',sup:'#4c8442'};
/* 적 상태창 (V2.39.84.23) — [카드] [패시브] 탭, 패의 카드를 누르면 가운데에 크게 */
/* 적 카드 크게 보기 — 내 카드와 같은 틀, 앞면 = 짧은 효과와 기본 위력 범위, 뒷면 = 기믹과 조건, 궁극기는 금빛 테두리 */
function foeCardZoom(n){const a=ACT[n];if(!a)return;const t=actType(n),ty=t==='sup'?'skill':t,ult=!!a.ult,o=L[S.orient],g=a.gim&&GIM[a.gim];
  const pw=(a.d||[]).map(x=>`<div>${DIE_NAME[x.t]} 위력 <span class="rng">${x.a===x.b?x.a:`${x.a}~${x.b}`}</span></div>`).join('');
  const sh=[];if(g)sh.push(g.n);if(a.vuln)sh.push(`적중 시 취약 ${a.vuln}`);if(a.strip)sh.push('방어도 제거');if(a.mercy)sh.push('남은 체력만큼');
  const det=[];if(g)det.push(`<b>${g.n}</b><br>${g.t}`);if(a.vuln)det.push(`적중 시 취약 ${a.vuln}`);if(a.strip)det.push('방어도와 지속 효과 제거');if(a.tag)det.push(a.tag);if(a.desc&&a.desc!=='궁극기')det.push(a.desc);if(a.mercy)det.push('남은 체력만큼 공격');
  const tl=(ult?'궁극기 · ':'')+TYPE_LABEL[ty],fs=S.orient==='land'?26:28;
  let z=$('#fczoom');if(!z){z=document.createElement('div');z.id='fczoom';stage.appendChild(z)}
  z.innerHTML=`<div class="scard fcz${ult?' fult':''}" style="font-size:${fs}px;--fk:${FK_COL[t]}"><div class="lift"><div class="inner">
    <div class="face front r-${ult?'ult':'none'} t-${ty}"><div class="cost"><b>${actCost(n)}</b></div><div class="cname"><span>${n}</span></div><div class="art"></div><div class="ctext hasv"><div>${sh.length?`<div class="cfx">${sh.join(' · ')}</div>`:''}<div class="cvals">${pw||'—'}</div></div></div><div class="ctype">${tl}</div></div>
    <div class="face back r-${ult?'ult':'none'} t-${ty}"><div class="bname">${n}</div><div class="btext"><div>${det.length?det.join('<br><br>'):'추가 효과 없음'}</div></div></div>
  </div></div></div>`;z.hidden=false;
  const cd=z.firstChild;cd.onclick=e=>{e.stopPropagation();cd.classList.toggle('flipped')};z.onclick=e=>{e.stopPropagation();z.hidden=true;z.innerHTML=''};
  cd.animate([{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:180,easing:'cubic-bezier(.2,.9,.3,1)'});tbEv('foeZoom')}
/* 상태 목록 — 캐릭터 창 안에서 봄: 상태 칩을 눌러도 캐릭터를 눌러도 같은 창이 열림 (작은 칩을 정확히 누를 필요 없음) */
function stRows(box,first){const all=box?[...box.querySelectorAll('.chip')]:[];if(!all.length)return'';const hit=first!=null&&all.find(x=>chipText(x)===first),sorted=hit?[hit,...all.filter(x=>x!==hit)]:all;
  return`<div class="st-list">${sorted.map(x=>{const t=chipText(x),sv=x.classList.contains('kw')&&x.querySelector('svg');return`<div${x===hit?' class="on"':''}><b>${sv?sv.outerHTML:''}${t}</b><span>${statusRule(t)||'설명이 아직 없습니다.'}</span></div>`}).join('')}</div>`}
function openFoePanel(f,tab,first){const C=S.C;if(!C||drag||!f||!alive(f))return;const d=ENEMY[f.key];if(C.refFoe!==f){C.refFoe=f;if(C.hand)renderHand()}
  document.querySelectorAll('.aside').forEach(x=>x.classList.remove('aside'));
  const all=figFoes(),i=all.indexOf(f),fig=f===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`);if(fig)fig.classList.add('aside');
  tab=tab||C.foeTab||'card';C.foeTab=tab;const stBox=f===C.E?$('#echips'):fig&&fig.querySelector('.chips');
  const m=$('#modal');m.hidden=false;m.classList.add('side');
  const pas=[...(d.passives||[]).map(([n,t])=>`<div data-pas="${n}"><b>${n}</b>${t}</div>`),...(f.traits||[]).map(t=>`<div><b>특성 · ${t}</b>${TRAITS[t]?TRAITS[t].text:''}</div>`)];
  const hid=f.key==='connector',Q=v=>hid?'???':v;/* 커넥터: 정보 전부 ??? */
  const cardTab=`<div class="fp-grid"><div data-st="hp"><span>체력</span><b>${Q(`${Math.max(0,f.hp)} / ${f.maxHp}`)}</b></div><div data-st="block"><span>방어도</span><b>${f.block||0}</b></div>
      ${f.noAct?'':`<div data-st="c"><span>불씨</span><b>${Q(`${f.c??0} / ${f.cMax??0}`)}</b></div><div data-st="ap"><span>남은 거리</span><b>${Q(`${f.ap??0} / ${f.apMax??0}`)}</b></div>`}
      <div data-st="atk"><span>공격레벨</span><b>${Q(f.atk)}</b></div><div data-st="def"><span>방어레벨</span><b>${Q(f.def)}</b></div>
      <div data-st="acc"><span>명중률</span><b>${Q(f.acc+'%')}</b></div><div data-st="eva"><span>회피</span><b>${Q(f.eva+(f.evaB||0)+'%')}</b></div>
      ${f.noAct?'':`<div data-st="dist" class="wide"><span>거리 보정</span><b>${Q(`명중 +${Math.round(distB(f))} · 회피 −${Math.round(distB(f))}`)}</b></div>`}<div data-st="hit" class="wide"><span>내 적중률</span><b>${Q(pHit(f)+'%')}</b></div></div>
    ${f.noAct?'':`<div class="fp-hand" data-st="hand"><span>패</span><div>${(f.hand||[]).map(n=>`<button class="fh" data-n="${n}" style="--fk:${FK_COL[actType(n)]}"><i data-c="${actCost(n,f)}">${actCost(n,f)}</i>${n}</button>`).join('')||'<em>없음</em>'}</div></div>`}
    ${f.ultArmed?`<div class="ult-prev"><small>궁극기 준비</small><b>${f.ultArmed}</b><span>불씨 ${actCost(f.ultArmed,f)} · ${actText(f.ultArmed)}</span></div>`:''}`;
  m.innerHTML=`<div class="panel fpanel"><div class="maphead"><div><div class="psub">${({normal:'일반',elite:'정예',boss:'보스'})[f.tier]||''} · Lv ${f.lv}</div><div class="ptitle">${f.name}</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    ${stRows(stBox,first)}<div class="fp-tabs"><button class="${tab==='card'?'on':''}" data-tab="card">카드</button><button class="${tab==='pas'?'on':''}" data-tab="pas">패시브</button></div>
    ${tab==='card'?cardTab:`<div class="plist">${pas.join('')||'<div class="hint">패시브가 없다</div>'}</div>`}</div>`;
  m.querySelectorAll('[data-tab]').forEach(b=>b.onclick=e=>{e.stopPropagation();openFoePanel(f,b.dataset.tab)});
  /* 패의 카드를 누르면 그 카드가 가운데에 크게 — 한 번 더 누르면 뒷면, 바깥을 누르면 닫힘 */
  m.querySelectorAll('.fh').forEach(b=>b.onclick=e=>{e.stopPropagation();foeCardZoom(b.dataset.n)});
  const up=m.querySelector('.ult-prev');if(up)up.onclick=e=>{e.stopPropagation();foeCardZoom(f.ultArmed)};
  $('#mClose').onclick=closeModal;tbEv('foePanel')}
/* 내 상태창 — 내 캐릭터(왼쪽 아래)를 누르면 열림, 공격레벨·방어레벨·명중률·회피는 여기서 봄 */
function openMePanel(first){const C=S.C,r=S.run;if(!C||drag)return;if(typeof first!=='string')first=null;
  const m=$('#modal');m.hidden=false;m.classList.add('side');
  m.innerHTML=`<div class="panel fpanel mepanel"><div class="maphead"><div><div class="psub">Lv ${r.lvl}</div><div class="ptitle">일반인</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    ${stRows($('#ppanel'),first)}<div class="fp-grid"><div data-st="hp"><span>체력</span><b>${Math.max(0,r.hp)} / ${r.maxHp}</b></div><div data-st="block"><span>방어도</span><b>${C.block||0}</b></div>
      <div data-st="atk"><span>공격레벨</span><b>${pAtk()}</b></div><div data-st="def"><span>방어레벨</span><b>${pDef()}</b></div>
      <div data-st="acc"><span>명중률</span><b>${pAcc()}%</b></div><div data-st="eva"><span>회피</span><b>${pEva()+(C.evaB||0)}%</b></div></div>
    </div>`;
  $('#mClose').onclick=closeModal;tbEv('mePanel')}

function openEnemyInfo(){
  const C=S.C;if(!C||drag)return;const E=C.E,d=ENEMY[E.key],r=S.run;
  const m=$('#modal');m.hidden=false;
  const acts=d.order?[...d.order,...(d.order2||[])]:E.boss?['미스틸테인','백색의 불꽃','은빛 소환','공양의 칼','안 아프게 빨리','노동']:Object.keys(d.acts);
  m.innerHTML=`<div class="panel" style="width:min(820px,100%)"><div class="maphead"><div><div class="psub">${({normal:'일반',elite:'정예',boss:'보스'})[E.tier]}</div><div class="ptitle">${E.name}${E.sub?` <span class="psub">(${E.sub})</span>`:''}</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div style="display:flex;gap:34px;flex-wrap:wrap">
    <div class="stattable"><span>레벨</span><span>${E.lv}</span><span>체력</span><span>${Math.max(0,E.hp)} / ${E.maxHp}</span><span>공격레벨</span><span>${E.atk}</span><span>방어레벨</span><span>${E.def}</span><span>명중률</span><span>${enemyAcc()}%</span><span>회피</span><span>${E.eva}%</span>
      <span>내 적중률</span><span>${E&&E.key==='connector'?'???':pHit(E)+'%'}</span><span>적의 적중률</span><span>${E&&E.key==='connector'?'???':eHit(E)+'%'}</span></div>
    <div class="plist" style="flex:1;min-width:0">
      ${(d.passives||[]).map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}
      ${E.traits.map(t=>`<div><b>특성 · ${t}</b>${TRAITS[t].text}</div>`).join('')}
      <div><b>행동</b>${acts.map(n=>{const a=ACT[n];return`${n}${a.d?` (${a.d.map(x=>`${DIE_NAME[x.t]} ${x.a===x.b?x.a:`${x.a}~${x.b}`}`).join(', ')})`:''}`}).join(' · ')}</div></div></div></div>`;
  $('#mClose').onclick=closeModal;
}
$('#enemy').addEventListener('click',()=>{if(S.C)openFoePanel(S.C.E)});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!S.modalLock)closeModal()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#modal').hidden){if(!S.modalLock)closeModal();return}
  if((e.key==='e'||e.key==='E')&&$('#modal').hidden){if(S.screen==='combat')endTurn()}
});


/* V2.39.85.24 상태창은 다른 조작을 하면 자동으로 닫힘 */
document.addEventListener('pointerdown',e=>{const m=$('#modal');if(!m||m.hidden||!m.classList.contains('side')||S.modalLock||(S.tb&&!S.tb.paused))return;
  const t=e.target;if(t&&t.closest&&(t.closest('.fpanel')||t.closest('#fczoom')))return;closeModal()},true);

function foeChipsOf(E){const C=S.C;
  const chips=[];
  if(E.block)chips.push(kwChip('block',E.block,`방어도 ${E.block}`));
  if(E.evaB)chips.push(`<span class="chip">회피 +${E.evaB}</span>`);
  if(E.weak)chips.push(kwChip('frail',E.weak,`허약 ${E.weak}`));
  if(E.vuln)chips.push(kwChip('vuln',E.vuln,`취약 ${E.vuln}`));
  if(E.wkF)chips.push(kwChip('weak',E.wkF,`약화 ${E.wkF} · 위력 -${E.wkF}`));
  if(eFracOn(E))chips.push(kwChip('fracture',E.fracEnd-C.turn+1,`골절 · 턴 시작 불씨 -1`));
  if(E.brandN&&E.brandN.length)chips.push(`<span class="chip bad">낙인 · ${E.brandN.join(', ')}</span>`);
  if(E.pmk&&E.pmk.lv)chips.push(kwMark('foe:'+foes().indexOf(E),E.pmk.lv,`표식${ROMAN[E.pmk.lv]} · 받는 데미지 +${E.pmk.lv*10}%${E.pmk.lock>=S.C.turn?' · 유지':''}`));if(pExpo(E))chips.push(kwChip('expose','','약점 노출'));
  if(E.delay||(E.delayQ||[]).some(x=>x>0)){const q=(E.delayQ||[]).reduce((a,b)=>a+b,0);chips.push(`<span class="chip" title="유예 ${E.delay||0} · 예약 ${q} · 시한 기폭으로 터뜨림">유예 ${E.delay||0}${q?'+'+q:''}</span>`)}
  if(E.el)chips.push(kwChip('shock',E.el,`전격 ${E.el} · 적중마다 추가 피해`));if(E.numb)chips.push(kwChip('numb',E.numb,`마비 ${E.numb} · 회피 -${E.numb}`));if(E.bleed)chips.push(`<span class="chip bad">출혈 ${E.bleed}</span>`);if(E.forge)chips.push(`<span class="chip brass">단조 ${E.forge} · 위력 +${E.forge*3}</span>`);if(E.thread)chips.push(`<span class="chip brass">실 ${E.thread}/3</span>`);if(E.lore)chips.push(`<span class="chip brass">고증 ${E.lore}</span>`);if(E.anal)chips.push(`<span class="chip bad">해체 분석 완료</span>`);if(E.weath)chips.push(`<span class="chip bad">풍화 ${E.weath}</span>`);
  if(E.burn)chips.push(kwChip('burn',E.burn,`소각 ${E.burn}`));
  if(E.frost)chips.push(kwChip('cool','','냉매 · 명중 -20'));
  if(E.revenge)chips.push(`<span class="chip">복수심 +${E.revenge}</span>`);
  if(E.gearHp)chips.push(`<span class="chip" title="${(ENEMY[E.key].gear||[]).map(g=>g.n).join(' · ')}">장비 체력 +${E.gearHp}</span>`);
  if(E.steam)chips.push(kwChip('steam',E.steam,`증기 ${E.steam}`));if(E.heat)chips.push(kwChip('heat',E.heat,`열기 ${E.heat}`));
  if(E.cool)chips.push(kwChip('cool',E.cool,`냉매 ${E.cool} · 카드를 쓰면 막힘 · ${kvNeed(E)}이면 빙결`));if(isFroz(E))chips.push(kwChip('frozen','','빙결 — 냉동: 다음 행동 불가'));if(E.crack)chips.push(kwChip('crack',E.crack,`깨짐 ${E.crack}단계`));
  if(E.food||E.full)chips.push(`<span class="chip brass">먹기 ${E.food||0}/10${E.full?` · 포만감 ${E.full}`:''}</span>`);
  if(E.thread)chips.push(kwChip('thread',E.thread,`실 ${E.thread}${E.weaving?' · 5가닥이면 실로 베어내기':''}`));if(E.weaving&&!E.rage)chips.push(kwChip('weave','','엮는 중 · 공격하면 격노'));if(E.rage)chips.push(`<span class="chip bad">격노${E.rageFirst?' · 첫 공격 +100%':''}</span>`);
  if(E.alarm)chips.push(kwChip('cool',E.stash||0,`냉각기 경보 · 모은 냉매 ${E.stash||0} (차례 끝에 한 번에)`));if(E.coat)chips.push(`<span class="chip">서리 낀 외투</span>`);
  if(E.lore)chips.push(kwChip('lore',E.lore,`고증 ${E.lore}${E.lore>=3?' · 교재 그대로 반드시 적중':''}`));if(E.key==='keeper'&&E.slots)chips.push(`<span class="chip">순서 ${E.broken?'깨짐':E.slots.map(k=>({atk:'공격',def:'방어',sup:'지원'})[k]).join(' → ')}</span>`);
  if(E.mood)chips.push(`<span class="chip">${E.mood==='joy'?'감동':'분노'}</span>`);if(E.angryNext)chips.push(`<span class="chip bad">다음 공격 +50%</span>`);
  if(E.art)chips.push(kwChip('art',E.art,`예술적 감각 ${E.art}`));if(E.wipT!=null)chips.push(kwChip('workPrep','','작품 준비'));if(E.done)chips.push(kwChip('work','','작품-완성 · 위력 +200%'));if(isBound(E))chips.push(kwChip('bound','','묶임'));if(E.blockNext>0)chips.push(`<span class="chip good">다음 카드 ${E.blockNext}장 막힘${E.blockWhy?` (${E.blockWhy})`:''}</span>`);if(E.viewSkip)chips.push(`<span class="chip good">감상 · 다음 턴 행동 안 함</span>`);if(E.linkTo&&E.linkT>=C.turn&&alive(E.linkTo))chips.push(`<span class="chip good">실로 이어짐 · ${E.linkTo.name}</span>`);if(E.stun)chips.push(`<span class="chip good">말문이 막힘 · 다음 행동 취소</span>`);if(E.rage)chips.push(`<span class="chip bad">분노 · 위력 +${Math.round((E.rage-1)*100)}%</span>`);
  if(E.mark)chips.push(`<span class="chip bad">궁니르-명중 ${E.mark}</span>`);
  if(E.para)chips.push(kwChip('numb','','마비 · 명중 -10'));
  if(E.key==='clerk'&&E.phase===2)chips.push(`<span class="chip brass">페이즈 2</span>`);
  if(E.knight&&E.hurtT===C.turn)chips.push(`<span class="chip bad">원호 방어만</span>`);
  if(E.boss){chips.push(`<span class="chip brass">페이즈 ${E.phase} · ${['','정화','단죄','번제화'][E.phase]}</span>`);
    if(knAlive(E).length)chips.push(`<span class="chip good">에인헤랴르 ${knAlive(E).length} · 새겨진 본능-보호</span>`);
    if(E.pendPhase)chips.push(`<span class="chip bad">페이즈 ${E.pendPhase} 준비</span>`);
    if(E.human)chips.push(`<span class="chip">인간의 몸 명중 -${E.human*5}</span>`);
}
  E.traits.forEach(t=>chips.push(`<span class="chip trait">${t}</span>`));
  return chips}
