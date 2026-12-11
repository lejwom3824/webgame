"use strict";
/* ================= 커넥터 작품 전시 (전투 카드 구상 8-10 [확정], 12월 10일) =================
   예고 턴(천을 덮은 액자 · 이름표만) → 전시 턴(작품에 맞는 상태 · 행동 강제)을 번갈아 감 (8-10-1-1, 8-10-3)
   · 강제된 대로 따르면 파훼 — 커넥터 1턴 감상 (8-10-1-3)
   · 전시 턴이 끝날 때 오답 카드나 오답 행동이 있으면 「아무것도.」 — 오답 1개당 위력 150~200, 하나로 이어 한 번에 (8-10-12)
   · 틀리면 같은 작품을 다시 검 (8-10-1-5) · 순서는 무작위, 마지막만 아무것도 없는 (8-10-1-6)
   작품별 강제 · 파훼 · 오답은 8-10-4 ~ 8-10-11 그대로
   ★ 수치(CN_NUM)는 Claude 임시 값 — crush · burst는 적 공격과 같은 눈금이라 전투 보정(E.dmgMul)을 곱해 씀
   · 틀린 뒤 다시 걸린 작품의 전시가 끝날 때까지 전투 중 보관함(정비)을 써도 턴이 끝나지 않음 (8-10-1-5)
   ★ 아직 못 넣은 것: 플레이어가 얻는 「아무것도.」 카드(8-10-13-4),
      박수 · 등 돌리고 감상 · 궁극기 발동 장면 같은 그림 연출(8-10-3, 8-10-12-6 ~ 13) */
const CN_NUM={shield:600,crush:350,str:60,cool:2,burst:200,ult:.25};/* ult: 궁극기 한 번에 최대 체력의 25% (소유자 12월 11일) */
const cnScale=(E,n)=>Math.max(1,Math.round(n*((E&&E.dmgMul)||1)));
const CN_ULT='아무것도.';
const CN_WORKS={
  spear:{n:'모든 것을 뚫는 창',line:'이번 주제는... "모든 것을 뚫는 창" 입니다!',
    rule:'내 방어도 0 · 방어 카드 효과 없음 · 방어 카드 없이 공격 카드를 쓰면 파훼 · 방어 카드 1장당 오답 1'},
  shield:{n:'모든 것을 막는 방패',line:'이번 주제는... "모든 것을 막는 방패" 입니다!',
    rule:`커넥터 방어도 +${CN_NUM.shield} · 공격 없이 방어 카드를 쓰면 파훼 · 공격 카드 1장당 오답 1`},
  hammer:{n:'으스러트리는 망치',line:'이번 주제는... "으스러트리는 망치" 입니다! 멀리서 보면 그냥 망치예요. 가까이 오셔야 보인답니다.',
    rule:'파쇄 · 내 방어도 깎임 · 망치질 카드를 쓰면 파훼'},
  cocoon:{n:'고치와 자연현상',line:'이번 주제는... "고치와 자연현상" 입니다! 억지로 열면 그건 작품이 아니라 사고예요.',
    rule:'실에 묶임 · 드로우 -1 · 끊지 않고 1턴 버티면 파훼 · 공격으로 실을 끊으면 오답'},
  cool:{n:'냉매와 고정의 이상관념',line:'이번 주제는... "냉매와 고정의 이상관념" 입니다! 한번 정한 건 바꾸지 않는 것, 그게 이 작품의 전부예요.',
    rule:`냉매 +${CN_NUM.cool} · 지난 턴에 쓴 갈래만 쓰면 파훼 · 다른 갈래를 쓰면 빙결, 오답`},
  frost:{n:'흘러내리는 서리',line:'이부분은 마치 촛농같지 않나요? 무언가 떨어지는것 같네요!',
    rule:'패 1장에 빨간펜 강조 · 그 카드를 쓰면 파훼 · 안 쓰고 턴을 넘기면 오답'},
  heat:{n:'터질듯한 열기',line:'아아 당장이라도 터질 것 같은 감정에 녹아내리는 기분이.. 느껴지지 않으신가요?',
    rule:`힘 +${CN_NUM.str} · 이번 턴에 공격하면 파훼 · 공격하지 않으면 열기가 터져 피해, 오답`},
  end:{n:'모든 것의 끝',line:'이번 주제는... "모든 것의 끝" 입니다!',
    rule:'퇴비 집하장을 쓰면 파훼'},
  none:{n:'아무것도 없는',line:'이번 주제는... "아무것도 없는" 입니다!',
    rule:'강제 없음 · 아무것도 하지 않으면 파훼 · 쓴 카드 1장당 오답 1'},
};
const CN_ORDER=['spear','shield','hammer','cocoon','cool','frost','heat','end'];
/* 강제 덱 (소유자 12월 11일) — 기믹을 못 따라가는 덱일 수 있으니, 이 전투 동안 덱을 작품별 가장 기본 카드로 완전히 교체
   창 = 어설픈 베기 · 방패 = 막기 · 아무것도 없는 = 숨 고르기 · 냉매 = 냉매 한 통 · 열기 = 새는 밸브(증기)
   ★ 망치 = 납치(거리 당기기) · 고치 = 팽팽한 실 · 서리 = 서리 낀 외투, 그리고 '매 턴 8장 모두 패로'는 Claude가 고른 것 — 소유자 확인 필요
   (망치질 카드는 둔기가 있어야 쓸 수 있어 뺌 · 무기 제한 있는 카드도 뺌) r.deck은 건드리지 않고 전투 더미만 바꿈 → 전투가 끝나면 원래 덱 */
/* 소유자 12월 11일 수정: 망치 = 내려치기(같은 이름 카드가 없어 「두 번 내려치기」) · 모든 것의 끝 = 레미 기본 카드(「진흙의 맛」, Claude가 고름) · 서리 낀 외투 · 납치는 뺌
   「모든 것의 끝」 작품의 강제 · 파훼 · 오답은 소유자가 아직 안 정함 → 작품 순서에는 안 넣음 */
/* 소유자 12월 11일 재수정: 숨 고르기 뺌 · 모든 것의 끝 = 퇴비 집하장을 쓰면 파훼 · 흘러내리는 서리 = 말뿐인 저주 → 작품 8개에 카드 8장, 「아무것도 없는」만 카드 없음
   ★ 모든 것의 끝은 '쓰면 파훼'만 정해짐 — 강제 상태 · 오답은 없음 (안 쓰면 감상 없이 다음 작품) · 소멸된 덱 카드는 다음 턴에 돌아옴(패시브 키워드 무시, Claude 해석) */
const CN_DECK=['slash','guard','kv_barrel','st_leak','st_twice','as_taut','re_compost','e_curse'];
/* 패시브 「아무것도」 (소유자 12월 11일): 모든 종류의 키워드 무시 — 커넥터에게 건 키워드 상태는 남지 않음 */
function cnKwClear(E){if(!E||E.key!=='connector')return;let n=0;for(const k of['weak','vuln','wkF','el','numb','bleed','weath','burn','steam','cool','crack','frost','para','coolPend'])if(E[k]){E[k]=0;n++}
  if(E.brandN&&E.brandN.length){E.brandN=[];n++}if(E.pmk&&E.pmk.lv){E.pmk.lv=0;n++}if(n)clog('아무것도: 키워드 무시','e')}
function cnDeckSwap(C){if(!C||!C.foes||!C.foes.some(f=>f.key==='connector'))return;const ids=CN_DECK.filter(id=>CARDS[id]);if(ids.length<5)return;
  for(const f of C.foes)if(f.key==='connector'){f.apMax=0;f.ap=0;f.traits=[]}/* 기믹 전용: 거리 · 무작위 특성 없음 */
  C.draw=shuffle(ids.map(id=>({uid:UID++,id,cn:1})));C.cnDeck=ids.length;C.loreOn=false;C.artOn=true;
  toast('덱 교체',`이 전투 동안 작품별 기본 카드 ${ids.length}장`);clog(`덱 교체: 이 전투 동안 작품별 기본 카드 ${ids.length}장 — ${ids.map(id=>CARDS[id].name).join(' · ')}`,'h')}
const CN_KIND={atk:'공격',def:'방어',sup:'지원'};
const cnKind=d=>d.type==='atk'?'atk':d.type==='def'?'def':'sup';
const cnQueue=()=>[...shuffle(CN_ORDER.slice()),'none'];
function cnFoe(){const C=S.C;if(!C||C.over||typeof liveFoes!=='function')return null;return liveFoes().find(f=>f.key==='connector')||null}
function cnNew(){return{q:cnQueue(),i:0,mode:null,shown:null,res:null,wrong:[],okN:0,retry:false,kinds:{},allow:null,pen:null,penDone:false,noMove:false,fire:false,ap0:null,near:false}}
const cnKey=cn=>cn.mode==='done'?cn.shown:cn.q[cn.i];

/* 궁극기를 커넥터 패에 올려 둠 (덱에서 뽑히지 않았어도 조건이 되면 반드시 나가게) */
function cnEnsureUlt(E){if(!E.hand||E.hand.includes(CN_ULT))return;for(const p of[E.fdeck,E.fdisc]){const j=p?p.indexOf(CN_ULT):-1;if(j>=0){p.splice(j,1);break}}E.hand.push(CN_ULT)}

/* ── 내 턴 시작 (드로우 뒤) — 예고 ↔ 전시 ── */
function cnTurnStart(){const C=S.C,E=cnFoe();if(!E)return;const cn=E.cn||(E.cn=cnNew());
  cnKwClear(E);
  if(C.cnDeck){const bk=C.exh.filter(x=>x.cn);if(bk.length){C.exh=C.exh.filter(x=>!x.cn);C.draw.push(...bk);clog(`아무것도: 소멸 무시 — ${bk.length}장 돌아옴`,'e')}let g=0;while(g++<20&&C.hand.length<Math.min(C.cnDeck,MAX_HAND)&&drawOne());}/* 강제 덱: 매 턴 8장 모두 패로 */
  for(const c of C.hand)if(c._cnKeep)delete c._cnKeep;
  cn.fire=false;cn.wrong=[];cn.okN=0;cn.pen=null;cn.penDone=false;cn.allow=null;cn.noMove=false;cn.res=null;cn.ap0=null;
  for(const t in cn.kinds)if(+t<C.turn-1)delete cn.kinds[t];
  if(cn.mode==='pre'){cn.mode='show';cnForce(E,cn)}
  else{cn.mode='pre';const w=CN_WORKS[cn.q[cn.i]];toast('전시 예고',`「${w.n}」`);clog(`${E.name}: 다음 턴 전시 — 「${w.n}」`,'e')}}
/* 전시 — 작품에 맞는 상태 · 행동 강제 */
function cnForce(E,cn){const C=S.C,k=cn.q[cn.i],w=CN_WORKS[k],N=CN_NUM;
  say(cn.retry?`아아... 어디까지 이야기했었죠? 아, "${w.n}"에 대해 이야기 중이었죠!`:w.line);cn.retry=false;
  toast('전시',`「${w.n}」`);clog(`${E.name}: 전시 — 「${w.n}」`,'h');cnEnsureUlt(E);
  if(k==='spear'){C.block=0;C.nullKinds=[...new Set([...(C.nullKinds||[]),'def'])];fxAt('player','방어도 0','info');clog('모든 것을 뚫는 창: 내 방어도 0 · 방어 카드 효과 없음','e')}
  else if(k==='shield'){E.block+=N.shield;fxAt('enemy',`+${N.shield} 방어도`,'block');clog(`모든 것을 막는 방패: ${E.name} 방어도 +${N.shield}`,'e')}
  else if(k==='hammer'){const b=Math.min(C.block,cnScale(E,N.crush));C.block-=b;fxAt('player',b?`파쇄 · 방어도 -${b}`:'파쇄','info');clog(`으스러트리는 망치: 파쇄 — 내 방어도 -${b}`,'e')}
  else if(k==='cocoon'){cn.noMove=true;if(C.hand.length)C.draw.push(C.hand.pop());fxAt('player','실에 묶임','info');clog('고치와 자연현상: 실에 묶임 — 이동 불가 · 드로우 -1','e')}
  else if(k==='cool'){const pv=cn.kinds[C.turn-1];cn.allow=pv&&pv.length?pv.slice():null;a2Give('cool',N.cool);clog(`냉매와 고정의 이상관념: 냉매 +${N.cool}${cn.allow?` · 지난 턴 갈래 ${cn.allow.map(x=>CN_KIND[x]).join(' · ')}`:''}`,'e')}
  else if(k==='frost'){const ok=C.hand.filter(c=>!CARDS[c.id].unplayable&&!(C.seal[c.uid]>0)),can=ok.filter(c=>!canPlay(c)),L=can.length?can:ok,fx0=C.cnDeck?C.hand.find(x=>x.id==='e_curse'&&!(C.seal[x.uid]>0)):null,c=fx0||(L.length?pick(L):null);
    if(c){cn.pen=c.id;fxAt('player','빨간펜','info');clog(`흘러내리는 서리: 「${CARDS[c.id].name}」에 빨간펜`,'e')}}
  else if(k==='heat'){C.pStr=(C.pStr||0)+N.str;fxAt('player',`힘 +${N.str}`,'info');clog(`터질듯한 열기: 힘 +${N.str}`,'e')}
  else if(k==='end')clog('모든 것의 끝: 퇴비 집하장을 쓰면 파훼','e')
  else clog('아무것도 없는: 강제 없음','e')}

/* ── 카드를 내기 전 · 낸 뒤 (playCardRaw) ── */
function cnPre(c,d){const E=cnFoe(),cn=E&&E.cn;if(!cn)return;cn.ap0=E.ap;cn.near=E.apMax>0&&E.ap<=E.apMax/2}
function cnWrong(E,cn,c,why){cn.wrong.push({id:c.id,uid:c.uid});fxAt('enemy','오답','info');clog(`오답 ${cn.wrong.length} — ${why}`,'e')}
function cnAfter(c,d,ctx){const C=S.C,E=cnFoe(),cn=E&&E.cn;cnKwClear(E);if(!cn||!cn.mode||cn.mode==='done')return;const kind=cnKind(d),k=cn.q[cn.i];
  (cn.kinds[C.turn]=cn.kinds[C.turn]||[]).includes(kind)||cn.kinds[C.turn].push(kind);
  const back=cn.ap0!=null&&alive(E)&&E.ap>cn.ap0;
  if(cn.mode==='show'){
    if(k==='spear'){if(kind==='def')cnWrong(E,cn,c,'방어 카드');else if(kind==='atk')cn.okN++}
    else if(k==='shield'){if(kind==='atk')cnWrong(E,cn,c,'공격 카드');else if(kind==='def')cn.okN++}
    else if(k==='hammer'){if(d.hammer&&kind==='atk')cn.okN++}/* 거리 없음 (소유자 12월 11일) — 망치질 카드를 쓰면 파훼 */
    else if(k==='cocoon'){if(back){E.ap=cn.ap0;clog('실에 묶임: 이동 불가 — 남은 거리가 늘지 않음','e')}if(kind==='atk')cnWrong(E,cn,c,'실을 끊음')}
    else if(k==='cool'){if(!cn.allow)cn.allow=[kind];else if(!cn.allow.includes(kind)){cnWrong(E,cn,c,'다른 갈래');
      if(!C.pFrozen&&!gs('coolImm')){C.pCool=0;C.pFrozen=true;C.pFrzN=(C.pFrzN||0)+1;C.pFrozenTurn=C.turn;toast('빙결','냉매가 터졌다 — 이번 턴은 더 행동할 수 없다');clog('냉매가 터짐 — 빙결 · 이번 턴 행동 불가','e')}}}
    else if(k==='frost'){if(cn.pen&&c.id===cn.pen&&!cn.penDone){cn.penDone=true;clog('흘러내리는 서리: 빨간펜 카드를 썼다')}}
    else if(k==='heat'){if(kind==='atk')cn.okN++}
    else if(k==='end'){if(c.id==='re_compost')cn.okN++}
    else if(k==='none')cnWrong(E,cn,c,'카드를 썼다')}
  /* 대사 (시나리오 기획서 커넥터) — 공격이 빗나갔을 때 · 좋은 공격을 받았을 때 */
  if(C.E===E&&alive(E)&&ctx&&ctx.hadAtk){if(!ctx.hit)say(pick(['행위예술인가요?','자세는 좋았지만 아쉽네요']));else if((C.cardHit||0)>=E.maxHp*.1)say(pick(['좋은 연격이에요','나쁘지 않군요']))}}

/* ── 내 턴 끝 (패를 버리기 전) — 파훼 · 오답 판정 ── */
function cnPassed(cn,k){return k==='spear'||k==='shield'||k==='hammer'||k==='heat'||k==='end'?cn.okN>0:k==='frost'?!cn.pen||cn.penDone:true}
function cnFreePrep(){const E=cnFoe(),cn=E&&E.cn;return!!(cn&&cn.freePrep)}
function cnEndTurn(){const C=S.C,E=cnFoe(),cn=E&&E.cn;if(!cn||cn.mode!=='show')return;const k=cn.q[cn.i],w=CN_WORKS[k],N=CN_NUM;cn.freePrep=false;
  if(k==='frost'&&cn.pen&&!cn.penDone){const c=C.hand.find(x=>x.id===cn.pen);if(c)c._cnKeep=1;cn.wrong.push({id:cn.pen,uid:c?c.uid:0});clog(`오답 ${cn.wrong.length} — 빨간펜 카드를 안 썼다`,'e')}
  if(k==='heat'&&!cn.okN){clog('터질듯한 열기: 공격하지 않았다 — 열기가 터진다','e');fxAt('player','열기 폭발','info');pIndirect(cnScale(E,N.burst),'터질듯한 열기');cn.wrong.push({id:null,uid:0});clog(`오답 ${cn.wrong.length} — 공격하지 않음`,'e')}
  cn.shown=k;cn.mode='done';
  if(cn.wrong.length){cn.res='wrong';cn.fire=true;cn.retry=true;cn.freePrep=true;cnEnsureUlt(E);E.c=Math.max(E.c||0,ACT[CN_ULT].cost||5);
    if(!E.ultArmed){E.ultArmed=CN_ULT;try{sfx('ult')}catch(e){}}
    if(k==='none')say('이런, 집중이 힘드셨나요?');
    toast('오답',`「${w.n}」 · 연결 ${cn.wrong.length}`);clog(`「${w.n}」 오답 ${cn.wrong.length} — 「${CN_ULT}」 · 같은 작품이 다시 걸린다`,'h');return}
  if(cnPassed(cn,k)){cn.res='ok';E.viewSkip=true;if(k==='none')say('네, 정말로 아무것도 없네요. 감상 타임입니다!');
    toast('파훼',`「${w.n}」 · 커넥터 1턴 감상`);clog(`「${w.n}」 파훼 — ${E.name} 1턴 감상`,'h');if(k==='none')return cnWin(E)}
  else{cn.res='pass';clog(`「${w.n}」: 오답은 없지만 강제를 따르지 않음 — 감상 없음`,'e')}
  cn.i++;if(cn.i>=cn.q.length){cn.q=cnQueue();cn.i=0}}

/* 「아무것도 없는」 파훼 = 전투 종료 (소유자 12월 11일) — 대사가 보인 뒤 승리 처리 */
async function cnWin(E){const C=S.C;clog('「아무것도 없는」 파훼 — 전시 종료','h');renderCombat();await wait(1800);if(S.C!==C||C.over)return;C.E=E;E.spared=true;renderCombat();winCombat({});const en=document.getElementById('enemy');if(en)en.classList.remove('dead')}

/* ── 승리 뒤 대화 (소유자 12월 11일) — 대사 · 선택지 문장은 소유자 글 그대로 ──
   · 처치가 아니라 전시가 끝난 것: 쓰러지는 연출 · 제압/살해 선택 없이 대화로 (실링 · 카드 보상은 그대로)
   · 악수 = 소속 (지금은 말뿐, 소유자 12월 11일) · 가만히 = 지지 · 두 갈래 모두 일정 주기마다 아쉬부티 공방의 선물 (소유자 12월 11일 확인)
   · 두 갈래 모두 아카데미 교재 (이미 있는 보유 아이템 acadbook)
   ★ 선물 내용(아쉬부티 공방 카드 1장)과 주기(CN_GIFT_H 시간)는 Claude 임시 값 · 그림은 자리 그림 */
const CN_GIFT_H=6;
function cnTalkEnd(kind){const r=S.run;if(!r)return;r.flags=r.flags||{};r.keep=r.keep||[];if(!r.keep.includes('acadbook'))r.keep.push('acadbook');
  if(kind==='join')r.flags.ashJoin=1;else r.flags.ashSup=1;r.ashGiftT=typeof t2Now==='function'?t2Now():0;try{save()}catch(e){}}
function cnGiftTick(){const r=S.run;if(!r||!r.flags||!(r.flags.ashSup||r.flags.ashJoin)||typeof t2Now!=='function'||typeof WS2==='undefined'||!WS2.ash)return;const now=t2Now();let g=0;
  while(now-(r.ashGiftT||0)>=CN_GIFT_H*60&&g++<4){r.ashGiftT=(r.ashGiftT||0)+CN_GIFT_H*60;const L=WS2.ash.cards.filter(x=>CARD_PRICE2[x]);if(!L.length)return;const id=pick(L);addToDeck(id);toast('아쉬부티 공방의 선물',`「${CARDS[id].name}」 — 카드 보관함으로`)}}
if(typeof SC_ART!=='undefined'&&typeof SC_CUT!=='undefined'){
  const hall=(arm)=>`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0a0c"/><rect y="68" width="160" height="22" fill="#121116"/><g fill="none" stroke="#2c2822" stroke-width="1.4"><rect x="18" y="16" width="26" height="34"/><rect x="58" y="12" width="22" height="30"/><rect x="122" y="18" width="24" height="32"/></g><ellipse cx="100" cy="36" rx="6" ry="7" fill="#3a3e48"/><path d="M88 78 Q90 46 100 46 Q110 46 112 78Z" fill="#3a3e48"/>${arm?'<path d="M92 54 L74 58" stroke="#3a3e48" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="58.5" r="2.6" fill="#4a4f5a"/>':''}<circle cx="97.6" cy="35" r="1" fill="#c9643c"/></svg>`;
  SC_ART.cnHall=hall(false);SC_ART.cnHand=hall(true);
  const W='커넥터',A='cnHall',gift=[{art:A,who:W,text:'"아 이건 제 개인적인 선물 입니다."'},{art:A,text:'아카데미 교재를 선물 받았다'}];
  SC_CUT.connector={lb:true,steps:[
    {art:A,who:W,text:'"작품 감상은 즐거우셨나요?"'},
    {choice:[{t:'그렇다고 답한다'},{t:'힘들었다고 답한다'},{t:'앵콜을 외친다',add:[{art:A,who:W,text:'"아쉽게도 오늘 공연은 여기 까지"'}]}]},
    {art:A,who:W,text:'"단도직입적으로 말하자면 저희 공방은 당신을 환영하고 있습니다."'},
    {art:A,who:W,text:'"이단아로서"'},
    {art:A,who:W,text:'"반역자로서"'},
    {art:A,who:W,text:'"작품을 보여드린 건, 그 진심을 확인하기 위한 과정 이였으니"'},
    {art:A,who:W,text:'"무례에 대한 용서를"'},
    {art:'cnHand'},
    {choice:[{t:'손을 받아 악수한다',fx:()=>cnTalkEnd('join'),add:gift},
      {t:'가만히 서 있는다',fx:()=>cnTalkEnd('sup'),add:[...gift,{art:A,who:W,text:'"확실히... 손을 잡지 않으시는 걸 보니 확실하시네요"'},{art:A,who:W,text:'"저희 공방은 당신을 응원합니다"'},{art:A,text:'아쉬부티 공방의 지지를 받기 시작했다'}]}]}]};
  if(typeof cutAfterWin==='function'){const _c=cutAfterWin;cutAfterWin=function(r,top){return top&&top.key==='connector'?'connector':_c(r,top)}}
}

/* ── 궁극기 「아무것도.」 — 한 번에 최대 체력의 25%, 방어도와 상관없이 · 반드시 적중 ── */
function cnUltIf(E){const cn=E&&E.cn;return!!(cn&&(cn.fire||(cn.mode==='show'&&cn.wrong.length>0)))}
function cnUltX(E){const cn=E&&E.cn;return Math.max(1,cn?cn.wrong.length:1)}
async function cnUltAfter(hit){const C=S.C,r=S.run,E=C.E,cn=E&&E.cn;if(!cn)return;
  {const dmg=Math.max(1,Math.round(r.maxHp*CN_NUM.ult));r.hp=Math.max(0,r.hp-dmg);fxAt('player',`-${dmg}`,'self t2');try{flashHurt(true)}catch(e){}clog(`「${CN_ULT}」: 최대 체력의 25% — 피해 ${dmg}`,'e');renderCombat();
    if(r.hp<=0){await wait(400);gameOver();return}}
  const ids=new Set(cn.wrong.map(x=>x.id).filter(Boolean));
  if(hit){let n=0;for(const c of C.hand)if(c._cnKeep||ids.has(c.id)){C.seal[c.uid]=1;n++}if(n){fxAt('player','작품 감상 중','info');clog(`연결점: 패에 남은 오답 카드 ${n}장 — 다음 턴까지 잠김`,'e')}}
  say('과정을 공유하는 것은 좋지만, 그래도 완성품만이 의미를 가진답니다');cn.fire=false;cn.wrong=[]}

/* ── 화면: 내 상태 칩 · 패 표시 · 액자 ── */
const cnEsc=s=>String(s).replace(/"/g,'&quot;');
function cnChips(){const E=cnFoe(),cn=E&&E.cn;if(!cn||!cn.mode)return[];const out=[],w=CN_WORKS[cnKey(cn)];
  if(cn.mode==='pre')out.push(`<span class="chip cn" data-full="예고 · ${cnEsc(w.n)}">예고 · ${w.n}</span>`);
  else{out.push(`<span class="chip cn on" data-full="전시 · ${cnEsc(w.n)}">전시 · ${w.n}</span>`);
    if(cn.mode==='show'&&cnKey(cn)==='cool'&&cn.allow)out.push(`<span class="chip cn" data-full="고정 · ${cn.allow.map(x=>CN_KIND[x]).join(' · ')}">고정 · ${cn.allow.map(x=>CN_KIND[x]).join(' · ')}</span>`);
    if(cn.mode==='show'&&cn.noMove)out.push('<span class="chip bad" data-full="실에 묶임">실에 묶임</span>');
    if(cn.wrong.length)out.push(`<span class="chip bad" data-full="오답 ${cn.wrong.length}">오답 ${cn.wrong.length}</span>`)}
  if(cn.freePrep)out.push('<span class="chip good" data-full="보관함 · 턴 소모 없음">보관함 · 턴 소모 없음</span>');
  return out}
/* 패의 카드 표시 — dim: 지금 내면 오답 · pen: 빨간펜 */
function cnHand(c){const E=cnFoe(),cn=E&&E.cn;if(!cn||cn.mode!=='show')return null;const k=cn.q[cn.i],d=CARDS[c.id];if(!d||d.unplayable)return null;const kind=cnKind(typeof cdef==='function'?cdef(c):d);
  return{dim:(k==='spear'&&kind==='def')||(k==='shield'&&kind==='atk')||(k==='cocoon'&&kind==='atk')||(k==='cool'&&!!cn.allow&&!cn.allow.includes(kind))||k==='none',
    pen:k==='frost'&&cn.pen===c.id&&!cn.penDone}}
const CN_INK='#c9643c',CN_LINE='#d8d2c4';
const CN_ART={
  spear:`<path d="M13 68 44 14" stroke="${CN_LINE}" stroke-width="2.2"/><path d="M44 14l-2 9 7-4z" fill="${CN_LINE}"/><path d="M27 40l-7-3m9 1-2-8m3 12 7 2" stroke="${CN_INK}" stroke-width="1.6"/>`,
  shield:`<circle cx="30" cy="40" r="23" fill="none" stroke="${CN_LINE}" stroke-width="2.4"/><circle cx="30" cy="40" r="15" fill="none" stroke="${CN_LINE}" stroke-width="1" opacity=".5"/><path d="M27 37l6 6m0-6-6 6" stroke="${CN_INK}" stroke-width="2"/>`,
  hammer:`<path d="M34 12 22 44" stroke="${CN_LINE}" stroke-width="3"/><rect x="12" y="42" width="24" height="12" rx="2" transform="rotate(-20 24 48)" fill="${CN_LINE}"/><path d="M8 66h44" stroke="${CN_LINE}" stroke-width="1.6"/><path d="M12 60l-4-5m40 5 5-6m-14 4 2-7" stroke="${CN_LINE}" stroke-width="1.4"/><path d="M44 56l5-9" stroke="${CN_INK}" stroke-width="2"/>`,
  cocoon:`<path d="M30 6v12" stroke="${CN_LINE}" stroke-width="1.2"/><ellipse cx="30" cy="42" rx="12" ry="24" fill="none" stroke="${CN_LINE}" stroke-width="2"/><path d="M19 32q11 6 22 0M18 42q12 7 24 0M19 52q11 6 22 0" fill="none" stroke="${CN_LINE}" stroke-width="1.1"/><path d="M30 26v30" stroke="${CN_INK}" stroke-width="1.8"/>`,
  cool:`<g fill="none" stroke="${CN_LINE}" stroke-width="1.6"><path d="M10 30l5-9 5 9-5 9z"/><path d="M22 30l5-9 5 9-5 9z"/><path d="M10 54l5-9 5 9-5 9z"/><path d="M22 54l5-9 5 9-5 9z"/><path d="M34 54l5-9 5 9-5 9z"/></g><path d="M35 33l9-6 3 10-9 5z" fill="none" stroke="${CN_INK}" stroke-width="1.8"/>`,
  frost:`<path d="M8 10h44" stroke="${CN_LINE}" stroke-width="2.4"/><path d="M14 10v22q0 5 3 0V10M26 10v34q0 6 3 0V10M40 10v16q0 5 3 0V10" fill="none" stroke="${CN_LINE}" stroke-width="1.5"/><path d="M27.5 54q-4 6 0 9 4-3 0-9z" fill="${CN_INK}"/>`,
  heat:`<path d="M12 24q18-16 36 0v32q-18 16-36 0z" fill="none" stroke="${CN_LINE}" stroke-width="2"/><path d="M30 20l-4 12 7 6-5 10 4 10M26 32l-8 3M33 38l9-2" fill="none" stroke="${CN_INK}" stroke-width="1.7"/>`,
  end:`<path d="M30 8v40" stroke="${CN_LINE}" stroke-width="2"/><path d="M12 68h36" stroke="${CN_LINE}" stroke-width="1.4" opacity=".6"/><circle cx="30" cy="58" r="3.2" fill="${CN_INK}"/>`,
  none:`<circle cx="30" cy="30" r="8" fill="${CN_LINE}" opacity=".12"/><path d="M14 68q0-22 16-22t16 22z" fill="${CN_LINE}" opacity=".12"/>`,
};
function cnRender(){const C=S.C,old=document.getElementById('cnFrame'),E=C&&!C.over&&S.screen==='combat'?cnFoe():null,cn=E&&E.cn,host=document.getElementById('enemy');
  if(!cn||!cn.mode||E!==C.E||!host){if(old)old.remove();return}
  let el=old;if(!el||el.parentNode!==host){if(old)old.remove();el=document.createElement('div');el.id='cnFrame';host.appendChild(el)}
  const k=cnKey(cn),w=CN_WORKS[k],open=cn.mode!=='pre',bad=cn.wrong.length>0||cn.res==='wrong',sig=[k,cn.mode,cn.res,bad,cn.retry].join('|');
  if(el._sig===sig)return;el._sig=sig;
  el.className=(open?'open':'veil')+(bad?' bad':'')+(cn.res==='ok'?' ok':'')+(cn.mode==='pre'&&cn.retry?' again':'');
  el.innerHTML=`<div class="cf-glass"><svg viewBox="0 0 60 80" aria-hidden="true">${open?CN_ART[k]||'':''}</svg><i class="cf-cloth"></i></div><div class="cf-name">${w.n}</div>`}

/* 상태 창 설명 (칩을 누르면 캐릭터 창 맨 위에 뜸) */
if(typeof STATUS_INFO!=='undefined'){
  /* 앞에 넣음 — 작품 이름에 든 '열기' · '냉매' 같은 말이 다른 상태 설명에 먼저 걸리지 않게 */
  STATUS_INFO.unshift([/^예고 · /,'다음 턴에 전시 · 작품에 맞는 상태나 행동 강제']);
  for(const k in CN_WORKS)STATUS_INFO.unshift([new RegExp('^전시 · '+CN_WORKS[k].n),CN_WORKS[k].rule]);
  STATUS_INFO.unshift([/^고정 · /,'지난 턴에 쓴 갈래 · 이 갈래만 쓰면 파훼'],[/^실에 묶임/,'이동 불가 · 남은 거리를 늘릴 수 없음'],[/^오답 \d/,'턴이 끝날 때 「아무것도.」 · 최대 체력의 25% 피해'],[/^보관함 · 턴 소모 없음/,'다시 걸린 작품의 전시가 끝날 때까지 전투 중 보관함을 써도 턴 유지']);
}
