"use strict";
/* ================= 2장 적 (웹게임 문서: 적(등반) · 2장 니다벨리르) =================
   ab: 1레벨 기준 공방렙 보정 (레벨 + ab = 공격·방어레벨) · 행동 순서를 차례로 반복 · 행동은 2종류 */
Object.assign(ACT,{
  '습작 휘두르기':{k:'atk',d:[A(10,16)]},
  '덧칠':{k:'def',d:[D(10,14)]},
  '증기 분사':{k:'atk',d:[A(8,12)],fx:hit=>{if(hit)a2Give('steam',3)},tag:'증기 3'},
  '압력 렌치':{k:'atk',d:[A(12,18)],fx:()=>a2Self('heat',1),tag:'자신 열기 +1'},
  '냉매 투척':{k:'atk',d:[A(6,10)],fx:hit=>{if(hit)a2Give('cool',2)},tag:'냉매 2'},
  '냉각통 내려놓기':{k:'def',d:[D(10,14)],fx:()=>a2Give('cool',1),tag:'냉매 1'},
  '시식':{k:'def',d:[D(10,14)],fx:()=>a2Self('food',3),tag:'자신 먹기 +3'},
  '국자 내려치기':{k:'atk',d:[A(12,18)]},
  '시제품 시험':{k:'atk',d:[A(8,12)],fx:hit=>{if(hit)a2RandNeg()},tag:'무작위 부정적 키워드 1개'},
  '실패작 던지기':{k:'atk',d:[A(14,22)],fx:hit=>{if(hit)a2RandNeg(true)},tag:'직전과 다른 부정적 키워드 1개'},
  '주먹질':{k:'atk',d:[A(8,12)]},
  '움츠리기':{k:'def',d:[D(12,18)]},
  '반려 서류':{k:'atk',gim:'read',d:[A(16,24)],fx:hit=>{if(hit)a2SealRandom(2)},tag:'적중 시 패 1장 2턴 봉인'},
  '등록':{k:'def',d:[],fx:()=>{const C=S.C,E=C.E,n=Object.keys(C.patent||{}).filter(k=>C.patent[k]>=2).length;let s=0;for(let i=0;i<n;i++)s+=rollDie(D(10,14));if(s){E.block+=s;fxAt('enemy',`+${s} 방어도`,'block')}clog(`등록: 특허 걸린 카드 ${n}장 × 방어 10~14 → 방어도 +${s}`,'e')},tag:'특허 걸린 카드 1장당 방어 10~14'},
  '과열 망치':{k:'atk',gim:'stagger',d:[A(18,26)]},
  '증기 배출':{k:'def',d:[],fx:()=>{const E=S.C.E,n=E.steam||0;E.steam=0;const b=n*5;E.block+=b;if(b)fxAt('enemy',`+${b} 방어도`,'block');clog(`증기 배출: 증기 ${n} 제거 → 방어도 +${b}`,'e')},tag:'자신의 증기 1당 방어 5'},
  '냉매 살포':{k:'def',d:[D(10,14)],fx:()=>a2Give('cool',3),tag:'냉매 3'},
  '얼음 깨기':{k:'atk',gim:'read',d:[A(22,32)],tag:'냉동이면 깨짐 +2'},
  '해설':{k:'def',d:[D(14,20)],fx:()=>{S.C.drawMinus=(S.C.drawMinus||0)+1;fxAt('player','다음 턴 드로우 -1','info')},tag:'다음 턴 드로우 -1'},
  '전시 지팡이':{k:'atk',gim:'stagger',d:[A(16,24)]},
  /* 아쉬부티 방직파 직조공 (V28) */
  '실 걸기':{k:'def',d:[D(10,16)],tag:'짜임새'},
  '북 던지기':{k:'atk',d:[A(12,18)]},
  '견해 묻기':{k:'debuff',desc:'견해를 묻는다',fx:()=>askView(S.C.E)},
  /* 아쉬부티 곡해파 전시가 (V28) — 곡해: 쓸 때마다 반응이 무작위 */
  '곡해':{k:'debuff',desc:'무작위 반응',fx:()=>{const C=S.C,E=C.E,k=ri(0,3);
    if(k===0){C.pWeak=(C.pWeak||0)+1;fxAt('player','허약 1','info');badFx();clog('곡해: 플레이어 허약 1','e')}
    else if(k===1){const v=ri(10,16);E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`곡해: 방어도 +${v}`,'e')}
    else if(k===2){C.drawMinus=(C.drawMinus||0)+1;fxAt('player','다음 턴 드로우 -1','info');clog('곡해: 다음 턴 드로우 -1','e')}
    else{E.art=(E.art||0)+1;fxAt('enemy',`예술적 감각 ${E.art}`,'info');clog(`곡해: 예술적 감각 ${E.art}`,'e');if(E.art>=3&&E.wipT==null&&!E.done){E.art=0;E.wipT=2;toast('작품 준비',`${E.name}이(가) 작품을 만들기 시작했다`)}}}},
  '액자 휘두르기':{k:'atk',d:[A(13,19)]},
  /* 아쉬부티 보존파 고증가 (V28) */
  '원전 대조':{k:'def',d:[D(12,18)],tag:'고증'},
  '복원 망치':{k:'atk',d:[A(14,20)]},
  '시식 ':{k:'def',d:[],fx:()=>{const E=S.C.E;a2Self('food',4);const h=Math.min(E.maxHp-E.hp,Math.round(E.maxHp*.1));if(h>0){E.hp+=h;fxAt('enemy',`+${h}`,'heal')}clog(`시식: 먹기 +4, 체력 +${h}`,'e')},tag:'자신 먹기 +4, 체력 10% 회복'},
  '무쇠 팬':{k:'atk',gim:'guard',d:[A(18,28)],tag:'포화 1당 플레이어 최대 체력 2% 추가'},
  '진압봉':{k:'atk',gim:'guard',d:[A(22,30)]},
  '정의 집행':{k:'def',d:[D(20,28)],fx:()=>{S.C.redefMore=(S.C.redefMore||0)+2;clog('정의 집행: 다음 턴 재정의되는 카드 +2장','e')},tag:'다음 턴 재정의 +2장'},
  '서류 정리':{k:'atk',d:[A(14,20),A(14,20)]},
  '기입':{k:'def',d:[D(24,36)]},
  '정정':{k:'debuff',desc:'직전에 쓴 카드를 그대로 따라 씀',fx:async()=>{const C=S.C,id=C.lastCardId;if(!id||!CARDS[id]||!(CARDS[id].d||[]).length){clog('정정: 따라 쓸 카드가 없다','e');return}toast('정정',`「${CARDS[id].name}」을(를) 따라 썼다`);await enemyUseCard(id)}},
  '삭제':{k:'atk',gim:'guard',d:[A(40,60)]},
  /* 약화된 수르트 (레바테인 사건 · 임시 행동) */
  '레바테인-타격':{k:'atk',d:[A(16,24)],fx:hit=>{if(hit)a2Give('burn',5)},tag:'소각 5'},
  '점화':{k:'debuff',desc:'소각 10',fx:()=>a2Give('burn',10)},
});
const W2=(o)=>({tier:'normal',act2:1,lv:[40,50],...o});
Object.assign(ENEMY,{
  mech:W2({name:'스타인러 공방 정비공',hp1:160,ab:44,acc:70,eva:40,apMax:5,order:['증기 분사','압력 렌치'],art:'w_stein',ws:'stein',
    passives:[['정비','드워프의 손길이 남은 수동 장치를 다룸, 플레이어에게 증기를 쌓고 자신은 열기로 공격이 세짐']]}),
  porter:W2({name:'크리뷔스 공방 운반부',hp1:150,ab:39,acc:70,eva:45,apMax:5,order:['냉매 투척','냉각통 내려놓기'],art:'w_kriv',ws:'kriv',
    passives:[['운반','냉매제를 나르는 사람, 플레이어에게 냉매를 부여해 불씨를 깎고, 냉동을 부여해 1턴 동안 행동 불가로 만듦']]}),
  server:W2({name:'레미 공방 배식꾼',hp1:200,ab:39,acc:65,eva:35,apMax:6,order:['시식','국자 내려치기'],art:'w_remi',ws:'remi',
    passives:[['배식','음식으로 먹기를 쌓아 최대 체력을 키움, 오래 끌수록 단단해짐']]}),
  weaver:W2({name:'아쉬부티 공방 방직파 직조공',hp1:170,ab:44,acc:70,eva:45,apMax:5,order:['실 걸기','북 던지기','실 걸기','견해 묻기'],art:'w_ash',ws:'ash',
    passives:[['짜임새','앞과 다른 행동을 이을 때마다 예술적 감각 +1, 3이 되면 작품 준비, 턴이 지날 때마다 5~20% 확률로 작품 완성 (이후 공격 위력 +200%)'],['견해 묻기','전투에 한 번, 이방인에게 작품에 대한 견해를 묻는다']]}),
  interp:W2({name:'아쉬부티 공방 곡해파 전시가',hp1:150,ab:44,acc:70,eva:50,apMax:5,order:['곡해','액자 휘두르기'],art:'w_ash',ws:'ash',
    passives:[['곡해','곡해할 때마다 반응이 무작위 — 약화 · 방어도 · 드로우 감소 · 예술적 감각 중 하나'],['첫 만남','처음 만나면 전투 전에 신화 원전에 대한 견해를 묻는다']]}),
  keeper:W2({name:'아쉬부티 공방 보존파 고증가',hp1:180,ab:44,acc:75,eva:40,apMax:5,order:['원전 대조','원전 대조','복원 망치','견해 묻기'],art:'w_ash',ws:'ash',
    passives:[['고증','같은 행동을 연달아 이을 때마다 예술적 감각 +1, 3이 되면 작품 준비, 턴이 지날 때마다 5~20% 확률로 작품 완성 (이후 공격 위력 +200%)'],['견해 묻기','전투에 한 번, 유물의 대가에 대해 묻는다 — 쓰겠다고 하면 단죄']]}),
  cadet:W2({name:'아쉬부티 공방 견습생',hp1:130,ab:44,acc:70,eva:50,apMax:5,order:['습작 휘두르기','덧칠'],art:'w_ash',ws:'ash',
    passives:[['아카데미 생도','자신의 분파가 어느 곳에서도 맞지 않아 아직 작품을 완성하지 못함, 체력이 70% 이하가 되면 패에 설득하기(예술적 감각이 있으면 의견제시)가 생김, 작품 제작이 100%가 되면 처치 없이 끝나고 동료가 됨']]}),
  appr:W2({name:'크리밀라 공방 견습생',hp1:110,ab:49,acc:75,eva:55,apMax:4,order:['시제품 시험','실패작 던지기'],art:'w_krim',ws:'krim',
    passives:[['견습','독립 공방을 꿈꾸는 초짜, 매 행동마다 다른 부정적 키워드를 무작위로 부여함']]}),
  poor:W2({name:'빈곤 시민',names:['빈곤 시민','퇴거 직전 시민'],hp1:100,ab:39,acc:65,eva:50,apMax:5,order:['주먹질','움츠리기'],art:'poor',
    passives:[['발악','턴 종료 시 체력이 50% 이하라면 도망침, 이후 같은 노드에서 따라잡기 선택 가능. 이기면 실링을 적게 줌']]}),
  examiner:{name:'특허 심사관',tier:'elite',act2:1,lv:54,hp1:280,ab:49,acc:80,eva:45,apMax:6,order:['반려 서류','반려 서류','등록'],art:'e_exam',
    passives:[['특허','플레이어가 같은 카드를 2번 쓰면 그 카드에 특허가 걸려, 이후 사용할 때마다 10000실링을 냄 (실링이 모자라면 그 카드를 쓸 수 없음)']]},
  craftsman:{name:'스타인러 공방 장인',sub:'계약 공방의 사람',tier:'elite',act2:1,lv:56,hp1:320,ab:49,acc:75,eva:45,apMax:6,order:['과열 망치','과열 망치','증기 배출'],art:'w_stein',ws:'stein',heatMax:4,
    passives:[['장인의 방식','턴 시작 시 자신에게 증기 +4, 열기 최대치 4']]},
  collab:{name:'크리뷔스 공방 협업 책임자',sub:'계약 공방의 사람',tier:'elite',act2:1,lv:56,hp1:320,ab:49,acc:75,eva:45,apMax:6,order:['냉매 살포','얼음 깨기'],art:'w_kriv',ws:'kriv',
    passives:[['협업','플레이어가 냉동 상태일 때 자신의 공격은 반드시 적중']]},
  docent:{name:'아쉬부티 공방 수석 해설사',sub:'계약 공방의 사람',tier:'elite',act2:1,lv:56,hp1:320,ab:49,acc:75,eva:45,apMax:6,order:['해설','해설','해설','전시 지팡이'],art:'w_ash',ws:'ash',
    passives:[['해설의 정석','같은 행동 3연속마다 예술적 감각 +1, 3이 되면 작품 준비, 턴이 지날 때마다 5~20% 확률로 작품 완성 (이후 전투가 끝날 때까지 공격 위력 +200%)']]},
  chef:{name:'레미 공방 총주방장',sub:'계약 공방의 사람',tier:'elite',act2:1,lv:56,hp1:320,ab:49,acc:75,eva:45,apMax:6,order:['시식 ','시식 ','시식 ','무쇠 팬'],art:'w_remi',ws:'remi',
    passives:[['시식의 정석','먹기·배부름·포화 키워드를 플레이어와 같은 규칙으로 씀']]},
  guard:{name:'중앙정부의 경비원',tier:'elite',act2:1,lv:58,hp1:350,ab:49,acc:85,eva:40,apMax:7,order:['진압봉','진압봉','정의 집행'],art:'e_guard',
    passives:[['재정의','매 턴 시작 시 플레이어 패의 카드 2장을 무작위로 재정의함 (이름·불씨·공격↔방어 중 1~2가지), 바뀐 카드는 그 턴이 끝나면 원래대로 돌아옴']]},
  clerk:{name:'기록하는 공무원',tier:'boss',act2:1,lv:30,hp1:500,hpBonus1:721,atkFix:109,acc:80,eva:40,apMax:10,order:['서류 정리','기입'],order2:['서류 정리','삭제'],art:'clerk',
    passives:[['자명종','한 턴에 같은 카드를 2번째 쓰면 카드가 검게 변함. 3번째 쓰면 그 사용은 효과도 피해도 없이 자물쇠로 묶임 (2턴이 지나야 풀림). 그 턴에 가장 많이 쓴 카드는 다음 1턴 동안 잠김'],
      ['기입','카드를 3장 쓸 때마다 자물쇠로 묶인 카드 하나에 도장을 찍음. 도장이 찍힌 카드는 이 전투가 끝날 때까지 쓸 수 없음. 묶인 카드가 없으면 도장은 버려짐'],
      ['마감','체력이 1 이하가 되면 그 자리에서 턴이 끝나고, 다음 턴에 체력을 전부 회복함 (1회)']]},
  surtW:{name:'약화된 수르트',sub:'레바테인 사건',tier:'boss',lv:130,hp1:300,atkFix:100,acc:70,eva:50,apMax:10,order:['레바테인-타격','점화','레바테인-타격'],art:'surt'},
});
const A2_NORMAL=['mech','porter','server','appr','poor','weaver','interp','keeper'];
const SHOP_STAFF={stein:'mech',kriv:'porter',remi:'server',krim:'appr',ash:'weaver'};

const NG=(n,s,ws,t,fx)=>({...GR(n,s,'hero',150000,t,fx),ws2:ws,nw:1});


const CONTRACT_P={stein:'craftsman',kriv:'collab',ash:'docent',remi:'chef'};
/* 경비원 재정의 — 바뀌는 이름 (문서 예시 + 그 외 카드는 같은 뜻의 다른 말로 임시) */
const REDEF_NAME={slash:'잘라버리기',guard:'가로막기',stab:'서시기',double:'토막 내기',smash:'짓찧기',shield:'벽 세우기',breath:'한숨 돌리기',
  gap:'틈 찌르기',prayer:'빌기',hook:'갈퀴질',hardtack:'마른 빵',tidy:'치우기',duck:'웅크리기',parry:'받아 베기'};

