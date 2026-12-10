"use strict";
/* ================= 니다벨리르 사건 (웹게임 문서: 이벤트 · 니다벨리르 사건) — zone: E 동 · N 북 · S 남 · W 서 · C 공통 ================= */
const NV=(zone,title,text,choices)=>({place:'nidavellir',zone,title,text,choices});
const S10=10000,S50=50000,S100=100000;
Object.assign(GEV,{
  /* 기존 사건 구역: 스타인러의 장인(동), 크리뷔스의 냉동 창고(북), 아쉬부티 전시실(남), 크리밀라 시연회·후긴과 무닌의 자명종·아랫지형으로 가는 승강기·비가 내린다(공통) */
  n_artisan:NV('E','스타인러의 장인','노인이 맨손으로 증기 장치를 고친다. 아직 드워프의 손길이 남아 있는 곳이다.',[
    {b:'수리를 돕는다',chk:{s:'atk',d:'normal'},ok:{s:'스타인러 공방의 증기 장치 획득',fx:[['card','steam',1]]},ng:{s:'증기에 데어 체력 -12',fx:[['hp',-12]]}},
    {b:'장치를 산다',cost:S10,s:'실링 -10000, 스타인러 공방의 증기 장치 획득',fx:[['gold',-S10],['card','steam',1]]}]),
  n_coldstore:NV('N','크리뷔스의 냉동 창고','문틈으로 하얀 냉기가 새어 나온다. 가장 힘들게 만들어지고 가장 빨리 소모되는 것들이 쌓여 있다.',[
    {b:'문을 연다',chk:{s:'def',d:'hard'},ok:{s:'크리뷔스 공방의 냉매 주머니 2장',fx:[['card','frost',2]]},ng:{s:'다음 전투 동안 불씨 -1',fx:[['next','cost',-1]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_gallery:NV('S','아쉬부티 전시실','유물의 파편이 예술품이 되어 유리 안에 걸려 있다. 해설사가 교육 과정을 권한다.',[
    {b:'파편을 만진다',chk:{s:'acc',d:'hard'},ok:{s:'아쉬부티 공방의 파편 장식 획득',fx:[['card','ornament',1]]},ng:{s:'경비에게 잡혀 실링 -10000',fx:[['gold',-S10]]}},
    {b:'해설을 듣는다',s:'아무 일도 없다',fx:[]}]),
  n_demo:NV('C','크리밀라 시연회','인간의 기술로 신의 능력을 흉내 낸 무구를 시연한다. 표적이 되어 줄 자원자를 찾는다.',[
    {b:'표적이 된다',chk:{s:'def',d:'normal'},ok:{s:'크리밀라 공방의 모조 무구 획득',fx:[['card','mimic',1]]},ng:{s:'체력 -25%',fx:[['hpPct',-25]]}},
    {b:'관객석에 남는다',s:'아무 일도 없다',fx:[]}]),
  n_clock:NV('C','후긴과 무닌의 자명종','흑백 까마귀가 튀어나와 무언가를 정의한다. 맞든 틀리든, 그때부터 그것은 그렇게 불린다.',[
    {b:'까마귀에게 내 이름을 묻는다',s:'특성 1개가 무작위 특성으로 바뀜',fx:[['traitSwap']]},
    {b:'자명종을 멈춘다',chk:{s:'acc',d:'hard'},ok:{s:'실링 +50000',fx:[['gold',S50]]},ng:{s:'이번 장 동안 상점 가격 +25%',fx:[['act','shopUp',.25]]}}]),
  n_rain:NV('C','비가 내린다','하늘이라 불리는 철제형 돔 위쪽에서 묽고 투명한 액체가 떨어진다. 곧 방송이 들리고 그것을 비라고 설명한다.',[
    {b:'맞는다',s:'체력 +10%',fx:[['hpPct',10]]},
    {b:'이것은 샘물이라고 내가 지칭한다',s:'사람들이 그 샘물을 사 갔다, 실링 +10000',fx:[['gold',S10]]}]),
  /* 공통 사건 */
  n_naming:NV('C','이름을 정의받는 날','창구 앞에 갓난아이를 안은 부모들이 줄 서 있다. 아이의 이름은 부모가 아니라 창구가 정한다.',[
    {b:'대신 서류를 써 준다',chk:{s:'acc',d:'normal'},ok:{s:'실링 +10000',fx:[['gold',S10]]},ng:{s:'실링 -10000',fx:[['gold',-S10]]}},
    {b:'아이의 이름을 묻는다',s:'덱의 카드 1장 이름이 바뀜',fx:[['rename']]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_patent:NV('C','특허 출원 창구','사람들이 사소한 손동작 하나에도 특허를 낸다.',[
    {b:'내 기술을 등록한다',s:'덱의 카드 1장 선택, 이번 장 동안 그 카드에는 특허가 걸리지 않음',fx:[['patentFree']]},
    {b:'남의 특허를 베낀다',chk:{s:'acc',d:'hard'},ok:{s:'무작위 공방 카드 1장',fx:[['wsCard']]},ng:{s:'실링 -50000',fx:[['gold',-S50]]}}]),
  n_sky:NV('C','하늘을 올려다보지 않는 사람들','모두가 하늘이라 부르는 철제 돔이 머리 위를 덮고 있다. 아무도 위를 올려다보지 않는다.',[
    {b:'오래 올려다본다',s:'아무 일도 없다',fx:[]},
    {b:'고개를 숙이고 걷는다',s:'아무 일도 없다',fx:[]}]),
  n_distance:NV('C','닿지 않는 거리','사람들은 팔 하나 거리를 두고 걷는다. 부딪히면 둘 다 사과하고 서둘러 멀어진다.',[
    {b:'일부러 부딪힌다',chk:{s:'def',d:'normal'},ok:{s:'상대가 떨어뜨린 지갑을 줍는다, 실링 +10000',fx:[['gold',S10]]},ng:{s:'아무 일도 없다',fx:[]}},
    {b:'거리를 지킨다',s:'아무 일도 없다',fx:[]}]),
  n_brother:NV('C','서로 모르는 형제','낯선 사람이 암호 같은 말을 건넨다. 노르드교는 여기에도 있다. 서로의 정체는 모른다.',[
    {b:'암호를 받아 준다',s:'이번 장 동안 공방 상점이 경계해 가격 +10%',fx:[['act','shopUp',.1]]},
    {b:'신고한다',s:'실링 +50000',fx:[['gold',S50]]}]),
  n_sales:NV('C','영업부서의 사람','명찰을 건 영업 사원이 웃으며 다가온다.',[
    {b:'계약서에 서명한다',cost:S50,s:'실링 -50000, 다음 상점 1회 물건 가격 -30%',fx:[['gold',-S50],['act','nextShop30',1]]},
    {b:'무시한다',s:'아무 일도 없다',fx:[]}]),
  n_hand:NV('C','하층에서 올라온 손','난간 아래에서 누군가 기어오르고 있다. 한 손에 동전 주머니를 쥐고 있다.',[
    {b:'끌어올린다',cost:S10,s:'실링 -10000, 최대 체력 +30',fx:[['gold',-S10],['maxHp',30]]},
    {b:'주머니를 빼앗고 다시 밀어낸다',s:'실링 +10000',fx:[['gold',S10]]}]),
  /* 동 · 스타인러 */
  n_pipe:NV('E','터진 배관','골목 배관에서 하얀 증기가 뿜어진다.',[
    {b:'밸브를 잠근다',chk:{s:'def',d:'normal'},ok:{s:'아무 일도 없다',fx:[]},ng:{s:'다음 전투 시작 시 증기 5',fx:[['next','steam',5]]}},
    {b:'돌아간다',s:'아무 일도 없다',fx:[]}]),
  n_crank:NV('E','손잡이 승강기','손잡이를 돌려야만 움직이는 승강기 앞에 노인이 서 있다.',[
    {b:'대신 돌려 준다',s:'체력 -10%, 노인이 고맙다며 작은 장치를 건네준다, 스타인러 공방의 증기 장치 획득',fx:[['hpPct',-10],['card','steam',1]]},
    {b:'계단으로 간다',s:'아무 일도 없다',fx:[]}]),
  n_exam:NV('E','견습 시험','장인이 견습생에게 손으로만 부품을 깎게 한다. 견습생의 손이 떨린다.',[
    {b:'대신 깎는다',chk:{s:'atk',d:'normal'},ok:{s:'아무 일도 없다',fx:[]},ng:{s:'체력 -15%',fx:[['hpPct',-15]]}},
    {b:'지켜본다',s:'아무 일도 없다',fx:[]}]),
  n_dark:NV('E','불 꺼진 작업장','기계음이 멈춘 작업장. 문이 반쯤 열려 있다.',[
    {b:'뒤진다',chk:{s:'acc',d:'hard'},ok:{s:'스타인러 공방 장비 1개 무작위',fx:[['wsGear','stein']]},ng:{s:'실링 -50000',fx:[['gold',-S50]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_bread:NV('E','증기관 위의 빵','노동자들이 증기관 위에 빵을 올려 데워 먹는다.',[
    {b:'함께 먹는다',s:'체력 +15%, 레미 공방의 건빵 1장',fx:[['hpPct',15],['card','hardtack',1]]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_arm:NV('E','멈춘 의수','노동자의 의수가 움직이지 않는다. 고칠 돈은 없다고 한다.',[
    {b:'고쳐 준다',chk:{s:'atk',d:'normal'},ok:{s:'실링 +50000',fx:[['gold',S50]]},ng:{s:'체력 -10%',fx:[['hpPct',-10]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_blueprint:NV('E','손으로 쓴 설계도','바닥에 설계도가 떨어져 있다. 수식 대신 손때 묻은 메모가 빼곡하다.',[
    {b:'가져간다',s:'이번 장 동안 스타인러 공방 정비공 공격레벨 +5',fx:[['act','mechAtk',5]]},
    {b:'돌려준다',s:'실링 +10000',fx:[['gold',S10]]}]),
  n_needle:NV('E','붉은 칸의 바늘','압력계 바늘이 붉은 칸을 넘었다. 주변에 아무도 없다.',[
    {b:'압력을 뺀다',chk:{s:'def',d:'hard'},ok:{s:'다음 전투 첫 턴 열기 +2',fx:[['next','heat',2]]},ng:{s:'체력 -20%',fx:[['hpPct',-20]]}},
    {b:'그대로 둔다',s:'아무 일도 없다',fx:[]}]),
  /* 북 · 크리뷔스 */
  n_convoy:NV('N','운반 행렬','등에 통을 진 운반부들이 줄지어 지나간다.',[
    {b:'통 하나를 대신 진다',s:'체력 -15%, 크리뷔스 공방의 냉매 주머니 1장',fx:[['hpPct',-15],['card','frost',1]]},
    {b:'길을 비켜 준다',s:'아무 일도 없다',fx:[]}]),
  n_finger:NV('N','하얗게 변한 손가락','장갑 없이 일한 노동자의 손가락이 하얗게 굳어 있다.',[
    {b:'장갑을 준다',s:'착용 중인 팔 장비 1개를 잃음, 최대 체력 +30',fx:[['loseArm'],['maxHp',30]]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_papers:NV('N','천장까지 쌓인 계약서','다른 공방들과 맺은 협업 계약서가 천장까지 쌓여 있다.',[
    {b:'훑어본다',chk:{s:'acc',d:'normal'},ok:{s:'다음 상점 새로고침 1회 무료',fx:[['act','freeRer',1]]},ng:{s:'실링 -10000',fx:[['gold',-S10]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_frostfloor:NV('N','서리 낀 바닥','냉매관에서 새어 나온 냉기가 바닥을 하얗게 덮었다.',[
    {b:'관을 막는다',chk:{s:'def',d:'normal'},ok:{s:'실링 +50000',fx:[['gold',S50]]},ng:{s:'다음 전투 시작 시 냉매 2',fx:[['next','cool',2]]}},
    {b:'돌아간다',s:'아무 일도 없다',fx:[]}]),
  n_ledger:NV('N','소모 일지','오늘 쓴 냉매가 어제 만든 양보다 많다. 기록하던 사람이 펜을 멈춘다.',[
    {b:'숫자를 고쳐 준다',s:'실링 +50000',fx:[['gold',S50]]},
    {b:'덮어 둔다',s:'아무 일도 없다',fx:[]}]),
  n_ice:NV('N','얼음 속의 것','얼음 덩어리 안에 무언가 갇혀 있다.',[
    {b:'깨서 꺼낸다',chk:{s:'atk',d:'hard'},ok:{s:'희귀 기본 장비 1개',fx:[['gear','rare']]},ng:{s:'체력 -20%',fx:[['hpPct',-20]]}},
    {b:'그대로 둔다',s:'아무 일도 없다',fx:[]}]),
  n_shift:NV('N','교대 없는 교대','밤새 일한 운반부가 교대 없이 다시 불려 들어간다.',[
    {b:'한 시간 대신 일한다',s:'실링 +10000, 체력 -10%',fx:[['gold',S10],['hpPct',-10]]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_tower:NV('N','냉각탑 아래','탑에서 차가운 바람이 내려온다. 운반부들이 잠시 숨을 돌리는 곳이다.',[
    {b:'쉬어 간다',s:'체력 +15%',fx:[['hpPct',15]]},
    {b:'바람을 병에 담는다',s:'크리뷔스 공방의 냉매 주머니 1장, 체력 -5%',fx:[['card','frost',1],['hpPct',-5]]}]),
  n_frozen:NV('N','얼어 쓰러진 사람','창고 문 앞에 누군가 얼어서 쓰러져 있다.',[
    {b:'녹여 준다',s:'체력 -10%',fx:[['hpPct',-10]]},
    {b:'신고한다',s:'실링 +10000',fx:[['gold',S10]]}]),
  /* 남 · 아쉬부티 */
  n_school:NV('S','입학 권유','해설사가 교육 과정 안내서를 내민다. 수강료는 비싸다.',[
    {b:'등록한다',cost:S100,s:'실링 -100000',fx:[['gold',-S100]]},
    {b:'거절한다',s:'아무 일도 없다',fx:[]}]),
  n_appraiser:NV('S','감정사','유물을 보는 눈을 가졌다는 감정사가 물건을 보여 달라고 한다.',[
    {b:'장비를 맡긴다',s:'장비 1개를 원래 가격 100%로 판매',fx:[['sellFull']]},
    {b:'거절한다',s:'아무 일도 없다',fx:[]}]),
  n_carver:NV('S','파편을 깎는 사람','조각가가 유물 파편을 깎아 장식품을 만든다.',[
    {b:'지켜본다',s:'아무 일도 없다',fx:[]},
    {b:'조각을 산다',cost:S50,s:'실링 -50000, 아쉬부티 공방의 파편 장식 1장',fx:[['gold',-S50],['card','ornament',1]]}]),
  n_fake:NV('S','진품이라는 모작','상인은 이것이 진품이라고 우긴다.',[
    {b:'산다',chk:{s:'acc',d:'normal'},ok:{s:'무작위 희귀 카드 1장',fx:[['rareCard']]},ng:{s:'실링 -50000',fx:[['gold',-S50]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_empty:NV('S','관람객 없는 미술관','불은 켜져 있지만 아무도 없다.',[
    {b:'혼자 오래 본다',s:'다음 전투 시작 시 예술적 감각 +1',fx:[['next','art',1]]},
    {b:'나온다',s:'아무 일도 없다',fx:[]}]),
  n_lecture:NV('S','개념 강의','유물이 가진 개념에 대한 강의가 열린다. 앞자리는 비어 있다.',[
    {b:'끝까지 듣는다',s:'아무 일도 없다',fx:[]},
    {b:'졸다 나온다',s:'아무 일도 없다',fx:[]}]),
  n_wings:NV('S','박제의 날갯짓','박제된 나비가 예전에 어떻게 날갯짓했는지 계산해 그린 그림이 걸려 있다.',[
    {b:'수식을 읽는다',chk:{s:'acc',d:'normal'},ok:{s:'아무 일도 없다',fx:[]},ng:{s:'아무 일도 없다',fx:[]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_model:NV('S','졸업 작품의 모델','학생이 작품 모델이 되어 줄 사람을 찾는다.',[
    {b:'서 준다',s:'체력 -10%, 실링 +10000, 다음 전투 시작 시 예술적 감각 +1',fx:[['hpPct',-10],['gold',S10],['next','art',1]]},
    {b:'거절한다',s:'아무 일도 없다',fx:[]}]),
  /* 서 · 레미 */
  n_cargo:NV('W','배급 화물','레미 공방의 화물이 식품업체로 실려 간다.',[
    {b:'짐을 내려 준다',s:'레미 공방의 건빵 2장',fx:[['card','hardtack',2]]},
    {b:'한 상자 챙긴다',chk:{s:'acc',d:'normal'},ok:{s:'레미 공방의 건빵 4장',fx:[['card','hardtack',4]]},ng:{s:'실링 -50000',fx:[['gold',-S50]]}}]),
  n_tasting:NV('W','시식대','새 메뉴를 내놓은 시식대에 사람이 몰려 있다.',[
    {b:'먹어 본다',s:'체력 +10%, 다음 전투 시작 시 먹기 +3',fx:[['hpPct',10],['next','food',3]]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_waste:NV('W','폐기 더미','기한이 지난 음식이 쌓여 있다. 곧 아랫지형으로 내려보낸다.',[
    {b:'주워 먹는다',chk:{s:'def',d:'normal'},ok:{s:'체력 +20%',fx:[['hpPct',20]]},ng:{s:'체력 -10%',fx:[['hpPct',-10]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_queue:NV('W','납품 줄','식품업체 사람들이 물자를 받으려고 줄을 섰다.',[
    {b:'대신 줄을 선다',s:'실링 +10000',fx:[['gold',S10]]},
    {b:'새치기한다',chk:{s:'atk',d:'normal'},ok:{s:'실링 +50000',fx:[['gold',S50]]},ng:{s:'체력 -10%',fx:[['hpPct',-10]]}}]),
  n_dinner:NV('W','가장 비싼 한 끼','니다벨리르에서 가장 비싸다는 식당이다.',[
    {b:'사 먹는다',cost:S100,s:'실링 -100000, 최대 체력 +50',fx:[['gold',-S100],['maxHp',50]]},
    {b:'냄새만 맡는다',s:'아무 일도 없다',fx:[]}]),
  n_leftover:NV('W','남은 음식','식당 뒷문에서 남은 음식을 버린다. 빈곤 시민이 그걸 바라보고 있다.',[
    {b:'나눠 준다',s:'아무 일도 없다',fx:[]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_inspect:NV('W','검수실','검수원이 쌓인 식자재를 혼자 확인하고 있다.',[
    {b:'검수를 돕는다',chk:{s:'acc',d:'normal'},ok:{s:'레미 공방의 건빵 2장',fx:[['card','hardtack',2]]},ng:{s:'체력 -10%',fx:[['hpPct',-10]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_knife:NV('W','칼 가는 보조 요리사','주방 뒤편에서 보조 요리사가 칼을 간다.',[
    {b:'칼을 빌린다',s:'아무 일도 없다',fx:[]},
    {b:'숫돌을 산다',cost:S10,s:'실링 -10000, 이번 장 동안 공격 카드 피해 +2',fx:[['gold',-S10],['act','atkFlat',2]]}]),
  n_table:NV('W','배부른 사람들의 식탁','배불리 먹은 사람들이 웃고 있다. 빈자리는 없다.',[
    {b:'끼어 앉는다',s:'체력 +15%',fx:[['hpPct',15]]},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
  n_rat:NV('W','창고의 쥐','식자재 창고에 쥐가 들끓는다. 잡으면 돈을 준다고 한다.',[
    {b:'잡는다',chk:{s:'atk',d:'normal'},ok:{s:'실링 +50000',fx:[['gold',S50]]},ng:{s:'체력 -10%',fx:[['hpPct',-10]]}},
    {b:'지나친다',s:'아무 일도 없다',fx:[]}]),
});
/* '막을 통과하다'는 2장이 돔 위에 떨어진 채로 시작해 글이 맞지 않아 아직 넣지 않음 (문서에서 처리 미정) */

const curPlace=()=>S.run&&S.run.act===2?'nidavellir':'midgard';
const EV_KEEP=new Set(['막을 통과하다','스타인러의 장인','크리뷔스의 냉동 창고','아쉬부티 전시실','크리밀라 시연회','후긴과 무닌의 자명종','아랫지형으로 가는 승강기','비가 내린다']);
for(const k of Object.keys(GEV))if(!EV_KEEP.has(GEV[k].title))delete GEV[k];
/* 공방 사건 40개 — 문서 이벤트 · 공방 사건 */
Object.assign(GEV,{
  w0:NV("E","실기 시험","꼬마 드워프가 망치를 들고 실기 상대를 찾는다. 멋진 망치질을 보여 주면 호칭이 바뀐다고 한다.",[{"b": "상대가 되어 준다", "s": "이벤트 전투(정비공), 승리 시 스타인러 카드 1장, 친호도 +10", "fx": [["evFight", "mech", [["wsCardOf", "stein"], ["fav", "stein", 10]]]]}, {"b": "지나친다", "s": "아무 일도 없다", "fx": []}]),
  w1:NV("E","엘더의 평가","엘더가 말없이 망치를 내민다. 한 번 내려쳐 보라는 뜻이다.",[{"b": "내려친다", "chk": {"s": "atk", "d": "normal"}, "ok": {"s": "친호도 +20", "fx": [["fav", "stein", 20]]}, "ng": {"s": "체력 -10%", "fx": [["hpPct", -10]]}}, {"b": "정중히 사양한다", "s": "고지식하게 고개를 끄덕인다, 친호도 +5", "fx": [["fav", "stein", 5]]}]),
  w2:NV("E","새는 밸브","밸브가 새며 골목에 증기가 찬다.",[{"b": "맨손으로 잠근다", "chk": {"s": "def", "d": "normal"}, "ok": {"s": "친호도 +15", "fx": [["fav", "stein", 15]]}, "ng": {"s": "체력 -10%", "fx": [["hpPct", -10]]}}, {"b": "장인을 부른다", "s": "친호도 +5", "fx": [["fav", "stein", 5]]}]),
  w3:NV("E","망치 소리","골목에 망치 소리가 일정하게 울린다.",[{"b": "박자에 맞춰 돕는다", "s": "체력 -5%, 친호도 +10", "fx": [["hpPct", -5], ["fav", "stein", 10]]}, {"b": "앉아서 듣는다", "s": "체력 +5%", "fx": [["hpPct", 5]]}]),
  w4:NV("E","견습의 실패작","꼬마 드워프가 실패한 부품을 등 뒤로 숨긴다.",[{"b": "함께 고친다", "chk": {"s": "atk", "d": "normal"}, "ok": {"s": "친호도 +15", "fx": [["fav", "stein", 15]]}, "ng": {"s": "실링 -10000 (10단화)", "fx": [["goldRaw", -10000]]}}, {"b": "모른 척한다", "s": "아무 일도 없다", "fx": []}]),
  w5:NV("E","마스터의 호칭","두 장인이 호칭 하나를 두고 다툰다.",[{"b": "실력으로 정하자고 한다", "s": "이벤트 전투(정비공), 승리 시 스타인러 카드 1장, 친호도 +15", "fx": [["evFight", "mech", [["wsCardOf", "stein"], ["fav", "stein", 15]]]]}, {"b": "자리를 피한다", "s": "아무 일도 없다", "fx": []}]),
  w6:NV("E","수동 승강기","손으로 돌리는 승강기가 멈춰 있다.",[{"b": "크랭크를 돌린다", "s": "체력 -5%, 친호도 +10", "fx": [["hpPct", -5], ["fav", "stein", 10]]}, {"b": "계단으로 간다", "s": "아무 일도 없다", "fx": []}]),
  w7:NV("E","증기 목욕탕","일을 마친 장인들이 증기 속에 말없이 앉아 있다.",[{"b": "함께 앉는다", "s": "체력 +15%, 다음 전투 시작 시 자신에게 증기 5", "fx": [["hpPct", 15], ["next", "steam", 5]]}, {"b": "물을 나른다", "s": "친호도 +10", "fx": [["fav", "stein", 10]]}]),
  w8:NV("E","낡은 도면","바닥에서 드워프의 손글씨가 남은 도면을 주웠다.",[{"b": "장인에게 돌려준다", "s": "친호도 +15", "fx": [["fav", "stein", 15]]}, {"b": "판다", "s": "실링 +50000 (50단화)", "fx": [["gold", 50000]]}]),
  w9:NV("E","마이티의 식탁","마이티가 말없이 옆자리를 가리킨다.",[{"b": "예의를 지키고 앉는다", "s": "친호도 +10", "fx": [["fav", "stein", 10]]}, {"b": "망치질을 묻는다", "s": "수동 피스톤 1장", "fx": [["cardN", "수동 피스톤"]]}]),
  w10:NV("N","교대 시간","고참이 냉각기 앞을 막아선다. 말은 없지만 비키라는 뜻은 분명하다.",[{"b": "말없이 물러선다", "s": "친호도 +10", "fx": [["fav", "kriv", 10]]}, {"b": "지나가겠다고 한다", "s": "이벤트 전투(운반부), 승리 시 크리뷔스 카드 1장", "fx": [["evFight", "porter", [["wsCardOf", "kriv"]]]]}]),
  w11:NV("N","한 번의 교대 근무","얼어 가는 작업자가 후임을 찾고 있다. 다음 사람이 올 때까지만 자리를 맡아 달라고 한다.",[{"b": "대신 선다", "s": "최대 체력 -5%, 크리뷔스 카드 1장, 친호도 +20", "fx": [["maxPct", -5], ["wsCardOf", "kriv"], ["fav", "kriv", 20]]}, {"b": "따뜻한 것을 건넨다", "s": "실링 -10000 (10단화), 체력 +15%", "fx": [["goldRaw", -10000], ["hpPct", 15]], "cost": 10000}]),
  w12:NV("N","눈 치우기","공방 문이 밤새 내린 눈에 묻혔다.",[{"b": "삽을 든다", "s": "체력 -5%, 친호도 +10", "fx": [["hpPct", -5], ["fav", "kriv", 10]]}, {"b": "돌아간다", "s": "아무 일도 없다", "fx": []}]),
  w13:NV("N","전임자의 장갑","못에 낡은 장갑이 걸려 있다. 주인은 더 이상 오지 않는다.",[{"b": "낀다", "s": "따뜻한 한마디 1장, 친호도 +10", "fx": [["cardN", "따뜻한 한마디"], ["fav", "kriv", 10]]}, {"b": "그대로 둔다", "s": "친호도 +5", "fx": [["fav", "kriv", 5]]}]),
  w14:NV("N","연차 순서","고참이 신입을 몰아세운다.",[{"b": "신입을 감싼다", "s": "이벤트 전투(운반부), 승리 시 친호도 +15", "fx": [["evFight", "porter", [["fav", "kriv", 15]]]]}, {"b": "지켜본다", "s": "아무 일도 없다", "fx": []}]),
  w15:NV("N","냉각기 경보","배관 하나가 터지려 한다.",[{"b": "배관을 붙든다", "chk": {"s": "def", "d": "hard"}, "ok": {"s": "친호도 +20", "fx": [["fav", "kriv", 20]]}, "ng": {"s": "다음 전투 동안 불씨 -1", "fx": [["next", "cost", -1]]}}, {"b": "대피한다", "s": "아무 일도 없다", "fx": []}]),
  w16:NV("N","말없는 식사","맞은편 사람이 말없이 국그릇을 밀어 준다.",[{"b": "먹는다", "s": "체력 +15%, 친호도 +5", "fx": [["hpPct", 15], ["fav", "kriv", 5]]}, {"b": "도로 밀어 준다", "s": "아무 일도 없다", "fx": []}]),
  w17:NV("N","화가 난 고참","창고 규칙을 어겼다. 고참은 말 대신 다가온다.",[{"b": "사과한다", "s": "친호도 +10", "fx": [["fav", "kriv", 10]]}, {"b": "맞선다", "s": "이벤트 전투(운반부), 승리 시 실링 +50000 (50단화)", "fx": [["evFight", "porter", [["gold", 50000]]]]}]),
  w18:NV("N","넘겨받은 일","쓰러진 작업자의 일이 아직 절반 남아 있다.",[{"b": "이어받는다", "s": "최대 체력 -5%, 친호도 +15", "fx": [["maxPct", -5], ["fav", "kriv", 15]]}, {"b": "잠시 멈춰 선다", "s": "친호도 +5", "fx": [["fav", "kriv", 5]]}]),
  w19:NV("N","협업 납품","다른 공방으로 갈 냉매제가 일손이 없어 쌓여 있다.",[{"b": "나른다", "chk": {"s": "atk", "d": "normal"}, "ok": {"s": "실링 +50000 (50단화), 친호도 +10", "fx": [["gold", 50000], ["fav", "kriv", 10]]}, "ng": {"s": "체력 -15%", "fx": [["hpPct", -15]]}}, {"b": "거절한다", "s": "아무 일도 없다", "fx": []}]),
  w20:NV("S","납치","정중한 질문을 거절하자 눈앞이 어두워졌다. 눈을 뜨니 작품 앞이고, 전시가가 설명을 시작한다.",[{"b": "끝까지 듣는다", "s": "체력 -10%, 아쉬부티 카드 1장, 친호도 +10", "fx": [["hpPct", -10], ["wsCardOf", "ash"], ["fav", "ash", 10]]}, {"b": "빠져나간다", "s": "이벤트 전투(곡해파 전시가), 승리 시 실링 +50000 (50단화)", "fx": [["evFight", "interp", [["gold", 50000]]]]}]),
  w22:NV("S","아카데미 입구","확인되지 않은 신원은 들어갈 수 없다고 한다.",[{"b": "증명한다", "chk": {"s": "acc", "d": "hard"}, "ok": {"s": "아카데미 교재, 친호도 +15", "fx": [["keep", "acadbook"], ["fav", "ash", 15]]}, "ng": {"s": "실링 -10000 (10단화)", "fx": [["goldRaw", -10000]]}}, {"b": "돌아간다", "s": "아무 일도 없다", "fx": []}]),
  w23:NV("S","걸린 실","손에 든 물건에 가느다란 실이 걸렸다. 실은 어딘가로 이어져 있다.",[{"b": "실을 따라간다", "s": "실 한 가닥 1장, 친호도 +15", "fx": [["cardN", "실 한 가닥"], ["fav", "ash", 15]]}, {"b": "끊고 간다", "s": "아무 일도 없다", "fx": []}]),
  w24:NV("S","특색 있는 패션","곡해파 사람이 옷 한 벌을 들이민다.",[{"b": "입어 본다", "s": "특색 있는 의상 1장, 친호도 +10", "fx": [["cardN", "특색 있는 의상"], ["fav", "ash", 10]]}, {"b": "거절한다", "s": "이벤트 전투(곡해파 전시가), 승리 시 실링 +50000 (50단화)", "fx": [["evFight", "interp", [["gold", 50000]]]]}]),
  w25:NV("S","피할 수 없는 해설","해설사와 눈이 마주쳤다.",[{"b": "듣는다", "s": "다음 전투 첫 턴 드로우 -1, 친호도 +10", "fx": [["next", "draw0", -1], ["fav", "ash", 10]]}, {"b": "달아난다", "chk": {"s": "acc", "d": "normal"}, "ok": {"s": "아무 일도 없다", "fx": []}, "ng": {"s": "체력 -10%", "fx": [["hpPct", -10]]}}]),
  w26:NV("S","자수 세기","검은 옷의 금색 자수가 길수록 높은 사람이라고 한다.",[{"b": "가장 긴 자수에게 인사한다", "s": "친호도 +10", "fx": [["fav", "ash", 10]]}, {"b": "가장 짧은 자수에게 말을 건다", "s": "실링 +10000 (10단화)", "fx": [["gold", 10000]]}]),
  w27:NV("S","틀린 고증","전시품 설명에 틀린 부분이 보인다.",[{"b": "지적한다", "s": "이벤트 전투(보존파 고증가), 승리 시 친호도 +15", "fx": [["evFight", "keeper", [["fav", "ash", 15]]]]}, {"b": "입을 다문다", "s": "아무 일도 없다", "fx": []}]),
  w28:NV("S","실로 된 세상","방직파가 세상 모든 것이 실로 이루어져 있다며 실을 판다.",[{"b": "산다", "s": "실링 -10000 (10단화), 치유의 실 1장, 친호도 +15", "fx": [["goldRaw", -10000], ["cardN", "치유의 실"], ["fav", "ash", 15]], "cost": 10000}, {"b": "지나친다", "s": "아무 일도 없다", "fx": []}]),
  w29:NV("S","괴짜의 첫 작품","학생이 알 수 없는 무언가를 내밀며 평을 기다린다.",[{"b": "칭찬한다", "s": "친호도 +10", "fx": [["fav", "ash", 10]]}, {"b": "솔직히 말한다", "s": "다음 전투 시작 시 예술적 감각 +1", "fx": [["next", "art", 1]]}]),
  w30:NV("W","퇴비 집하장","길을 잘못 들자 노동자들이 고개를 든다. 더 이상 역할을 못 하는 것들을 옮기던 손이 이쪽을 향한다.",[{"b": "일하러 왔다고 한다", "s": "다음 전투 시작 시 먹기 +5, 친호도 +10", "fx": [["next", "food", 5], ["fav", "remi", 10]]}, {"b": "나는 퇴비가 아니라고 한다", "s": "이벤트 전투(배식꾼), 승리 시 레미 카드 1장", "fx": [["evFight", "server", [["wsCardOf", "remi"]]]]}]),
  w31:NV("W","이곳의 식사","비타민 덩어리 한 알을 입에 넣자 입안에 고기 맛이 번진다.",[{"b": "삼킨다", "s": "체력 +20%, 친호도 +15", "fx": [["hpPct", 20], ["fav", "remi", 15]]}, {"b": "재료를 묻는다", "s": "아무도 대답하지 않는다, 레미 공방 주가 +10%", "fx": [["stock", "remi", 10]]}]),
  w32:NV("W","불량 식품 노점","영양분은 없고 맛만 있는 것을 몰래 판다.",[{"b": "사 먹는다", "s": "실링 -10000 (10단화), 불량 식품 1장", "fx": [["goldRaw", -10000], ["cardN", "불량 식품"]], "cost": 10000}, {"b": "공방에 알린다", "s": "친호도 +10", "fx": [["fav", "remi", 10]]}]),
  w33:NV("W","진흙의 맛","노동자가 진흙을 씹으며 맛있다고 한다.",[{"b": "함께 씹는다", "s": "체력 +10%, 친호도 +10", "fx": [["hpPct", 10], ["fav", "remi", 10]]}, {"b": "뱉는다", "s": "아무 일도 없다", "fx": []}]),
  w34:NV("W","야간 교대","일손이 모자란 작업장에 불이 꺼지지 않는다.",[{"b": "일손을 보탠다", "s": "체력 -10%, 친호도 +15", "fx": [["hpPct", -10], ["fav", "remi", 15]]}, {"b": "지나친다", "s": "아무 일도 없다", "fx": []}]),
  w35:NV("W","모양과 질감","퇴비를 빵 모양으로 찍어 내는 틀이 비어 있다.",[{"b": "찍어 본다", "chk": {"s": "acc", "d": "normal"}, "ok": {"s": "식감 찍어내기 1장, 친호도 +15", "fx": [["cardN", "식감 찍어내기"], ["fav", "remi", 15]]}, "ng": {"s": "실링 -10000 (10단화)", "fx": [["goldRaw", -10000]]}}, {"b": "구경만 한다", "s": "아무 일도 없다", "fx": []}]),
  w36:NV("W","멈춘 추출기","철에서 영양분을 뽑는 기계가 멈춰 있다.",[{"b": "고친다", "chk": {"s": "atk", "d": "normal"}, "ok": {"s": "친호도 +15", "fx": [["fav", "remi", 15]]}, "ng": {"s": "체력 -10%", "fx": [["hpPct", -10]]}}, {"b": "지나친다", "s": "아무 일도 없다", "fx": []}]),
  w37:NV("W","끝이 온 것들","더 이상 역할을 할 수 없게 된 무언가들이 실려 온다.",[{"b": "함께 나른다", "s": "친호도 +10", "fx": [["fav", "remi", 10]]}, {"b": "눈을 돌린다", "s": "아무 일도 없다", "fx": []}]),
  w38:NV("W","배식 줄 다툼","줄 앞쪽에서 주먹이 오간다.",[{"b": "말린다", "s": "이벤트 전투(배식꾼), 승리 시 친호도 +15", "fx": [["evFight", "server", [["fav", "remi", 15]]]]}, {"b": "줄을 지킨다", "s": "체력 +10%", "fx": [["hpPct", 10]]}]),
  w39:NV("W","책임자 없는 공방","책임자를 찾았지만 노동하는 사람뿐이다.",[{"b": "밀린 일을 정리한다", "s": "실링 +10000 (10단화), 친호도 +10", "fx": [["gold", 10000], ["fav", "remi", 10]]}, {"b": "돌아간다", "s": "아무 일도 없다", "fx": []}])
});
function pickEvent(reg){const r=S.run,all=Object.keys(GEV).filter(k=>GEV[k].place===curPlace()&&(!reg||!GEV[k].zone||GEV[k].zone==='C'||GEV[k].zone===reg));let left=all.filter(k=>!r.flags.events.includes(k));if(!left.length)left=all;return pick(left)}

function hpFloor(){return 1}
/* 이벤트 결과 적용 — 순서대로, 화면이 필요한 것(전투 등)은 끝나면 다음으로 */
function runFx(list,done,notes=[]){
  const r=S.run;if(!list.length){if(notes.length)toast('사건',notes.join(' · '));return done()}
  const[op,a,b]=list[0],next=()=>runFx(list.slice(1),done,notes);
  const deckFixed=()=>{if(!notes.includes('신화덱은 고정되어 있어 카드가 바뀌지 않는다'))notes.push('신화덱은 고정되어 있어 카드가 바뀌지 않는다')};
  switch(op){
    case'goldRaw':r.gold=Math.max(0,r.gold+a);return next();
    case'gold':{let v=a;if(v>0){if(eq('u_badge'))v=Math.round(v*1.5);v=Math.round(v*diffGm())}r.gold=Math.max(0,r.gold+v);return next()}
    case'card':for(let i=0;i<(b||1);i++)addToDeck(a);return next();
    case'hp':r.hp=Math.max(hpFloor(),Math.min(r.maxHp,r.hp+a));return next();
    case'hpPct':r.hp=Math.max(hpFloor(),Math.min(r.maxHp,r.hp+Math.round(r.maxHp*a/100)));return next();
    case'maxHp':r.maxHp=Math.max(1,r.maxHp+a);r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next();
    case'removeId':{const c=r.deck.find(x=>x.id===a);if(c){r.deck.splice(r.deck.indexOf(c),1);notes.push(`「${CARDS[a].name}」 제거`)}else notes.push(`덱에 ${CARDS[a].name}이(가) 없다`);return next()}
    case'gear':{if(!gearOf(a).length)return next();const k=pick(gearOf(a));notes.push(`장비 「${GEAR[k].n}」 (${GRADE[a]})`);return gainGear(k,next)}
    case'mimirCost':{if(r.mode==='human'){const k=1+a/100;r.base1=r.base1*k;r.maxHp=Math.max(1,Math.round(r.maxHp*k))}else r.maxHp=Math.max(1,r.maxHp+b);r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next()}
    case'traitSwap':{if(!r.traits||!r.traits.length){notes.push('바뀔 특성이 없다');return next()}const i=Math.floor(rnd()*r.traits.length),old=r.traits[i];
      const pool=Object.keys(PTRAIT).filter(k=>!PTRAIT[k].hide&&!r.traits.includes(k)&&!PT_CONFLICT.some(p=>p.includes(k)&&p.some(q=>q!==k&&r.traits.includes(q)&&q!==old)));
      if(pool.length){const nk=pick(pool);r.traits[i]=nk;if(old==='hpUp'||old==='hpDown'||nk==='hpUp'||nk==='hpDown'){const m0=hpMulOf(r.traits.map(k=>k===nk?old:k)),m1=hpMulOf(r.traits);r.base1=r.base1/m0*m1;r.maxHp=Math.max(1,Math.round(r.maxHp/m0*m1));r.hp=clamp(r.hp,1,r.maxHp)}
        notes.push(`특성 「${PTRAIT[old].n}」 → 「${PTRAIT[nk].n}」`)}return next()}
    case'next':r.next=r.next||{};r.next[a]=(r.next[a]||0)+b;return next();
    case'act':{const F=r.act===2?(r.flags.actF=r.flags.actF||{}):r.flags;F[a]=(F[a]||0)+b;return next()}
    case'rename':{return pickFromDeck('이름이 바뀔 카드를 고른다 (효과는 그대로)',c=>{const sc=openScreen('',{dim:true});
      sc.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="ptitle">아이의 이름</div><div class="psub">「${cardName(c.id,c)}」의 새 이름</div><input id="nmIn" maxlength="12" value="${pick(['이름 없는 것','정의된 것','창구의 이름','새로 불린 것'])}" style="font:inherit;font-size:22px;padding:10px;border-radius:8px;border:1px solid #ffffff40;background:#0d0e10;color:var(--bone)"><div class="choices"><button class="btn-main" id="nmOk">이 이름으로</button></div></div>`;
      $('#nmOk').onclick=()=>{const v=($('#nmIn').value||'').trim();if(v)c.nick=v;notes.push(`「${CARDS[c.id].name}」 → 「${c.nick||CARDS[c.id].name}」`);save();next()}},next)}
    case'patentFree':{return pickFromDeck('특허가 걸리지 않을 카드를 고른다 (이번 장 동안)',c=>{r.flags.patentFree=c.uid;notes.push(`「${CARDS[c.id].name}」 특허 면제`);save();next()},next)}
    case'wsCard':{const id=pick(Object.keys(CARD_PRICE2));addToDeck(id);notes.push(`「${CARDS[id].name}」`);return next()}
    case'wsGear':{const k=pick(Object.keys(GEAR).filter(x=>GEAR[x].ws2===a));notes.push(`장비 「${GEAR[k].n}」`);return gainGear(k,next)}
    case'rareCard':{const id=pick(S.run.act===2?Object.keys(CARD_PRICE2).filter(x=>CARDS[x].rar==='rare'):Object.keys(CARD_PRICE).filter(x=>CARDS[x]&&CARDS[x].rar==='rare'&&wpnOk(x)));addToDeck(id);notes.push(`「${CARDS[id].name}」`);return next()}
    case'loseArm':{ensureGear(r);const sl=r.gear.rh.map((k,i)=>k?i:-1).filter(i=>i>=0);if(!sl.length){notes.push('착용 중인 팔 장비가 없다');return next()}const i=pick(sl),old=takeOff(r,'rh',i);notes.push(`「${GEAR[old].n}」을(를) 건넸다`);return next()}
    case'sellFull':{ensureGear(r);const list=[...GSLOT_ORDER.flatMap(s=>r.gear[s].map((k,i)=>k?{k,s,i}:null).filter(Boolean)),...r.bag.map((k,j)=>({k,j}))];if(!list.length){notes.push('맡길 장비가 없다');return next()}
      const sc=openScreen('',{dim:true});sc.innerHTML=`<div class="panel" style="width:min(980px,100%)"><div class="ptitle">감정사</div><div class="psub">장비 1개를 원래 가격 100%로 판다</div><div class="eqgrid">${list.map((x,n)=>gearCardHTML(x.k,`<div class="eqact"><button class="plate-btn" data-sl="${n}">판다 · ${money(GEAR[x.k].p)}</button></div>`)).join('')}</div><button class="btn-ghost" id="slNo">그만둔다</button></div>`;
      sc.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{const x=list[+b.dataset.sl];if(x.s)takeOff(r,x.s,x.i);else r.bag.splice(r.bag.indexOf(x.k),1);r.gold+=GEAR[x.k].p;notes.push(`「${GEAR[x.k].n}」 +${money(GEAR[x.k].p)}`);save();next()});$('#slNo').onclick=next;return}
    case'fav':favAdd(a,b,notes);return next();
    case'wsCardOf':{const id=pick(WS2[a].cards.filter(x=>CARD_PRICE2[x]));addToDeck(id);notes.push(`「${CARDS[id].name}」 — 카드 보관함으로`);return next()}
    case'keep':{const r=S.run;r.keep=r.keep||[];if(!r.keep.includes(a))r.keep.push(a);notes.push(`「${(KEEP_ITEM[a]||{n:a}).n}」 획득`);return next()}
    case'cardN':{const id=Object.keys(CARDS).find(x=>CARDS[x].name===a);if(id){addToDeck(id);notes.push(`「${a}」 — 카드 보관함으로`)}return next()}
    case'maxPct':{r.maxHp=Math.max(1,r.maxHp+Math.round(r.maxHp*a/100));r.hp=clamp(r.hp,hpFloor(),r.maxHp);return next()}
    case'stock':{const st=ensureStock(r);st.p[a]=Math.round(st.p[a]*(1+b/100));notes.push('주가가 올랐다');return next()}
    case'evFight':{const E=makeEnemy(a);r.at={kind:'combat',enemy:E,evb:b||[]};save();if(notes.length)toast('사건',notes.join(' · '));return transition(resumeAt)}
    case'fight':{const E=makeEnemy(a);if(b&&b.noFlee)E.noFlee=true;r.at={kind:'combat',enemy:E};save();if(notes.length)toast('사건',notes.join(' · '));return transition(resumeAt)}
  }
  next();
}
function showEventKey(k){setTimeout(()=>sitTry('1-2'),600);
  const r=S.run;if(!GEV[k]){k=pickEvent();if(!k)return showMap();r.at={kind:'event',ev:k};save()}
  S.screen='event';renderTop();viewFor('map');const ev=GEV[k];ev._rr=0;setTimeout(()=>palEv('event'),350);
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel evpanel" style="width:min(800px,100%)"><div><div class="psub">사건 · ${PLACE[ev.place]}${ev.zone?` · ${ev.zone==='C'?'공통':zoneName(ev.zone)}`:''}</div><div class="ptitle">${ev.title}</div></div>
    <div class="ptext">${ev.text}</div><div class="choices">${ev.choices.map((c,i)=>{const L=c.chk&&luck(c.chk),poor=c.cost&&r.gold<c.cost;
      return`<button class="choice" data-i="${i}" ${poor?'disabled':''}><b>${c.b}</b>${c.chk?`<i class="chk${L.auto?' auto':L.pct<35?' low':''}">${chkLabel(c.chk,L)}</i><span>성공: ${c.ok.s}<br>실패: ${c.ng.s}${poor?' — 실링이 모자라다':''}</span>`:`<span>${c.s}${poor?' — 실링이 모자라다':''}</span>`}</button>`}).join('')}</div></div>`;
  sc.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const c=ev.choices[+b.dataset.i];r.flags.events.push(k);jmAct();
    if(!c.chk)return runFx(c.fx,showMap);rollLuck(ev,c)});
}
/* 운 주사위를 굴리는 화면 */
function rollLuck(ev,c){
  const L=luck(c.chk),roll=L.auto?null:ri(L.M,36),ok=L.auto||roll>=L.need,res=ok?c.ok:c.ng;
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%);align-items:center;text-align:center"><div><div class="psub">${ev.title} · ${c.b}</div><div class="ptitle">운 주사위</div></div>
    <div class="dwrap" id="dw">${d36SVG(L.auto?'—':L.M,'rolling')}</div>
    <div class="lines" style="min-width:min(420px,100%)"><div><span>최소값 M</span><b>${L.M}</b></div><div><span>목표값 T</span><b>${L.auto?`${L.need} (M 이하 · 무조건 통과)`:`${L.need} 이상`}</b></div></div>
    <div class="dres" id="dres" hidden></div><button class="btn-main" id="dGo" hidden>계속</button></div>`;
  const fin=()=>{const dw=$('#dw');if(!dw)return;dw.innerHTML=d36SVG(L.auto?'✓':roll,ok?'ok':'ng');sfx(ok?'block':'hurt',.6);
    const dr=$('#dres');dr.hidden=false;dr.className='dres '+(ok?'ok':'ng');dr.innerHTML=`<b>${L.auto?'판정 없이 통과':ok?'성공':'실패'}</b><span>${res.s}</span>`;
    const go=$('#dGo');go.hidden=false;go.onclick=()=>runFx(res.fx,ev.back||showMap);go.focus({preventScroll:true});
    if(!ok&&eq('u_cert')&&!ev._rr){ev._rr=1;const b2=document.createElement('button');b2.className='btn-ghost';b2.textContent='교육 수료증 — 다시 굴린다';b2.onclick=()=>rollLuck(ev,c);go.after(b2)}};
  if(L.auto||REDUCED)return fin();
  let n=0;const tick=()=>{const dw=$('#dw');if(!dw)return;if(n++>=16)return fin();dw.innerHTML=d36SVG(ri(L.M,36),'rolling');sfx('miss',.3);setTimeout(tick,40+n*6)};tick();
}
/* 신화 빌드로 바뀔 때 (V30.14.5) — 공격레벨·방어레벨·최대 체력은 그 신의 기준 수치와 지금 주인공의 수치(장비 제외) 중 높은 쪽. 신화를 얻고 약해지지 않게 */
/* 사건으로 죽었을 때 — 기본 게임 오버 화면 */
function eventDeath(text){
  const r=S.run;deathSave();S.screen='over';renderTop();
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center"><div class="psub">세계수 등반</div><div class="ptitle">쓰러졌다</div><div class="ptext">${text}</div>
    <div class="lines" style="min-width:min(420px,100%)"><div><span>도달한 막</span><b>${r.floor} / ${ROWS}</b></div><div><span>처치</span><b>${r.kills}</b></div><div><span>레벨</span><b>${r.lvl}</b></div></div>
    ${deathBtns()}</div>`;
  deathBind();
}
function eventPanel(title,sub,text,choices){
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="width:min(760px,100%)"><div><div class="psub">${sub}</div><div class="ptitle">${title}</div></div>
    <div class="ptext">${text}</div><div class="choices">${choices.map((c,i)=>`<button class="choice" data-i="${i}"><b>${c.b}</b><span>${c.s}</span></button>`).join('')}</div></div>`;
  sc.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{jmAct();choices[+b.dataset.i].f()});
}
function pickFromDeck(title,onPick,onBack,list){
  const r=S.run,sc=openScreen('',{dim:true});
  const cards=[...(list||r.deck)].sort(deckSort);
  sc.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div class="ptitle">${title}</div><button class="btn-ghost" id="pkBack">돌아가기</button></div>
    <div class="cardgrid">${cards.length?cards.map(c=>`<div class="cardpick">${staticCard(c.id,false,c)}<button class="plate-btn" data-uid="${c.uid}">고르기</button></div>`).join(''):'<div class="hint">고를 수 있는 카드가 없습니다</div>'}</div></div>`;
  bindStatic(sc);
  sc.querySelectorAll('[data-uid]').forEach(b=>b.onclick=()=>onPick(r.deck.find(c=>c.uid===+b.dataset.uid)));
  $('#pkBack').onclick=onBack;
}
const RAR_ORDER={ult:-2,mastery:-1,start:1,common:2,adv:3,rare:4,hero:5,legend:6};
/* V2.43.98.33 카드 정렬: 공격 → 방어 → 지원, 범용 → 검·창 → 창 → 둔기 → 노르드교 → 공방 → 숙련도·궁극기, 등급, 코스트, 이름 */
const TYPE_ORDER={atk:0,def:1,skill:2,power:2};
const famOf=id=>{const d=CARDS[id],w=(typeof CARD_WPN!=='undefined'&&CARD_WPN[id])||[];if(d.rar==='mastery'||d.rar==='ult')return 7;if(d.ws2)return 6;if(d.nord)return 5;if(d.hammer)return 4;if(d.spear||(w.length===1&&w[0]==='창'))return 3;if(d.sword||w.includes('검'))return 2;return 1};
const cardName0=id=>typeof CARDS[id].name==='string'?CARDS[id].name:id;
const deckSort=(a,b)=>{const A=CARDS[a.id],B=CARDS[b.id];return((TYPE_ORDER[A.type]??3)-(TYPE_ORDER[B.type]??3))||(famOf(a.id)-famOf(b.id))||((RAR_ORDER[A.rar]??9)-(RAR_ORDER[B.rar]??9))||((A.cost||0)-(B.cost||0))||cardName0(a.id).localeCompare(cardName0(b.id),'ko')};

