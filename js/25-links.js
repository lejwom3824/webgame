"use strict";
/* ================= 연계 (V3.0) =================
   규칙 원문: 「웹게임new」 다음 게임 반영 예정 · 통합본 11-5. 카드 이름을 이은 목록과 보상 수치는 Claude 작성 (소유자 지시 2026-12-10 "이미 있는 카드 이름 연결해서 만들어봐").
   2단 연계: 같은 턴에 앞 카드 바로 다음에 뒤 카드를 내면 그 연계의 이름이 뜨고 뒤 카드가 강해짐 (연계마다 효과가 다름).
   연계는 필수가 아니라 선택 (소유자 2026-12-10): 수치는 연계가 안 터진다고 보고 맞춤. 벌칙 없음, 덤만.
   심화 연계 (3~5단): 정해진 순서로 한 전투 안에 내면 (사이에 다른 카드 · 턴 넘김 가능) 마지막 카드가 강해짐. 전투마다 한 번.
   연계가 켜질 카드는 패에서 테두리가 빛남 (발견 전에도). 기록: 한 번 발동하면 열리고 안 쓴 연계는 이름까지 ???, 판이 끝나도 유지. */
/* 새 카드 3장 — 원문에 수치까지 적혀 있던 것 */
CARDS.shpush={name:'방패 밀기',cost:1,type:'atk',rar:'rare',d:[A(0,0)],apPush:1,text:'지금 방어도의 50%를 소모하고 그 값으로 공격\n적중 시 대상 남은 거리 +1\n방어도가 0이어도 사용 가능',flavor:''};
CARDS.skew={name:'꿰기',cost:2,type:'atk',rar:'adv',d:[A(130,180)],text:'공격 130~180',flavor:''};
CARDS.weave2={name:'엮기',cost:1,type:'skill',rar:'rare',heal:25,draw:1,text:'체력 25 회복\n드로우 1\n패에 이름에 실이 든 카드가 없으면 코스트 0',flavor:''};
Object.assign(CARD_PRICE,{shpush:80,skew:180,weave2:90});
/* 2단 연계 — [이름, 앞 카드, 뒤 카드, 효과] (V3.0 재작성: 소유자 "이 카드 쓴 다음 이 카드 쓰면 강해지는구나" — 연계마다 이름과 그 카드에 맞는 효과)
   효과: x 이 카드 피해 배율 · blk 방어도 · cool 대상 냉매 · food 먹기 · push 대상 남은 거리 + · free 남은 거리 안 줆 · keep 방어도 소모 없음 */
const LINK2=[
  ['방패째 밀기','shield','shpush',{keep:1},'방패 밀기가 방어도를 소모하지 않음']/* 원문. 나머지는 새 카드 목록이 정해진 뒤 기믹으로 다시 짬 (소유자 2026-12-10: 피해량만 올리는 연계 · 옛 카드 이름 재사용 반려) */].filter(x=>CARDS[x[1]]&&CARDS[x[2]]);
/* 심화 연계 (3~5단) — 순서대로 내면 마지막 카드가 강해짐. 자유로울 지니만 원문 보상 */
const LINK_DEEP=[
  {k:'jini',n:'자유로울 지니',s:['ms_slash','skew','stab','h_strike','weave2'],r:{free:1},t:'불씨 최대 10 · 드로우 최대 12 상한이 없어짐, 그 뒤 3턴마다 불씨 · 드로우 +2'}].filter(x=>x.s.every(id=>CARDS[id]));
/* V3.7.19.12 (소유자 12월 11일) 카드에는 연계를 적지 않음 — 카드마다 따로 있는 연계는 여기 모으고, 발동했을 때만 알림 · 기록에 열림. [뒤 카드 이름, 앞 조건, 효과] */
const LINK_CARD=[['김 서림','숨 참기 다음','방어도 1.5배'],['식은 쇠 두드리기','망치질 다음','버리지 않고 남은 거리도 줄지 않음'],['맞받아치는 김','맞은 다음','다음 망치질은 남은 거리가 줄지 않음'],
  ['맞물린 손','냉매 찔러 넣기 다음','냉매 1 더, 남은 거리가 줄지 않음'],['빙판 미끄러지기','피한 다음','다음 창 카드 적중 시 냉매 +1'],['실을 따라간다','실로 묶기 다음','실 카드 1장 더'],
  ['쏟아지는 해설','납치 다음','남은 거리가 줄지 않음'],['배식대 뒤로 숨기','피한 다음','다음 음식 카드 먹기 2배'],['시제품 기폭','연마기 다음','풍화 50%가 남음']];
function linkCard(n){try{if(LINK_CARD.some(x=>x[0]===n))linkOpen('c:'+n,n)}catch(e){}}
const LINK_KEY='ash-midgard-links-v2';
function linkSeen(){if(!S.lkSeen){try{S.lkSeen=JSON.parse(localStorage.getItem(LINK_KEY)||'{}')||{}}catch(e){S.lkSeen={}}}return S.lkSeen}
function linkOpen(k,name){const o=linkSeen();if(o[k])return;o[k]=1;try{localStorage.setItem(LINK_KEY,JSON.stringify(o))}catch(e){}toast('연계 발견',name)}
const linkS=()=>{const C=S.C;return C.lk||(C.lk={prev:null,pt:0,step:{},done:{},freeT:0,x:1,post:null})};
/* 이 카드를 지금 내면 켜질 2단 연계 */
function link2Of(id){const C=S.C;if(!C)return null;const L=linkS();if(!L.prev||L.pt!==C.turn)return null;return LINK2.find(x=>x[1]===L.prev&&x[2]===id)||null}
function linkDeepNext(id){const C=S.C;if(!C)return null;const L=linkS();return LINK_DEEP.find(x=>!L.done[x.k]&&(L.step[x.k]||0)>0&&x.s[L.step[x.k]]===id)||null}
const linkGlow=c=>{const C=S.C;if(!C||C.over||C.phase!=='player')return'';return link2Of(c.id)?'lk-on':linkDeepNext(c.id)?'lk-deep':''};
const linkShieldFree=()=>!!link2Of('shpush');
/* 카드를 낼 때 — 남은 거리를 줄이지 않으면 true. 피해 배율은 L.x, 나머지 효과는 카드가 끝난 뒤 linkAfter */
function linkPlay(c,d){const C=S.C,L=linkS(),id=c.id;let free=false;L.x=1;L.post={};
  const add=(r,why)=>{if(r.x)L.x*=r.x;if(r.free)free=true;for(const k of['blk','cool','food','push','forge'])if(r[k])L.post[k]=(L.post[k]||0)+r[k]};
  const p=link2Of(id);if(p){add(p[3]);fxAt('player',p[0],'info');clog(`연계 「${p[0]}」: ${CARDS[p[1]].name} → ${d.name} — ${p[4]}`,'h');linkOpen('2:'+p[0],p[0])}
  for(const x of LINK_DEEP){if(L.done[x.k])continue;const st=L.step[x.k]||0;if(x.s[st]!==id)continue;L.step[x.k]=st+1;
    if(st+1<x.s.length){clog(`심화 연계 ${st+1} / ${x.s.length}`);continue}
    L.done[x.k]=1;if(x.r.free)L.freeT=C.turn;else add(x.r);
    fxAt('player',x.n,'info');toast('심화 연계',`${x.n} — ${x.t}`);clog(`심화 연계 「${x.n}」 완성 — ${x.t}`,'h');linkOpen('d:'+x.k,x.n);try{sfx('link',.7)}catch(e){}}
  L.prev=id;L.pt=C.turn;return free}
function linkAfter(){const C=S.C;if(!C||!C.lk||!C.lk.post)return;const L=C.lk,p=L.post;L.post=null;L.x=1;if(C.over)return;const E=C.E;
  if(p.blk&&!noBlk()){C.block+=p.blk;fxAt('player',`+${p.blk} 방어도`,'block')}
  if(p.cool&&E&&alive(E))a2Hit('cool',p.cool);if(p.food)foodGain(null,p.food,true);
  if(p.push&&E&&alive(E)&&!E.noAct&&E.apMax>0){const a0=E.ap;E.ap=Math.min(E.apMax,E.ap+p.push);if(E.ap>a0){clog(`${E.name}: 남은 거리 +${E.ap-a0}`);knockFx(E,E.ap-a0)}}
  if(p.forge&&C.heat>0&&!C.forge){C.forge=1;clog('심화 연계: 단조가 꺼지지 않았다')}
  renderCombat()}
/* 턴 시작 — 자유로울 지니 */
function linkTurn(){const C=S.C;if(!C||!C.lk)return;const L=C.lk;
  if(L.freeT){const g=Math.floor((Math.max(1,C.turn)-1)/3),ex=2*Math.floor((C.turn-L.freeT)/3);C.maxE+=(3+g-Math.min(10,3+g))+ex;C.drawN+=(5+g-Math.min(12,5+g))+ex}}
const linkDmgX=()=>{const C=S.C;return(C&&C.lk&&C.lk.x)||1};
/* 기록 창 */
function openLinks(back){const m=$('#modal');m.hidden=false;const seen=linkSeen(),nm=id=>CARDS[id].name;
  const two=LINK2.map(x=>seen['2:'+x[0]]?`<li><b>${x[0]}</b><span>${nm(x[1])} → ${nm(x[2])}</span><em>${x[4]}</em></li>`:'<li class="q"><b>???</b></li>').join('');
  const deep=LINK_DEEP.map(x=>seen['d:'+x.k]?`<li><b>${x.n}</b><span>${x.s.map(nm).join(' → ')}</span><em>${x.t}</em></li>`:'<li class="q"><b>???</b></li>').join('');
  const card=LINK_CARD.map(x=>seen['c:'+x[0]]?`<li><b>${x[0]}</b><span>${x[1]}</span><em>${x[2]}</em></li>`:'<li class="q"><b>???</b></li>').join(''),nc=LINK_CARD.filter(x=>seen['c:'+x[0]]).length;
  const n2=LINK2.filter(x=>seen['2:'+x[0]]).length,nd=LINK_DEEP.filter(x=>seen['d:'+x.k]).length;
  m.innerHTML=`<div class="panel" style="width:min(820px,100%)"><div class="maphead"><div><div class="psub">한 번 발동하면 열린다 · 판이 끝나도 남는다</div><div class="ptitle">연계</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="lk-scroll"><div class="jm-h">연계 ${n2+nc} / ${LINK2.length+LINK_CARD.length}</div><ul class="lk-l">${two}${card}</ul><div class="jm-h">심화 연계 ${nd} / ${LINK_DEEP.length}</div><ul class="lk-l">${deep}</ul></div></div>`;
  $('#mClose').onclick=()=>{closeModal();if(back)back()}}
