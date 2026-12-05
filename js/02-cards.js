"use strict";
/* ================= card data (웹게임 문서 기준) ================= */
const ultMk=()=>{const C=S.C,E=C&&!C.over&&C.E,l=E&&E.pmk?E.pmk.lv:0;return l?ROMAN[l]:'0'},ultPurge=()=>{const C=S.C;return C&&!C.over?Math.min(3,C.pPurge||0):0};
const CARDS={
  /* 범용 — 공격 */
  e_rend:{name:'뜯어지는 강타',cost:1,type:'atk',rar:'common',d:[A(80,120)],text:'공격 80~120',flavor:''},
  e_curse:{name:'말뿐인 저주',cost:1,type:'atk',rar:'common',d:[A(6,10)],text:'공격 6~10',flavor:''},
  gap:{name:'빈틈 노리기',cost:1,type:'atk',rar:'common',d:[A(50,70)],vuln:1,text:'공격 50~70\n적중 시 취약 1',flavor:''},
  e_admon:{name:'훈계',cost:1,type:'atk',rar:'common',admon:10,text:'대상에게 약화 10',flavor:''},
  smash:{name:'내려찍기',cost:2,type:'atk',rar:'common',d:[A(130,190)],text:'공격 130~190',flavor:''},
  c_est:{name:'견적 내기',cost:1,type:'atk',rar:'adv',d:[A(30,40)],text:'공격 30~40\n적중 시 힘 +20',flavor:''},
  hook:{name:'등반가의 갈고리',cost:1,type:'atk',rar:'adv',d:[A(70,105)],text:'공격 70~105\n이번 턴 방어 카드로 방어도를 얻었으면 데미지 2배',flavor:''},
  e_charge:{name:'무리한 돌격',cost:1,type:'atk',rar:'adv',acc:-30,selfVuln:3,d:[A(120,180)],text:'공격 120~180\n명중률 -30%\n사용 후 자신에게 취약 3',flavor:''},
  e_bash:{name:'박 살',cost:2,type:'atk',rar:'adv',d:[A(140,210)],xFn:(C,E)=>eFracOn(E)?1.5:1,text:'공격 140~210\n골절 대상에게 데미지 +50%',flavor:''},
  mimic:{name:'어딘가의 무구',cost:2,type:'atk',rar:'adv',acc:-40,d:[A(140,190)],text:'명중 -40%\n공격 140~190\n적중 실패 시 방어도 100',flavor:''},
  e_crush:{name:'으스러트리기',cost:2,type:'atk',rar:'adv',frac:1,d:[A(100,150)],text:'공격 100~150\n적중 시 골절',flavor:''},
  e_excom:{name:'파문 선고',cost:2,type:'atk',rar:'adv',text:'대상의 패에서 가장 많이 든 카드에 낙인\n낙인 카드를 낼 때마다 체력 -3',flavor:''},
  e_shatter:{name:'파쇄',cost:2,type:'atk',rar:'adv',shatter:1,d:[A(120,180)],text:'공격 120~180\n방어도가 있으면 방어도에만 2배 데미지',flavor:''},
  /* 범용 — 방어 */
  guard:{name:'막기',cost:1,type:'def',rar:'start',d:[D(35,50)],text:'방어 35~50',flavor:''},
  prayer:{name:'닿지 않는 기도',cost:1,type:'def',rar:'common',d:[D(30,45)],draw:1,text:'방어 30~45\n드로우 1',flavor:''},
  duck:{name:'몸 낮추기',cost:1,type:'def',rar:'common',d:[V(10,16),D(15,25)],text:'회피 10~16\n방어 15~25',flavor:''},
  c_stance:{name:'자세잡기',cost:1,type:'def',rar:'adv',d:[D(50,50)],text:'방어 50\n힘 +20',flavor:''},
  shield:{name:'방패 세우기',cost:2,type:'def',rar:'uncommon',d:[D(90,130)],text:'방어 90~130',flavor:''},
  /* 범용 — 지원 */
  breath:{name:'숨 고르기',cost:0,type:'skill',rar:'start',draw:1,text:'드로우 1',flavor:''},
  hardtack:{name:'딱딱한 건빵',cost:0,type:'skill',rar:'common',heal:14,gainE:1,text:'체력 14 회복\n불씨 1 회복',flavor:''},
  tidy:{name:'정리',cost:0,type:'skill',rar:'common',text:'패에서 최대 3장 버림\n버린 장수만큼 드로우',flavor:''},
  ornament:{name:'파편 장식',cost:0,type:'skill',rar:'adv',text:'이번 턴 다음 카드 불씨 -1',flavor:''},
  temper:{name:'단련',cost:1,type:'power',rar:'adv',text:'지속\n이번 전투 동안 공격 카드 데미지 +25',flavor:''},
  steam:{name:'어딘가의 뜨거움',cost:1,type:'skill',rar:'adv',text:'다음 턴 불씨 +2',flavor:''},
  /* 검·창 — 공격 */
  slash:{name:'어설픈 베기',sword:1,cost:1,type:'atk',rar:'start',d:[A(60,90)],text:'공격 60~90',flavor:''},
  stab:{name:'찌르기',cost:0,type:'atk',rar:'common',d:[A(30,50)],text:'공격 30~50',flavor:''},
  ms_slash:{name:'베기',sword:1,cost:1,type:'atk',rar:'common',d:[A(100,150)],text:'공격 100~150',flavor:''},
  double:{name:'연속 베기',cost:1,type:'atk',rar:'common',d:[A(40,55),A(40,55)],text:'공격 40~55 × 2',flavor:''},
  parry:{name:'흘려 베기',cost:1,type:'atk',rar:'common',text:'패링\n이번 턴 회피 +10\n회피 성공 시 공격 90~120',flavor:''},
  f_pi:{name:'피륙',sword:1,cost:3,type:'atk',rar:'adv',ap:2,d:[A(200,430)],text:'공격 200~430\n남은 거리 2 감소',flavor:''},
  /* 창 — 공격 */
  sp_butt:{name:'자루 치기',cost:0,type:'atk',rar:'common',d:[A(60,90),D(30,45)],text:'남은 거리 30% 이하일 때 사용\n공격 60~90\n방어 30~45',flavor:''},
  sp_counter:{name:'맞찌르기',cost:1,type:'atk',rar:'adv',d:[A(200,260)],text:'대상 남은 거리가 1일 때 사용\n공격 200~260',flavor:''},
  /* 둔기 — 공격 */
  h_break:{name:'깨뜨리기',hammer:1,cost:1,type:'atk',rar:'common',shatter:1,d:[A(80,110)],text:'공격 80~110\n파쇄',flavor:''},
  h_hit:{name:'때리기',hammer:1,cost:1,type:'atk',rar:'common',d:[A(60,90)],text:'공격 60~90',flavor:''},
  h_shield:{name:'방패째 치기',hammer:1,cost:1,type:'atk',rar:'common',d:[A(70,100)],text:'공격 70~100\n대상에게 방어도가 있으면 적중 시 골절',flavor:''},
  h_pierce:{name:'꿰뚫어 부수기',hammer:1,cost:2,type:'atk',rar:'adv',shatter:1,shPass:1,d:[A(140,190)],text:'공격 140~190\n파쇄\n방어도를 전부 깨면 남은 위력의 50%가 체력으로',flavor:''},
  h_double:{name:'덧치기',hammer:1,cost:2,type:'atk',rar:'adv',d:[A(150,200)],text:'공격 150~200\n골절 대상이면 골절 1턴 연장',flavor:''},
  h_strike:{name:'치기',hammer:1,cost:2,type:'atk',rar:'adv',d:[A(140,200)],text:'공격 140~200',flavor:''},
  h_sweep:{name:'휩쓸어 부수기',hammer:1,cost:2,type:'atk',rar:'adv',shatter:1,d:[A(100,140)],text:'공격 100~140\n광역 가중치 2\n파쇄',flavor:''},
  h_sound:{name:'부서지는 소리',hammer:1,cost:2,type:'atk',rar:'uncommon',d:[A(120,160)],xFn:C=>1+Math.min(.75,.15*(C.fracN||0)),text:'공격 120~160\n이번 전투에서 골절을 건 횟수마다 위력 +15%, 최대 +75%',flavor:''},
  h_crush:{name:'분쇄',hammer:1,cost:3,type:'atk',rar:'uncommon',d:[A(280,380)],text:'공격 280~380\n골절 대상이면 깨짐 1단계',flavor:''},
  e_anat:{name:'뼈와 살의 해체학',cost:3,type:'atk',rar:'uncommon',d:[A(360,540)],text:'상대가 남은 거리 소모로 한 번 이상 행동했을 때 사용\n공격 360~540',flavor:''},
  h_wall:{name:'성벽 부수기',hammer:1,cost:3,type:'atk',rar:'uncommon',shatter:1,d:[A(300,420)],text:'공격 300~420\n파쇄\n깨뜨린 방어도 100마다 대상 골절 1턴',flavor:''},
  /* 둔기 — 지원 */
  e_spin:{name:'망치 돌리기',cost:0,type:'skill',rar:'common',draw:1,text:'드로우 1',flavor:''},
  h_bone:{name:'뼈 노리기',hammer:1,cost:0,type:'skill',rar:'common',text:'이번 턴 다음 둔기 공격 적중 시 골절',flavor:''},
  h_pull:{name:'끌어당기기',hammer:1,cost:1,type:'skill',rar:'adv',text:'대상 남은 거리 -2',flavor:''},
  /* 노르드교 무기 전용 — 공격 */
  n_weak:{name:'약점 노리기',cost:1,type:'atk',rar:'common',nord:1,d:[A(30,50)],text:'공격 30~50\n약점 노출 대상에게 이번 턴 카드를 쓸 때마다 추가타 15~25, 최대 3회',flavor:''},
  n_tear:{name:'약점 찢기',cost:1,type:'atk',rar:'common',nord:1,d:[A(60,90)],xFn:(C,E)=>pExpo(E)?1.25:1,text:'공격 60~90\n약점 노출 대상에게 데미지 +25%',flavor:''},
  n_force:{name:'표식 강제 부여',cost:1,type:'atk',rar:'adv',nord:1,d:[A(30,50)],text:'공격 30~50\n적중 시 표식Ⅰ\n표식이 있으면 2턴 동안 유지',flavor:''},
  /* 검 숙련도 — 자세 */
  ms_flash:{name:'일섬',sword:1,cost:0,type:'atk',rar:'mastery',d:[A(75,95)],crit:1,text:'공격 75~95\n치명타 관련 카드\n치명타 시 드로우 +1',flavor:''},
  ms_kendo:{name:'검도',sword:1,cost:1,type:'atk',rar:'mastery',d:[A(100,150),D(5,50)],hold:true,text:'공격 100~150\n방어 5~50\n방어도 유지',flavor:''},
  ms_kendo2:{name:'발도술',sword:1,cost:1,type:'atk',rar:'mastery',d:[A(50,100)],text:'공격 50~100\n패에 같은 카드가 있으면 불씨 1을 소모해 재사용\n재사용은 남은 거리 줄지 않음',flavor:''},
  ms_split:{name:'갈라내기',sword:1,cost:2,type:'atk',rar:'mastery',d:[A(150,200)],draw:1,text:'공격 150~200\n드로우 1',flavor:''},
  /* 검 숙련도 — 합성 */
  f_yeon:{name:'연속절단',sword:1,cost:1,type:'atk',rar:'mastery',d:[A(50,50)],text:'불씨 1 + 패의 다른 카드 수\n패를 전부 버리고 공격 50 + 버린 장수×10\n버린 장수만큼 재사용',flavor:''},
  f_ryeo:{name:'해체 검식',sword:1,cost:3,type:'atk',rar:'mastery',ap:2,draw:2,d:[A(150,450)],text:'공격 150~450\n드로우 2, 남은 거리 2 감소\n다음 턴부터 몰아치는 격류',flavor:''},
  f_dae:{name:'대절단',sword:1,cost:5,type:'atk',rar:'mastery',d:[A(500,750)],text:'공격 500~750\n가중치 5\n다음 턴부터 전설',flavor:''},
  f_shin:{name:'신검합일',sword:1,cost:5,type:'atk',rar:'mastery',d:[A(300,450)],text:'공격 300~450\n방어도를 전부 소모, 1당 명중률 +1%\n2턴간 방어도 획득 불가\n다음 턴부터 무아지경',flavor:''},
  /* 창 숙련도 — 자세 */
  sp_push:{name:'밀어내기',spear:1,cost:0,type:'atk',rar:'mastery',d:[A(40,60)],apPush:2,text:'공격 40~60\n적중 시 대상 남은 거리 +2',flavor:''},
  sp_first:{name:'선제격',spear:1,cost:1,type:'atk',rar:'mastery',d:[A(80,120)],crit:1,first:.25,text:'공격 80~120\n치명타 관련 카드\n이번 턴 첫 카드면 적중 시 치명타, 치명타 피해 +25%',flavor:''},
  sp_focus:{name:'일점집중',spear:1,cost:1,type:'atk',rar:'mastery',d:[A(80,110)],crit:1,text:'공격 80~110\n치명타 관련 카드\n이번 턴 명중률 +10%p\n대상이 멀수록 최대 +10%p 더',flavor:''},
  sp_swirl:{name:'휘감기',spear:1,cost:1,type:'atk',rar:'mastery',d:[A(60,90)],text:'공격 60~90\n이번 턴 회피 +15\n회피 성공 시 다음 공격 카드 치명타 확률 +15%p',flavor:''},
  /* 창 숙련도 — 합성 */
  sp_tri:{get name(){const C=S.C,E=C&&!C.over&&S.screen==='combat'&&C.E;return E&&E.apMax>0&&E.ap<E.apMax?'일격':'삼격'},spear:1,cost:3,type:'atk',rar:'mastery',d:[A(120,150)],crit:1,first:.25,moreHits:C=>{const E=C.E;return E&&E.apMax>0&&E.ap>=E.apMax?2:0},text:'공격 120~150\n치명타 관련 카드\n이번 턴 첫 카드면 모든 타가 적중 시 치명타, 치명타 피해 +25%\n대상 남은 거리가 최대면 삼격: 3번 공격\n아니면 일격\n다음 턴부터 일격필살',flavor:''},
  sp_wave:{name:'사분활 파도',spear:1,cost:3,type:'atk',rar:'mastery',d:[A(150,220)],text:'공격 150~220\n가중치 3\n이번 턴 회피 +30\n이번 턴 회피 성공마다 그 적 남은 거리 +1\n다음 턴부터 해수면',flavor:''},
  sp_pierce:{name:'필중의 집념',spear:1,cost:3,type:'atk',rar:'mastery',d:[A(250,350)],crit:1,sure:true,text:'공격 250~350\n치명타 관련 카드\n반드시 적중\n다음 턴부터 필살의 집념',flavor:''},
  sp_zone:{name:'권역 선포',spear:1,cost:5,type:'atk',rar:'mastery',d:[A(350,500)],apPush:3,text:'공격 350~500\n가중치 5\n적중한 적마다 남은 거리 +3\n다음 턴부터 권역',flavor:''},
  /* 둔기 숙련도 — 자세 */
  hm_throw:{name:'던져 찍기',hammer:1,cost:1,type:'atk',rar:'mastery',throwAny:1,d:[A(90,130)],text:'공격 90~130\n거리와 상관없이 공격\n턴당 사용 횟수 = 가진 망치 수',flavor:''},
  hm_lift:{name:'들어 올리기',hammer:1,cost:1,type:'atk',rar:'mastery',d:[A(100,140)],text:'공격 100~140',flavor:''},
  hm_spin:{name:'회전 견제',hammer:1,cost:1,type:'atk',rar:'mastery',d:[A(90,130)],text:'공격 90~130\n빗나가면 대상 남은 거리 -1',flavor:''},
  hm_drop:{name:'내려부수기',hammer:1,cost:2,type:'atk',rar:'mastery',d:[A(200,260)],text:'공격 200~260',flavor:''},
  /* 둔기 숙련도 — 합성 */
  hf_inert:{name:'관성 연타',hammer:1,cost:3,type:'atk',rar:'mastery',d:[A(60,90),A(60,90),A(60,90),A(60,90)],text:'공격 60~90 ×4\n다음 턴부터 관성의 법칙',flavor:''},
  hf_big:{name:'대강타',hammer:1,cost:3,type:'atk',rar:'mastery',d:[A(320,450)],text:'공격 320~450\n다음 턴부터 연쇄골절',flavor:''},
  hf_spin:{name:'진회전',hammer:1,cost:4,type:'atk',rar:'mastery',d:[A(300,420)],text:'공격 300~420\n광역 가중치 3\n다음 턴부터 회전률',flavor:''},
  hf_heavy:{name:'천근추',hammer:1,cost:4,type:'atk',rar:'mastery',d:[A(400,560)],text:'공격 400~560\n다음 턴부터 천근',flavor:''},
  /* 궁극기 */
  u_exec:{name:'처형 집행',cost:3,type:'atk',rar:'ult',ult:1,nord:1,sure:true,d:[A(400,600)],get text(){return`유일\n표식 ${ultMk()}/Ⅴ\n대상의 표식이 Ⅰ 이상일 때 사용\n표식을 전부 소모해 공격 400~600\n회피 불가`},flavor:''},
  u_purge:{name:'처단',cost:4,type:'atk',rar:'ult',ult:1,d:[A(300,450)],xFn:(C,E)=>E&&E.nord?(E.block>0?.5:5):1,sureFn:(C,E)=>!!(E&&E.nord),get text(){return`유일\n피해 ${ultPurge()}/3\n공격 300~450\n노르드교에게 데미지 +400%\n회피 불가\n방어도가 있으면 데미지 -90%`},flavor:''},
};
const START_DECK=[['slash',3],['guard',3],['breath',2]];/* V2.33.65.16: 시작 덱 8장 — 어설픈 베기 3 · 막기 3 · 숨 고르기 2 */
const POOL={common:['ms_slash','stab','double','smash','shield','gap','hardtack','prayer','duck','parry','tidy','c_est','c_stance','n_weak','n_tear','n_force'],uncommon:['steam','mimic','f_pi','ornament','hook','temper']};
/* 신화 빌드 — 다인 시작 덱 10장 (문서 장수) */
const TYPE_LABEL={atk:'공격',def:'방어',skill:'지원',power:'지원',curse:'저주'};/* 카드 종류: 공격 · 방어 · 지원 */
const RAR_LABEL={combo:'조합',fusion:'합성',mastery:'특수카드(숙련도)',ult:'궁극기'};
// 임시 수치 (문서에 아직 없는 값) — 한곳에 모아 둠
/* ================= 장비 (웹게임 문서: 상점 · 장비 / 공방 장비) ================= */
const EQUIP={};/* 소유 효과 물건 전부 삭제 (V2.31.54.14) */
const EQ_ALL=Object.keys(EQUIP);

/* ================= 장비 칸 (웹게임 문서: 카드•장비 · 장비) =================
   머리, 몸통, 다리×2, 발×2, 팔×2 (총 8칸) · 무기 칸은 따로 (추후) · 기본 장비 일반 25종 · 희귀 25종
   고유 장비(막의 껍질 등)와 공방 장비는 문서에서 보류 / 니다벨리르 공방 전용이라 1장 상점에는 나오지 않음 */
const GSLOT={head:{n:'머리',k:1},body:{n:'몸통',k:1},leg:{n:'다리',k:1},rh:{n:'오른손',k:1},lh:{n:'왼손',k:1},foot:{n:'발',k:1}};
const GSLOT_ORDER=['head','body','leg','rh','lh','foot'];
const GRADE={common:'일반',rare:'희귀',hero:'영웅',legend:'전설',myth:'신화'};
const GRADE_RANK={common:1,rare:2,hero:3,legend:4,myth:5};
const GR=(n,s,g,p,t,fx)=>({n,s,g,p,t,fx});
const GEAR={};/* 장비 아이템 전부 삭제 — 칸·보관함·진열 칸 틀만 남김 (V2.31.54.14) */
const GEAR_KEYS=Object.keys(GEAR);
const gearOf=g=>GEAR_KEYS.filter(k=>GEAR[k].g===g);
const climbOn=()=>!!S.run;
function ensureGear(r){if(!r)return r;if(!r.bag)r.bag=[];if(!r.gear||r.gear.arm){if(r.gear)for(const s in r.gear)for(const k of r.gear[s])if(k&&GEAR[k]&&GEAR[k].nw)r.bag.push(k);r.gear={head:[null],body:[null],leg:[null],rh:[null],lh:[null],foot:[null]}}return r}
function wornGear(r=S.run){if(!r||!r.gear)return[];const o=[];for(const s of GSLOT_ORDER)for(const k of(r.gear[s]||[]))if(k&&GEAR[k])o.push(k);return o}
function gs(stat){if(!climbOn())return 0;let v=0;for(const k of wornGear())v+=GEAR[k].fx[stat]||0;return v}
function gearHp(r,dv){if(!dv)return;r.maxHp=Math.max(1,r.maxHp+dv);if(dv>0)r.hp+=dv;r.hp=Math.min(r.hp,r.maxHp)}
function wearAt(r,k,s,i){ensureGear(r);const old=r.gear[s][i];if(old)gearHp(r,-(GEAR[old].fx.hp||0));r.gear[s][i]=k;gearHp(r,GEAR[k].fx.hp||0);return old}
function takeOff(r,s,i){const old=r.gear[s][i];if(!old)return null;r.gear[s][i]=null;gearHp(r,-(GEAR[old].fx.hp||0));return old}
const sellPrice=k=>Math.floor(GEAR[k].p*(gs('sellFull')?1:eq('u_boots')?.8:.6));
const money=n=>{n=Math.max(0,Math.round(n||0));const dh=Math.floor(n/1000),s=n%1000;return dh?`${dh}단화 ${s}실링`:`${s}실링`};
function gearCardHTML(k,extra='',note=''){const e=GEAR[k];return`<div class="eqcard g-${e.g}"><span class="eqtag">${GRADE[e.g]} · ${GSLOT[e.s].n}${note?` · ${note}`:''}</span><b>${e.n}</b><div class="eqt">${e.t}</div><div class="eqp">본래 가격 ${money(e.p)}</div>${extra}</div>`}
function gearTotals(){const keys=['atk','def','acc','eva','hp','flat','block0','blockFirst','blockTurn','blockPct','healPct','restPct','goldPct','cost1'];
  const N={atk:'공격레벨',def:'방어레벨',acc:'명중',eva:'회피',hp:'최대 체력',flat:'고정 추가 피해',block0:'전투 시작 시 방어도',blockFirst:'전투 첫 턴 방어도',blockTurn:'매 턴 시작 시 방어도',blockPct:'방어도 획득량',healPct:'회복 효과',restPct:'휴식 회복량',goldPct:'전투 승리 시 실링',cost1:'전투 첫 턴 불씨'};
  const pc=new Set(['blockPct','healPct','restPct','goldPct']);
  return keys.map(k=>{let v=0;for(const g of wornGear())v+=GEAR[g].fx[k]||0;return v?`${N[k]} ${v>0?'+':''}${v}${pc.has(k)?'%':''}`:''}).filter(Boolean)}
/* 새 장비를 얻을 때 — 빈 칸이 있으면 바로 착용, 칸이 찼으면 교체(벗은 장비는 보관) · 기존 장비를 60%로 팔고 착용 · 새 장비를 보관 */
const gearBlocked=k=>!!(S.run&&S.run.act===1&&GEAR[k]&&GRADE_RANK[GEAR[k].g]>GRADE_RANK.rare);
function gainGear(k,done){
  const r=ensureGear(S.run),e=GEAR[k];if(!e)return done&&done();
  if(e.nw){r.bag.push(k);toast('장비',`「${e.n}」 — 장비 보관함으로`);save();renderTop();return done&&done()}
  if(gearBlocked(k)){r.bag.push(k);toast('장비',`「${e.n}」 — 미드가르드에서는 ${GRADE[e.g]} 등급을 착용할 수 없어 보관함에 넣었다`);save();renderTop();return done&&done()}
  const slots=r.gear[e.s],free=slots.indexOf(null);
  if(free>=0){wearAt(r,k,e.s,free);toast('장비',`「${e.n}」 착용 · ${GSLOT[e.s].n}`);save();renderTop();return done&&done()}
  const m=$('#modal');m.hidden=false;S.modalLock=true;
  m.innerHTML=`<div class="panel" style="width:min(980px,100%)"><div><div class="psub">${GSLOT[e.s].n} 칸이 찼다</div><div class="ptitle">새 장비 · ${e.n}</div></div>
    <div class="eqgrid">${gearCardHTML(k,'','새 장비')}${slots.map(o=>gearCardHTML(o,'','착용 중')).join('')}</div>
    <div class="choices">${slots.map((o,i)=>`<button class="choice" data-sw="${i}"><b>「${GEAR[o].n}」 대신 착용</b><span>벗은 장비는 보관함으로 간다</span></button>
      <button class="choice" data-sell="${i}"><b>「${GEAR[o].n}」 팔고 착용</b><span>본래 가격의 60% · +${sellPrice(o)}실링</span></button>`).join('')}
      <button class="choice" data-keep="1"><b>보관함에 넣는다</b><span>지금 장비는 그대로 둔다</span></button></div></div>`;
  const fin=()=>{closeModal();save();renderTop();done&&done()};
  m.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{const old=wearAt(r,k,e.s,+b.dataset.sw);if(old)r.bag.push(old);toast('장비',`「${e.n}」 착용`);fin()});
  m.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{const old=wearAt(r,k,e.s,+b.dataset.sell);if(old)r.gold+=sellPrice(old);toast('장비',`「${GEAR[old].n}」 판매 +${sellPrice(old)}실링 · 「${e.n}」 착용`);fin()});
  m.querySelector('[data-keep]').onclick=()=>{r.bag.push(k);toast('장비',`「${e.n}」 보관`);fin()};
}
function eq(k){const r=S.run;return!!(r&&r.equip&&r.equip.includes(k))||!!(S.C&&!S.C.over&&S.C.tempEq===k&&S.screen==='combat')}
/* 공통 키워드 (웹게임 문서: 기본 규칙 · 공통 키워드) — 카드 이름으로 묶임 */
const KW={
  uniq:{n:'유일',t:'같은 유일 카드는 패에 1장만 보유할 수 있음',ids:['u_exec','u_purge']},
  member:{n:'단원',t:'단원 카드는 패에 모든 단원 카드를 포함해 1장만 소유 할 수 있음, 복제·강화·봉인·소멸·낙인 불가능, 모든 종류의 부정적·긍정적 키워드로 이 카드의 효과를 바꿀 수 없음',ids:[]},
  crit:{n:'치명타',t:'모든 공격 카드, 적중했을 때만 · 확률은 명중률(거리 보정 포함) ÷ 10, 치명타 관련 카드는 ÷ 3 · 데미지 ×1.5',ids:['ms_flash']},
  toss:{n:'버림',t:'카드마다 정해진 수만큼 플레이어가 패에서 골라 버림',ids:['tidy','c_whirl']}
};
const kwOf=id=>Object.keys(KW).filter(k=>KW[k].ids.includes(id));
/* 전투 보상 (웹게임 문서: 전투 보상) · 시작 실링은 마지막 번제비 6단화 */
const TUNE={startGold:6000,/* 마지막 번제비 6단화 */
  gold:{normal:[100,300],elite:[500,1500],boss:3000},
  gold2:{normal:[2000,5000],elite:[10000,50000],boss:[30000,100000]},
  restHeal:.25,
  /* 전투 보정 (V27) — 장·등급별 적 체력 · 적 공격 피해 배율, 한 전투 경험치 상한(레벨업 필요 경험치의 배수, 0이면 없음) */
  cb:{hp:{1:{normal:4,elite:3,boss:1.3},2:{normal:1,elite:.6,boss:.3}},dmg:{1:{normal:.1,elite:.065,boss:.07},2:{normal:1,elite:.3,boss:.4}},expCap:0,ramp:4}};

