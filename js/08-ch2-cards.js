"use strict";
/* ================= V2.44 · 2장 니다벨리르 공방 카드 — 「카드구상」 기준으로 새로 만듦 =================
   이전 2장 공방 카드(s2_·k2_·a2_·r2_·m2_·w_ 57장)는 전부 삭제 — 예전 저장을 불러오면 purgeDeleted가 걷어 냄
   ★ 수치는 전부 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) — 소유자 채택 전
   등급: rare = 희귀, hero = 영웅 · ws2: 어느 공방의 카드인지 (계약 파기 전투 · 공방 상점) */
/* 파워 인플레 (V3.0 · 소유자 지시 2026-12-10, 배율은 Claude 값) — 2장 공방 카드의 공격 주사위와 고정 추가 피해를 등급별로 곱함.
   근거: 같은 85 주사위 1코스트로 1장 일반 적은 1장, 정예 4장, 보스 6장이면 쓰러지는데 2장은 일반 7장, 정예 9장, 보스 50장이 들었음.
   방어 · 회복 · 키워드 수치는 그대로 (2장 적의 한 방은 최대 체력의 2% 안팎이라 1장과 같음). 아래 카드에 적힌 숫자는 곱하기 전 값. */
const INFL2={rare:2,hero:2.2};
const WC=(ws,name,cost,rar,o)=>{const k=o.noInfl?1:(INFL2[rar]||1);
  if(k!==1&&o.d&&o.d.some(x=>x.t==='atk')){const r5=v=>Math.round(v*k/5)*5;o={...o,d:o.d.map(x=>x.t==='atk'?{...x,a:r5(x.a),b:r5(x.b)}:x)};
    if(o.flatFn){const f=o.flatFn;o.flatFn=(...a)=>Math.round(f(...a)*k)}
    if(o.text)o.text=o.text.replace(/공격 (\d+)~(\d+)/g,(m,a,b)=>`공격 ${r5(+a)}~${r5(+b)}`).replace(/피해 \+(\d+)(?![%\d])/g,(m,a)=>`피해 +${Math.round(a*k)}`)}
  return{name,cost,rar,ws2:ws,type:o.type||(o.d&&o.d.some(x=>x.t==='atk')?'atk':o.d&&o.d.some(x=>x.t==='def')?'def':'skill'),flavor:'',...o}};
/* V3.0 새 공방 카드 (전투 카드 구상 12월 10일) — 인플레 배율을 안 곱함. 적힌 숫자가 그대로 들어감 */
const WN=(ws,name,cost,rar,o)=>WC(ws,name,cost,rar,{...o,noInfl:1}),HAM={hammer:true,ham:1};
const selfSteam=n=>a2Give('steam',n),lessSteam=n=>{const C=S.C;C.pSteam=Math.max(0,(C.pSteam||0)-n)},lessCool=n=>{const C=S.C;C.pCool=Math.max(0,(C.pCool||0)-n)},artUp=n=>{S.C.artOn=true;artAdd(n)};
const WCARDS={
 /* ── 스타인러 공방: 증기 · 열기 · 단조 (제련·과열) ── */
 st_forge:WN('stein','단조 망치질',1,'rare',{...HAM,d:[A(90,130)],text:'둔기 · 망치질\n공격 90~130, 자신에게 증기 4',fx(){selfSteam(4)}}),
 st_twice:WN('stein','두 번 내려치기',1,'rare',{...HAM,d:[A(50,70),A(50,70)],maxFn:C=>!!C.forge,text:'둔기 · 망치질\n공격 50~70 × 2, 자신에게 증기 3\n단조가 켜져 있으면 두 타 다 최댓값',fx(){selfSteam(3)}}),
 st_cold:WN('stein','식은 쇠 두드리기',0,'rare',{d:[A(40,60)],text:'공격 40~60, 자신에게 증기 2\n혼자 쓰면 패 1장 버림\n연계 · 망치질 다음: 버리지 않고 남은 거리도 줄지 않음',async fx(c,ctx){const C=S.C;selfSteam(2);if(!ctx.afterHam&&C.hand.length){const n=await pickToss(1,'식은 쇠 두드리기');if(!n&&C.hand.length){const x=pick(C.hand);tossCards([x]);clog(`식은 쇠 두드리기: 「${CARDS[x.id].name}」 버림`)}}}}),
 st_miss:WN('stein','헛친 망치',1,'rare',{...HAM,d:[A(80,110)],text:'둔기 · 망치질\n공격 80~110\n빗나가면 자신에게 증기 6, 이 카드가 패로 돌아옴',fx(c,ctx){if(ctx.hadAtk&&!ctx.hit){selfSteam(6);c._back=1}}}),
 st_rivet:WN('stein','리벳 박기',2,'hero',{...HAM,d:[A(50,70),A(50,70),A(50,70)],moreHits:C=>C.forge?1:0,text:'둔기 · 망치질\n공격 50~70 × 3\n단조가 켜져 있으면 × 4'}),
 st_master:WN('stein','명장의 일격',3,'hero',{...HAM,d:[A(280,380)],canFn:C=>(C.heat||0)>0?null:'열기 중일 때만 쓸 수 있습니다',xFn:C=>C.forge?1.3:1,text:'둔기 · 망치질 · 열기 중일 때만\n공격 280~380\n단조가 켜져 있으면 피해 +30%\n쓰고 나면 열기 -1',fx(c,ctx){const C=S.C;if(!ctx.hadAtk)return;C.heat=Math.max(0,(C.heat||0)-1);clog(`명장의 일격: 열기 ${C.heat}`);if(!C.heat&&C.forge){C.forge=0;clog('열기가 식어 단조가 꺼졌다')}}}),
 st_valve:WN('stein','밸브 잠그기',1,'rare',{d:[D(30,45)],text:'방어 30~45, 자신에게 증기 4',fx(){selfSteam(4)}}),
 st_plate:WN('stein','덧댄 철판',1,'rare',{d:[D(35,50)],defFn:(C,v)=>C.forge?v*2:v,text:'방어 35~50\n단조가 켜져 있으면 2배'}),
 st_mist:WN('stein','김 서림',1,'rare',{type:'def',text:'자신의 증기 1당 방어도 5 (최대 100), 증기는 그대로\n연계 · 숨 참기 다음: 방어도 1.5배',fx(c,ctx){const C=S.C,ch=ctx.prevId==='st_breath',v=Math.round(Math.min(100,(C.pSteam||0)*5)*(ch?1.5:1));if(ch)clog('연계 · 김 서림: 숨 참기 다음 — 방어도 1.5배');if(v)gainBlock(v,0,`김 서림 (증기 ${C.pSteam||0})`);else clog('김 서림: 증기가 없다')}}),
 st_anvil:WN('stein','모루 받치기',1,'rare',{d:[D(40,55)],text:'방어 40~55\n이번 턴 상대 공격을 다 막으면 자신에게 증기 5, 다음 망치질 위력 +30',fx(){S.C.stAnvil={n:0,loss:0}}}),
 st_quench:WN('stein','담금질',1,'hero',{type:'def',canFn:C=>(C.heat||0)>0?null:'열기가 있어야 쓸 수 있습니다',text:'열기를 전부 끈다 (단조도 꺼짐)\n끈 열기 1당 방어도 60',fx(){const C=S.C,n=C.heat||0;C.heat=0;C.forge=0;gainBlock(60*n,0,`담금질 (열기 ${n})`)}}),
 st_leak:WN('stein','새는 밸브',0,'rare',{draw:1,text:'자신에게 증기 5, 드로우 1',fx(){selfSteam(5)}}),
 st_bellows:WN('stein','풀무질',1,'rare',{text:'자신에게 증기 10\n이번 턴 다음 망치질 위력 +20',fx(){const C=S.C;selfSteam(10);C.hamNextT=(C.hamNextT||0)+20}}),
 st_gauge:WN('stein','압력 맞추기',1,'rare',{text:'증기 10 이상이면 10을 써서 바로 열기 1\n미만이면 자신에게 증기 5',fx(){const C=S.C;if((C.pSteam||0)>=10){C.pSteam-=10;heatAdd(1,'압력 맞추기')}else selfSteam(5)}}),
 st_breath:WN('stein','숨 참기',0,'rare',{type:'def',text:'이번 턴 증기로 받는 피해 증가가 절반',fx(){const C=S.C;C.stVuln={t:C.turn,x:Math.min(.5,stVulnX())};clog('숨 참기: 이번 턴 증기로 받는 피해 증가 절반')}}),
 st_order:WN('stein','작업 순서표',1,'hero',{draw:2,text:'드로우 2\n단조가 켜져 있으면 이번 턴 망치질 카드 코스트 -1',fx(){const C=S.C;if(C.forge){C.hamDiscT=C.turn;clog('작업 순서표: 이번 턴 망치질 카드 코스트 -1')}}}),
 st_plan:WN('stein','낡은 도면',1,'hero',{type:'power',text:'지속\n열기가 처음 꺼질 때 한 번, 증기 5만 써서 유지',fx(){S.C.oldPlan=1}}),
 st_stub:WN('stein','고지식',2,'hero',{type:'power',text:'지속\n열기가 턴마다 줄지 않음\n대신 유지 조건이 증기 15',fx(){S.C.heatHold=1}}),
 st_drain:WN('stein','배수 꼭지',1,'hero',{exhaust:true,text:'자신의 증기를 전부 빼서 10당 체력 30 회복\n이번 턴은 열기 유지 조건을 안 따짐, 소멸',fx(){const C=S.C,n=C.pSteam||0;C.pSteam=0;C.stNoNeed=C.turn;const h=Math.floor(n/10)*30;clog(`배수 꼭지: 증기 ${n} 배출`);if(h)heal(h)}}),
 st_due:WN('stein','정당한 보상',1,'hero',{type:'def',exhaust:true,text:'이번 전투에서 단조가 켜져 있던 턴 1당 방어도 20 (최대 200), 소멸',fx(){const C=S.C,n=C.forgeTurns||0;gainBlock(Math.min(200,20*n),0,`정당한 보상 (단조 ${n}턴)`)}}),
 st_pipe:WN('stein','배관 열어젖히기',1,'rare',{d:[A(60,90)],text:'공격 60~90, 적중 시 대상에게 증기 4',fx(c,ctx){if(ctx.hit)a2Hit('steam',4)}}),
 st_nozzle:WN('stein','증기 분사구',0,'rare',{draw:1,text:'대상에게 증기 3, 드로우 1',fx(){a2Hit('steam',3)}}),
 st_hot:WN('stein','뜨거운 김',1,'rare',{d:[D(25,40)],text:'방어 25~40, 대상에게 증기 3\n대상의 다음 공격 명중 -10%',fx(){const E=S.C.E;a2Hit('steam',3);if(E&&alive(E))E.fog=1}}),
 st_hide:WN('stein','김 속으로 숨기',1,'rare',{d:[D(20,30)],text:'방어 20~30\n이번 턴 상대 공격을 피하면 그 대상에게 증기 5, 드로우 1',fx(){S.C.stHide=1}}),
 st_stab:WN('stein','새는 곳 찌르기',1,'rare',{d:[A(70,100)],wpn:['검','창'],sureFn:(C,f)=>(f.steam||0)>=10,text:'검 · 창\n공격 70~100\n대상의 증기가 10 이상이면 필중'}),
 st_boil:WN('stein','끓는 배관',2,'hero',{type:'power',text:'지속\n매 턴 종료 시 대상의 증기 1당 고정 피해 4 (체력 1까지)',fx(){S.C.boilPipe=(S.C.boilPipe||0)+1}}),
 st_burst:WN('stein','압력 터뜨리기',2,'hero',{d:[A(0,0)],pre(C,E){C.stBurst=E?(E.steam||0):0;if(E)E.steam=0;clog(`압력 터뜨리기: 대상 증기 ${C.stBurst} 소모 → 위력 ${C.stBurst*12}`)},flatFn:C=>(C.stBurst||0)*12,text:'대상의 증기를 전부 써서 1당 위력 12\n(쓴 증기는 받는 피해 증가에 안 들어감)'}),
 st_return:WN('stein','압력 돌려보내기',1,'rare',{text:'내 증기를 전부 대상에게 옮김',fx(){const C=S.C,n=C.pSteam||0;if(!n){clog('압력 돌려보내기: 증기가 없다');return}C.pSteam=0;a2Hit('steam',n)}}),
 st_hotmist:WN('stein','달군 김',2,'hero',{d:[A(70,100)],text:'공격 70~100\n열기 중이면 적중 시 내 증기의 절반만큼 대상에게 증기 (내 증기는 그대로)',fx(c,ctx){const C=S.C;if(ctx.hit&&C.heat>0)a2Hit('steam',Math.floor((C.pSteam||0)/2))}}),
 st_press:WN('stein','달군 쇠 맞대기',2,'hero',{...HAM,d:[A(120,160)],text:'둔기 · 망치질\n공격 120~160\n입힌 피해의 30%를 방어도로\n적중 시 내 증기 5를 대상에게 옮김',fx(c,ctx){const C=S.C;if(!ctx.hit)return;const v=Math.round((C.cardDmg||0)*.3);if(v)gainBlock(v,0,'달군 쇠 맞대기');const n=Math.min(5,C.pSteam||0);if(n){C.pSteam-=n;a2Hit('steam',n)}}}),
 st_exhaust:WN('stein','배기 밸브',1,'hero',{type:'power',text:'지속\n내 턴 종료 시 열기로 바꾸고 남은 내 증기를 대상에게 넘김',fx(){S.C.exhaustV=1}}),
 st_recover:WN('stein','회수 장치',1,'rare',{text:'대상의 증기를 절반 빼서 내게 가져옴',fx(){const E=S.C.E,n=E?Math.floor((E.steam||0)/2):0;if(!n){clog('회수 장치: 가져올 증기가 없다');return}E.steam-=n;selfSteam(n)}}),
 st_coolant:WN('stein','냉각수 끌어오기',1,'hero',{exhaust:true,canFn:C=>(C.pSteam||0)>=20?null:'내 증기가 20 이상이어야 쓸 수 있습니다',text:'내 증기 20 이상일 때만\n내 증기 -20, 대상에게 냉매 1, 소멸',fx(){lessSteam(20);a2Hit('cool',1)}}),
 st_table:WN('stein','마이티의 식탁',2,'hero',{exhaust:true,food:2,heal:50,canFn:C=>(C.full||0)>=3?null:'포만감이 3 이상이어야 쓸 수 있습니다',text:'음식 · 포만감 3 이상일 때만\n자신에게 증기 10, 체력 50 회복, 먹기 +2, 소멸',fx(){selfSteam(10)}}),
 st_lid:WN('stein','화덕 뚜껑 덮기',1,'rare',{d:[D(35,50)],text:'방어 35~50\n이번 턴 증기로 받는 피해 증가가 없음\n다음 턴 시작에 자신에게 증기 4',fx(){const C=S.C;C.stVuln={t:C.turn,x:0};C.lidNext=(C.lidNext||0)+4}}),
 st_boiler:WN('stein','터지는 보일러',1,'hero',{d:[D(40,55)],text:'방어 40~55\n이 방어도가 깨지면 내 증기를 전부 터뜨림: 깬 대상에게 증기 1당 고정 피해 8 (체력 1까지), 내 증기 0',fx(){S.C.stBoiler=1}}),
 st_flat:WN('stein','철판 펴기',1,'hero',{canFn:C=>C.forge?null:'단조가 켜져 있어야 쓸 수 있습니다',text:'단조가 켜져 있을 때만\n내 방어도를 전부 써서 그만큼 이번 턴 다음 망치질 위력에 더함 (최대 300)',fx(){const C=S.C,n=Math.min(300,C.block||0);C.block=0;C.hamNextT=(C.hamNextT||0)+n;clog(`철판 펴기: 다음 망치질 위력 +${n}`)}}),
 st_counter:WN('stein','맞받아치는 김',1,'rare',{d:[D(25,40)],text:'방어 25~40\n이번 턴 맞을 때마다 자신에게 증기 2\n연계 · 맞은 다음: 다음 망치질은 남은 거리가 줄지 않음',fx(){S.C.stCounter=1}}),
 st_last:WN('stein','마지막 담금',2,'hero',{...HAM,d:[A(140,190)],text:'둔기 · 망치질\n공격 140~190\n내 체력 30% 이하면 이번 턴 증기로 받는 피해 증가가 없고, 자신에게 증기 8',fx(){const C=S.C,r=S.run;if(r.hp<=r.maxHp*.3){C.stVuln={t:C.turn,x:0};selfSteam(8)}}}),
 st_toolbox:WN('stein','공구함 뒤지기',0,'rare',{text:'버린 카드 더미에서 망치질 카드 1장을 패로\n자신에게 증기 2',async fx(){const C=S.C;selfSteam(2);const L=C.disc.filter(x=>CARDS[x.id]&&CARDS[x.id].ham);if(!L.length){clog('공구함 뒤지기: 버린 더미에 망치질 카드가 없다');return}const x=L.length===1?L[0]:(await pickCardModal('공구함 뒤지기','패로 가져올 망치질 카드를 고른다',L,'가장 위의 카드'))||L[L.length-1];C.disc.splice(C.disc.indexOf(x),1);C.hand.push(x);clog(`공구함 뒤지기: 「${CARDS[x.id].name}」 패로`)}}),
 st_step:WN('stein','다가서는 망치',1,'rare',{...HAM,d:[A(80,110)],pre(C,E){if(E&&E.apMax>0&&!E.noAct){const a0=E.ap;E.ap=Math.max(1,E.ap-2);if(E.ap<a0)clog(`다가서는 망치: ${E.name} 남은 거리 -${a0-E.ap}`)}},text:'둔기 · 망치질\n먼저 대상 남은 거리 -2 (최소 1), 그 뒤 둔기 거리 규칙\n공격 80~110'}),
 st_spark:WN('stein','불꽃 튀는 모루',1,'rare',{d:[A(60,90)],text:'공격 60~90\n치명타면 자신에게 증기 8, 빗나가면 증기 2',fx(c,ctx){if(S.C.critAny)selfSteam(8);else if(ctx.hadAtk&&!ctx.hit)selfSteam(2)}}),
 /* ── 크리뷔스 공방: 냉매 · 냉동 · 깨짐 (지연·빙결·파쇄) ── */
 kv_inject:WN('kriv','냉매 찔러 넣기',1,'rare',{d:[A(60,90)],wpn:['창'],text:'창\n공격 60~90, 적중 시 대상에게 냉매 1',fx(c,ctx){if(ctx.hit)a2Hit('cool',1)}}),
 kv_hands:WN('kriv','맞물린 손',1,'rare',{d:[A(50,70)],accFn:(C,ctx)=>ctx.prevId==='kv_inject'?0:-20,freeFn:(C,ctx)=>{if(ctx.prevId!=='kv_inject')return false;clog('연계 · 맞물린 손: 냉매 찔러 넣기 다음 — 냉매 1 더, 남은 거리가 줄지 않음');return true},text:'공격 50~70, 대상에게 냉매 1\n혼자 쓰면 명중 -20%\n연계 · 냉매 찔러 넣기 다음: 냉매 1 더, 남은 거리가 줄지 않음',fx(c,ctx){a2Hit('cool',ctx.prevId==='kv_inject'?2:1)}}),
 kv_senior:WN('kriv','연차의 무게',2,'hero',{d:[A(120,160)],xFn:(C,E)=>1+.15*((E&&E.cool)||0),text:'공격 120~160\n대상의 냉매 1당 피해 +15% (냉매는 그대로)'}),
 kv_slip:WN('kriv','미끄러진 창끝',1,'rare',{d:[A(70,100)],wpn:['창'],text:'창\n공격 70~100\n빗나가면 대신 대상에게 냉매 2',fx(c,ctx){if(ctx.hadAtk&&!ctx.hit)a2Hit('cool',2)}}),
 kv_break:WN('kriv','얼음 깨기',2,'rare',{hammer:true,d:[A(150,200)],pre(C,E){C.kvFroz=!!(E&&(isFroz(E)))},text:'둔기\n공격 150~200\n냉동 대상이면 깨짐 +1 더 (+2에 더해 +3)',fx(c,ctx){const E=S.C.E;if(ctx.hit&&S.C.kvFroz&&E&&alive(E))crackOn(E,1,'얼음 깨기')}}),
 kv_aval:WN('kriv','눈사태',3,'hero',{hammer:true,d:[A(300,400)],pre(C,E,c){C.kvAv=E&&hamMode(c)!=='block'?(E.crack||0):0;if(C.kvAv)E.crack=0;if(C.kvAv)clog(`눈사태: 깨짐 ${C.kvAv}단계 소모 → 위력 +${C.kvAv*60}%`)},xFn:C=>1+.6*(C.kvAv||0),text:'둔기\n공격 300~400\n대상의 깨짐을 전부 소모해 단계당 위력 +60%\n(쓴 깨짐은 받는 피해 증가에 안 들어감)'}),
 kv_hold:WN('kriv','냉각기 앞 버티기',1,'rare',{d:[D(35,50)],text:'방어 35~50, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 kv_door:WN('kriv','냉동 창고 문',1,'rare',{d:[D(25,40)],text:'방어 25~40\n이번 턴 나를 공격한 대상에게 냉매 1',fx(){S.C.kvDoor=1}}),
 kv_coat:WN('kriv','서리 낀 외투',1,'rare',{d:[D(40,55)],text:'방어 40~55\n이 방어도가 깨지면 깬 대상에게 냉매 2',fx(){S.C.kvCoat=1}}),
 kv_alarm:WN('kriv','냉각기 경보',1,'hero',{text:'이번 턴 대상에게 거는 냉매를 모아 두었다가 턴 종료 시 한 번에 건다\n모은 게 3 이상이면 바로 빙결',fx(){const C=S.C;C.kvAlarmT=C.turn;clog('냉각기 경보: 이번 턴 냉매를 모은다')}}),
 kv_barrel:WN('kriv','냉매 한 통',1,'rare',{draw:1,text:'대상에게 냉매 2, 드로우 1',fx(){a2Hit('cool',2)}}),
 kv_cooler:WN('kriv','꺼지지 않는 냉각기',2,'hero',{type:'power',text:'지속\n매 턴 시작 시 대상에게 냉매 1\n대상이 냉동이면 대신 깨짐 +1',fx(){S.C.kvCooler=(S.C.kvCooler||0)+1}}),
 kv_warn:WN('kriv','말없는 경고',0,'rare',{text:'대상이 냉동이면 깨짐 +1\n아니면 냉매 1',fx(){const E=S.C.E;if(!E||!alive(E))return;if(isFroz(E))crackOn(E,1,'말없는 경고');else a2Hit('cool',1)}}),
 kv_endure:WN('kriv','언 몸으로 버티기',1,'rare',{d:[D(50,70)],text:'방어 50~70, 자신에게 냉매 1',fx(){a2Give('cool',1)}}),
 kv_drink:WN('kriv','얼음물 들이켜기',0,'rare',{draw:2,text:'자신에게 냉매 1, 드로우 2',fx(){a2Give('cool',1)}}),
 kv_handover:WN('kriv','넘겨받은 일',2,'hero',{d:[A(100,140)],noBlock:1,pre(C,E,c,ctx){C.kvHo=C.pCool||0;C.kvHoX=ctx.prevId==='kv_instinct'?.6:.4;C.pCool=0;if(C.kvHo)clog(`${ctx.prevId==='kv_instinct'?'연계 · ':''}넘겨받은 일: 내 냉매 ${C.kvHo} 소모 → 위력 +${Math.round(C.kvHo*C.kvHoX*100)}%`)},xFn:C=>1+(C.kvHoX||.4)*(C.kvHo||0),text:'공격 100~140 · 냉매에 막히지 않음\n자신의 냉매를 전부 소모해 1당 위력 +40%\n연계 · 본능 다음: 1당 위력 +60%'}),
 kv_glove:WN('kriv','전임자의 장갑',1,'hero',{type:'power',text:'지속\n내 카드가 냉매에 막힐 때마다 방어도 30',fx(){S.C.kvGlove=(S.C.kvGlove||0)+1}}),
 kv_years:WN('kriv','살아남은 연차',2,'hero',{type:'power',text:'지속\n이 전투에서 냉매에 막힌 내 카드 1장당 공격레벨 +1 (최대 +10)',fx(){S.C.kvVet=1}}),
 kv_instinct:WN('kriv','본능',0,'rare',{d:[D(20,30)],text:'방어 20~30\n이번 턴 내 냉매가 3이 되어도 빙결되지 않음',fx(){S.C.kvInstT=S.C.turn}}),
 kv_carry:WN('kriv','냉매 나르기',1,'rare',{text:'내 냉매를 전부 대상에게 옮김\n옮긴 게 3 이상이면 바로 빙결',fx(){const C=S.C,n=C.pCool||0;if(!n){clog('냉매 나르기: 내 냉매가 없다');return}C.pCool=0;a2Hit('cool',n)}}),
 kv_touch:WN('kriv','동결자의 손길',2,'hero',{d:[A(110,150)],wpn:['창'],noBlock:1,text:'창\n공격 110~150 · 냉매에 막히지 않음\n적중 시 내 냉매 1당 대상에게 냉매 1 (내 냉매는 그대로)',fx(c,ctx){const n=S.C.pCool||0;if(ctx.hit&&n)a2Hit('cool',n)}}),
 kv_match:WN('kriv','온도 맞추기',1,'rare',{text:'내 냉매와 대상의 냉매를 맞바꿈',fx(){const C=S.C,E=C.E;if(!E||!alive(E))return;const m=C.pCool||0,t=E.cool||0;E.cool=0;C.pCool=0;clog(`온도 맞추기: 내 냉매 ${m} ↔ 대상 냉매 ${t}`);if(m)a2Hit('cool',m);if(t)a2Give('cool',t)}}),
 kv_supply:WN('kriv','냉매 공급',1,'hero',{exhaust:true,canFn:C=>(C.heat||0)>0?null:'열기 중일 때만 쓸 수 있습니다',text:'열기 중일 때만\n자신의 증기 10당 대상에게 냉매 1 (최대 2), 그만큼 증기 소모, 소멸',fx(){const C=S.C,n=Math.min(2,Math.floor((C.pSteam||0)/10));if(!n){clog('냉매 공급: 증기가 10 미만');return}C.pSteam-=n*10;a2Hit('cool',n)}}),
 kv_meal:WN('kriv','말없는 식사',1,'rare',{food:1,heal:20,text:'음식\n내 냉매 -2, 체력 20 회복, 먹기 +1',fx(){lessCool(2)}}),
 kv_frost:WN('kriv','서리 덮기',1,'rare',{d:[D(30,40)],text:'방어 30~40\n대상 소각 100당 냉매 1로 바꿈\n중화한 소각 10당 방어도 5',fx(){const E=S.C.E;if(!E||!alive(E))return;const u=Math.floor((E.burn||0)/100);if(!u){clog('서리 덮기: 대상 소각이 100 미만');return}E.burn-=u*100;gainBlock(u*50,0,`서리 덮기 (소각 ${u*100})`);coolRaw(E,u)}}),
 kv_ice:WN('kriv','빙판 미끄러지기',1,'rare',{d:[D(20,30)],text:'방어 20~30, 회피 +10%\n이번 턴 상대 공격을 피하면 그 대상의 다음 카드 1장이 냉매 없이도 막힘\n연계 · 피한 다음: 다음 창 카드 적중 시 냉매 +1',fx(){const C=S.C;C.evaB+=10;C.kvIce=1;fxAt('player','회피 +10','info')}}),
 kv_shaft:WN('kriv','언 창자루',1,'rare',{d:[A(60,90)],wpn:['창'],text:'창\n공격 60~90\n적중 시 대상 냉매 1당 방어도 15',fx(c,ctx){const E=S.C.E,n=E?(E.cool||0):0;if(ctx.hit&&n)gainBlock(15*n,0,`언 창자루 (냉매 ${n})`)}}),
 kv_wall:WN('kriv','얼음벽 쌓기',2,'hero',{d:[D(70,90)],text:'방어 70~90\n다음 턴 첫 공격 카드는 냉매에 막히지 않고, 적중 시 대상에게 냉매 2',fx(){S.C.kvWallT=S.C.turn+1}}),
 kv_rampart:WN('kriv','서리 방벽',1,'rare',{d:[D(40,55)],text:'방어 40~55\n이번 턴 상대 공격을 다 막으면, 다음에 냉매에 막힐 내 카드 1장이 막히지 않고 남은 거리도 줄지 않음',fx(){S.C.kvRamp={n:0,loss:0}}}),
 kv_shove:WN('kriv','얼음판 밀어치기',2,'hero',{hammer:true,d:[A(60,80)],canFn:C=>{const E=C.E;return E&&(isFroz(E))?null:'냉동 대상에게만 쓸 수 있습니다'},pre(C,E,c){if(hamMode(c)==='block'){C.kvShove=0;return}C.kvShove=Math.min(3,Math.floor((C.block||0)/40));C.block=0},text:'둔기 · 냉동 대상에게만\n공격 60~80\n내 방어도를 전부 써서 40당 대상 깨짐 +1 (최대 +3)',fx(c,ctx){const C=S.C,E=C.E;if(ctx.hit&&C.kvShove&&E&&alive(E))crackOn(E,C.kvShove,'얼음판 밀어치기')}}),
 kv_shift:WN('kriv','마지막 교대',1,'hero',{draw:2,canFn:C=>S.run.hp<=S.run.maxHp*.3?null:'내 체력이 30% 이하일 때만 쓸 수 있습니다',text:'내 체력 30% 이하일 때만\n내 냉매를 전부 대상에게 옮기고 드로우 2',fx(){const C=S.C,n=C.pCool||0;C.pCool=0;if(n)a2Hit('cool',n)}}),
 kv_tidy:WN('kriv','창고 정리',0,'rare',{canFn:C=>kvBlockedIn(C)?null:'이번 턴 냉매에 막힌 카드가 패에 있어야 쓸 수 있습니다',text:'이번 턴 냉매에 막힌 카드 1장을 버리고 드로우 2',fx(){const C=S.C,x=kvBlockedIn(C);if(!x)return;tossCards([x]);clog(`창고 정리: 「${CARDS[x.id].name}」 버림`);drawN(2)}}),
 kv_pipe:WN('kriv','긴 냉각관',1,'rare',{d:[A(60,90)],wpn:['창'],text:'창\n공격 60~90, 적중 시 대상에게 냉매 1\n이번 턴 대상이 냉매에 막힐 때마다 대상 남은 거리 -1 (최소 1)',fx(c,ctx){const E=S.C.E;if(E&&alive(E))E.pipeT=S.C.turn;if(ctx.hit)a2Hit('cool',1)}}),
 kv_mix:WN('kriv','고르지 않은 배합',1,'rare',{text:'대상에게 냉매 1~3 무작위\n3이면 드로우 1',fx(){const n=ri(1,3);a2Hit('cool',n);if(n===3)drawN(1)}}),
 /* ── 아쉬부티 공방 (V3.0 · 전투 카드 구상 3장) — 파벌마다 따로: fac spin 방직파 · gok 곡해파 · pres 보존파 ── */
 /* 방직파: 묶고, 꿰고, 잇고, 벤다 · 무기 검 · 창 */
 as_bind:WN('ash','실로 묶기',1,'rare',{fac:'spin',d:[A(40,60)],wpn:['검','창'],text:'검 · 창 · 연계 시작\n공격 40~60\n적중 시 대상을 묶음: 다음 카드 1장 막힘, 실 카드 1장',fx(c,ctx){if(!ctx.hit)return;ashBind(S.C.E,'실로 묶기');threadMake(1,'실로 묶기')}}),
 as_needle:WN('ash','꿰뚫는 바늘',1,'rare',{fac:'spin',d:[A(70,100)],wpn:['검','창'],pierce:true,pre(C,E){C.asBound=isBound(E)},text:'검 · 창\n공격 70~100, 방어도 무시\n묶인 대상이면 실 카드 1장',fx(c,ctx){if(ctx.hit&&S.C.asBound)threadMake(1,'꿰뚫는 바늘')}}),
 as_link:WN('ash','실로 잇기',1,'rare',{fac:'spin',text:'2턴 동안 내가 받는 피해의 30%를 대상도 받음 (체력 1까지)\n적이 여럿이면 대상과 다른 적 하나를 이어, 한쪽이 받는 피해의 30%를 다른 쪽도 받음',fx(){const C=S.C,E=C.E;if(!E||!alive(E))return;const o=liveFoes().find(f=>f!==E);
   if(o){E.linkTo=o;o.linkTo=E;E.linkT=o.linkT=C.turn+1;clog(`실로 잇기: ${E.name} ↔ ${o.name} (2턴)`)}else{C.linkP={E,t:C.turn+1};clog(`실로 잇기: 나 ↔ ${E.name} (2턴)`)}fxAt('enemy','실로 이어짐','info')}}),
 as_view:WN('ash','감상 강요',1,'hero',{fac:'spin',canFn:C=>isBound(C.E)?null:'묶인 대상에게만 쓸 수 있습니다',text:'묶인 대상에게만\n대상은 다음 턴 행동하지 않음 (작품을 감상한다)\n묶임은 풀림',fx(){const E=S.C.E;ashUnbind(E);foeSkip(E,'감상 강요')}}),
 as_flesh:WN('ash','살점 덧대기',2,'hero',{fac:'spin',d:[A(110,150)],wpn:['검','창'],pre(C,E){C.asBound=isBound(E)},text:'검 · 창\n공격 110~150\n묶인 대상이면 입힌 피해의 20% 회복, 작품-준비 1장 (작품이 잠겨 있으면 실 카드 1장)',fx(c,ctx){const C=S.C;if(!ctx.hit||!C.asBound)return;const h=Math.round((C.cardDmg||0)*.2);if(h)heal(h);if(!workMake(1,'살점 덧대기'))threadMake(1,'살점 덧대기')}}),
 as_cut:WN('ash','실로 베어내기',2,'hero',{fac:'spin',d:[A(50,70)],wpn:['검','창'],canFn:C=>C.hand.some(x=>THREAD.has(x.id))?null:'패에 실 카드가 있어야 쓸 수 있습니다',
   pre(C,E){const ts=C.hand.filter(x=>THREAD.has(x.id));C.cutN=ts.length;for(const t of ts){C.hand.splice(C.hand.indexOf(t),1);C.exh.push(t)}C.asBound=isBound(E);clog(`실로 베어내기: 실 카드 ${C.cutN}장 소모`)},
   moreHits:C=>Math.max(0,(C.cutN||1)-1),xFn:C=>C.asBound?1.2:1,text:'검 · 창 · 연계 끝\n패의 실 카드를 전부 소모, 1장당 공격 50~70 한 번\n묶인 대상이면 피해 +20%'}),
 as_allday:WN('ash','하루 종일 엮기',1,'hero',{fac:'spin',type:'power',text:'지속 · 엮는 중\n턴 시작 시 실 카드 1장, 실 카드가 3장이면 실 엮기\n엮는 중에 공격받으면 엮기가 끊기고 격노: 다음 공격 카드 피해 +100%, 명중 +30%',fx(){S.C.weaving=1;clog('하루 종일 엮기: 엮기 시작')}}),
 as_follow:WN('ash','실을 따라간다',0,'rare',{fac:'spin',text:'실 카드 1장\n연계 · 실로 묶기 다음: 1장 더',fx(c,ctx){const ch=ctx.prevId==='as_bind';if(ch)clog('연계 · 실을 따라간다: 실로 묶기 다음 — 1장 더');threadMake(ch?2:1,'실을 따라간다')}}),
 as_taut:WN('ash','팽팽한 실',1,'rare',{fac:'spin',d:[D(35,50)],defFn:(C,v)=>v+10*C.hand.filter(x=>THREAD.has(x.id)).length,text:'방어 35~50\n패의 실 카드 1장당 방어 +10'}),
 as_blade:WN('ash','실에 걸린 칼날',1,'rare',{fac:'spin',d:[D(25,40)],text:'방어 25~40\n이번 턴 상대 공격을 피하거나 다 막으면 실 카드 1장',fx(){S.C.blade={n:0,loss:0,got:false}}}),
 as_heal:WN('ash','치유의 실',1,'rare',{fac:'spin',canFn:C=>C.hand.some(x=>THREAD.has(x.id)||WORK_RANK[x.id])?null:'패에 실 카드나 작품이 있어야 쓸 수 있습니다',text:'실 카드 1장이나 작품 1장을 골라 소모해 회복\n실 40 · 작품-준비 80 · 작품-완성 150 · 걸작 250',async fx(){const x=await pickHandUse('치유의 실 — 소모할 카드',y=>THREAD.has(y.id)||WORK_RANK[y.id],false);if(!x)return;heal({art_wip:80,art_done:150,art_mp:250}[x.id]||40)}}),
 as_arm:WN('ash','실 감은 팔',1,'rare',{fac:'spin',d:[D(35,50)],text:'방어 35~50\n이번 턴 공격 카드를 안 쓰면 턴 종료 시 실 엮기 1번 (효과는 다음 턴), 다음 턴 시작에 실 카드 2장',fx(){S.C.armT=S.C.turn}}),
 as_snap:WN('ash','끊어진 실타래',1,'rare',{fac:'spin',d:[D(30,45)],text:'방어 30~45\n이 방어도가 깨지면 격노: 다음 공격 카드 피해 +100%, 명중 +30%',fx(){S.C.snapOn=1}}),
 /* 곡해파: 다가왔다 물러났다 · 범용 */
 as_abduct:WN('ash','납치',1,'hero',{fac:'gok',text:'연계 시작\n대상 남은 거리를 절반으로 당김 (최소 2)\n대상의 다음 카드 1장 막힘',fx(){const E=S.C.E;if(!E||!alive(E))return;if(E.apMax>0&&!E.noAct){const a0=E.ap;E.ap=Math.max(2,Math.ceil(E.ap/2));if(E.ap<a0)clog(`납치: ${E.name} 남은 거리 ${a0} → ${E.ap}`)}E.blockNext=(E.blockNext||0)+1;E.blockWhy='납치';fxAt('enemy','납치','info')}}),
 as_lecture:WN('ash','쏟아지는 해설',1,'rare',{fac:'gok',interp:1,d:[A(70,100)],freeFn:(C,ctx)=>{if(ctx.prevId!=='as_abduct')return false;clog('연계 · 쏟아지는 해설: 납치 다음 — 남은 거리가 줄지 않음');return true},text:'해석 · 공격 70~100\n가까울 때(남은 거리 50% 이하) 쓰면 예술적 감각 연속 횟수 1 더\n연계 · 납치 다음: 남은 거리가 줄지 않음',fx(){const E=S.C.E;if(E&&E.apMax>0&&E.ap<=E.apMax/2){S.C.artExtra=1;clog('쏟아지는 해설: 가까이서 — 예술적 감각 연속 횟수 +1')}}}),
 as_back:WN('ash','한발 물러서기',1,'rare',{fac:'gok',d:[D(40,55)],text:'방어 40~55, 대상 남은 거리 +2\n다음 턴 해석 카드 효과 1.5배',fx(){const C=S.C,E=C.E;if(E&&alive(E)&&E.apMax>0&&!E.noAct){const a0=E.ap;E.ap=Math.min(E.apMax,E.ap+2);knockFx(E,E.ap-a0)}C.interpT=C.turn+1}}),
 as_wait:WN('ash','반응 기다리기',0,'rare',{fac:'gok',text:'연계 끝 · 무작위 반응\n감동: 드로우 2, 예술적 감각 +1\n분노: 이번 턴 공격 피해 +40%',fx(){const C=S.C;if(rnd()<.5){toast('감동','드로우 2, 예술적 감각 +1');drawN(2);artUp(1)}else{C.furyT=C.turn;toast('분노','이번 턴 공격 피해 +40%');fxAt('player','분노','info')}}}),
 as_mood:WN('ash','조울',1,'hero',{fac:'gok',type:'power',text:'지속\n내 턴마다 감동과 분노가 번갈아 옴\n감동: 드로우 +1, 방어도 +30%\n분노: 공격 피해 +30%, 받는 피해 +15%',fx(){const C=S.C;C.moodOn=1;C.mood='fury';clog('조울: 다음 턴부터 감동과 분노가 번갈아 온다')}}),
 as_paint:WN('ash','해석 덧칠하기',1,'hero',{fac:'gok',interp:1,exhaust:true,canFn:C=>C.hand.some(x=>x.id==='art_wip')?null:'패에 작품-준비가 있어야 쓸 수 있습니다',text:'해석 · 소멸\n작품-준비 1장을 바로 작품-완성으로\n30%로 해석이 무너져 그 작품이 사라짐 (해석 1.5배일 때 15%)',fx(){const C=S.C,w=C.hand.find(x=>x.id==='art_wip');if(!w)return;if(rnd()<(C.interpT===C.turn?.15:.3)){C.hand.splice(C.hand.indexOf(w),1);C.exh.push(w);toast('해석 덧칠하기','해석이 무너졌다 — 작품이 사라졌다');clog('해석 덧칠하기: 실패 — 작품 소멸');return}workUp(w,'해석 덧칠하기',0)}}),
 as_lost:WN('ash','이해 못 한 관객',1,'rare',{fac:'gok',d:[A(60,90)],text:'공격 60~90\n빗나가면 분노: 다음 공격 피해 +50%, 예술적 감각 연속 횟수 +1',fx(c,ctx){const C=S.C;if(ctx.hadAtk&&!ctx.hit){C.angryNext=1;C.artExtra=1;fxAt('player','분노','info');clog('이해 못 한 관객: 빗나감 — 분노')}}}),
 as_open:WN('ash','전시 개막',2,'hero',{fac:'gok',allFoes:1,d:[A(0,0)],canFn:C=>workList().length?null:'패에 작품이 있어야 쓸 수 있습니다',
   async pre(C){const w=await pickWork('전시 개막 — 전시할 작품');const R={art_wip:[100,140],art_done:[200,260],art_mp:[320,400]}[w&&w.id]||[0,0];C.exhibit=ri(R[0],R[1]);if(w)clog(`전시 개막: 「${CARDS[w.id].name}」 → 위력 ${C.exhibit}`)},
   flatFn:C=>C.exhibit||0,text:'작품 1장을 골라 소멸, 모든 적 공격\n작품-준비 100~140 · 작품-완성 200~260 · 걸작 320~400'}),
 as_twist:WN('ash','비틀린 해석',2,'hero',{fac:'gok',interp:1,d:[A(130,180)],maxFn:C=>C.mood==='fury'&&C.moodOn||C.furyT===C.turn,
   async pre(C){C.twistX=1;if(!workList().length)return;const w=await pickWork('비틀린 해석 — 버릴 작품 (고르지 않아도 됨)',true);if(w){C.twistX=w.id==='art_mp'?3:2;clog(`비틀린 해석: 「${CARDS[w.id].name}」 버림 → 피해 ${C.twistX}배`)}},
   xFn:C=>C.twistX||1,text:'해석 · 공격 130~180\n작품 1장을 버리면 이번 공격 피해 2배 (걸작이면 3배)\n분노 턴이면 최댓값 고정'}),
 as_frame:WN('ash','액자 짜기',1,'hero',{fac:'gok',canFn:C=>(C.block||0)>=60?null:'방어도가 60 이상이어야 쓸 수 있습니다',text:'내 방어도를 전부 써서 60당 작품-준비 1장 (최대 3장)',fx(){const C=S.C,n=Math.min(3,Math.floor((C.block||0)/60));C.block=0;clog(`액자 짜기: 방어도를 전부 써서 액자 ${n}개`);workMake(n,'액자 짜기')}}),
 as_steal:WN('ash','해석 빼앗기',1,'rare',{fac:'gok',interp:1,text:'해석\n대상의 이로운 상태 하나를 빼앗아 작품-준비 1장으로\n(방어도 → 열기 → 포만감 → 작품 → 분노 순)',fx(){const E=S.C.E;if(!E||!alive(E))return;let n=null;
   if(E.block>0){n=`방어도 ${E.block}`;E.block=0}else if(E.heat>0){n=`열기 ${E.heat}`;E.heat=0;E.forge=0}else if(E.full>0){n='포만감 1';E.full--;foodSync(E,false)}else if(E.done||E.wipT!=null){n='작품';E.done=false;E.wipT=null}else if(E.rage){n='분노';E.dmgMul=Math.round((E.dmgMul||1)/E.rage*100)/100;E.rage=0}
   if(!n){clog('해석 빼앗기: 빼앗을 이로운 상태가 없다');return}clog(`해석 빼앗기: ${E.name}의 ${n}을(를) 빼앗았다`);fxAt('enemy',`${n} 빼앗김`,'info');workMake(1,'해석 빼앗기')}}),
 /* 보존파: 순서대로 · 마무리는 둔기 (서판) */
 as_draw:WN('ash','순서 제비뽑기',0,'rare',{fac:'pres',quiet:1,draw:1,text:'이번 전투 순서를 다시 뽑음, 드로우 1',fx(){ordRoll('순서 제비뽑기')}}),
 as_text:WN('ash','교재 그대로',1,'rare',{fac:'pres',d:[A(70,100)],xFn:C=>C.slotNow?1+.1*(C.lore||0):1,text:'공격 70~100\n순서에 맞으면 칸 규칙에 더해 고증 1당 위력 +10%'}),
 as_keep:WN('ash','고증 지키기',1,'rare',{fac:'pres',d:[D(35,50)],defFn:(C,v)=>C.slotNow?v+15*(C.lore||0):v,text:'방어 35~50\n순서에 맞으면 고증 1당 방어 +15'}),
 as_stitch:WN('ash','자수 세기',0,'rare',{fac:'pres',type:'def',quiet:1,text:'고증 1당 방어도 15\n관망을 깨지 않음 (순서에도 안 셈)',fx(){const C=S.C,n=C.lore||0;C.quietN={t:C.turn,n:(C.quietN&&C.quietN.t===C.turn?C.quietN.n:0)+1};if(n)gainBlock(15*n,0,`자수 세기 (고증 ${n})`);else clog('자수 세기: 고증이 없다')}}),
 as_cloth:WN('ash','검은 옷감',1,'hero',{fac:'pres',d:[D(40,60)],text:'방어 40~60\n이 카드를 쓰고 더 안 쓰면 관망으로 침',fx(){const C=S.C;C.clothAt={t:C.turn,n:C.cardsT||0}}}),
 as_fix:WN('ash','고증 바로잡기',1,'hero',{fac:'pres',draw:1,text:'이번 턴 순서를 한 번 틀려도 고증이 남음, 드로우 1',fx(){S.C.loreSaveT=S.C.turn}}),
 as_judge:WN('ash','컨서베이터의 판정',3,'hero',{fac:'pres',hammer:true,d:[A(300,400)],xFn:C=>1+.15*(C.lore||0),maxFn:C=>(C.lore||0)>=3,sureFn:C=>(C.lore||0)>=5,text:'둔기\n공격 300~400, 고증 1당 위력 +15%\n고증 3 이상이면 최댓값 고정, 5 이상이면 필중'}),
 as_cling:WN('ash','미완성의 집착',1,'hero',{fac:'pres',d:[D(40,55)],pre(C){C.clingOn=S.run.hp<=S.run.maxHp*.5;if(C.clingOn){C.lore=(C.lore||0)+2;fxAt('player',`고증 ${C.lore}`,'info');clog(`미완성의 집착: 체력 50% 이하 — 고증 +2 (현재 ${C.lore})`)}},defFn:(C,v)=>C.clingOn?v*2:v,text:'방어 40~55\n내 체력 50% 이하면 고증 +2, 방어 2배'}),
 /* 다리 */
 as_soap:WN('ash','물과 기름과 비누',1,'hero',{exhaust:true,text:'이번 턴 서로 다른 공방 카드 3장을 이어 쓰면 세 번째 카드 효과를 한 번 더, 소멸',fx(){const C=S.C;C.soapT=C.turn;C.soapSeq=[];clog('물과 기름과 비누: 이번 턴 서로 다른 공방 카드 3장을 이어 쓴다')}}),
 as_odd:WN('ash','괴짜가 괴짜를',0,'rare',{draw:1,text:'드로우 1\n패에 다른 공방 카드가 2종 이상이면 불씨 +1',fx(){const C=S.C;if(new Set(C.hand.filter(x=>CARDS[x.id]&&CARDS[x.id].ws2&&CARDS[x.id].ws2!=='ash').map(x=>CARDS[x.id].ws2)).size>=2){C.energy+=1;clog('괴짜가 괴짜를: 다른 공방 카드 2종 · 불씨 +1')}}}),
 /* ══ V3.0 레미 30장 (전투 카드 구상 4장) — 먹고 강해지면 그때부터 공격한다 ══ */
 re_meal:WN('remi','이곳의 식사',0,'rare',{food:2,heal:10,exhaust:true,text:'음식\n체력 10 회복, 먹기 +2\n소멸'}),
 re_mud:WN('remi','진흙의 맛',0,'rare',{food:1,text:'음식\n먹기 +1\n소멸하지 않음'}),
 re_shape:WN('remi','모양과 질감',1,'rare',{d:[D(35,50)],text:'방어 35~50, 먹기 +1\n이번 턴 다음 음식 카드 회복 2배',fx(){foodGain(null,1,true);S.C.reHealX={t:S.C.turn}}}),
 re_labor:WN('remi','쉬지 않는 노동',2,'hero',{type:'power',text:'지속\n매 턴 먹기 +1',fx(){S.C.foodAuto=(S.C.foodAuto||0)+1}}),
 re_compost:WN('remi','퇴비 집하장',1,'hero',{canFn:C=>C.disc.length?null:'버린 카드 더미가 비어 있습니다',text:'버린 카드 더미에서 3장까지 골라 소멸\n1장당 먹기 +2',async fx(){const C=S.C;let n=0;for(let i=0;i<3&&C.disc.length;i++){const x=await pickCardModal('퇴비 집하장',`소멸시킬 카드 (${i+1}/3) — 1장당 먹기 +2`,C.disc,'그만 고른다');if(!x)break;C.disc.splice(C.disc.indexOf(x),1);C.exh.push(x);n++}if(n){clog(`퇴비 집하장: ${n}장 소멸`);foodGain(null,2*n,true)}}}),
 re_ladle:WN('remi','무쇠 국자질',1,'rare',{d:[A(90,130)],hammer:true,needFull:1,canFn:C=>reFull(C),flatFn:C=>Math.min(100,(C.food||0)*5),text:'둔기 · 포만감 3 이상\n공격 90~130\n먹기 1당 위력 +5 (최대 +100)'}),
 re_stamp:WN('remi','경험을 찍어 내다',2,'hero',{d:[A(170,230)],hammer:true,needFull:1,canFn:C=>reFull(C),xFn:C=>1+Math.min(1,.1*(C.full||0)),text:'둔기 · 포만감 3 이상\n공격 170~230\n포만감 1당 피해 +10% (최대 +100%)'}),
 re_bowl:WN('remi','한 그릇 비우기',1,'rare',{d:[A(70,100)],needFull:1,canFn:C=>reFull(C),text:'포만감 3 이상\n공격 70~100\n입힌 피해의 30%를 방어도로, 먹기 +1',fx(c,ctx){const C=S.C;if(ctx.hit){const v=Math.round((C.cardDmg||0)*.3);if(v)gainBlock(v,0,'한 그릇 비우기')}foodGain(null,1,true)}}),
 re_stout:WN('remi','든든한 버팀',1,'rare',{d:[D(30,45)],defFn:(C,v)=>v+10*(C.full||0),text:'방어 30~45\n포만감 1당 방어도 +10'}),
 re_bite:WN('remi','한 입 더',1,'rare',{d:[D(25,40)],text:'방어 25~40\n이번 턴 맞을 때마다 먹기 +1 (최대 3)',fx(){S.C.reBite=3}}),
 re_feast:WN('remi','고급 정찬',2,'hero',{food:8,heal:60,exhaust:true,text:'음식\n체력 60 회복, 먹기 +8\n소멸'}),
 re_junk:WN('remi','맛만 있는 것',0,'rare',{food:1,draw:2,exhaust:true,text:'음식\n드로우 2, 먹기 +1\n회복 없음, 소멸'}),
 re_end:WN('remi','끝이 온 것들',2,'hero',{d:[D(80,110)],defFn:(C,v)=>C.disc.length>=5?v*2:v,text:'방어 80~110\n버린 카드 더미가 5장 이상이면 2배'}),
 re_queue:WN('remi','배식 줄 다툼',1,'rare',{d:[A(60,90)],text:'공격 60~90\n적중 시 대상 먹기 -3, 뺀 만큼 내 먹기 +',fx(c,ctx){const E=S.C.E;if(!ctx.hit||!E)return;const n=Math.min(3,E.food||0);if(n){E.food-=n;clog(`배식 줄 다툼: ${E.name}의 먹기 ${n}을 빼앗았다`);foodGain(null,n,true)}}}),
 re_rotten:WN('remi','상한 배식',1,'rare',{text:'대상 포만감 -2\n대상이 다음 턴에 회복하는 양 절반',fx(){const C=S.C,E=C.E;if(E.full>0){const n=Math.min(2,E.full);E.full-=n;foodSync(E,false);fxAt('enemy',`포만감 -${n}`,'info');clog(`상한 배식: ${E.name} 포만감 -${n}`)}E.healHalfT=C.turn+1}}),
 re_left:WN('remi','남은 음식 챙기기',1,'rare',{d:[D(25,40)],text:'방어 25~40\n대상이 다음 턴 회복하는 체력의 절반만큼 내가 회복',fx(){S.C.E.healShareT=S.C.turn+1}}),
 re_refuse:WN('remi','끝을 거부하다',2,'hero',{d:[A(140,190)],wpn:['창'],needFull:1,canFn:C=>reFull(C),xFn:(C,E)=>E&&E.hp<=E.maxHp*.3?1.5:1,text:'창 · 포만감 3 이상\n공격 140~190\n대상 체력 30% 이하면 피해 +50%\n이 공격으로 처치하면 먹기 +5',fx(c,ctx){if(ctx.killed){clog('끝을 거부하다: 처치 — 먹기 +5');foodGain(null,5,true)}}}),
 re_extract:WN('remi','영양 추출',1,'hero',{text:'대상 먹기를 전부 뺏어 내 먹기로\n3 이상 뺏으면 드로우 1',fx(){const E=S.C.E,n=E.food||0;if(!n){clog('영양 추출: 뺏을 먹기가 없다');return}E.food=0;clog(`영양 추출: 먹기 ${n}을 뺏었다`);foodGain(null,n,true);if(n>=3)drawN(1)}}),
 re_hunger:WN('remi','허기',2,'hero',{d:[A(160,220)],hammer:true,needFull:1,canFn:C=>reFull(C),pre(C){C.w3Hun=C.full||0},xFn:C=>1+.15*(C.w3Hun||0),text:'둔기 · 포만감 3 이상\n공격 160~220\n내 포만감을 전부 소모해 1당 위력 +15%\n소모한 만큼 대상 포만감 -',fx(){const C=S.C,E=C.E,n=C.w3Hun||0;C.full=0;foodSync(null,true);clog(`허기: 포만감 ${n} 소모`);if(E&&E.full>0){E.full=Math.max(0,E.full-n);foodSync(E,false)}}}),
 re_cold:WN('remi','저장고 냉기',1,'hero',{food:3,canFn:C=>(C.full||0)>=3?null:'포만감이 3 이상이어야 사용할 수 있습니다',text:'음식 · 포만감 3 이상일 때만\n먹기 +3, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 re_bun:WN('remi','찐빵 한 판',1,'hero',{food:3,heal:20,exhaust:true,canFn:C=>(C.pSteam||0)>=10?null:'내 증기가 10 이상이어야 사용할 수 있습니다',text:'음식 · 내 증기 10 이상일 때만\n먹기 +3, 자신에게 증기 5, 체력 20 회복\n소멸',fx(){selfSteam(5)}}),
 re_miss:WN('remi','헛손질한 국자',1,'rare',{d:[A(80,110)],hammer:true,needFull:1,canFn:C=>reFull(C),text:'둔기 · 포만감 3 이상\n공격 80~110\n빗나가면 먹기 +2, 다음 공격 필중',fx(c,ctx){if(ctx.hadAtk&&!ctx.hit){foodGain(null,2,true);S.C.rkSureN=1;clog('헛손질한 국자: 빗나감 — 먹기 +2, 다음 공격 필중')}}}),
 re_hide:WN('remi','배식대 뒤로 숨기',1,'rare',{d:[D(20,30)],text:'방어 20~30, 회피 +10%\n이번 턴 상대 공격을 피하면 그 대상의 먹기 2를 빼앗음 (없으면 내 먹기 +1)\n연계 · 피한 다음: 다음 음식 카드 먹기 2배',fx(){const C=S.C;C.evaB+=10;C.reHide=1;fxAt('player','회피 +10','info')}}),
 re_ready:WN('remi','든든히 먹고 나서기',1,'rare',{d:[D(30,45)],text:'방어 30~45\n다음 턴 첫 공격 카드는 포만감 조건을 무시',fx(){S.C.reFreeT=S.C.turn+1;S.C.reFreeUsed=0}}),
 re_stuck:WN('remi','꽉 막힌 배식구',1,'rare',{d:[D(40,55)],text:'방어 40~55\n다 막으면 막은 피해 20당 먹기 +1 (최대 5)',fx(){S.C.reStuck={n:0,loss:0,blk:0}}}),
 re_dish:WN('remi','깨진 그릇',1,'rare',{d:[D(35,50)],text:'방어 35~50\n이 방어도가 깨지면 깬 대상 포만감 -1, 내 먹기 +2',fx(){S.C.reDish=1}}),
 re_body:WN('remi','몸으로 밀기',2,'hero',{d:[A(0,0)],needFull:1,canFn:C=>reFull(C),flatFn:C=>C.block+Math.max(0,S.run.maxHp-(C.baseMax||S.run.maxHp)),text:'포만감 3 이상\n위력 = 내 방어도 + 포만감으로 늘어난 최대 체력\n방어도는 안 씀'}),
 re_digest:WN('remi','소화',1,'hero',{draw:1,text:'먹기 5당 포만감 1로 바로 바꿈\n드로우 1',fx(){const C=S.C;let n=0;while((C.food||0)>=5&&(C.full||0)<FULL_CAP){C.food-=5;C.full=(C.full||0)+1;n++}if(n){foodSync(null,true);toast('소화',`포만감 ${C.full}`);clog(`소화: 먹기 ${5*n} → 포만감 +${n} (현재 ${C.full})`)}}}),
 re_fork:WN('remi','긴 쇠스랑',1,'rare',{d:[A(70,100)],wpn:['창'],needFull:1,canFn:C=>reFull(C),text:'창 · 포만감 3 이상\n공격 70~100\n적중 시 대상 남은 거리 +2\n다음 턴까지 내 음식 카드 먹기 +1',fx(c,ctx){const C=S.C,E=C.E;if(ctx.hit&&E&&E.apMax>0){const a0=E.ap;E.ap=Math.min(E.apMax,E.ap+2);if(E.ap>a0)knockFx(E,E.ap-a0)}C.reFoodT=C.turn+1}}),
 re_menu:WN('remi','오늘의 메뉴',0,'rare',{food:0,isFood:1,text:'음식\n무작위 하나: 먹기 +3 / 체력 25 회복 / 드로우 2',fx(){const k=ri(0,2);if(k===0){clog('오늘의 메뉴: 먹기 +3');foodGain(null,3,true)}else if(k===1){clog('오늘의 메뉴: 체력 25 회복');heal(25)}else{clog('오늘의 메뉴: 드로우 2');drawN(2)}}}),
 /* ══ V3.0 크리밀라 33장 (전투 카드 구상 5장) — 계속 부여하고 터뜨린다 ══ */
 /* ── 전격 정석: 빠른 연타 ── */
 km_bolt:WN('krim','모작 번개',1,'rare',{d:[A(20,30),A(20,30),A(20,30)],wpn:['검','창'],elem:'el',pre(C){C.w3One=0},onHitFn(C){if(!C.w3One){C.w3One=1;kmHit('el',3)}},text:'검·창\n공격 20~30 × 3\n첫 적중 시 대상에게 전격 3 (남은 타에 전격 추가 피해가 붙음)'}),
 km_vest:WN('krim','피뢰 조끼',1,'rare',{d:[D(30,45)],text:'방어 30~45\n이번 턴 나를 공격한 대상에게 전격 3',fx(){S.C.kmVest=1}}),
 km_coil:WN('krim','축전 코일',2,'hero',{type:'power',text:'지속\n매 턴 시작 시 대상에게 전격 3',fx(){S.C.kmCoil=(S.C.kmCoil||0)+1}}),
 km_spark:WN('krim','튀는 불꽃',1,'rare',{d:[A(40,60)],wpn:['검','창'],elem:'el',text:'검·창\n공격 40~60\n빗나가도 대상에게 전격 2',fx(){kmHit('el',2)}}),
 km_chain:WN('krim','번개 연쇄',2,'hero',{d:[A(15,20),A(15,20),A(15,20),A(15,20),A(15,20)],wpn:['검','창'],elem:'el',moreHits:C=>C.E&&C.E.el>0?2:0,text:'검·창\n공격 15~20 × 5\n대상에게 전격이 있으면 × 7'}),
 /* ── 소각 정석: 번지는 불 ── */
 km_flame:WN('krim','화염 분사기',1,'rare',{d:[A(40,60)],wgt:2,elem:'burn',text:'공격 40~60 · 가중치 2\n맞은 대상마다 소각 10',onHitFn(C){kmHit('burn',10)}}),
 km_spread:WN('krim','번지는 불길',1,'rare',{elem:'burn',text:'모든 적에게 소각 10\n이미 소각이 있는 대상은 20',fx(){for(const f of liveFoes())kmHit('burn',f.burn>0?20:10,f)}}),
 km_ember:WN('krim','불씨 줍기',0,'rare',{draw:1,canFn:C=>(C.ember||0)>=2?null:'타다 남은 불씨가 2 이상이어야 합니다',text:'타다 남은 불씨 2 소모\n임시 불씨 1, 드로우 1\n연계 · 화염 분사기 다음: 임시 카드 1장 더',fx(c,ctx){const C=S.C;C.ember-=2;C.energy+=1;C.tmpE=(C.tmpE||0)+1;fxAt('player','임시 불씨 +1','info');if(ctx.prevId==='km_flame'){const pool=Object.keys(WCARDS).filter(k=>WCARDS[k].ws2==='krim'&&WCARDS[k].type!=='power');tempCard(pick(pool),'연계 · 불씨 줍기')}}}),
 km_sink:WN('krim','달아오른 방열판',1,'rare',{d:[D(35,50)],text:'방어 35~50\n이 방어도가 깨지면 깬 대상에게 소각 20',fx(){S.C.kmSink=1}}),
 km_ash:WN('krim','재로 쓴 설계도',2,'hero',{d:[A(100,140)],pre(C){C.w3Ash=C.ember||0;C.ember=0;if(C.w3Ash)clog(`재로 쓴 설계도: 타다 남은 불씨 ${C.w3Ash} 소모 → 위력 +${C.w3Ash*25}`)},flatFn:C=>(C.w3Ash||0)*25,text:'공격 100~140\n타다 남은 불씨를 전부 소모해 1당 위력 +25'}),
 /* ── 풍화 정석: 갈아 내고 무너뜨린다 ── */
 km_grind:WN('krim','연마기',1,'rare',{d:[A(15,20),A(15,20),A(15,20),A(15,20)],wpn:['검'],elem:'weath',onHitFn(C){kmHit('weath',1)},text:'검\n공격 15~20 × 4\n타마다 대상에게 풍화 1'}),
 km_rust:WN('krim','녹슨 모작',1,'rare',{d:[D(30,45)],text:'방어 30~45\n이번 턴 나를 공격한 대상에게 풍화 3',fx(){S.C.kmRust=1}}),
 km_scrape:WN('krim','깎여 나가는 표면',2,'hero',{type:'power',text:'지속\n대상이 카드를 쓸 때마다 풍화 +1 더',fx(){S.C.kmScrape=(S.C.kmScrape||0)+1}}),
 km_det:WN('krim','시제품 기폭',2,'hero',{type:'atk',canFn:C=>(C.E&&C.E.weath>0)?null:'대상에게 풍화가 있어야 사용할 수 있습니다',text:'풍화를 기폭: 1당 피해 8\n30%는 남음\n연계 · 연마기 다음: 50%가 남음',fx(c,ctx){const C=S.C,E=C.E,w=E.weath,k=ctx.prevId==='km_grind'?.5:.3;if(k===.5)clog('연계 · 시제품 기폭: 연마기 다음 — 풍화 50%가 남는다');E.weath=Math.floor(w*k);E.weathDecay=true;clog(`시제품 기폭: 풍화 ${w} × 8 → 남은 풍화 ${E.weath}`);fixedDmg(w*8,'시제품 기폭')}}),
 /* ── 유예 정석: 늦게 오는 타격 (유예 수치는 Claude 값) ── */
 km_timer:WN('krim','시한 장치',1,'rare',{elem:'delay',text:'대상에게 유예 15를 3턴에 걸쳐 5씩 나눠 쌓음\n(첫 5는 바로)',fx(){const E=S.C.E;E.delay=(E.delay||0)+5;E.delayQ=E.delayQ||[];E.delayQ[0]=(E.delayQ[0]||0)+5;E.delayQ[1]=(E.delayQ[1]||0)+5;fxAt('enemy',`유예 ${E.delay}`,'info');clog(`시한 장치: 유예 5 (현재 ${E.delay}), 다음 두 턴에 5씩 더`)}}),
 km_count:WN('krim','초읽기',1,'rare',{d:[D(40,55)],defFn:(C,v)=>C.E&&(C.E.delayQ||[]).some(x=>x>0)?Math.round(v*1.5):v,text:'방어 40~55\n대상에게 예약된 유예가 남아 있으면 방어 1.5배'}),
 km_fast:WN('krim','앞당긴 시한',0,'rare',{canFn:C=>C.E&&(C.E.delayQ||[]).some(x=>x>0)?null:'대상에게 예약된 유예가 있어야 사용할 수 있습니다',text:'대상에게 예약된 유예 하나를 한 턴 앞당겨 바로 쌓음',fx(){const E=S.C.E,q=E.delayQ,i=q.findIndex(x=>x>0),n=q[i];q[i]=0;E.delay=(E.delay||0)+n;fxAt('enemy',`유예 ${E.delay}`,'info');clog(`앞당긴 시한: 유예 +${n} (현재 ${E.delay})`)}}),
 km_boom:WN('krim','시한 기폭',2,'hero',{type:'atk',canFn:C=>(C.E&&C.E.delay>0)?null:'대상에게 유예가 있어야 사용할 수 있습니다',text:'유예 현재분을 기폭: 1당 피해 12\n예약된 유예는 남음',fx(){const E=S.C.E,n=E.delay;E.delay=0;clog(`시한 기폭: 유예 ${n} × 12`);fixedDmg(n*12,'시한 기폭')}}),
 /* ── 융합 ── */
 km_trial:WN('krim','견습생의 실험',1,'rare',{d:[A(60,90)],text:'공격 60~90\n적중 시 무작위 원소 하나: 전격 3 / 소각 15 / 풍화 3',fx(c,ctx){if(!ctx.hit)return;const k=ri(0,2);kmHit(k===0?'el':k===1?'burn':'weath',k===1?15:3)}}),
 km_fusion:WN('krim','융합 시제품',3,'hero',{d:[A(200,260)],wpn:['검'],xFn:(C,E)=>1+.3*kmKinds(E),text:'검\n공격 200~260\n대상에게 걸린 원소 종류 1당 피해 +30% (최대 4종)\n쓰고 나면 과부하: 다음 턴 불씨 -1',fx(){S.C.nextEnergy-=1;clog('융합 시제품: 과부하 — 다음 턴 불씨 -1')}}),
 km_convert:WN('krim','원소 변환기',1,'rare',{canFn:C=>C.E&&(C.E.el>0||C.E.burn>0||C.E.weath>0)?null:'대상에게 전격·소각·풍화 중 하나가 있어야 합니다',text:'대상의 원소 하나를 다음 원소로 바꿈\n전격 → 소각 → 풍화 → 전격 (가장 많이 쌓인 것부터)\n전격 1 = 소각 5 = 풍화 2',fx(){const E=S.C.E,V={el:1,burn:.2,weath:.5},N={el:'전격',burn:'소각',weath:'풍화'},nx={el:'burn',burn:'weath',weath:'el'},k=['el','burn','weath'].filter(x=>E[x]>0).sort((a,b)=>E[b]*V[b]-E[a]*V[a])[0],t=nx[k],n=Math.max(1,Math.round(E[k]*V[k]/V[t]));clog(`원소 변환기: ${N[k]} ${E[k]} → ${N[t]} ${n}`);E[k]=0;kmHit(t,n)}}),
 /* ── 방어 ── */
 km_glove:WN('krim','절연 장갑',1,'rare',{d:[D(35,50)],text:'방어 35~50\n이번 턴 나에게 걸리는 전격·소각 절반',fx(){S.C.kmGloveT=S.C.turn}}),
 km_break:WN('krim','회로 차단',1,'hero',{d:[D(50,70)],text:'방어 50~70\n대상의 원소 하나를 지우고 지운 양만큼 방어도\n(전격 1 = 10, 소각 1 = 2, 풍화 1 = 5)',fx(){const E=S.C.E,V={el:10,burn:2,weath:5},N={el:'전격',burn:'소각',weath:'풍화'},k=['el','burn','weath'].filter(x=>E[x]>0).sort((a,b)=>E[b]*V[b]-E[a]*V[a])[0];if(!k)return;const v=E[k]*V[k];clog(`회로 차단: ${N[k]} ${E[k]} 지움 → 방어도 ${v}`);E[k]=0;gainBlock(v,0,'회로 차단')}}),
 km_heat:WN('krim','열기 시제품',1,'hero',{exhaust:true,elem:'burn',canFn:C=>(C.heat||0)>0&&(C.pSteam||0)>=20?null:'열기 중이고 내 증기가 20 이상이어야 사용할 수 있습니다',text:'열기 중일 때만\n자신의 증기 20 소모, 대상에게 소각 20\n소멸',fx(){lessSteam(20);kmHit('burn',20)}}),
 km_dodge:WN('krim','방전 피하기',1,'rare',{d:[D(20,30)],text:'방어 20~30, 회피 +10%\n이번 턴 상대 공격을 피하면 그 대상의 전격이 바로 한 번 터짐 (전격은 그대로)',fx(){const C=S.C;C.evaB+=10;C.kmDodge=1;fxAt('player','회피 +10','info')}}),
 km_absorb:WN('krim','흡열 코일',1,'rare',{d:[A(50,70)],wpn:['검'],text:'검\n공격 50~70\n대상 소각 10당 방어도 5',fx(){const E=S.C.E,v=Math.floor((E&&E.burn||0)/10)*5;if(v)gainBlock(v,0,'흡열 코일')}}),
 km_preheat:WN('krim','예열',1,'rare',{d:[D(35,50)],text:'방어 35~50\n다음 턴 시작에 이번 턴 마지막으로 건 원소를 절반만큼 한 번 더 검',fx(){const C=S.C;C.kmPre=C.kmLast&&C.kmLast.t===C.turn?{...C.kmLast}:null;if(!C.kmPre)clog('예열: 이번 턴에 건 원소가 없다')}}),
 km_plate:WN('krim','절연판',1,'rare',{d:[D(40,55)],text:'방어 40~55\n다 막으면 내게 걸린 원소 하나를 공격한 대상에게 옮김',fx(){S.C.kmPlate={n:0,loss:0,E:null}}}),
 km_overload:WN('krim','과부하 방출',2,'hero',{type:'atk',elem:'burn',canFn:C=>C.block>0?null:'방어도가 있어야 사용할 수 있습니다',text:'내 방어도를 전부 써서 1당 대상 소각 1\n대상에게 전격이 있으면 1당 소각 1.5',fx(){const C=S.C,E=C.E,n=Math.round(C.block*(E.el>0?1.5:1));clog(`과부하 방출: 방어도 ${C.block} → 소각 ${n}`);C.block=0;kmHit('burn',n)}}),
 km_risk:WN('krim','위험한 실험',1,'hero',{exhaust:true,text:'체력 10%를 내고, 대상의 원소를 전부 50% 늘림\n소멸',fx(){const r=S.run,E=S.C.E;r.hp=Math.max(1,r.hp-Math.round(r.maxHp*.1));for(const k of['el','burn','weath','delay'])if(E[k]>0)E[k]=Math.round(E[k]*1.5);if(E.burn>BURN_CAP)E.burn=BURN_CAP;clog('위험한 실험: 체력 10% 소모, 대상의 원소 +50%')}}),
 km_order:WN('krim','실험 순서표',0,'rare',{text:'이번 턴 원소를 전격 → 소각 → 풍화 순서로 걸면 세 번째에 드로우 2',fx(){S.C.kmOrd={t:S.C.turn,i:0}}}),
 km_scrap:WN('krim','폐기 시제품',0,'rare',{canFn:C=>C.disc.some(x=>['el','burn','weath'].includes(CARDS[x.id].elem))?null:'버린 카드 더미에 전격·소각·풍화 카드가 있어야 합니다',text:'버린 카드 더미의 원소 카드 1장을 소멸하고 그 원소를 대상에게 검\n(전격 3 / 소각 15 / 풍화 3)',fx(){const C=S.C,L=C.disc.filter(x=>['el','burn','weath'].includes(CARDS[x.id].elem)),x=L[L.length-1],k=CARDS[x.id].elem;C.disc.splice(C.disc.indexOf(x),1);C.exh.push(x);clog(`폐기 시제품: 「${CARDS[x.id].name}」 소멸`);kmHit(k,k==='burn'?15:3)}}),
 km_remote:WN('krim','원격 점화기',1,'rare',{d:[A(50,70)],wpn:['창'],text:'창\n공격 50~70\n적중 시: 멀 때(남은 거리 50% 넘음) 소각 15, 가까우면 전격 3',fx(c,ctx){const E=S.C.E;if(!ctx.hit||!E)return;if(E.apMax>0&&E.ap>E.apMax/2)kmHit('burn',15);else kmHit('el',3)}}),
};
Object.assign(CARDS,WCARDS);
/* 전투 안에서만 생기는 카드 — 작품 3단계 · 실 카드 4종 (방직파) */
Object.assign(CARDS,{
  art_wip:{name:'작품-준비',type:'skill',rar:'common',unplayable:true,gen:true,keep:true,noHand:true,text:'사용 불가 · 보존 · 패 한도에 들지 않음\n턴마다 5~20% 확률로 작품-완성(드물게 걸작)이 됨, 전투 종료 시 소멸',flavor:''},
  art_done:{name:'작품-완성',type:'skill',rar:'common',unplayable:true,gen:true,keep:true,noHand:true,text:'사용 불가 · 보존 · 패 한도에 들지 않음\n패에 있으면 공격 위력 +200%, 최대치, 드로우 +3, 불씨 +2\n여러 장이어도 가장 높은 등급 1장만 적용',flavor:''},
  art_mp:{name:'걸작',type:'skill',rar:'common',unplayable:true,gen:true,keep:true,noHand:true,text:'사용 불가 · 보존 · 패 한도에 들지 않음\n작품-완성 효과에 더해 받는 피해 -25%, 드로우 +1\n여러 장이어도 가장 높은 등급 1장만 적용',flavor:''},
  thr_e:{name:'실 — 불씨',cost:0,type:'skill',rar:'common',gen:true,keep:true,noAP:true,thread:'e',text:'실 · 남은 거리 소모 없음 · 턴당 실 카드 1장\n이번 턴 불씨 +1',flavor:''},
  thr_d:{name:'실 — 뽑기',cost:0,type:'skill',rar:'common',gen:true,keep:true,noAP:true,thread:'d',text:'실 · 남은 거리 소모 없음 · 턴당 실 카드 1장\n드로우 1',flavor:''},
  thr_a:{name:'실 — 날',cost:0,type:'skill',rar:'common',gen:true,keep:true,noAP:true,thread:'a',text:'실 · 남은 거리 소모 없음 · 턴당 실 카드 1장\n이번 턴 데미지 +10%',flavor:''},
  thr_g:{name:'실 — 막',cost:0,type:'skill',rar:'common',gen:true,keep:true,noAP:true,thread:'g',text:'실 · 남은 거리 소모 없음 · 턴당 실 카드 1장\n이번 턴 받는 피해 -10%',flavor:''},
  persuade:{name:'설득하기',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +5~8%, 소멸',flavor:'',fx(){}},
  opinion:{name:'의견제시',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +10~20%, 소멸',flavor:'',fx(){}},
});
for(const k of['thr_e','thr_d','thr_a','thr_g'])CARDS[k].canFn=C=>C.thrT===C.turn?'실 카드는 턴당 1장만 사용할 수 있습니다':null;
const THREAD=new Set(['thr_e','thr_d','thr_a','thr_g']);
CARDS.hardtack.food=1;
const WS2={stein:{n:'스타인러 공방',dir:'E',cards:[]},kriv:{n:'크리뷔스 공방',dir:'N',cards:[]},ash:{n:'아쉬부티 공방',dir:'S',cards:[]},remi:{n:'레미 공방',dir:'W',cards:[]},krim:{n:'크리밀라 공방',dir:'C',cards:[]}};
/* 니다벨리르 상점 카드 가격 — 희귀 30000 · 영웅 120000 (상점에서 ÷12) */
const CARD_PRICE2={};
for(const k in WCARDS){const d=WCARDS[k];WS2[d.ws2].cards.push(k);CARD_PRICE2[k]=d.rar==='hero'?120000:30000}

/* 보유 효과 장비 — 보관함에 넣어 두기만 해도 적용, 착용 칸 없음 */
const HE=(n,ws,p,t)=>({n,ws2:ws,g:'hero',p,t,held:1});
/* 이전 공방 장비(V15, 두 효과가 한 장비)와 새로 나눈 보유 장비 — 둘 중 하나라도 있으면 그 효과 */
const eqW=k=>({st_a:eq('w_stein')||eq('h_st1'),st_b:eq('w_stein')||eq('h_st2'),kr_a:eq('w_kriv')||eq('h_kr1'),kr_b:eq('w_kriv')||eq('h_kr2'),as_a:eq('w_ash')||eq('h_as1'),as_b:eq('w_ash')||eq('h_as2'),
  re_a:eq('w_remi')||eq('h_re1'),re_b:eq('w_remi')||eq('h_re2'),km_a:eq('w_krim')||eq('h_km1'),km_b:eq('w_krim')||eq('h_km2')})[k];
