"use strict";
/* ================= 2장 일반 적 — 컨셉 · 패시브 · 순서 (V3.0, 전투 카드 구상 9 기준 + Claude 가안) =================
   적은 정해진 순서(script)대로 카드를 낸다. 패에 다음 순서가 보이니 다음 수를 읽을 수 있다.
   · 정비공: 배관 → 밸브 → 단조 망치질. 자기 증기 10이면 턴 끝에 열기, 열기 중엔 두 번 내려치기
   · 견습 대장장이(새): 풀무질 → 헛친 망치 → 덧댄 철판. 열기 2 이상이면 데어서 체력 -5%, 대신 다음 망치질 +40
   · 운반부: 냉각기 경보 → 찔러 넣기 → 한 통 (턴 끝에 몰아 걸기) → 얼음 깨기 → 서리 낀 외투
   · 교대조 고참(새): 자기 냉매를 턴 시작에 전부 떠넘김, 턴마다 공격 +10% (최대 +50%)
   · 방직파 직조공: 하루 종일 엮기(공격 안 함, 실 5 → 실로 베어내기) / 엮는 중 맞으면 격노 (묶기 → 감상 강요 1회 → 살점 덧대기)
   · 곡해파 전시가: 납치 → 해설 → 물러서기 → 반응 (감동: 해설 한 번 더 / 분노: 이해 못 한 관객)
   · 보존파 고증가: 3칸 순서(공격·방어·지원)를 뽑아 보여 줌, 한 바퀴 = 고증 +1, 막히거나 행동 못 하면 고증 0 → 검은 옷감
   · 아쉬부티 견습생: 세 파벌 카드를 매 바퀴 무작위 */
const MOB_X=(E,k)=>(E.mob=E.mob||{})[k];
Object.assign(ACT,{
  '밸브 잠그기':{k:'def',d:[D(30,45)],cost:1,fx:()=>a2Self('steam',4),tag:'자신 증기 +4',pc:'st_valve'},
  '냉각기 경보':{k:'debuff',cost:1,desc:'이번 턴 거는 냉매를 모았다가 턴 끝에 한 번에 건다',fx:()=>{const E=S.C.E;E.alarm=1;E.stash=E.stash||0;fxAt('enemy','경보','info');clog(`${E.name}: 냉각기 경보 — 냉매를 모은다`,'e')},pc:'kv_alarm'},
  '서리 낀 외투':{k:'def',d:[D(40,55)],cost:1,fx:()=>{S.C.E.coat=1},tag:'깨지면 깬 쪽에 냉매 2',pc:'kv_coat'},
  '하루 종일 엮기':{k:'debuff',cost:1,desc:'엮기 시작 — 공격하지 않고 실을 쌓음 · 공격받으면 격노',fx:()=>{const E=S.C.E;E.weaving=1;E.thread=(E.thread||0)+1;fxAt('enemy','엮는 중','info')},pc:'as_allday'},
  '실 감은 팔':{k:'def',d:[D(35,50)],cost:1,fx:()=>{const E=S.C.E;E.thread=(E.thread||0)+1;fxAt('enemy',`실 ${E.thread}`,'info')},tag:'자신 실 +1',pc:'as_arm'},
  '실로 베어내기':{k:'atk',d:[A(50,70)],cost:2,xF:E=>Math.max(1,E.thread||0),fx:()=>{const E=S.C.E;clog(`실로 베어내기: 실 ${E.thread||0}가닥을 전부 끊음`,'e');E.thread=0},tag:'자신 실 1당 한 번 더 (실 전부 소모)',pc:'as_cut'},
  '감상 강요':{k:'debuff',cost:1,neg:1,desc:'묶인 상대는 다음 턴 행동하지 못함 (작품을 감상한다) · 전투에 한 번',fx:()=>{const C=S.C,E=C.E;E.viewUsed=1;
    if(!C.pBind){clog('감상 강요: 묶이지 않아 실패','e');return}C.pBind=0;C.pViewT=C.turn+1;toast('감상 강요','다음 턴에는 작품을 감상한다 — 행동 불가');fxAt('player','감상','info')},pc:'as_view'},
  '살점 덧대기':{k:'atk',d:[A(110,150)],cost:2,pre:E=>{if(S.C.pBind||S.C.pViewT>S.C.turn)E.actX*=1.5},fx:hit=>{const E=S.C.E;if(hit){E.art=(E.art||0)+1;fxAt('enemy',`예술적 감각 ${E.art}`,'info')}},tag:'묶였거나 감상 중이면 피해 +50% · 적중 시 예술적 감각 +1',pc:'as_flesh'},
  '반응 기다리기':{k:'debuff',cost:0,desc:'감동 또는 분노 (무작위) — 다음 바퀴가 바뀜',fx:()=>{const E=S.C.E;E.mood=rnd()<.5?'joy':'anger';
    if(E.mood==='joy'){const v=ri(30,45);E.block+=v;toast('감동',`${E.name}: 다음 바퀴 해설을 한 번 더`);fxAt('enemy',`감동 +${v} 방어도`,'block')}else{toast('분노',`${E.name}: 다음 바퀴 해설 대신 이해 못 한 관객`);fxAt('enemy','분노','info')}},pc:'as_wait'},
  '이해 못 한 관객':{k:'atk',d:[A(60,90)],cost:1,fx:hit=>{if(!hit){S.C.E.angryNext=1;clog('이해 못 한 관객: 빗나감 — 다음 공격 피해 +50%','e')}},tag:'빗나가면 다음 공격 피해 +50%',pc:'as_lost'},
  '자수 세기':{k:'def',d:[D(10,15)],cost:0,fx:()=>{const E=S.C.E,v=15*(E.lore||0);if(v){E.block+=v;clog(`자수 세기: 고증 ${E.lore} — 방어도 +${v}`,'e')}},tag:'고증 1당 방어 +15',pc:'as_stitch'},
  '괴짜가 괴짜를':{k:'debuff',cost:0,desc:'카드 1장 더 뽑음',fx:()=>{const E=S.C.E;foeDraw(E,1)},pc:'as_odd'},
});
/* 순서 (모드마다 한 바퀴) */
const MOB_SEQ={
  mech:E=>['배관 열어젖히기','밸브 잠그기',E.heat>0?'두 번 내려치기':'단조 망치질'],
  smith:()=>['풀무질','헛친 망치','덧댄 철판','헛친 망치'],
  porter:()=>['냉각기 경보','냉매 찔러 넣기','냉매 한 통','얼음 깨기','서리 낀 외투'],
  veteran:()=>['말없는 경고','연차의 무게','언 몸으로 버티기'],/* 언 몸은 끝에: 자기 냉매로 자기 카드가 막히지 않게, 다음 차례 시작에 떠넘김 */
  weaver:E=>E.rage?['실로 묶기',...(E.viewUsed?[]:['감상 강요']),'살점 덧대기']:(E.thread||0)>=5?['실로 베어내기']:E.weaving?['실 감은 팔','팽팽한 실']:['하루 종일 엮기'],
  interp:E=>E.mood==='joy'?['납치','쏟아지는 해설','쏟아지는 해설','한발 물러서기','반응 기다리기']:E.mood==='anger'?['납치','이해 못 한 관객','한발 물러서기','반응 기다리기']:['납치','쏟아지는 해설','한발 물러서기','반응 기다리기'],
  keeper:E=>E.broken?['검은 옷감']:E.slots.map(k=>({atk:'교재 그대로',def:'고증 지키기',sup:'자수 세기'})[k]),
  cadet:E=>E.cyc||(E.cyc=shuffle(['실로 묶기','쏟아지는 해설','교재 그대로','괴짜가 괴짜를'])),
};
function mobOn(E){return!!(E&&MOB_SEQ[E.key]&&ENEMY[E.key]&&ENEMY[E.key].act2)}
function mobInit(E){if(E.mob)return;E.mob={};E.sp=0;
  if(E.key==='keeper'){E.slots=shuffle(['atk','def','sup']);E.lore=E.lore||0}}
/* 패 = 순서대로 다음 n장 (앞 장부터 낸다) */
function mobHand(E,n=6){mobInit(E);const out=[];if(n<=0)return out;let sp=E.sp,seq=MOB_SEQ[E.key](E);
  if(A2_STORY&&!E.asked&&VIEW_Q[E.key]&&!E.mob.q){out.push('견해 묻기')}
  for(let i=out.length;i<n;i++){if(sp>=seq.length){sp=0;if(E.key==='cadet'){E.cyc=null}seq=MOB_SEQ[E.key](E)}out.push(seq[sp++]);if(seq.length===1&&(E.key==='weaver'||E.key==='keeper'))break}
  return out}
function mobRehand(E){E.hand=mobHand(E,(E.hand||[]).length)}
/* 한 장 냈을 때 순서를 한 칸 넘김 */
function mobStep(E,name){mobInit(E);
  if(name==='견해 묻기'){E.mob.q=1;mobRehand(E);return}
  const seq=MOB_SEQ[E.key](E);E.sp++;
  if(E.key==='keeper'){if(E.broken){E.broken=0;E.sp=0}
    else if(E.sp>=seq.length){E.sp=0;E.lore=(E.lore||0)+1;fxAt('enemy',`고증 ${E.lore}`,'info');clog(`${E.name}: 순서 한 바퀴 — 고증 ${E.lore}`,'e')}}
  else{if(E.sp>=seq.length){E.sp=0;if(E.key==='cadet')E.cyc=null;if(E.key==='interp'&&name!=='반응 기다리기')E.mood=null}
    if(E.key==='weaver'&&(name==='실로 베어내기'||name==='하루 종일 엮기'))E.sp=0;
    if(E.key==='interp'&&name==='반응 기다리기')E.sp=0}
  mobRehand(E)}
/* 보존파: 순서가 깨짐 */
function mobBreak(E,why){if(!E||E.key!=='keeper'||E.broken)return;E.broken=1;E.sp=0;if(E.lore)clog(`${E.name}: ${why} — 순서가 깨져 고증 ${E.lore} → 0`,'e');E.lore=0;fxAt('enemy','순서 깨짐','info');mobRehand(E)}
/* 플레이어가 때렸을 때 */
function mobHit(E,loss,bl){if(!E||!alive(E))return;const C=S.C;
  if(E.coat&&bl>0&&E.block<=0){E.coat=0;a2Give('cool',2);clog('서리 낀 외투가 깨졌다 — 냉매 2','e')}
  if(E.key==='weaver'&&E.weaving&&!E.rage){E.weaving=0;E.rage=1;E.rageFirst=1;E.sp=0;mobRehand(E);toast('격노',`${E.name}: 엮기를 방해받았다!`);fxAt('enemy','격노','info');clog(`${E.name}: 격노 — 첫 공격 피해 +100%, 명중 +30%`,'e')}}
/* 적이 카드를 내기 직전 (배율) */
function mobPre(E,name){const a=ACT[name]||{};if(a.k!=='atk')return;
  if(E.rageFirst){E.rageFirst=0;E.actX*=2;E.acc+=30;E.accBack=(E.accBack||0)+30}
  if(E.angryNext){E.angryNext=0;E.actX*=1.5}
  if(E.key==='keeper'&&(E.lore||0)>=3&&name==='교재 그대로'){E.actX*=1.2;E.sureNow=1}
  if(E.key==='veteran'){E.actX*=1+Math.min(.5,.1*(S.C.turn||0))}
  if(E.key==='smith'&&a.ham&&E.burnt){E.burnt=0;E.actFlat=(E.actFlat||0)+40;clog(`${E.name}: 데인 손으로 망치질 +40`,'e')}}
function mobAfterAct(E,name){if(E.accBack){E.acc-=E.accBack;E.accBack=0}E.sureNow=0;if(mobOn(E))mobStep(E,name)}
/* 적 차례 시작 · 끝 */
function mobBurstStart(E){if(!mobOn(E))return;
  if(E.key==='weaver'&&E.weaving&&!E.rage){E.thread=(E.thread||0)+1;fxAt('enemy',`실 ${E.thread}`,'info')}
  if(E.key==='veteran'&&(E.cool||0)>0){const n=E.cool;E.cool=0;a2Give('cool',n);clog(`${E.name}: 떠넘기기 — 자기 냉매 ${n}을 넘김`,'e')}
  if(E.key==='smith'&&(E.heat||0)>=2){const l=Math.ceil(E.maxHp*.05);E.hp=Math.max(1,E.hp-l);E.heat--;E.burnt=1;fxAt('enemy',`데임 -${l}`,'self');clog(`${E.name}: 무리 — 달아오른 쇠에 데어 체력 -${l}, 열기 -1, 다음 망치질 +40`,'e')}
  if(E.frozen||E.frozeSkip||E.viewSkip)mobBreak(E,'행동하지 못함');
  if(E.weaving||E.thread>=5||E.key!=='weaver')mobRehand(E)}
function mobBurstEnd(E){if(!E)return;
  if(E.alarm){E.alarm=0;const n=E.stash||0;E.stash=0;if(n){clog(`${E.name}: 냉각기 경보 — 모은 냉매 ${n}을 한 번에`,'e');a2Give('cool',n)}}
  if(E.key==='mech'&&(E.steam||0)>=10&&!(E.heat>0)){E.steam-=10;a2Self('heat',1);clog(`${E.name}: 증기 10 → 열기 1`,'e')}}
/* 기존 함수 감싸기 */
{const _give=a2Give;a2Give=function(k,n){const C=S.C,E=C&&C.E;if(k==='cool'&&E&&E.alarm&&C.phase!=='player'&&n>0){E.stash=(E.stash||0)+n;fxAt('enemy',`냉매 모음 ${E.stash}`,'info');return}return _give(k,n)}}
{const _pa=a2PreAct;a2PreAct=function(E,name){_pa(E,name);if(mobOn(E)||E.angryNext)mobPre(E,name)}}
{const _aa=a2AfterAct;a2AfterAct=function(E,name){_aa(E,name);mobAfterAct(E,name)}}
{const _rf=foeRefill;foeRefill=function(E){_rf(E);if(mobOn(E)&&!E.noAct){mobInit(E);E.hand=mobHand(E,E.hand.length||3)}}}
/* 순서대로: 맨 앞 카드를 낼 수 없으면 그 차례는 끝 */
{const _fp=foePick;foePick=function(E){if(!mobOn(E))return _fp(E);const h=E.hand||[];if(!h.length)return-1;const n=h[0];return actCost(n,E)<=E.c&&actReady(E,n)&&foeDrawOk(E,n)?0:-1}}
{const _fb=foeBurst;foeBurst=async function(){const E=S.C&&S.C.E;if(E&&mobOn(E)){if(!E.hand)foeRefill(E);mobBurstStart(E)}try{await _fb()}finally{if(S.C&&E)mobBurstEnd(E)}}}
{const _kb=kvBlockFoe;kvBlockFoe=function(E,name){const b=_kb(E,name);if(b&&mobOn(E)){if(E.key==='keeper')mobBreak(E,`「${name}」 막힘`);else mobStep(E,name)}return b}}
{const _ea=enemyAcc;enemyAcc=function(){const E=S.C&&S.C.E;if(E&&E.sureNow)return 999;return _ea()}}
/* 새 적 · 패시브 · 컨셉 */
Object.assign(ENEMY,{
  smith:W2({name:'스타인러 공방 견습 대장장이',hp1:600,ab:44,acc:65,eva:40,apMax:5,order:['풀무질','헛친 망치','덧댄 철판'],art:'w_stein',ws:'stein',
    concept:'실기 시험을 앞두고 무리하는 견습. 증기를 잔뜩 올려 망치를 휘두르지만 자주 헛친다.',
    passives:[['서툰 손','망치질이 빗나가면 자신 증기 +6'],['무리','열기가 2 이상이면 차례 시작에 데어 체력 -5%, 열기 -1, 다음 망치질 위력 +40']]}),
  veteran:W2({name:'크리뷔스 공방 교대조 고참',hp1:680,ab:44,acc:70,eva:40,apMax:5,order:['말없는 경고','연차의 무게','언 몸으로 버티기'],art:'w_kriv',ws:'kriv',
    concept:'연차가 곧 권력. 자기가 맞은 냉기도 후임에게 떠넘긴다.',
    passives:[['떠넘기기','차례 시작에 자기 냉매를 전부 플레이어에게 넘김'],['연차','턴마다 공격 위력 +10% (최대 +50%)']]}),
});
{const P={
  mech:['드워프 손길이 남은 수동 장치를 고친다. 플레이어를 증기로 달구고, 자기는 열기로 세진다.',[['정비','배관 → 밸브 → 단조 망치질 순서로 반복. 자기 증기가 10이면 차례 끝에 열기 1'],['열기','열기 중에는 단조 망치질 대신 두 번 내려치기']]],
  porter:['냉매제를 나르는 사람. 냉매를 모았다가 한 번에 부어 얼린다.',[['냉각기 경보','경보를 쓴 차례에는 거는 냉매를 모았다가 차례 끝에 한 번에 건다 (머리 위 숫자)'],['교대','경보 → 찔러 넣기 → 한 통 → 얼음 깨기 → 서리 낀 외투 순서로 반복']]],
  weaver:['하루 종일 실만 엮는다. 건드리지 않으면 실이 쌓여 한 번에 베고, 건드리면 죽일 듯 달려든다.',[['하루 종일 엮기','엮는 중에는 공격하지 않고 차례마다 실 +1. 실 5가닥이면 실로 베어내기'],['격노','엮는 중에 공격받으면 격노: 첫 공격 피해 +100%, 명중 +30%. 묶기 → 감상 강요(전투에 한 번) → 살점 덧대기'],['견해 묻기','전투에 한 번 견해를 묻는다']]],
  interp:['작품 해설을 하러 끌고 왔다가 물러나 반응을 기다린다. 감동과 분노를 오간다.',[['왕복','납치 → 해설 → 한발 물러서기 → 반응 기다리기'],['감동','다음 바퀴에 해설을 한 번 더 한다'],['분노','다음 바퀴에 해설 대신 이해 못 한 관객'],['첫 만남','처음 만나면 신화 원전에 대한 견해를 묻는다']]],
  keeper:['교재에 적힌 순서를 지킨다. 순서가 보이니 다음 수를 알 수 있다.',[['고증','전투 시작에 공격·방어·지원 3칸 순서를 뽑아 그대로 돈다. 한 바퀴마다 고증 +1'],['순서 깨짐','카드가 막히거나 행동하지 못하면 고증 0, 다음 차례는 검은 옷감으로 관망'],['교재 그대로','고증 3 이상이면 위력 +20%, 반드시 적중'],['견해 묻기','전투에 한 번, 유물의 대가에 대해 묻는다']]],
};for(const k in P)if(ENEMY[k])Object.assign(ENEMY[k],{concept:P[k][0],passives:P[k][1]})}
if(ENEMY.cadet)ENEMY.cadet.passives=[...ENEMY.cadet.passives,['물과 기름','세 파벌 카드(실로 묶기 · 해설 · 교재 그대로)와 괴짜가 괴짜를을 매 바퀴 무작위 순서로 낸다']];
A2_NORMAL.push('smith','veteran');
BLDG_FOE.E.push('smith');BLDG_FOE.N.push('veteran');
