"use strict";
/* ===== V2.43.97.32 무기 · 둔기 · 창 사건 (웹게임 문서: 다음에 적용할 변경안 → 확정)
   무기 9종(검·창·망치 × 조잡한·가공된·멋들어진) + 노르드교 무기, 무기 보관함과 바꿔 들기, 1장 상점 무기 칸
   둔기 거리 규칙: 가까움 = 남은 거리 50% 이하 · 가까울 때만 공격 · 멀 때 쓰면 공격 위력만큼 방어도 · 가까울 때 내 체력바에 놓으면 방어도
   둔기 카드, 둔기 숙련도(자세 4 · 합성 4 · 패시브 4), 창 사건 */

/* ---------- 카드 ---------- */
Object.assign(CARDS,{
  h_hit:{name:'때리기',hammer:1,cost:1,type:'atk',rar:'common',d:[A(60,90)],text:'공격 60~90',flavor:''},
  h_strike:{name:'치기',hammer:1,cost:2,type:'atk',rar:'adv',d:[A(140,200)],text:'공격 140~200',flavor:''},
  h_break:{name:'깨뜨리기',hammer:1,cost:1,type:'atk',rar:'common',shatter:1,d:[A(80,110)],text:'공격 80~110\n파쇄',flavor:''},
  h_bone:{name:'뼈 노리기',hammer:1,cost:0,type:'skill',rar:'common',text:'이번 턴 다음 둔기 공격 적중 시 골절',flavor:''},
  h_shield:{name:'방패째 치기',hammer:1,cost:1,type:'atk',rar:'common',d:[A(70,100)],text:'공격 70~100\n대상에게 방어도가 있으면 적중 시 골절',flavor:''},
  h_double:{name:'덧치기',hammer:1,cost:2,type:'atk',rar:'adv',d:[A(150,200)],text:'공격 150~200\n골절 대상이면 골절 1턴 연장',flavor:''},
  h_pierce:{name:'꿰뚫어 부수기',hammer:1,cost:2,type:'atk',rar:'adv',shatter:1,shPass:1,d:[A(140,190)],text:'공격 140~190\n파쇄\n방어도를 전부 깨면 남은 위력의 50%가 체력으로',flavor:''},
  h_sweep:{name:'휩쓸어 부수기',hammer:1,cost:2,type:'atk',rar:'adv',shatter:1,d:[A(100,140)],text:'공격 100~140\n광역 가중치 2\n파쇄',flavor:''},
  h_pull:{name:'끌어당기기',hammer:1,cost:1,type:'skill',rar:'adv',text:'대상 남은 거리 -2',flavor:''},
  h_crush:{name:'분쇄',hammer:1,cost:3,type:'atk',rar:'uncommon',d:[A(280,380)],text:'공격 280~380\n골절 대상이면 깨짐 1단계',flavor:''},
  h_wall:{name:'성벽 부수기',hammer:1,cost:3,type:'atk',rar:'uncommon',shatter:1,d:[A(300,420)],text:'공격 300~420\n파쇄\n깨뜨린 방어도 100마다 대상 골절 1턴',flavor:''},
  h_sound:{name:'부서지는 소리',hammer:1,cost:2,type:'atk',rar:'uncommon',d:[A(120,160)],xFn:C=>1+Math.min(.75,.15*(C.fracN||0)),text:'공격 120~160\n이번 전투에서 골절을 건 횟수마다 위력 +15%, 최대 +75%',flavor:''},
  /* 둔기 숙련도 자세 */
  hm_spin:{name:'회전 견제',hammer:1,cost:1,type:'atk',rar:'mastery',d:[A(90,130)],text:'공격 90~130\n빗나가면 대상 남은 거리 -1',flavor:''},
  hm_lift:{name:'들어 올리기',hammer:1,cost:1,type:'atk',rar:'mastery',d:[A(100,140)],text:'공격 100~140',flavor:''},
  hm_throw:{name:'던져 찍기',hammer:1,cost:1,type:'atk',rar:'mastery',throwAny:1,d:[A(90,130)],text:'공격 90~130\n거리와 상관없이 공격\n턴당 사용 횟수 = 가진 망치 수',flavor:''},
  hm_drop:{name:'내려부수기',hammer:1,cost:2,type:'atk',rar:'mastery',d:[A(200,260)],text:'공격 200~260',flavor:''},
  /* 둔기 합성 */
  hf_spin:{name:'진회전',hammer:1,cost:4,type:'atk',rar:'mastery',d:[A(300,420)],text:'공격 300~420\n광역 가중치 3\n다음 턴부터 회전률',flavor:''},
  hf_big:{name:'대강타',hammer:1,cost:3,type:'atk',rar:'mastery',d:[A(320,450)],text:'공격 320~450\n다음 턴부터 연쇄골절',flavor:''},
  hf_inert:{name:'관성 연타',hammer:1,cost:3,type:'atk',rar:'mastery',d:[A(60,90),A(60,90),A(60,90),A(60,90)],text:'공격 60~90 ×4\n다음 턴부터 관성의 법칙',flavor:''},
  hf_heavy:{name:'천근추',hammer:1,cost:4,type:'atk',rar:'mastery',d:[A(400,560)],text:'공격 400~560\n다음 턴부터 천근',flavor:''}
});
/* 망치 돌리기 · 뼈와 살의 해체학도 둔기 카드 */
CARDS.e_spin.hammer=1;CARDS.e_anat.hammer=1;
Object.assign(CARD_PRICE,{h_hit:45,h_break:70,h_bone:55,h_shield:65,h_strike:170,h_double:180,h_pierce:190,h_sweep:190,h_pull:150,h_crush:320,h_wall:340,h_sound:300});
/* 카드 등급 고급 (일반과 희귀 사이) */
CARD_GRADE.adv='adv';GRADE.adv='고급';GRADE_RANK.adv=1.5;TMP_PRICE.adv=160;
const HM_FUSE=new Set(['hf_spin','hf_big','hf_inert','hf_heavy']);

/* ---------- 무기 ---------- */
const WPN_SHOP=['w_s1','w_s2','w_s3','w_p1','w_p2','w_p3','w_h1','w_h2','w_h3'];
const WPN_PRICE={1:150,2:600,3:1500};
const wbagOf=r=>r.wbag||(r.wbag=[]);
const ownWpn=(r,k)=>r.weapon===k||wbagOf(r).includes(k);
const hammerN=()=>{const r=S.run;if(!r)return 0;if(r.train)return 1;return(WCLS[r.weapon]==='둔기'?1:0)+wbagOf(r).filter(k=>WCLS[k]==='둔기').length};
function wpnGive(k,msg){const r=S.run;if(!WEAPON[k])return;wbagOf(r).push(k);toast('무기',`「${WEAPON[k].n}」 — ${msg||'장비 보관함으로'}`);save()}
/* 무기를 바꿔 들면 그 무기로 쓸 수 없는 덱 카드는 카드 보관함으로 */
function wpnEquip(i){const r=S.run,b=wbagOf(r),k=b[i];if(!k||!WEAPON[k])return;b.splice(i,1);if(r.weapon)b.push(r.weapon);r.weapon=k;
  const out=r.deck.filter(c=>!wpnOk(c.id));r.store=r.store||[];for(const c of out){r.deck.splice(r.deck.indexOf(c),1);r.store.push(c)}
  toast('무기',`「${WEAPON[k].n}」 장착${out.length?` · 쓸 수 없는 카드 ${out.length}장은 카드 보관함으로`:''}`);save()}
/* 1장 상점 무기 칸: 아직 없는 무기 중 무작위 (조잡한 50% · 가공된 35% · 멋들어진 15%) */
function shopWeapon(r){const left=WPN_SHOP.filter(k=>!ownWpn(r,k));if(!left.length)return null;
  let t=wpick({1:50,2:35,3:15});for(let i=0;i<3;i++){const L=left.filter(k=>WEAPON[k].tier==+t);if(L.length){const k=pick(L);return{k,price:Math.round(WPN_PRICE[t]*shopMul())}}t=t==1?2:t==2?3:1}return null}

/* ---------- 둔기 거리 규칙 ---------- */
const hamClose=E=>distOf(E)<=.5;
const hamDual=id=>{const d=id&&CARDS[id];return!!(d&&d.hammer&&d.type==='atk')};
/* 망치 카드가 이번에 공격인지 방어도인지 */
function hamMode(c){const d=CARDS[c.id],C=S.C;if(!d||!d.hammer||d.type!=='atk')return null;if(C.hamSelf)return'block';if(d.throwAny)return'atk';return hamClose(C.E)?'atk':'block'}
function hamDeny(c){const C=S.C;if(c.id==='hm_throw'){const u=C.throwT&&C.throwT.t===C.turn?C.throwT.n:0;if(u>=hammerN())return`이번 턴에 던질 망치가 없습니다 · ${u}/${hammerN()}`}return null}
function hamFrac(E,n,why){const C=S.C;if(!E||!alive(E))return;E.fracEnd=Math.max(E.fracEnd!=null&&E.fracEnd>=C.turn?E.fracEnd:C.turn,C.turn+(n||2));C.fracN=(C.fracN||0)+1;fxAt('enemy','골절','info');clog(`${why?why+': ':''}${E.name}에게 골절 (턴 시작 불씨 -1, ${E.fracEnd-C.turn+1}턴)`)}
function crackOn(E,n,why){const C=S.C;if(!E||!alive(E))return;E.crack=Math.min(3,(E.crack||0)+(n||1));E.crackT=C.turn;fxAt('enemy',`깨짐 ${E.crack}단계`,'info');clog(`${why?why+': ':''}${E.name} 깨짐 ${E.crack}단계`)}
/* 카드를 내기 직전: 방어도 쓰기인지 정하고 대상 상태를 기억 */
function hamBefore(c,U){const C=S.C,d=CARDS[c.id];C.curHam=!!(d&&d.hammer&&d.type==='atk');C.hamBlk=C.curHam&&hamMode(c)==='block';C.hamSelf=false;C.hamBlk0=!!(C.E&&C.E.block>0);C.hamFr0=!!(C.E&&eFracOn(C.E));C.shBroke=0;
  if(U&&c.id==='hm_throw'){C.throwT=C.throwT&&C.throwT.t===C.turn?{t:C.turn,n:C.throwT.n+1}:{t:C.turn,n:1}}
  if(C.hamBlk)clog(`${d.name}: ${C.E&&!hamClose(C.E)?'멀어서':'내 체력바에 놓아'} 공격 위력만큼 방어도`)}
/* 공격 주사위가 적중할 때마다 (카드 공격) */
function hamHit(E){const C=S.C;C.hdT=C.hdT&&C.hdT.t===C.turn?{t:C.turn,n:C.hdT.n+1}:{t:C.turn,n:1};if(!C.curHam||C.hamBlk)return;
  if(pasOn('rot')&&(C.rot||0)<5){C.rot=(C.rot||0)+1;clog(`회전률: 회전 ${C.rot}`)}
  if(pasOn('chainF'))hamFrac(E,2,'연쇄골절');
  if(pasOn('heavy'))crackOn(E,1,'천근');
  if(C.boneArm){C.boneArm=false;hamFrac(E,2,'뼈 노리기')}}
/* 카드를 다 낸 뒤 */
function hamAfter(c,hitAny,hadAtk){const C=S.C,E=C.E,id=c.id;
  if(id==='h_bone'){C.boneArm=true;clog('뼈 노리기: 이번 턴 다음 둔기 공격 적중 시 골절');return}
  if(id==='h_pull'){if(E&&alive(E)&&!E.noAct&&E.apMax>0){const a0=E.ap;E.ap=Math.max(1,E.ap-2);if(E.ap<a0)clog(`끌어당기기: ${E.name} 남은 거리 -${a0-E.ap}`)}return}
  if(!C.curHam||C.hamBlk)return;
  const w=wNow();if(w&&w.hb&&hadAtk&&hamClose(E))gainBlock(w.hb,0,WEAPON[S.run.weapon].n);
  if(id==='hm_spin'&&hadAtk&&!hitAny&&E&&alive(E)&&!E.noAct&&E.apMax>0){const a0=E.ap;E.ap=Math.max(1,E.ap-1);if(E.ap<a0)clog(`회전 견제: 빗나감 → ${E.name} 남은 거리 -1`)}
  if(!hitAny||!E||!alive(E))return;
  if(id==='h_shield'&&C.hamBlk0)hamFrac(E,2,'방패째 치기');
  if(id==='h_double'&&C.hamFr0){E.fracEnd+=1;clog(`덧치기: ${E.name} 골절 1턴 연장`)}
  if(id==='h_crush'&&C.hamFr0)crackOn(E,1,'분쇄');
  if(id==='h_wall'&&C.shBroke>=100)hamFrac(E,Math.floor(C.shBroke/100),`성벽 부수기 (방어도 ${C.shBroke})`)}
/* 관성의 법칙: 턴 종료 시 그 턴 적중한 공격 주사위 수 × 25 */
function inertiaEnd(){const C=S.C;if(!pasOn('inertia'))return;const n=C.hdT&&C.hdT.t===C.turn?C.hdT.n:0;if(!n||!C.E||!alive(C.E))return;fixedDmg(n*25,`관성의 법칙 ${n}회`)}
const HM_PAS={hf_spin:['rot','회전률'],hf_big:['chainF','연쇄골절'],hf_inert:['inertia','관성의 법칙'],hf_heavy:['heavy','천근']};
STATUS_INFO.push([/^회전률/,'둔기 공격 적중마다 회전 1 · 회전 1당 공격 +10% · 회피 -5 · 최대 5 · 전투 동안 유지'],[/^회전 /,'회전 1당 공격 +10% · 회피 -5 · 최대 5'],[/^연쇄골절/,'둔기 공격 적중 시 골절 · 전투 동안 유지'],[/^관성의 법칙/,'턴 종료 시 그 턴 적중한 공격 주사위 수 × 25 피해 · 전투 동안 유지'],[/^천근/,'둔기 공격 적중 시 깨짐 1단계 · 전투 동안 유지']);

/* ---------- 창 사건 (1장 1~9막 중 무작위 한 막) ---------- */
EV1.spear={title:'붉은 천을 감은 창',scene:'ash',nodes:{
  start:{L:[['p','창의 깃대에 붉은 천을 감은 3명이 있다.']],C:[{b:'말을 걸어 본다',go:'talk'},{b:'그냥 지나간다',go:'pass'}]},
  pass:{L:[['y','아무 일도 일어나지 않았다']],end:1},
  talk:{L:[['s','"대련 신청인가? 아니면 우리 분파에도 드디어 관심이? 뭐 어찌 됐든 무슨 용건이지?"']],
    C:[{b:'제자로 받아 달라고 한다',go:'pupil'},{b:'창을 쥐어 보고 싶다고 한다',go:'hold'},{b:'대련 신청을 한다',go:'duel'}]},
  pupil:{L:[['s','"스승님의 허락은 없지만 그럼 막내 제ㅈ"'],['s','"아 아픕니다 사형!!"'],['s','"아야.. 아무래도 안 될 것 같구나 내 이 비공식으로라도 제자로 삼게 비급서라도 주마"'],['y','창무의 비급서를 받았다']],fx(r){spBookGive(r)},end:1},
  hold:{L:[['s','"어때? 가볍지? 특제로 가공한 창이다 생각보다 다루기 힘들지만 잘 쓰면 나처럼 강하지"']],
    C:[{b:'하나 달라고 한다',go:'ask'},{b:'멋지다고 하고 자신도 가지고 싶다고 한다',go:'praise'}]},
  ask:{L:[['s','"응? 으음.."'],['s','"대련해서 이기면 내 권한으로 하나 주지"']],
    C:[{b:'대련한다',tags:[['전투 · 대련 상대 1명','fight']],fight:()=>[spSparFoe()],after:'win',spar1:1}]},
  praise:{L:[['s','"크으으 드디어 알아보는 자가 나타났군 자 가지세나 자네도 연습하면 우리의 동포가 될 수 있다네!"'],['y','창무의 비급서와 노르드교 가공된 창을 얻었다']],fx(r){spBookGive(r);spSpearGive(r)},end:1},
  duel:{L:[['s','"어디 한번 싸워 보세나 자네의 검과 우리의 창은 어디까지 닮아 있을지!"']],
    C:[{b:'대련한다',tags:[['전투 · 대련 상대 1명','fight']],fight:()=>[spSparFoe()],after:'win',spar1:1}]},
  win:{L:[['y','창무의 비급서와 노르드교 가공된 창을 얻었다'],['y','노르드교 창비무파를 알게 되었다']],fx(r){spBookGive(r);spSpearGive(r);r.flags.spSect=1},end:1},
  lose:{L:[['s','"자네는 강하다네 정진하게나"'],['y','아무것도 얻지 못했다']],end:1}}};
function spBookGive(r){r.flags=r.flags||{};r.flags.spBook=1;r.keep=r.keep||[];if(!r.keep.includes('spbook'))r.keep.push('spbook')}
function spSpearGive(r){if(!ownWpn(r,'n_spear'))wbagOf(r).push('n_spear')}
function spSparFoe(){const e=makeEnemy('cultist');e.name='노르드교 창비무파';e.rwNormal=1;e.spar1=1;return e}
const KEEP_ITEM={spbook:{n:'창무의 비급서',t:'창 숙련도 2배'},acadbook:{n:'아카데미 교재',t:'보유 시 패시브 예술적 감각 해금'}};
