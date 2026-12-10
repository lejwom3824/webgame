"use strict";
/* ================= V2.44 · 2장 니다벨리르 공방 카드 — 「카드구상」 기준으로 새로 만듦 =================
   이전 2장 공방 카드(s2_·k2_·a2_·r2_·m2_·w_ 57장)는 전부 삭제 — 예전 저장을 불러오면 purgeDeleted가 걷어 냄
   ★ 수치는 전부 Claude 임시 값 (docs/CH2_TEMP_VALUES.md) — 소유자 채택 전
   등급: rare = 희귀, hero = 영웅 · ws2: 어느 공방의 카드인지 (계약 파기 전투 · 공방 상점) */
const WC=(ws,name,cost,rar,o)=>({name,cost,rar,ws2:ws,type:o.type||(o.d&&o.d.some(x=>x.t==='atk')?'atk':o.d&&o.d.some(x=>x.t==='def')?'def':'skill'),flavor:'',...o});
const selfSteam=n=>a2Give('steam',n),lessSteam=n=>{const C=S.C;C.pSteam=Math.max(0,(C.pSteam||0)-n)},lessCool=n=>{const C=S.C;C.pCool=Math.max(0,(C.pCool||0)-n)},artUp=n=>{S.C.artOn=true;artAdd(n)};
const WCARDS={
 /* ── 스타인러 공방: 증기 · 열기 · 단조 (제련·과열) ── */
 ns_tap:WC('stein','두드리기',1,'rare',{d:[A(85,115)],text:'공격 85~115, 자신에게 증기 3',fx(){selfSteam(3)}}),
 ns_valve:WC('stein','밸브 잠그기',1,'rare',{d:[D(40,55)],text:'방어 40~55, 자신에게 증기 3',fx(){selfSteam(3)}}),
 ns_gauge:WC('stein','압력계 확인',1,'rare',{gainE:1,text:'불씨 +1, 자신의 증기가 10 이상이면 열기 +1',fx(){if((S.C.pSteam||0)>=10)heatAdd(1,'압력계 확인');else clog('압력계 확인: 증기가 10 미만 — 열기 없음')}}),
 ns_vent:WC('stein','압력 배출',1,'rare',{type:'def',text:'자신의 증기를 전부 없애고, 없앤 증기 1당 방어 12',fx(){const C=S.C,n=C.pSteam||0;C.pSteam=0;if(n)gainBlock(n*12,0,`압력 배출 (증기 ${n})`);else clog('압력 배출: 증기가 없다')}}),
 ns_inhale:WC('stein','증기 섭취',0,'rare',{gainE:1,text:'불씨 +1, 자신에게 증기 4',fx(){selfSteam(4)}}),
 ns_soot:WC('stein','매연 뿜기',0,'rare',{draw:1,text:'자신의 증기 -6, 드로우 1',fx(){lessSteam(6)}}),
 ns_saw:WC('stein','톱니 날',1,'rare',{d:[A(60,80)],onHitBleed:3,text:'공격 60~80, 적중 시 출혈 3'}),
 ns_over:WC('stein','임시 과열',1,'hero',{text:'체력 8% 소모, 열기 +2',fx(){const r=S.run;r.hp=Math.max(1,r.hp-Math.round(r.maxHp*.08));heatAdd(2,'임시 과열')}}),
 ns_quench:WC('stein','담금질',1,'hero',{canFn:C=>(C.heat||0)>0?null:'열기가 있어야 사용할 수 있습니다',text:'열기가 있을 때만 사용, 단조 +2',fx(){forgeAdd(2,'담금질')}}),
 ns_ttuk:WC('stein','뚝딱',2,'hero',{d:[A(170,220)],flatFn:C=>(C.forge||0)*25,text:'공격 170~220, 단조 1당 피해 +25'}),
 ns_master:WC('stein','망치질은 이렇게',3,'hero',{d:[A(280,360)],flatFn:C=>(C.forge||0)*60,text:'공격 280~360, 단조를 전부 소모해 1당 피해 +60',fx(){const C=S.C;if(C.forge){clog(`망치질은 이렇게: 단조 ${C.forge} 소모`);C.forge=0}}}),
 ns_piston:WC('stein','수동 피스톤',2,'hero',{d:[A(50,70),A(50,70),A(50,70)],moreHits:C=>(C.heat||0)>0?2:0,text:'공격 50~70 × 3, 자신에게 열기가 있으면 × 5'}),
 ns_armor:WC('stein','증기 갑주',2,'hero',{type:'power',text:'지속\n턴이 끝날 때 증기 5당 방어 20',fx(){S.C.steamArmor=(S.C.steamArmor||0)+1}}),
 ns_stub:WC('stein','장인의 고집',2,'hero',{type:'power',text:'지속\n열기가 턴마다 줄지 않음 (증기 10 조건은 그대로)',fx(){S.C.heatHold=1}}),
 ns_elder:WC('stein','엘더의 조언',1,'hero',{draw:3,exhaust:true,text:'드로우 3, 자신에게 증기 3, 소멸',fx(){selfSteam(3)}}),
 /* ── 크리뷔스 공방: 냉매 · 냉동 · 깨짐 (지연·빙결·파쇄) ── */
 nk_icicle:WC('kriv','고드름 던지기',1,'rare',{d:[A(70,100)],xFn:(C,E)=>(E.frozen||E.frozeSkip)?2:1,text:'공격 70~100, 대상이 냉동이면 피해 2배'}),
 nk_wall:WC('kriv','눈벽 쌓기',1,'rare',{d:[D(35,50)],text:'방어 35~50, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 nk_pipe:WC('kriv','냉각관 연결',1,'rare',{d:[D(25,35)],text:'방어 25~35, 대상에게 냉매 2',fx(){a2Hit('cool',2)}}),
 nk_blizz:WC('kriv','눈보라 속으로',1,'rare',{type:'def',d:[V(12,18)],text:'회피 12~18, 대상에게 냉매 1',fx(){a2Hit('cool',1)}}),
 nk_spray:WC('kriv','냉기 분사',1,'rare',{draw:1,text:'대상에게 냉매 2, 드로우 1',fx(){a2Hit('cool',2)}}),
 nk_kind:WC('kriv','따뜻한 한마디',0,'rare',{heal:8,text:'자신의 냉매 -2, 체력 8 회복',fx(){lessCool(2)}}),
 nk_break:WC('kriv','얼음 깨기',2,'hero',{d:[A(160,210)],text:'공격 160~210, 대상이 냉동이면 깨짐 +1단계 추가',fx(c,ctx){const E=S.C.E;if(E&&alive(E)&&(E.frozen||E.frozeSkip))crackOn(E,1,'얼음 깨기')}}),
 nk_vet:WC('kriv','화가 난 고참',2,'hero',{d:[A(170,220)],xFn:(C,E)=>1+(E.cool||0)*.15,text:'공격 170~220, 대상의 냉매 1당 피해 +15%'}),
 nk_aval:WC('kriv','눈사태',3,'hero',{d:[A(280,360)],xFn:(C,E)=>1+.5*(E.crack||0),text:'공격 280~360, 대상의 깨짐을 전부 소모해 단계당 피해 +50%',fx(){if(S.C.E)S.C.E.crack=0}}),
 nk_warn:WC('kriv','고참의 경고',1,'hero',{text:'대상 깨짐 +1단계, 대상의 다음 공격 명중 -20',fx(){const E=S.C.E;crackOn(E,1,'고참의 경고');E.frost=true}}),
 nk_cold:WC('kriv','끊이지 않는 추위',2,'hero',{type:'power',text:'지속\n매 턴 시작 시 대상에게 냉매 1',fx(){S.C.coldAuto=(S.C.coldAuto||0)+1}}),
 nk_soup:WC('kriv','뜨거운 국물',1,'hero',{heal:25,exhaust:true,text:'체력 25 회복, 자신의 냉매·냉동을 전부 없앰, 소멸',fx(){const C=S.C;C.pCool=0;C.pFrozen=false}}),
 /* ── 아쉬부티 공방 · 곡해파: 예술적 감각 · 작품 · 고갈 ── */
 na_stand:WC('ash','진열대',0,'rare',{draw:1,exhaust:true,text:'예술적 감각 +1, 드로우 1, 소멸',fx(){artUp(1)}}),
 na_twist:WC('ash','억지 해석',0,'rare',{text:'예술적 감각 +1, 패 1장 버림',async fx(){artUp(1);await pickToss(1,'억지 해석')}}),
 na_abduct:WC('ash','납치 권유',1,'rare',{d:[A(65,90)],text:'공격 65~90, 대상의 다음 공격 명중 -20',fx(){S.C.E.frost=true}}),
 na_garb:WC('ash','특색 있는 의상',1,'rare',{type:'def',d:[V(12,18),D(15,25)],text:'회피 12~18, 방어 15~25'}),
 na_heal:WC('ash','치유의 실',1,'rare',{text:'예술적 감각 1당 체력 20 회복, 작품을 1장 골라 소멸시키면 대신 체력 90 회복',async fx(){const w=await pickWork('치유의 실 — 소멸시킬 작품 (취소하면 예술적 감각으로 회복)',true);if(w){heal(90);return}const n=(S.C.art||0)*20;if(n)heal(n);else clog('치유의 실: 예술적 감각이 없다')}}),
 na_cert:WC('ash','감정서',1,'hero',{exhaust:true,canFn:C=>C.hand.some(x=>x.id==='art_wip')?null:'패에 작품-준비가 있어야 사용할 수 있습니다',text:'패의 작품-준비 1장을 50% 확률로 작품-완성으로 만듦 (그중 20%는 걸작), 소멸',fx(){const C=S.C,w=C.hand.find(x=>x.id==='art_wip');if(rnd()<.5)workUp(w,'감정서');else{toast('감정서','실패 — 변화 없음');clog('감정서: 실패')}}}),
 na_open:WC('ash','전시 개막',2,'hero',{type:'atk',canFn:C=>workList().length?null:'패에 작품이 있어야 사용할 수 있습니다',text:'작품을 1장 골라 소멸시키고 모든 적에게 데미지 (준비 170 · 완성 260 · 걸작 360), 이번 턴 받는 피해 +50%',async fx(){const C=S.C,w=await pickWork('전시 개막 — 전시할 작품');if(!w)return;const n={art_wip:170,art_done:260,art_mp:360}[w.id];C.showT=C.turn;const E0=C.E;for(const f of liveFoes()){C.E=f;fixedDmg(n,'전시 개막')}if(alive(E0))C.E=E0;else{const lf=liveFoes();if(lf.length)C.E=lf[0]}fxAt('player','이번 턴 받는 피해 +50%','info')}}),
 na_lecture:WC('ash','강제 강의',1,'hero',{vuln:2,text:'대상의 남은 거리 +3, 취약 2',fx(){const E=S.C.E;if(E.apMax>0)E.ap=Math.min(E.apMax,E.ap+3)}}),
 na_palette:WC('ash','깨끗한 팔레트',1,'hero',{text:'자신의 부정적 키워드를 전부 없앰',fx(){const C=S.C;Object.assign(C,{pWeak:0,pVuln:0,pSteam:0,pCool:0,pEl:0,pNumb:0,pBurn:0,pCrack:0,pBleed:0,pWeath:0});clog('깨끗한 팔레트: 부정적 키워드 전부 제거')}}),
 /* ── 아쉬부티 공방 · 방직파: 실 · 실 엮기 ── */
 na_thread:WC('ash','실 한 가닥',0,'rare',{draw:1,text:'실 카드 1장을 패에 만듦, 드로우 1',fx(){threadMake(1,'실 한 가닥')}}),
 na_ride:WC('ash','실 타기',1,'hero',{type:'def',d:[V(20,20)],text:'회피 20, 실 카드 1장을 패에 만듦',fx(){threadMake(1,'실 타기')}}),
 na_weave:WC('ash','실 엮기',0,'hero',{canFn:C=>C.hand.filter(x=>THREAD.has(x.id)).length>=3?null:'패에 실 카드가 3장 있어야 사용할 수 있습니다',text:'패의 실 카드 3장을 소모해 세 장의 효과를 한 번에 받음 (실 카드 턴당 1장 제한과 별개)',fx(){threadWeave()}}),
 na_chosen:WC('ash','선택받은 실',1,'hero',{type:'power',text:'지속\n매 턴 시작 시 실 카드 1장을 패에 만듦',fx(){S.C.threadAuto=(S.C.threadAuto||0)+1}}),
 /* ── 아쉬부티 공방 · 보존파: 고증 · 관망 — 연계 ①→②→③ 순서를 지킬 때마다 고증 +1 ── */
 na_p1:WC('ash','원전 대조',1,'rare',{d:[D(35,50)],draw:1,chain:1,text:'연계 ① · 방어 35~50, 드로우 1\n고증 1당 위력 +10%'}),
 na_p2:WC('ash','원전 인용',1,'rare',{d:[A(90,120)],chain:2,text:'연계 ② · 공격 90~120\n고증 1당 위력 +10%'}),
 na_p3:WC('ash','고증 완료',2,'hero',{d:[A(170,220)],chain:3,text:'연계 ③ · 공격 170~220\n고증 1당 위력 +10%'}),
 na_vigil:WC('ash','기다림의 자세',1,'hero',{type:'power',text:'지속\n관망한 턴이 끝날 때 방어 40',fx(){S.C.vigil=(S.C.vigil||0)+1}}),
 /* ── 레미 공방: 먹기 · 포만감 (생존·내구) + 지혈 ── */
 nr_ladle:WC('remi','국자 들기',1,'rare',{d:[A(70,95)],flatFn:C=>(C.food||0)*8,text:'공격 70~95, 먹기 1당 피해 +8'}),
 nr_press:WC('remi','식감 찍어내기',1,'rare',{d:[D(35,50)],text:'방어 35~50, 먹기 +1',fx(){foodGain(null,1,true)}}),
 nr_oil:WC('remi','미끄러운 기름',1,'rare',{type:'def',d:[V(12,18)],text:'회피 12~18, 먹기 +1',fx(){foodGain(null,1,true)}}),
 nr_mud:WC('remi','진흙 경단',0,'rare',{food:1,heal:4,exhaust:true,text:'음식\n체력 4 회복, 먹기 +1, 소멸'}),
 nr_compost:WC('remi','퇴비 수프',1,'rare',{food:3,heal:15,exhaust:true,text:'음식\n체력 15 회복, 먹기 +3, 소멸'}),
 nr_junk:WC('remi','불량 식품',0,'rare',{food:3,exhaust:true,text:'음식\n먹기 +3, 다음 턴 불씨 -1, 소멸',fx(){S.C.nextEnergy-=1}}),
 nr_night:WC('remi','야간 교대',1,'rare',{draw:2,text:'드로우 2, 체력 5 소모',fx(){const r=S.run;r.hp=Math.max(1,r.hp-5)}}),
 nr_tq:WC('remi','지혈대',1,'rare',{d:[D(30,40)],text:'지혈 · 자신의 출혈을 전부 없앰, 방어 30~40',fx(){const C=S.C;if(C.pBleed){clog(`지혈대: 출혈 ${C.pBleed} 제거`);C.pBleed=0}}}),
 nr_meat:WC('remi','고기 수프',1,'hero',{food:2,heal:25,exhaust:true,text:'음식\n체력 25 회복, 먹기 +2, 소멸'}),
 nr_labor:WC('remi','공방 없는 노동',3,'hero',{d:[A(80,105),A(80,105),A(80,105)],moreHits:C=>C.full||0,text:'공격 80~105 × 3, 포만감 1당 타격 +1'}),
 nr_pot:WC('remi','무쇠 솥',2,'hero',{d:[D(100,130)],defFn:(C,v)=>v+(C.full||0)*25,text:'방어 100~130, 포만감 1당 방어 +25'}),
 nr_feast:WC('remi','과식',1,'hero',{exhaust:true,text:'먹기 +10, 체력 10% 소모, 소멸',fx(){const r=S.run;foodGain(null,10,true);r.hp=Math.max(1,r.hp-Math.round(r.maxHp*.1))}}),
 nr_meal:WC('remi','레미 정식',2,'hero',{food:5,exhaust:true,text:'음식\n먹기 +5, 이번 전투 동안 공격레벨 +15, 방어레벨 +15, 소멸',fx(){const C=S.C,r=S.run;r.atk+=15;r.def+=15;C.mealAtk=(C.mealAtk||0)+15;fxAt('player','공·방 +15','info')}}),
 nr_work:WC('remi','쉬지 않는 노동',2,'hero',{type:'power',text:'지속\n매 턴 먹기 +1',fx(){S.C.foodAuto=(S.C.foodAuto||0)+1}}),
 /* ── 크리밀라 공방: 전격 · 소각 · 풍화 시제품 (원소 특화 · 융합) ── */
 nm_bolt:WC('krim','조잡한 전격',1,'rare',{text:'대상에게 전격 12',fx(){a2Hit('el',12)}}),
 nm_burn:WC('krim','조잡한 화염',1,'rare',{text:'대상에게 소각 30',fx(){a2Hit('burn',30)}}),
 nm_weath:WC('krim','조잡한 풍화',1,'rare',{text:'대상에게 풍화 6',fx(){a2Hit('weath',6)}}),
 nm_coil:WC('krim','전류 코일',1,'rare',{d:[A(40,55),A(40,55),A(40,55)],text:'공격 40~55 × 3'}),
 nm_rake:WC('krim','재 긁어모으기',0,'rare',{canFn:C=>(C.ember||0)>=5?null:'타다 남은 불씨가 5 이상이어야 합니다',text:'타다 남은 불씨 5 소모, 임시 불씨 +2 (이번 턴만)',fx(){const C=S.C;C.ember-=5;C.energy+=2;C.tmpE=(C.tmpE||0)+2;fxAt('player','임시 불씨 +2','info');clog('재 긁어모으기: 타다 남은 불씨 5 → 임시 불씨 2')}}),
 nm_flare:WC('krim','꺼질 듯 타오르는 불꽃',0,'rare',{canFn:C=>(C.ember||0)>=3?null:'타다 남은 불씨가 3 이상이어야 합니다',text:'타다 남은 불씨 3 소모, 무작위 공방 카드 1장을 임시 카드로 패에 (이번 턴만)',fx(){const C=S.C;C.ember-=3;const pool=Object.keys(WCARDS).filter(k=>WCARDS[k].type!=='power'&&!WCARDS[k].canFn&&k!=='nm_flare');tempCard(pick(pool),'꺼질 듯 타오르는 불꽃')}}),
 nm_det:WC('krim','기폭 장치',2,'hero',{canFn:C=>(C.E&&C.E.weath>0)?null:'대상에게 풍화가 있어야 사용할 수 있습니다',text:'대상의 풍화를 기폭 — 풍화 1당 피해 15, 풍화 절반이 남고 이후 턴마다 20%씩 줄어듦',fx(){weathBlast(S.C.E,15)}}),
 nm_proto:WC('krim','시제품 덩어리',1,'hero',{text:'대상에게 무작위 부정적 키워드 3개',fx(){for(let i=0;i<3;i++){const[k,nm,v]=pick(NEGS);a2Hit(k,v);fxAt('enemy',`${nm} ${v}`,'info')}}}),
 nm_fuse:WC('krim','융합 시제품',2,'hero',{canFn:C=>{const E=C.E;return E&&[E.el,E.burn,E.weath].filter(x=>x>0).length>=2?null:'대상에게 전격·소각·풍화 중 2가지 이상이 있어야 합니다'},text:'대상의 전격·소각·풍화가 2가지 이상이면 그 수치를 전부 2배로',fx(){const E=S.C.E;for(const k of['el','burn','weath'])if(E[k]>0)E[k]=k==='burn'?Math.min(BURN_CAP,E[k]*2):E[k]*2;fxAt('enemy','융합 ×2','info');clog('융합 시제품: 원소 수치 2배')}}),
 nm_sure:WC('krim','완벽에 가까운 모작품',2,'hero',{acc:99,d:[A(150,200)],text:'공격 150~200, 명중 + 99%'}),
 nm_spark:WC('krim','방전',2,'hero',{d:[A(120,160)],onHitEl:8,text:'공격 120~160, 적중 시 전격 8'}),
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
  persuade:{name:'설득하기',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +5~8%, 소멸',flavor:'',fx(){cadetWork(ri(5,8),'설득하기')}},
  opinion:{name:'의견제시',cost:0,type:'skill',rar:'common',gen:true,exhaust:true,text:'견습생의 작품 제작 +10~20%, 소멸',flavor:'',fx(){cadetWork(ri(10,20),'의견제시')}},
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
