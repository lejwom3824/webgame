"use strict";
/* ================= V19 · 2장 니다벨리르 — 데이터 (웹게임 문서: 2장 니다벨리르 · 공방 카드 · 공방 장비 · 보유 효과 장비 · 니다벨리르 사건) ================= */
/* 공방 카드 (니다벨리르) — 희귀(고급)·영웅(희귀) 등급. ws: 어느 공방의 카드인지 (계약 파기 전투에서 사용 금지 판정) */
Object.assign(CARDS,{
  s2_vent:{name:'압력 배출',cost:1,type:'skill',rar:'rare',ws2:'stein',text:'자신의 증기를 전부 없애고, 없앤 증기 1당 방어 20',flavor:''},
  s2_over:{name:'과열 가동',cost:0,type:'skill',rar:'rare',ws2:'stein',draw:1,text:'자신에게 증기 10, 드로우 1',flavor:''},
  s2_valve:{name:'냉각수 밸브',cost:1,type:'skill',rar:'hero',ws2:'stein',text:'대상에게 냉매 3, 자신의 증기 -10, 불씨 +1',flavor:''},
  s2_piston:{name:'수동 피스톤',cost:2,type:'atk',rar:'hero',ws2:'stein',d:[A(50,70),A(50,70),A(50,70)],text:'공격 50~70 × 3, 자신에게 열기가 있으면 × 5',flavor:''},
  k2_spray:{name:'냉기 분사',cost:1,type:'skill',rar:'rare',ws2:'kriv',draw:1,text:'대상에게 냉매 3, 드로우 1',flavor:''},
  k2_warm:{name:'온기 주머니',cost:0,type:'skill',rar:'rare',ws2:'kriv',draw:2,exhaust:true,text:'자신의 냉매·냉동을 모두 없앰, 드로우 2, 불씨 +1, 소멸',flavor:''},
  k2_keep:{name:'체온 유지',cost:1,type:'power',rar:'hero',ws2:'kriv',text:'지속\n매 턴 시작 시 자신의 냉매 -1, 방어 35~50',flavor:''},
  k2_break:{name:'얼음 깨기',cost:2,type:'atk',rar:'hero',ws2:'kriv',d:[A(160,210)],text:'공격 160~210, 대상이 냉동이면 깨짐 +2단계',flavor:''},
  a2_stand:{name:'진열대',cost:0,type:'skill',rar:'rare',ws2:'ash',draw:2,exhaust:true,text:'예술적 감각 +1, 드로우 2, 소멸',flavor:''},
  a2_talk:{name:'해설',cost:1,type:'skill',rar:'rare',ws2:'ash',draw:2,text:'다음 카드 2장 불씨 -1, 드로우 2',flavor:''},
  a2_cert:{name:'감정서',cost:0,type:'skill',rar:'hero',ws2:'ash',exhaust:true,text:'작품-준비가 있으면 턴마다 50% 확률로 패에 들어옴, 50% 확률로 작품-준비를 작품-완성으로 만듦, 소멸',flavor:''},
  a2_copy:{name:'유물 모사화',cost:2,type:'skill',rar:'hero',ws2:'ash',exhaust:true,text:'덱의 특수무기 카드 1장 효과를 그대로 발동, 소멸',flavor:''},
  r2_soup:{name:'고기 수프',cost:1,type:'skill',rar:'rare',ws2:'remi',food:2,heal:25,exhaust:true,text:'음식\n체력 25 회복, 먹기 +2, 소멸',flavor:''},
  r2_tea:{name:'진한 차',cost:0,type:'skill',rar:'rare',ws2:'remi',food:1,exhaust:true,text:'음식\n불씨 +2, 먹기 +1, 소멸',flavor:''},
  r2_ration:{name:'보존식',cost:1,type:'skill',rar:'hero',ws2:'remi',food:3,heal:15,keep:true,text:'음식 · 보존\n체력 15 회복, 먹기 +3',flavor:''},
  r2_meal:{name:'레미 정식',cost:2,type:'skill',rar:'hero',ws2:'remi',food:5,exhaust:true,text:'음식\n먹기 +5, 이번 전투 동안 공격레벨 +15, 방어레벨 +15, 소멸',flavor:''},
  m2_bolt:{name:'조잡한 전격',cost:1,type:'skill',rar:'rare',ws2:'krim',text:'상대에게 전격 1 부여',flavor:''},
  m2_burn:{name:'조잡한 화염',cost:1,type:'skill',rar:'rare',ws2:'krim',text:'상대에게 소각 5 부여',flavor:''},
  m2_proto:{name:'시제품 덩어리',cost:1,type:'skill',rar:'hero',ws2:'krim',text:'대상에게 무작위 부정적 키워드 3개',flavor:''},
  m2_sure:{name:'완벽에 가까운 모작품',cost:2,type:'atk',rar:'hero',ws2:'krim',acc:99,d:[A(150,200)],text:'공격 150~200, 명중 + 99%',flavor:''},
  /* 아쉬부티 고유 키워드로 생기는 카드 (전투 안에서만) */
  persuade:{name:'설득하기',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +5~8%, 소멸',flavor:'',fx(){cadetWork(ri(5,8),'설득하기')}},
  opinion:{name:'의견제시',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +10~20%, 소멸',flavor:'',fx(){cadetWork(ri(10,20),'의견제시')}},
  art_wip:{name:'작품-준비',type:'skill',rar:'common',unplayable:true,gen:true,keep:true,text:'사용 불가 · 보존\n턴이 지나도 유지, 턴마다 5~20% 확률로 소멸하고 작품-완성 카드를 패에 추가, 전투 종료 시 소멸',flavor:''},
  art_done:{name:'작품-완성',type:'skill',rar:'common',unplayable:true,gen:true,keep:true,text:'사용 불가 · 보존\n패에 있으면 공격 위력 +200%, 공격 위력 최대치, 드로우 3, 불씨 +2\n예술적 감각이 다시 쌓이거나 전투 종료 시 소멸',flavor:''},
});
CARDS.hardtack.food=1;CARDS.hardtack.ws2='remi';CARDS.steam.ws2='stein';CARDS.ornament.ws2='ash';CARDS.mimic.ws2='krim';
const WS2={stein:{n:'스타인러 공방',dir:'E',cards:['steam','s2_vent','s2_over','s2_valve','s2_piston']},
  kriv:{n:'크리뷔스 공방',dir:'N',cards:['k2_spray','k2_warm','k2_keep','k2_break']},
  ash:{n:'아쉬부티 공방',dir:'S',cards:['ornament','a2_stand','a2_talk','a2_cert','a2_copy']},
  remi:{n:'레미 공방',dir:'W',cards:['r2_soup','r2_tea','r2_ration','r2_meal']},/* 건빵은 일반 등급이라 니다벨리르에 나오지 않음 */
  krim:{n:'크리밀라 공방',dir:'C',cards:['mimic','m2_bolt','m2_burn','m2_proto','m2_sure']}};
/* 니다벨리르 상점 카드 가격 (공방 카드 · 기존 공방 카드의 니다벨리르 가격) */
const CARD_PRICE2={ornament:25000,steam:26000,mimic:38000,
  s2_vent:30000,s2_over:35000,s2_valve:120000,s2_piston:150000,k2_warm:25000,k2_spray:30000,k2_keep:120000,k2_break:150000,
  a2_talk:35000,a2_stand:40000,a2_cert:180000,a2_copy:300000,r2_soup:30000,r2_tea:35000,r2_ration:120000,r2_meal:150000,
  m2_bolt:35000,m2_burn:40000,m2_proto:120000,m2_sure:150000};

/* 공방 추가 카드 60종 — 문서 일반덱(카드) · 공방 추가 카드 */
const WC=(ws,name,cost,rar,o)=>({name,cost,rar,ws2:ws,type:o.type||(o.d&&o.d.some(x=>x.t==='atk')?'atk':o.d&&o.d.some(x=>x.t==='def')?'def':'skill'),flavor:'',...o});
const selfSteam=n=>a2Give('steam',n),lessSteam=n=>{const C=S.C;C.pSteam=Math.max(0,(C.pSteam||0)-n)},lessCool=n=>{const C=S.C;C.pCool=Math.max(0,(C.pCool||0)-n)},artUp=n=>{S.C.artOn=true;artAdd(n)};
const WCARDS={
 w_s1:WC('stein','어설픈 망치질',1,'rare',{d:[A(80,110)],text:'공격 80~110, 자신에게 증기 3',fx(){selfSteam(3)}}),
 w_s2:WC('stein','증기 밸브 잠금',1,'rare',{d:[D(35,50)],text:'방어 35~50, 자신에게 증기 2',fx(){selfSteam(2)}}),
 w_s3:WC('stein','압력계 확인',1,'rare',{type:'skill',gainE:1,text:'불씨 회복 1, 자신의 증기가 10 이상일시 해당 증기를 즉시 열기 1로 바꿈',fx(){const C=S.C;if((C.pSteam||0)>=10){C.pSteam-=10;C.heat=Math.min(heatCap(true),(C.heat||0)+1);fxAt('player','증기 10 → 열기 +1','info');clog('압력계 확인: 증기 10 → 열기 +1')}}}),
 w_s4:WC('stein','증기 장막',1,'rare',{type:'def',text:'자신의 증기를 전부 소모해 1당 방어 10',fx(){const C=S.C,n=C.pSteam||0;C.pSteam=0;if(n)gainBlock(n*10,0,'증기 장막');else clog('증기 장막: 증기가 없다')}}),
 w_s5:WC('stein','임시 과열',1,'rare',{text:'체력 10% 소모, 증기 20을 소모해 열기 3 획득',fx(){const C=S.C,r=S.run;r.hp=Math.max(1,r.hp-Math.round(r.maxHp*.1));C.pSteam=Math.max(0,(C.pSteam||0)-20);C.heat=Math.min(heatCap(true),(C.heat||0)+3);fxAt('player','열기 +3','info')}}),
 w_s6:WC('stein','증기 분사',1,'rare',{d:[A(10,50)],text:'대상에게 증기 5 데미지 10~50',fx(){a2Hit('steam',5)}}),
 w_s7:WC('stein','증기 섭취',0,'rare',{gainE:1,text:'불씨 +1, 자신에게 증기 3',fx(){selfSteam(3)}}),
 w_s8:WC('stein','매연 뿜기',0,'rare',{draw:1,text:'자신의 증기 -5, 드로우 1',fx(){lessSteam(5)}}),
 w_s9:WC('stein','뚝딱',2,'hero',{d:[A(170,220)],flatFn:C=>(C.heat||0)*30,text:'공격 170~220, 열기 1당 피해 +30'}),
 w_s10:WC('stein','망치질은 이렇게',3,'hero',{d:[A(290,380)],flatFn:C=>(C.heat||0)*50,text:'공격 290~380, 열기를 전부 소모해 1당 피해 +50',fx(){S.C.heat=0}}),
 w_s11:WC('stein','증기 갑주',2,'hero',{type:'power',text:'지속\n턴이 끝날 때 증기 5당 방어 20',fx(){S.C.steamArmor=(S.C.steamArmor||0)+1}}),
 w_s12:WC('stein','연막 배출',1,'hero',{type:'def',d:[V(20,26)],text:'회피 20~26, 자신의 증기 -5',fx(){lessSteam(5)}}),
 w_s13:WC('stein','장인의 휴식',1,'hero',{heal:25,exhaust:true,text:'체력 25 회복, 자신에게 증기 3, 소멸',fx(){selfSteam(3)}}),
 w_s14:WC('stein','엘더의 조언',1,'hero',{draw:3,exhaust:true,text:'드로우 3, 자신에게 증기 3, 소멸',fx(){selfSteam(3)}}),
 w_s15:WC('stein','장인의 고집',2,'hero',{type:'power',text:'지속\n열기 최대치 +2, 열기가 턴마다 줄지 않음',fx(){const C=S.C;C.heatHold=1;C.heatCapAdd=(C.heatCapAdd||0)+2}}),
 w_k1:WC('kriv','고드름 던지기',1,'rare',{d:[A(70,100)],xFn:(C,E)=>(E.frozen||E.frozeSkip)?2:1,text:'공격 70~100, 대상이 냉동이면 피해 2배'}),
 w_k2:WC('kriv','눈벽 쌓기',1,'rare',{d:[D(35,50)],text:'방어 35~50, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 w_k3:WC('kriv','냉각관 연결',1,'rare',{d:[D(25,35)],text:'방어 25~35, 대상에게 냉매 2',fx(){a2Hit('cool',2)}}),
 w_k4:WC('kriv','눈보라 속으로',1,'rare',{type:'def',d:[V(12,18)],text:'회피 12~18, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 w_k5:WC('kriv','얼음 찜질',1,'rare',{heal:12,text:'체력 12 회복, 자신의 냉매 -1',fx(){lessCool(1)}}),
 w_k7:WC('kriv','연차 수당',0,'rare',{text:'3턴째부터 불씨 +1, 드로우 1',fx(){const C=S.C;if(C.turn>=3){C.energy+=1;drawN(1)}}}),
 w_k8:WC('kriv','따뜻한 한마디',0,'rare',{heal:5,text:'자신의 냉매 -2, 체력 5 회복',fx(){lessCool(2)}}),
 w_k9:WC('kriv','화가 난 고참',2,'hero',{d:[A(170,220)],xFn:(C,E)=>1+(E.cool||0)*.1,text:'공격 170~220, 대상의 냉매 1당 피해 +10%'}),
 w_k10:WC('kriv','눈사태',3,'hero',{d:[A(280,360)],xFn:(C,E)=>1+.5*(E.crack||0),text:'공격 280~360, 대상의 깨짐을 전부 소모해 단계당 피해 +50%',fx(){if(S.C.E)S.C.E.crack=0}}),
 w_k11:WC('kriv','얼음판',1,'hero',{type:'def',d:[V(20,26)],text:'회피 20~26, 대상의 다음 공격 명중 -20',fx(){S.C.E.frost=true}}),
 w_k12:WC('kriv','뜨거운 국물',1,'hero',{heal:25,exhaust:true,text:'체력 25 회복, 자신의 냉매를 전부 없앰, 소멸',fx(){S.C.pCool=0}}),
 w_k13:WC('kriv','고참의 경고',1,'hero',{text:'대상 깨짐 +1단계, 대상의 다음 공격 명중 -20',fx(){const C=S.C,E=C.E;E.crack=Math.min(3,(E.crack||0)+1);E.crackT=C.turn;E.frost=true}}),
 w_k14:WC('kriv','끊이지 않는 추위',2,'hero',{type:'power',text:'지속\n매 턴 시작 시 대상에게 냉매 1',fx(){S.C.coldAuto=(S.C.coldAuto||0)+1}}),
 w_k15:WC('kriv','살아남기',2,'hero',{type:'power',text:'지속\n이번 전투 턴 수 1당 공격 카드 피해 +5',fx(){S.C.lateDmg=(S.C.lateDmg||0)+1}}),
 w_a1:WC('ash','납치 권유',1,'rare',{d:[A(65,90)],text:'공격 65~90, 대상의 다음 공격 명중 -20',fx(){S.C.E.frost=true}}),
 w_a3:WC('ash','돌려 막기',1,'rare',{d:[D(35,50)],defFn:(C,v)=>C.lastKind==='def'?v*2:v,text:'방어 35~50, 직전 카드와 같은 종류면 방어 2배'}),
 w_a4:WC('ash','특색 있는 의상',1,'rare',{type:'def',d:[V(12,18),D(15,25)],text:'회피 12~18, 방어 15~25'}),
 w_a5:WC('ash','치유의 실',1,'rare',{text:'자신의 예술적 감각당 체력 25 회복, 작품-완성이나 작품-준비가 있으면 대신 체력 100 회복',fx(){const C=S.C,w=C.hand.some(x=>x.id==='art_wip'||x.id==='art_done');const n=w?100:(C.art||0)*25;if(n)heal(n);else clog('치유의 실: 예술적 감각이 없다')}}),
 w_a6:WC('ash','곡해 주입',1,'rare',{text:'대상의 남은 거리 +3, 대상의 불씨 -1',fx(){const E=S.C.E;E.ap+=3;E.c=Math.max(0,(E.c||0)-1);fxAt('enemy','남은 거리 +3 · 불씨 -1','info')}}),
 w_a7:WC('ash','억지 해석',0,'rare',{text:'예술적 감각 +1, 패 1장 버림',async fx(){artUp(1);await pickToss(1,'억지 해석')}}),
 w_a8:WC('ash','실 한 가닥',0,'rare',{draw:1,text:'드로우 1, 패에 다른 실 한 가닥이 있으면 드로우 1',fx(c){if(S.C.hand.some(x=>x.id===c.id&&x.uid!==c.uid))drawN(1)}}),
 w_a9:WC('ash','고증 완료',2,'hero',{d:[A(170,220)],xFn:(C)=>((C.useN&&C.useN.w_a9)||0)===2?2:1,text:'공격 170~220, 이번 전투 세 번째 사용시 피해 2배'}),
 w_a10:WC('ash','실 타기',1,'hero',{type:'def',d:[V(20,20)],draw:1,text:'회피 20, 드로우 1'}),
 w_a11:WC('ash','실 엮기',0,'hero',{heal:25,text:'체력 25 회복, 실 카드 1장 드로우',fx(c){const C=S.C,isT=x=>x.uid!==c.uid&&CARDS[x.id].name.includes('실');let pool=C.draw.filter(isT),from=C.draw;if(!pool.length){pool=C.disc.filter(isT);from=C.disc}if(!pool.length){clog('실 엮기: 뽑을 실 카드가 없다');return}const t=pick(pool);from.splice(from.indexOf(t),1);C.hand.push(t);clog(`실 엮기: 「${CARDS[t.id].name}」 드로우`);settleHand()}}),
 w_a12:WC('ash','전시 개막',2,'hero',{type:'atk',text:'작품-준비가 있으면 50% 확률로 모든 적에게 데미지 170, 작품-완성이 있으면 50% 확률로 모든 적에게 데미지 240, 그 턴 동안 받는 피해 +50%',fx(){const C=S.C,h=C.hand;let n=0;if(h.some(x=>x.id==='art_done')&&rnd()<.5)n=240;else if(h.some(x=>x.id==='art_wip')&&rnd()<.5)n=170;C.showT=C.turn;if(n){const E0=C.E;for(const f of liveFoes()){C.E=f;fixedDmg(n,'전시 개막')}if(alive(E0))C.E=E0;else{const lf=liveFoes();if(lf.length)C.E=lf[0]}}else clog('전시 개막: 아무 일도 없었다');fxAt('player','이번 턴 받는 피해 +50%','info')}}),
 w_a13:WC('ash','강제 강의',1,'hero',{vuln:2,text:'대상의 남은 거리 +3, 취약 2',fx(){S.C.E.ap+=3}}),
 w_a14:WC('ash','선택받은 실',1,'hero',{type:'power',text:'지속\n매 턴 드로우 1, 불씨 +1',fx(){S.C.threadDraw=(S.C.threadDraw||0)+1}}),
 w_a15:WC('ash','깨끗한 팔레트',1,'hero',{text:'자신의 부정적 키워드를 전부 없앰',fx(){const C=S.C;Object.assign(C,{pWeak:0,pVuln:0,pSteam:0,pCool:0,pEl:0,pBurn:0,pCrack:0})}}),
 w_r1:WC('remi','국자 들기',1,'rare',{d:[A(70,95)],flatFn:C=>(C.food||0)*10,text:'공격 70~95, 먹기 1당 피해 +10'}),
 w_r2:WC('remi','식감 찍어내기',1,'rare',{d:[D(35,50)],text:'방어 35~50, 먹기 +1',fx(){foodGain(null,1,true)}}),
 w_r3:WC('remi','미끄러운 기름',1,'rare',{type:'def',d:[V(12,18)],text:'회피 12~18, 먹기 +1',fx(){foodGain(null,1,true)}}),
 w_r4:WC('remi','퇴비 수프',1,'rare',{food:3,heal:15,exhaust:true,text:'음식\n체력 15 회복, 먹기 +3, 소멸'}),
 w_r5:WC('remi','진흙 경단',0,'rare',{food:1,heal:3,exhaust:true,text:'음식\n체력 3 회복, 먹기 +1, 소멸'}),
 w_r6:WC('remi','불량 식품',0,'rare',{food:3,exhaust:true,text:'음식\n먹기 +3, 다음 턴 불씨 -1, 소멸',fx(){S.C.nextEnergy-=1}}),
 w_r8:WC('remi','야간 교대',1,'rare',{draw:2,text:'드로우 2, 체력 5 소모',fx(){const r=S.run;r.hp=Math.max(1,r.hp-5)}}),
 w_r9:WC('remi','공방 없는 노동',3,'hero',{d:[A(80,105),A(80,105),A(80,105)],moreHits:C=>C.sat||0,text:'공격 80~105 × 3, 포화 1당 타격 +1'}),
 w_r10:WC('remi','무쇠 솥',2,'hero',{d:[D(100,130)],defFn:(C,v)=>v+(C.food||0)*10,text:'방어 100~130, 먹기 1당 방어 +10'}),
 w_r11:WC('remi','몸 낮춘 노동',1,'hero',{type:'def',d:[V(20,26)],heal:8,text:'회피 20~26, 체력 8 회복'}),
 w_r12:WC('remi','경험 찍어내기',1,'hero',{food:3,heal:10,draw:1,exhaust:true,text:'음식\n체력 10 회복, 먹기 +3, 드로우 1, 소멸'}),
 w_r14:WC('remi','과식',1,'hero',{exhaust:true,text:'먹기 +10, 체력 10% 소모, 소멸',fx(){const r=S.run;foodGain(null,10,true);r.hp=Math.max(1,r.hp-Math.round(r.maxHp*.1))}}),
 w_r15:WC('remi','쉬지 않는 노동',2,'hero',{type:'power',text:'지속\n매 턴 먹기 +1',fx(){S.C.foodAuto=(S.C.foodAuto||0)+1}}),
};
Object.assign(CARDS,WCARDS);
for(const k in WCARDS){const d=WCARDS[k];WS2[d.ws2].cards.push(k);CARD_PRICE2[k]=d.rar==='hero'?120000:30000}
/* 공방 장비 24종 · 소유 효과 장비 4종 */
/* 공방 장비 (영웅 고정) — 막이 정해진 장비 */

/* 보유 효과 장비 — 보관함에 넣어 두기만 해도 적용, 착용 칸 없음, 같은 것은 하나만 (이미 가진 것은 상점·탈취에 다시 나오지 않음)
   공방 장비 중 이름·부위가 없는 앞 두 개씩은 칸이 없어 보유 효과로 둠 (이름은 임시) */
const HE=(n,ws,p,t)=>({n,ws2:ws,g:'hero',p,t,held:1});

/* 이전 공방 장비(V15, 두 효과가 한 장비)와 새로 나눈 보유 장비 — 둘 중 하나라도 있으면 그 효과 */
const eqW=k=>({st_a:eq('w_stein')||eq('h_st1'),st_b:eq('w_stein')||eq('h_st2'),kr_a:eq('w_kriv')||eq('h_kr1'),kr_b:eq('w_kriv')||eq('h_kr2'),as_a:eq('w_ash')||eq('h_as1'),as_b:eq('w_ash')||eq('h_as2'),
  re_a:eq('w_remi')||eq('h_re1'),re_b:eq('w_remi')||eq('h_re2'),km_a:eq('w_krim')||eq('h_km1'),km_b:eq('w_krim')||eq('h_km2')})[k];

