"use strict";
/* ================= 2장 적 — V2.44 「카드구상」 기준 재구성 =================
   일반 적: 공방 사람들 (행동 순서를 차례로 반복) · 정예: 공방별 3종 + 커넥터 + 중앙정부 2종, 덱·코스트·궁극기(조건 충족 시 예고 후 사용)
   레미 공방은 정예 없이 일반 전투만 · ★ 수치는 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) */
/* 적의 망치질: 풀무질로 올린 위력은 pre에서 더하고, 열기가 있으면 단조 +1 */
function foeHam(){const E=S.C.E;if(E.heat>0){E.forge=(E.forge||0)+1;fxAt('enemy',`단조 ${E.forge}`,'info')}}
const ULT2=(o)=>({k:'atk',cost:3,ult:1,...o,desc:'궁극기 · '+o.desc});
Object.assign(ACT,{
  /* ── 일반 적 ── */
  '습작 휘두르기':{k:'atk',d:[A(10,16)]},
  '덧칠':{k:'def',d:[D(10,14)]},
  '증기 분사':{k:'atk',d:[A(8,12)],fx:hit=>{if(hit)a2Give('steam',3)},tag:'증기 3'},
  '압력 렌치':{k:'atk',d:[A(12,18)],fx:()=>a2Self('heat',1),tag:'자신 열기 +1'},
  /* V3.0 적 카드 = 플레이어 카드 (전투 카드 구상 0-10, A-3-3: (적: 누구) 표시). 이름·위력·효과가 플레이어 카드와 같다 */
  '단조 망치질':{k:'atk',d:[A(90,130)],cost:1,ham:1,fx:()=>{a2Self('steam',4);foeHam()},tag:'자신 증기 +4',pc:'st_forge'},
  '배관 열어젖히기':{k:'atk',d:[A(60,90)],cost:1,fx:hit=>{if(hit)a2Give('steam',4)},tag:'적중 시 증기 4',pc:'st_pipe'},
  '냉매 찔러 넣기':{k:'atk',d:[A(60,90)],cost:1,fx:hit=>{if(hit)a2Give('cool',1)},tag:'적중 시 냉매 1',pc:'kv_inject'},
  '냉각기 앞 버티기':{k:'def',d:[D(35,50)],cost:1,fx:()=>a2Give('cool',1),tag:'냉매 1',pc:'kv_hold'},
  /* ── 스타인러 ── (ham: 망치질. 열기가 있을 때 쓰면 단조 +1) */
  '두 번 내려치기':{k:'atk',d:[A(50,70),A(50,70)],cost:1,ham:1,fx:()=>{a2Self('steam',3);foeHam()},tag:'자신 증기 +3'},
  '헛친 망치':{k:'atk',d:[A(80,110)],cost:1,ham:1,fx:hit=>{if(!hit){a2Self('steam',6);clog('헛친 망치: 빗나감 — 자신 증기 +6','e')}foeHam()},tag:'빗나가면 자신 증기 +6'},
  '리벳 박기':{k:'atk',d:[A(50,70),A(50,70),A(50,70)],cost:2,ham:1,fx:()=>foeHam(),tag:'3회 타격'},
  '덧댄 철판':{k:'def',d:[D(35,50)],cost:1,fx:()=>{const E=S.C.E;if(E.forge>0){const v=ri(35,50);E.block+=v;clog(`덧댄 철판: 단조 중 — 방어도 +${v} 더`,'e')}},tag:'단조 중이면 2배'},
  '풀무질':{k:'debuff',cost:1,desc:'자신 증기 +10 · 다음 망치질 위력 +20',fx:()=>{a2Self('steam',10);S.C.E.hamNext=20;fxAt('enemy','증기 +10','info')}},
  '압력 맞추기':{k:'debuff',cost:1,desc:'자신 증기 10 이상이면 10을 써서 열기 1 · 아니면 증기 +5',fx:()=>{const E=S.C.E;if((E.steam||0)>=10){E.steam-=10;a2Self('heat',1);clog('압력 맞추기: 증기 10 → 열기 1','e')}else{a2Self('steam',5);fxAt('enemy','증기 +5','info')}}},
  /* ── 크리뷔스 ── */
  '냉매 한 통':{k:'debuff',cost:1,desc:'냉매 2',fx:()=>a2Give('cool',2)},
  '맞물린 손':{k:'atk',d:[A(50,70)],cost:1,acc:-20,fx:()=>a2Give('cool',1),tag:'냉매 1 · 명중 -20%'},
  '언 몸으로 버티기':{k:'def',d:[D(50,70)],cost:1,fx:()=>{const E=S.C.E;E.cool=(E.cool||0)+1;fxAt('enemy',`냉매 ${E.cool}`,'info')},tag:'자신 냉매 +1'},
  '냉매 나르기':{k:'debuff',cost:1,desc:'자신의 냉매를 전부 플레이어에게 옮김',fx:()=>{const E=S.C.E,n=E.cool||0;E.cool=0;if(n)a2Give('cool',n);else clog('냉매 나르기: 옮길 냉매가 없다','e')}},
  '온도 맞추기':{k:'debuff',cost:1,desc:'자신의 냉매와 플레이어의 냉매를 맞바꿈',fx:()=>{const C=S.C,E=C.E,a=E.cool||0,b=C.pCool||0;E.cool=b;C.pCool=0;clog(`온도 맞추기: 냉매 맞바꿈 (적 ${a} ↔ 나 ${b})`,'e');if(a)a2Give('cool',a)}},
  '말없는 경고':{k:'debuff',cost:0,desc:'플레이어가 냉동이면 깨짐 +1 · 아니면 냉매 1',fx:()=>{const C=S.C;if(C.pFrozen){C.pCrack=Math.min(3,(C.pCrack||0)+1);C.pCrackT=C.turn;fxAt('player',`깨짐 ${C.pCrack}단계`,'info')}else a2Give('cool',1)}},
  '얼음 깨기':{k:'atk',d:[A(150,200)],cost:2,fx:hit=>{const C=S.C;if(hit&&C.pFrozen){C.pCrack=Math.min(3,(C.pCrack||0)+3);C.pCrackT=C.turn;fxAt('player',`깨짐 ${C.pCrack}단계`,'info')}},tag:'냉동 대상이면 깨짐 +3'},
  '연차의 무게':{k:'atk',d:[A(120,160)],cost:2,xF:()=>1+.15*(S.C.pCool||0),tag:'플레이어 냉매 1당 피해 +15%'},
  /* ── 아쉬부티 ── (실 카드 1장 = 적은 실 +1, 묶기 = 플레이어의 다음 카드 1장 막힘) */
  '실로 묶기':{k:'atk',d:[A(40,60)],cost:1,fx:hit=>{const C=S.C,E=C.E;if(hit){C.pBind=1;fxAt('player','묶임','info');clog('실로 묶기: 다음에 쓰는 카드 1장이 막힌다','e');E.thread=(E.thread||0)+1}},tag:'적중 시 다음 카드 1장 막힘 · 실 +1'},
  '실을 따라간다':{k:'debuff',cost:0,desc:'자신 실 +1',fx:()=>{const E=S.C.E;E.thread=(E.thread||0)+1;fxAt('enemy',`실 ${E.thread}`,'info')}},
  '팽팽한 실':{k:'def',d:[D(35,50)],cost:1,fx:()=>{const E=S.C.E,v=10*(E.thread||0);if(v){E.block+=v;clog(`팽팽한 실: 실 ${E.thread} — 방어도 +${v}`,'e')}},tag:'실 1당 방어 +10'},
  '납치':{k:'debuff',cost:1,desc:'남은 거리를 절반으로 당김 · 플레이어의 다음 카드 1장 막힘',fx:()=>{const C=S.C,E=C.E;if(E.apMax>0)E.ap=Math.max(2,Math.ceil(E.ap/2));C.pBind=1;fxAt('player','묶임','info');clog('납치: 남은 거리 절반, 다음에 쓰는 카드 1장이 막힌다','e')}},
  '쏟아지는 해설':{k:'atk',d:[A(70,100)],cost:1,fx:()=>{const E=S.C.E;if(E.apMax>0&&E.ap<=E.apMax/2){E.art=(E.art||0)+1;fxAt('enemy',`예술적 감각 ${E.art}`,'info')}},tag:'가까울 때 쓰면 예술적 감각 +1'},
  '한발 물러서기':{k:'def',d:[D(40,55)],cost:1,fx:()=>{const E=S.C.E;if(E.apMax>0)E.ap+=2},tag:'남은 거리 +2'},
  '교재 그대로':{k:'atk',d:[A(70,100)],cost:1,xF:E=>1+.1*(E.lore||0),tag:'고증 1당 위력 +10%'},
  '고증 지키기':{k:'def',d:[D(35,50)],cost:1,fx:()=>{const E=S.C.E,v=15*(E.lore||0);if(v){E.block+=v;clog(`고증 지키기: 고증 ${E.lore} — 방어도 +${v}`,'e')}},tag:'고증 1당 방어 +15'},
  '검은 옷감':{k:'def',d:[D(40,60)],cost:1,fx:()=>{const E=S.C.E;E.lore=(E.lore||0)+1;fxAt('enemy',`고증 ${E.lore}`,'info');clog(`검은 옷감: 관망 — 고증 ${E.lore}`,'e')},tag:'관망 · 고증 +1'},
  /* ── 레미 ── */
  '모양과 질감':{k:'def',d:[D(35,50)],cost:1,fx:()=>a2Self('food',1),tag:'자신 먹기 +1'},
  '배식 줄 다툼':{k:'atk',d:[A(60,90)],cost:1,fx:hit=>{const C=S.C;if(hit){const n=Math.min(3,C.food||0);if(n){C.food-=n;a2Self('food',n);clog(`배식 줄 다툼: 먹기 ${n}을 빼앗겼다`,'e')}}},tag:'적중 시 먹기 3 빼앗음'},
  /* ── 크리밀라 ── */
  '모작 번개':{k:'atk',d:[A(20,30),A(20,30),A(20,30)],cost:1,fx:hit=>{if(hit)a2Give('el',3)},tag:'적중 시 전격 3'},
  '화염 분사기':{k:'atk',d:[A(40,60)],cost:1,fx:hit=>{if(hit)a2Give('burn',10)},tag:'적중 시 소각 10'},
  '견습생의 실험':{k:'atk',d:[A(60,90)],cost:1,fx:hit=>{if(hit){const k=ri(0,2);a2Give(k===0?'el':k===1?'burn':'weath',k===1?15:3)}},tag:'적중 시 무작위 원소 (전격 3 / 소각 15 / 풍화 3)'},
  '냉매 투척':{k:'atk',d:[A(6,10)],fx:hit=>{if(hit)a2Give('cool',2)},tag:'냉매 2'},
  '냉각통 내려놓기':{k:'def',d:[D(10,14)],fx:()=>a2Give('cool',1),tag:'냉매 1'},
  '시식':{k:'def',d:[D(10,14)],fx:()=>a2Self('food',4),tag:'자신 먹기 +4'},
  '국자 내려치기':{k:'atk',d:[A(12,18)]},
  '시제품 시험':{k:'atk',d:[A(8,12)],fx:hit=>{if(hit)a2RandNeg()},tag:'무작위 부정적 키워드 1개'},
  '실패작 던지기':{k:'atk',d:[A(14,22)],fx:hit=>{if(hit)a2RandNeg(true)},tag:'직전과 다른 부정적 키워드 1개'},
  '전격 시연':{k:'atk',d:[A(8,12)],fx:hit=>{if(hit)a2Give('el',6)},tag:'전격 6'},
  '소각 시연':{k:'debuff',desc:'소각 40',fx:()=>a2Give('burn',40)},
  '주먹질':{k:'atk',d:[A(8,12)]},
  '움츠리기':{k:'def',d:[D(12,18)]},
  '실 걸기':{k:'def',d:[D(10,16)],tag:'짜임새'},
  '북 던지기':{k:'atk',d:[A(12,18)]},
  '견해 묻기':{k:'debuff',desc:'견해를 묻는다',fx:()=>askView(S.C.E)},
  '곡해':{k:'debuff',desc:'무작위 반응',fx:()=>{const C=S.C,E=C.E,k=ri(0,3);
    if(k===0){C.pWeak=(C.pWeak||0)+1;fxAt('player','허약 1','info');badFx();clog('곡해: 플레이어 허약 1','e')}
    else if(k===1){const v=ri(10,16);E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`곡해: 방어도 +${v}`,'e')}
    else if(k===2){C.drawMinus=(C.drawMinus||0)+1;fxAt('player','다음 턴 드로우 -1','info');clog('곡해: 다음 턴 드로우 -1','e')}
    else{E.art=(E.art||0)+1;fxAt('enemy',`예술적 감각 ${E.art}`,'info');clog(`곡해: 예술적 감각 ${E.art}`,'e');if(E.art>=3&&E.wipT==null&&!E.done){E.art=0;E.wipT=2;toast('작품 준비',`${E.name}이(가) 작품을 만들기 시작했다`)}}}},
  '액자 휘두르기':{k:'atk',d:[A(13,19)]},
  '원전 대조':{k:'def',d:[D(12,18)],tag:'고증'},
  '복원 망치':{k:'atk',d:[A(14,20)]},
  '해설':{k:'def',d:[D(14,20)],fx:()=>{S.C.drawMinus=(S.C.drawMinus||0)+1;fxAt('player','다음 턴 드로우 -1','info')},tag:'다음 턴 드로우 -1'},
  /* ── 스타인러 정예: 열기 · 단조 ── */
  '단조 망치':{k:'atk',d:[A(20,28)],cost:1,fx:()=>{const E=S.C.E;if(E.heat>0){E.forge=(E.forge||0)+1;fxAt('enemy',`단조 ${E.forge}`,'info')}},tag:'열기가 있으면 자신 단조 +1'},
  '과열 망치':{k:'atk',gim:'stagger',d:[A(24,34)],cost:2,fx:hit=>{if(hit)a2Give('steam',4)},tag:'증기 4'},
  '찢어 올리기':{k:'atk',d:[A(16,22)],cost:1,fx:hit=>{if(hit)a2Give('bleed',3)},tag:'출혈 3'},
  '살점 뜯기':{k:'atk',d:[A(12,16),A(12,16)],cost:2,fx:hit=>{if(hit)a2Give('bleed',2)},tag:'출혈 2'},
  '꺼지지 않을 맥동':ULT2({d:[A(240,360)],ultIf:E=>(E.heat||0)>=2,desc:'자신 열기 2 이상일 때 · 적중 시 증기 10, 자신 열기 유지',fx:hit=>{if(hit)a2Give('steam',10);S.C.E.heatGain=9}}),
  '수만번의 담금질':ULT2({d:[A(72,104),A(72,104),A(72,104)],ultIf:E=>(E.forge||0)>=3,desc:'자신 단조 3 이상일 때 · 단조 1당 타격 +1, 사용 후 단조 초기화',fx:()=>{S.C.E.forge=0}}),
  '짓이겨주마!!!':ULT2({d:[A(280,400)],ultIf:E=>S.run.hp<=S.run.maxHp*.4||(S.C.pBleed||0)>=8,desc:'플레이어 체력 40% 이하 또는 출혈 8 이상일 때 · 출혈 1당 데미지 +10%'}),
  /* ── 크리뷔스 정예: 냉매 · 냉동 · 깨짐 ── */
  '냉매 주입':{k:'atk',d:[A(14,20)],cost:1,fx:hit=>{if(hit)a2Give('cool',2)},tag:'냉매 2'},
  '냉매 확산':{k:'debuff',cost:1,desc:'냉매 1 · 모든 적 남은 거리 -1',fx:()=>{a2Give('cool',1);for(const f of liveFoes())if(f.apMax>0&&f.ap>1)f.ap--;clog('냉매 확산: 모든 적 남은 거리 -1','e')}},
  '짐 내던지기':{k:'atk',d:[A(22,30)],cost:2},
  '냉매 조율':{k:'debuff',cost:1,desc:'플레이어 소각 전부 제거 · 냉매 1',fx:()=>{const C=S.C;if(C.pBurn){clog(`냉매 조율: 소각 ${C.pBurn} 중화`,'e');C.pBurn=0}a2Give('cool',1)}},
  '파쇄 기폭':{k:'atk',d:[A(20,28)],cost:2,xF:E=>1+.5*(S.C.pCrack||0),fx:()=>{if(S.C.pCrack){clog(`파쇄 기폭: 깨짐 ${S.C.pCrack}단계 소모`,'e');S.C.pCrack=0}},tag:'플레이어 깨짐 단계당 데미지 +50%, 깨짐 소모'},
  '절대 영도':ULT2({d:[A(240,360)],sure:1,ultIf:()=>!!S.C.pFrozen,desc:'플레이어가 냉동일 때 · 반드시 적중, 깨짐 3단계',fx:()=>{const C=S.C;C.pCrack=3;C.pCrackT=C.turn}}),
  '끊이지 않는 행렬':ULT2({d:[A(56,80),A(56,80),A(56,80),A(56,80),A(56,80)],ultIf:()=>S.C.turn>=3,desc:'3턴째부터 · 5회 타격, 적중마다 냉매 1',fx:hit=>{if(hit)a2Give('cool',1)}}),
  '조 율':ULT2({d:[A(200,280)],ultIf:()=>(S.C.pCrack||0)>=2,desc:'플레이어 깨짐 2단계 이상일 때 · 깨짐 단계당 데미지 +50%, 깨짐 소모',xF:()=>1+.5*(S.C.pCrack||0),fx:()=>{S.C.pCrack=0}}),
  /* ── 아쉬부티 정예: 방직 · 곡해 · 보존, 커넥터 ── */
  '운명의 실':{k:'def',d:[D(14,20)],cost:1,fx:()=>{const E=S.C.E;E.thread=(E.thread||0)+1;fxAt('enemy',`실 ${E.thread}`,'info')},tag:'자신 실 +1'},
  '실 감기':{k:'atk',d:[A(16,22)],cost:1,fx:hit=>{const E=S.C.E;if(hit){E.thread=(E.thread||0)+1;fxAt('enemy',`실 ${E.thread}`,'info')}},tag:'적중 시 자신 실 +1'},
  '운명 절단':ULT2({d:[A(240,340)],ultIf:E=>(E.thread||0)>=3,desc:'자신 실 3 이상일 때 · 실을 전부 끊고 플레이어 패 2장을 2턴 봉인',fx:()=>{S.C.E.thread=0;a2SealRandom(2);a2SealRandom(2)}}),
  '피사체의왜곡을경험':ULT2({k:'debuff',cost:2,ultIf:E=>!!E.done||(E.art||0)>=2,desc:'작품 완성 또는 예술적 감각 2 이상일 때 · 다음 턴 패 4장을 재정의, 허약 2',fx:()=>{const C=S.C;C.redefMore=(C.redefMore||0)+4;C.pWeak=Math.min(10,(C.pWeak||0)+2);fxAt('player','왜곡 · 허약 2','info');badFx()}}),
  '관망':{k:'def',d:[D(20,28)],cost:1,fx:()=>{const E=S.C.E;E.lore=(E.lore||0)+1;fxAt('enemy',`고증 ${E.lore}`,'info');clog(`관망: 고증 ${E.lore}`,'e')},tag:'공격하지 않고 고증 +1'},
  '정석 연계':{k:'atk',d:[A(14,20)],cost:1,xF:E=>1+.15*(E.lore||0),tag:'고증 1당 데미지 +15%'},
  '보존되어야 한다.':ULT2({d:[A(220,320)],sure:1,ultIf:E=>(E.lore||0)>=3,desc:'자신 고증 3 이상일 때 · 반드시 적중, 고증 1당 데미지 +15%, 고증 유지',xF:E=>1+.15*(E.lore||0)}),
  '아무것도.':ULT2({d:[A(280,400)],ultIf:()=>S.C.turn>=4,desc:'4턴째부터 · 플레이어의 방어도·열기·단조·예술적 감각·고증·포만감 방어를 전부 지움',fx:()=>{const C=S.C;Object.assign(C,{block:0,heat:0,forge:0,art:0,lore:0,loreStep:0});fxAt('player','아무것도.','info');clog('아무것도.: 쌓아 둔 것이 전부 지워졌다','e')}}),
  /* ── 중앙정부 · 변질된 크리밀라 정예 ── */
  '봉쇄 명령':{k:'atk',d:[A(14,20)],cost:1,fx:hit=>{if(hit)a2SealRandom(2)},tag:'적중 시 패 1장 2턴 봉인'},
  '구역 통제':{k:'def',d:[D(20,28)],cost:1},
  '진압봉':{k:'atk',gim:'guard',d:[A(22,30)],cost:2},
  '책임 전달':ULT2({d:[A(55,80)],ultIf:()=>Object.keys(S.C.seal||{}).length>=2,desc:'봉인된 카드 2장 이상일 때 · 봉인 1장당 데미지 +25%, 봉인 1장당 취약 1',xF:()=>1+.25*Object.keys(S.C.seal||{}).length,fx:()=>{const C=S.C,n=Object.keys(C.seal||{}).length;C.pVuln=Math.min(10,(C.pVuln||0)+n)}}),
  '기록 대조':{k:'atk',d:[A(16,22)],cost:1,fx:hit=>{if(hit)a2RandNeg(true)},tag:'적중 시 직전과 다른 부정적 키워드 1개'},
  '분류 보관':{k:'def',d:[D(20,28)],cost:1},
  '해체 분석':ULT2({k:'debuff',cost:2,ultIf:E=>!E.anal&&S.C.turn>=2,desc:'2턴째부터 · 취약 3, 플레이어가 가장 최근에 쓴 카드를 기록, 이후 궁극기가 「재창조」로 바뀜',fx:()=>{const C=S.C,E=C.E;C.pVuln=Math.min(10,(C.pVuln||0)+3);E.anal=C.turn;E.copyId=C.lastCardId||null;
    for(const a of[E.fdeck,E.fdisc,E.hand])if(a)for(let i=0;i<a.length;i++)if(a[i]==='해체 분석')a[i]='재창조';E.deckO={'기록 대조':3,'분류 보관':2,'재창조':1};toast('해체 분석',`${E.name}이(가) 기록을 해체했다 — 다음 궁극기는 재창조`)}}),
  '재창조':ULT2({d:[A(50,70)],ultIf:E=>!!E.anal&&S.C.turn>E.anal,desc:'해체 분석 다음 턴부터 · 기록한 카드를 그대로 재현한 뒤 공격',fx:async()=>{const E=S.C.E,id=E.copyId;if(id&&CARDS[id]&&(CARDS[id].d||[]).length){toast('재창조',`「${CARDS[id].name}」을(를) 재현했다`);await enemyUseCard(id)}}}),
  /* ── 마지막 기입관 (보스) ── */
  '서류 정리':{k:'atk',d:[A(14,20),A(14,20)]},
  '기입':{k:'def',d:[D(24,36)]},
  '정정':{k:'debuff',desc:'직전에 쓴 카드를 그대로 따라 씀',fx:async()=>{const C=S.C,id=C.lastCardId;if(!id||!CARDS[id]||!(CARDS[id].d||[]).length){clog('정정: 따라 쓸 카드가 없다','e');return}toast('정정',`「${CARDS[id].name}」을(를) 따라 썼다`);await enemyUseCard(id)}},
  '삭제':{k:'atk',gim:'guard',d:[A(40,60)]},
  '최종 기입':ULT2({d:[A(60,80)],cost:3,ultIf:E=>E.phase===2&&E.hp<=E.maxHp*.5,desc:'페이즈 2 · 체력 50% 이하일 때 · 기계팔로 내려찍고 플레이어 패 2장을 2턴 봉인',fx:()=>{a2SealRandom(2);a2SealRandom(2)}}),
  /* 약화된 수르트 (레바테인 사건 · 임시 행동) */
  '레바테인-타격':{k:'atk',d:[A(16,24)],fx:hit=>{if(hit)a2Give('burn',50)},tag:'소각 50'},
  '점화':{k:'debuff',desc:'소각 80',fx:()=>a2Give('burn',80)},
});
const W2=(o)=>({tier:'normal',act2:1,lv:[40,59],...o});
const E2=(o)=>({tier:'elite',act2:1,lv:[60,80],hp1:2200,ab:49,acc:75,eva:45,apMax:6,...o});
Object.assign(ENEMY,{
  mech:W2({name:'스타인러 공방 정비공',hp1:640,ab:44,acc:70,eva:40,apMax:5,order:['단조 망치질','배관 열어젖히기'],art:'w_stein',ws:'stein',
    passives:[['정비','단조 망치질로 자신에게 증기를 쌓고, 배관 열어젖히기로 플레이어에게 증기를 건다']]}),
  porter:W2({name:'크리뷔스 공방 운반부',hp1:600,ab:39,acc:70,eva:45,apMax:5,order:['냉매 찔러 넣기','냉각기 앞 버티기'],art:'w_kriv',ws:'kriv',
    passives:[['운반','플레이어에게 냉매를 건다. 냉매가 걸린 채 카드를 쓰면 막히고, 냉매가 차면 빙결']]}),
  server:W2({name:'레미 공방 배식꾼',hp1:800,ab:39,acc:65,eva:35,apMax:6,order:['모양과 질감','배식 줄 다툼'],art:'w_remi',ws:'remi',
    passives:[['배식','먹기를 쌓아 10마다 포만감 +1 — 포만감 1당 최대 체력 +6%, 오래 끌수록 단단해짐']]}),
  weaver:W2({name:'아쉬부티 공방 방직파 직조공',hp1:680,ab:44,acc:70,eva:45,apMax:5,order:['팽팽한 실','실로 묶기','실을 따라간다','견해 묻기'],art:'w_ash',ws:'ash',
    passives:[['짜임새','앞과 다른 행동을 이을 때마다 예술적 감각 +1, 3이 되면 작품 준비, 턴이 지날 때마다 5~20% 확률로 작품 완성 (이후 공격 위력 +200%)'],['견해 묻기','전투에 한 번, 이방인에게 작품에 대한 견해를 묻는다']]}),
  interp:W2({name:'아쉬부티 공방 곡해파 전시가',hp1:600,ab:44,acc:70,eva:50,apMax:5,order:['납치','쏟아지는 해설'],art:'w_ash',ws:'ash',
    passives:[['곡해','납치로 거리를 당겨 다음 카드 1장을 막고, 가까이에서 해설을 쏟아부음'],['첫 만남','처음 만나면 전투 전에 신화 원전에 대한 견해를 묻는다']]}),
  keeper:W2({name:'아쉬부티 공방 보존파 고증가',hp1:720,ab:44,acc:75,eva:40,apMax:5,order:['검은 옷감','교재 그대로','고증 지키기','견해 묻기'],art:'w_ash',ws:'ash',
    passives:[['고증','같은 행동을 연달아 이을 때마다 예술적 감각 +1, 3이 되면 작품 준비'],['견해 묻기','전투에 한 번, 유물의 대가에 대해 묻는다 — 쓰겠다고 하면 단죄']]}),
  cadet:W2({name:'아쉬부티 공방 견습생',hp1:520,ab:44,acc:70,eva:50,apMax:5,order:['교재 그대로','팽팽한 실'],art:'w_ash',ws:'ash',
    passives:[['아카데미 생도','체력이 70% 이하가 되면 패에 설득하기(예술적 감각이 있으면 의견제시)가 생김, 작품 제작이 100%가 되면 처치 없이 끝나고 동료가 됨']]}),
  appr:W2({name:'크리밀라 공방 견습생',hp1:440,ab:49,acc:75,eva:55,apMax:4,order:['견습생의 실험','화염 분사기'],art:'w_krim',ws:'krim',
    passives:[['견습','독립 공방을 꿈꾸는 초짜, 실험할 때마다 전격·소각·풍화 중 하나를 무작위로 건다']]}),
  demo:W2({name:'크리밀라 시연 요원',hp1:560,ab:49,acc:75,eva:45,apMax:5,order:['모작 번개','화염 분사기'],art:'w_krim',ws:'krim',
    passives:[['시연','신의 권능을 흉내 낸 시제품 — 전격(적중마다 추가 피해, 턴 종료 때 마비)과 소각(체력 1까지)을 시연함']]}),
  poor:W2({name:'빈곤 시민',names:['빈곤 시민','퇴거 직전 시민'],hp1:400,ab:39,acc:65,eva:50,apMax:5,order:['주먹질','움츠리기'],art:'poor',
    passives:[['발악','턴 종료 시 체력이 50% 이하라면 도망침, 이후 같은 노드에서 따라잡기 선택 가능. 이기면 실링을 적게 줌']]}),
  /* 스타인러 정예 */
  elder:E2({name:'재능있는 엘더 드워프',sub:'스타인러 공방',art:'w_stein',ws:'stein',heatMax:3,deck:{'풀무질':1,'압력 맞추기':1,'단조 망치질':2,'리벳 박기':1,'덧댄 철판':1,'꺼지지 않을 맥동':1},
    passives:[['기초 기술','증기를 모아 열기를 띄우고, 열기가 있는 동안 망치질로 단조를 쌓음']]}),
  masterA:E2({name:'공격에 능한 마스터 드워프',sub:'스타인러 공방',art:'w_stein',ws:'stein',heatMax:3,deck:{'풀무질':1,'압력 맞추기':1,'단조 망치질':2,'두 번 내려치기':2,'수만번의 담금질':1},
    passives:[['정면 화력','단조 1당 공격 위력 +3 — 단조가 3이 되면 담금질을 몰아침']]}),
  masterB:E2({name:'찢어죽이는 마스터 드워프',sub:'스타인러 공방',art:'w_stein',ws:'stein',heatMax:3,deck:{'헛친 망치':2,'두 번 내려치기':2,'풀무질':1,'짓이겨주마!!!':1},
    passives:[['처형 압박','망치를 쉬지 않고 휘둘러 몰아붙이고, 약해진 상대를 짓이김']]}),
  /* 크리뷔스 정예 */
  freezer:E2({name:'동결자',sub:'크리뷔스 공방',art:'w_kriv',ws:'kriv',deck:{'냉각기 앞 버티기':2,'냉매 찔러 넣기':2,'냉매 한 통':1,'말없는 경고':1,'절대 영도':1},
    passives:[['빙결 제어','냉매를 쌓아 냉동시키고, 얼어붙은 상대를 깨뜨림'],['협업','플레이어가 냉동 상태일 때 공격은 반드시 적중']]}),
  carrier:E2({name:'운반자',sub:'크리뷔스 공방',art:'w_kriv',ws:'kriv',apMax:5,deck:{'언 몸으로 버티기':1,'냉매 나르기':1,'맞물린 손':2,'냉매 찔러 넣기':2,'끊이지 않는 행렬':1},
    passives:[['행렬','자기 몸에 실은 냉매를 한 번에 날라 플레이어에게 넘김']]}),
  tuner:E2({name:'조율자',sub:'크리뷔스 공방',art:'w_kriv',ws:'kriv',deck:{'온도 맞추기':1,'냉매 찔러 넣기':2,'말없는 경고':1,'얼음 깨기':1,'연차의 무게':1,'조 율':1},
    passives:[['설비 통제','냉매를 맞바꾸고, 얼어붙은 상대를 깨뜨려 깨짐을 터뜨림']]}),
  /* 아쉬부티 정예 + 커넥터 */
  fate:E2({name:'운명의 방직자',sub:'아쉬부티 공방 · 방직파',art:'w_ash',ws:'ash',deck:{'실로 묶기':2,'실을 따라간다':2,'팽팽한 실':2,'운명 절단':1},
    passives:[['실 조합','실을 3가닥 모으면 운명을 끊어 패를 봉인함']]}),
  warp:E2({name:'제멋대로 곡해자',sub:'아쉬부티 공방 · 곡해파',art:'w_ash',ws:'ash',deck:{'납치':1,'쏟아지는 해설':3,'한발 물러서기':1,'피사체의왜곡을경험':1},
    passives:[['변칙','가까이에서 해설할 때마다 예술적 감각이 쌓이고, 모이면 플레이어의 패를 왜곡함']]}),
  vigil:E2({name:'기다림의 보존좌',sub:'아쉬부티 공방 · 보존파',art:'w_ash',ws:'ash',deck:{'검은 옷감':2,'교재 그대로':3,'고증 지키기':1,'보존되어야 한다.':1},
    passives:[['관망','검은 옷감으로 관망하며 고증을 쌓고, 고증이 쌓일수록 교재 그대로가 무거워짐']]}),
  connector:E2({name:'커넥터',sub:'해설자 · 히든',lv:80,art:'e_exam',ws:'ash',apMax:7,deck:{'쏟아지는 해설':2,'고증 지키기':1,'한발 물러서기':1,'교재 그대로':1,'아무것도.':1},
    passives:[['해설','가까이에서 해설을 쏟아붓고, 물러서서 거리를 벌림'],['아무것도.','4턴째부터, 플레이어가 쌓아 둔 것을 전부 지움']]}),
  /* 중앙정부 · 변질된 크리밀라 정예 */
  zoneChief:E2({name:'구역 책임자',sub:'중앙정부',lv:70,art:'e_guard',acc:85,eva:40,apMax:7,deck:{'봉쇄 명령':3,'구역 통제':1,'진압봉':1,'책임 전달':1},
    passives:[['봉쇄','패를 봉인해 손을 묶고, 봉인이 쌓이면 책임을 떠넘김']]}),
  observer:E2({name:'재구성 관찰자',sub:'중앙정부 · 변질된 크리밀라',lv:70,art:'e_exam',acc:80,apMax:7,deck:{'기록 대조':3,'분류 보관':2,'해체 분석':1},
    passives:[['해체 분석','플레이어가 쓴 카드를 기록해 해체하고, 다음 궁극기 「재창조」로 그대로 재현함']]}),
  clerk:{name:'마지막 기입관',tier:'boss',act2:1,lv:35,hp1:500,hpBonus1:721,gear:[{n:'기입관의 제복',hp:6800},{n:'장부 받침 흉갑',hp:4080},{n:'봉인 장갑',hp:2720}],gearX:()=>(CLERK_HP[(S.run&&S.run.diff)||'easy']||5000)/5000,atkFix:109,acc:80,eva:40,apMax:10,order:['서류 정리','기입'],order2:['서류 정리','삭제','최종 기입'],art:'clerk',
    passives:[['자명종','한 턴에 같은 카드를 2번째 쓰면 카드가 검게 변함. 3번째 쓰면 그 사용은 효과도 피해도 없이 자물쇠로 묶임 (2턴이 지나야 풀림). 그 턴에 가장 많이 쓴 카드는 다음 1턴 동안 잠김'],
      ['기입','카드를 3장 쓸 때마다 자물쇠로 묶인 카드 하나에 도장을 찍음. 도장이 찍힌 카드는 이 전투가 끝날 때까지 쓸 수 없음'],
      ['마감','체력이 1 이하가 되면 그 자리에서 턴이 끝나고, 다음 턴에 체력을 전부 회복함 (1회) — 소각·출혈로 체력 1이 되어도 넘어감'],
      ['기계팔','페이즈 2에서 체력이 50% 이하가 되면 궁극기 「최종 기입」']]},
  surtW:{name:'약화된 수르트',sub:'레바테인 사건',tier:'boss',lv:130,hp1:300,atkFix:100,acc:70,eva:50,apMax:10,order:['레바테인-타격','점화','레바테인-타격'],art:'surt'},
});
const A2_NORMAL=['mech','porter','server','appr','demo','poor','weaver','interp','keeper'];
const SHOP_STAFF={stein:'mech',kriv:'porter',remi:'server',krim:'appr',ash:'weaver'};
/* 지역별 정예 — 레미(W)는 정예 없음, 중앙(C)은 중앙정부 정예, 아쉬부티는 드물게 커넥터 */
const ELITE_REG={E:['elder','masterA','masterB'],N:['freezer','carrier','tuner'],S:['fate','warp','vigil'],C:['zoneChief','observer']};
function a2Elite(reg){if(reg==='S'&&rnd()<.1)return[makeEnemy('connector')];const ks=ELITE_REG[reg];if(!ks)return a2Group('remi').concat(a2Group('remi')).slice(0,3);return[makeEnemy(pick(ks))]}

const NG=(n,s,ws,t,fx)=>({...GR(n,s,'hero',150000,t,fx),ws2:ws,nw:1});

/* 계약 파기 전투 — 계약한 공방의 정예 (레미는 정예가 없어 배식꾼 3명) */
const CONTRACT_P={stein:'masterA',kriv:'tuner',ash:'vigil',remi:'server'};
/* 경비원 재정의 · 곡해자 왜곡 — 바뀌는 이름 */
const REDEF_NAME={slash:'잘라버리기',guard:'가로막기',stab:'서시기',double:'토막 내기',smash:'짓찧기',shield:'벽 세우기',breath:'한숨 돌리기',
  gap:'틈 찌르기',prayer:'빌기',hook:'갈퀴질',hardtack:'마른 빵',tidy:'치우기',duck:'웅크리기',parry:'받아 베기'};
