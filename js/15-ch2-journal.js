"use strict";
/* ================= 자명종의 강제 · 기입관의 고정 · 노트 (V2.29.48.12) =================
   자명종(시간): 니다벨리르에 온 뒤 10시간마다 강제가 하나 걸림. 굳지 않은 강제는 다음 10시간에 사라지고 새 강제가 생김.
     중앙정부 문이 열린 뒤에는 사라지지 않고 10시간마다 하나씩 겹쳐 쌓임.
   기입관(행동): 행동 3회(이동 · 사건 · 상점 · 시간 보내기 · 선택지)마다 걸려 있는 강제 하나를 굳힘. 굳힐 강제가 없으면 버려짐.
   노트: 상점에 들어갈 때마다 관으로 내려와 갱신. 글만 있으면 강제, 도장이 찍혀 있으면 고정.
   중앙정부 문: 판마다 10~20막 사이에서 정해진 막 수를 지나고, 20시간을 넘겨야 열림. */
const JM_KIND=['noGo','mustGo','noBuy','noStock','gearLock','cardLock','noRefresh'];
const JM_MUST=new Set(['mustGo','gearLock','cardLock']);
const ORD_N=['첫째','둘째','셋째','넷째','다섯째','여섯째'];
function jmOn(){const r=S.run;return!!(r&&r.act===2&&r.m2&&r.m2.v===3)}
function jmS(){const r=S.run;if(!r.jm)r.jm={acts:0,list:[],need:ri(10,20),open:false,note:[],noteNew:false,seq:0};return r.jm}
const jmList=()=>jmOn()?jmS().list:[];
const jmHas=k=>jmList().some(x=>x.k===k);
function jmBlockedNode(id,extra){const n=m2Node(id);if(!n||n.kind==='center')return false;const L=extra?[...jmList(),extra]:jmList();
  return L.some(x=>x.k==='noGo'&&(x.node===id||(x.reg&&x.reg===n.reg)))}
/* 지금 자리에서 중앙정부(그리고 아직 안 간 내 공방)까지 갈 길이 남는지 */
function jmSafe(extra){const M=S.run.m2,seen=new Set([M.cur]),q=[M.cur];
  while(q.length){const a=q.pop();for(const b of M.nodes[a].adj){if(seen.has(b))continue;if(b!==0&&jmBlockedNode(b,extra))continue;seen.add(b);if(b!==0)q.push(b)}}
  if(!seen.has(0))return false;if(M.wsNeed!=null&&!M.wsDone&&!seen.has(M.wsNeed))return false;
  /* 고립 방지 (V2.29.50.14): 지금 선 자리에서 중앙정부가 아닌 막으로 나갈 길이 하나는 남아야 함 */
  if(!M.nodes[M.cur].adj.some(b=>b!==0&&!jmBlockedNode(b,extra)))return false;return true}
function jmDoor(){if(!jmOn())return;const r=S.run,J=jmS(),st=ensureStock(r);if(!J.open&&st.h>20){J.open=true;if(J.ticket)J.noteNew=true;toast('중앙정부','문이 열렸다');try{sfx('block',.5)}catch(e){}}}
function jmMoveDeny(from,id){if(!jmOn())return null;const M=S.run.m2,J=jmS();
  /* 고립 방지: 갈 수 있는 막이 하나도 없으면 강제는 이 걸음에 적용되지 않음 */
  {const cOpen=J.open&&!(M.wsNeed!=null&&!M.wsDone);if(!M.nodes[from].adj.some(j=>M.nodes[j].kind==='center'?cOpen:!jmBlockedNode(j)))return null}
  if(jmBlockedNode(id))return'이쪽으로 가실 수 없습니다';
  if(jmHas('mustGo')){const goal=(M.wsNeed!=null&&!M.wsDone)?M.wsNeed:0,D=m2Dist(goal);
    const ok=j=>!jmBlockedNode(j)&&!(M.nodes[j].kind==='center'&&(!J.open||(M.wsNeed!=null&&!M.wsDone)));
    const closer=M.nodes[from].adj.filter(j=>D[j]<D[from]&&ok(j));if(closer.length&&!closer.includes(id))return'이쪽으로 가셔야 합니다'}
  return null}
function jmNew(){const r=S.run,M=r.m2,J=jmS(),cur=M.nodes[M.cur],dup=(k,f)=>J.list.some(x=>x.k===k&&f(x));
  for(const k of shuffle(JM_KIND.slice())){
    if(k==='noGo'){
      if(rnd()<.4){const regs=shuffle('NESW'.split('')).filter(g=>g!==cur.reg&&!(M.wsNeed!=null&&!M.wsDone&&g===r.dir)&&!dup('noGo',x=>x.reg===g));
        for(const g of regs){const it={k,reg:g};if(jmSafe(it))return it}}
      const near=shuffle(cur.adj.slice()),far=shuffle(M.nodes.filter(n=>n.kind==='room'&&!cur.adj.includes(n.id)).map(n=>n.id));
      for(const id of[...near,...far]){const n=M.nodes[id];if(n.kind!=='room'||n.gate||id===M.cur||id===M.wsNeed||jmBlockedNode(id))continue;const it={k,node:id};if(jmSafe(it))return it}
      continue}
    if(k==='mustGo'){if(jmHas('mustGo'))continue;return{k}}
    if(k==='noBuy'){const c=shuffle([0,1,2,3,4].flatMap(i=>[{t:'card',i}])).find(o=>!dup('noBuy',x=>x.t===o.t&&x.i===o.i));if(c)return{k,...c};continue}
    if(k==='noStock'){const c=shuffle(Object.keys(STOCKS)).find(s=>!dup('noStock',x=>x.ws===s));if(c)return{k,ws:c};continue}
    if(k==='gearLock'){ensureGear(r);const c=shuffle(GSLOT_ORDER.slice()).find(s=>r.gear[s]&&r.gear[s][0]&&GEAR[r.gear[s][0]]&&!dup('gearLock',x=>x.s===s));if(c)return{k,s:c,g:r.gear[c][0]};continue}
    if(k==='cardLock'){const c=shuffle(r.deck.slice()).find(c=>!dup('cardLock',x=>x.uid===c.uid||x.cid===c.id));if(c)return{k,uid:c.uid,cid:c.id};continue}
    if(k==='noRefresh'){const c=shuffle([0,1,2,3,4]).find(i=>!dup('noRefresh',x=>x.i===i));if(c!=null)return{k,i:c};continue}
  }return null}
/* 자명종 — 10시간마다 */
function jmBell(){if(!jmOn()||S.run.m2.inside)return;const J=jmS();if(!J.open)J.list=J.list.filter(x=>x.fixed);
  const it=jmNew();if(it){it.id=++J.seq;it.fixed=false;J.list.push(it)}
  toast('자명종','어디선가 자명종이 울린다');try{sfx('block',.4)}catch(e){}}
function jmHour(){if(!jmOn())return;const st=ensureStock(S.run);if(st.h>0&&st.h%10===0)jmBell();jmDoor()}
/* 기입관 — 행동 3회마다 */
function jmAct(){if(!jmOn()||S.run.m2.inside)return;const J=jmS();J.acts=(J.acts||0)+1;if(J.acts<3)return;J.acts=0;
  const c=J.list.filter(x=>!x.fixed);if(c.length)pick(c).fixed=true}
const jmGearLocked=s=>jmList().some(x=>x.k==='gearLock'&&x.s===s);
const jmCardLocked=uid=>jmList().some(x=>x.k==='cardLock'&&x.uid===uid);
/* 겹친 카드는 한 장만 고정 — 같은 카드 중 고정되지 않은 장을 대신 내줌 */
function jmDeckPick(c){const r=S.run;if(!c||!jmCardLocked(c.uid))return c;const q=x=>x.id===c.id&&(x.mods||[]).join(',')===(c.mods||[]).join(',');return r.deck.find(x=>q(x)&&!jmCardLocked(x.uid))||null}
const jmNoBuy=(t,i)=>jmList().some(x=>x.k==='noBuy'&&x.t===t&&x.i===i);
const jmNoStock=ws=>jmList().some(x=>x.k==='noStock'&&x.ws===ws);
const jmKeepSlots=()=>jmList().filter(x=>x.k==='noRefresh').map(x=>x.i);
function jmLine(x){
  if(x.k==='noGo')return x.reg?`${zoneName(x.reg)} 구역에 들어가는 것`:`지도에 표시된 막에 들어가는 것`;
  if(x.k==='mustGo')return'가야 할 곳에 가까워지는 쪽으로만 걷는 것';
  if(x.k==='noBuy')return`상점 ${x.t==='card'?'카드':'장비'} 진열대 ${ORD_N[x.i]} 칸의 물건을 사는 것`;
  if(x.k==='noStock')return`${WS2[x.ws].n} 주식을 사고파는 것`;
  if(x.k==='gearLock')return`${GSLOT[x.s].n}의 「${GEAR[x.g]?GEAR[x.g].n:'장비'}」을(를) 그대로 끼고 있는 것`;
  if(x.k==='cardLock')return`「${CARDS[x.cid]?CARDS[x.cid].name:'카드'}」 한 장을 덱에 넣어 두는 것`;
  if(x.k==='noRefresh')return`상점 카드 진열대 ${ORD_N[x.i]} 칸을 새것으로 바꾸는 것`;return''}
/* 상점에 들어갈 때 — 주식 시세가 내려오는 관으로 노트가 내려옴 */
/* ================= 기입관이 잘못 보낸 메모 (V2.31.52.14) =================
   자명종이 뱉은 이방인의 기록 파편을 기입관이 받아 적고 분류하다 만 메모. 정식 기록만 내려보내야 하는데 실수로 섞여 내려옴.
   노트가 갱신될 때마다 8% · 문이 열릴 때까지 한 번도 안 왔으면 다음 갱신에 반드시 · 회수 없음.
   받은 시점의 경과 시간만큼만 분석이 적혀 있음(V2.31.53.14) · 같은 상태로는 다시 오지 않고 더 진행된 상태로 갱신됨 · 50시간이 지나면 확정 메모가 반드시 옴.
   파편 문장은 전부 사용자가 보낸 글에서 끊은 것. 종류: N 인명 · V 서술 · O 대상 · T 시점/수량 · C 이음말 · Q 인용 */
const MEMO_F={
g1a:['이전의 세계수는','O'],g1b:['거인들만이 살던 곳','O'],g2a:['서리가 흩날리는 곳에서 살았기에','V'],g2b:['서리거인이라 불리었다','V'],g3:['욕심과 소유욕이 강했다','V'],
g4a:['각자 자기만의 동굴','O'],g4b:['소중하게 여기는 것을 보관했다','V'],g5a:['유폐해 놓았던 괴수들이','O'],g5b:['잡아 죽이기 시작했다','V'],g6a:['뭉쳐 저항하고','V'],g6b:['토벌했다','V'],
g7a:['이미르','N'],g7b:['가장 앞에서 괴수들을 처리하던','V'],g7c:['거인들의 영웅','O'],g8a:['세계수는 괴수들로 인해 불타올랐고','V'],g8b:['잿더미로 변했다','V'],
g9a:['재 속에서','C'],g9b:['새로운 세계수를 찾아 들어 올렸고','V'],g9c:['그의 몸과 세계수의 재로','O'],g10a:['그 이름이 워그드라실','O'],g10b:['가장 꼭대기에서','C'],g10c:['신들이 하나둘 나타나기 시작했다','V'],
g11a:['새롭게 나타난 신들에 의해','C'],g11b:['단칸방처럼 놔두어진','V'],g11c:['요툰헤임에 갇혔다','V'],g12a:['결정을 존중했다','V'],g12b:['동시에 분노했다','V'],g12c:['배신자로 여기기까지 했다','V'],
g13a:['사라졌고','V'],g13b:['남은 것은 애병 레바테인뿐','O'],g14a:['온몸이 불로 뒤덮여','V'],g14b:['수많은 서리거인을 몰살한','V'],g14c:['거대 괴수의 척추를 단조해 만든 검','O'],
g15a:['잠들어 있는','V'],g15b:['깨울 방법을 찾는다','V'],g16a:['주인에게만 반응했다','V'],g16b:['신성한 하얀 불을 훔친다','V'],
g17a:['오딘이 세계수에서 떼어낸 사생아','O'],g17b:['로키','N'],g17c:['요툰헤임으로 향했고','V'],g17d:['끝끝내 그에게 검을 쥐여 준다','V'],g18a:['검을 잡고 들어 올리자','V'],g18b:['맥동이 들려온다','V'],
g19:['이미르와 같은 그것을 느꼈기 때문','V'],g20a:['거인 중 하나가','O'],g20b:['하얀 불을 던져 버린다','V'],g21a:['순식간에 타들어 가며','V'],g21b:['손과 손잡이가 달라붙어 하나가','V'],
g22:['깨어나길 기다렸다','V'],g23a:['맥동만 들리고','V'],g23b:['타 버린 시체','O'],g23c:['아무런 움직임조차','C'],g24a:['깨어날 레바테인을 놔두고','V'],g24b:['먼저 신들과의 전쟁을 시작한다','V'],
g25a:['서리거인들을 몰살했던 불의 괴수','O'],g25b:['레바테인을 통해 다시 나타났다','V'],g26a:['레바테인으로 만들어진 자','O'],g26b:['수르트라고 불렸다','V'],g27a:['실험체이자','O'],g27b:['적이며','O'],g27c:['동시에 그들의 왕','O'],
p1a:['다섯 살이 되던 해','T'],p1b:['부모는 돌아오지 않았다','V'],p2a:['스무 명이 넘어가는','T'],p2b:['위탁 가정에 맡겨졌다','V'],p3a:['똑같은 이유로','C'],p3b:['부모를 기다리는 아이들','O'],
p4:['계속해서 똑같은 꿈','O'],p5a:['꿈에서','C'],p5b:['하늘이 되었다','V'],p6a:['푸르디푸른','C'],p6b:['전에 겪어 본 적 없는','C'],p6c:['더없이 자유로운 감각','O'],
p7a:['일어나는 순간 없어졌고','V'],p7b:['그 감각을 느끼기 위해 달렸다','V'],p8a:['다른 아이들이 부모님에 대해 물을 때','C'],p8b:['그는 이 세상에 대해 물어봤다','V'],
p9a:['붉은 이유는','O'],p9b:['세계수에 불이 붙었기 때문','V'],p9c:['찾는 건 꼭대기에 있을 수도 있다','Q'],p10a:['그때부터','C'],p10b:['목적이 세계수 꼭대기에 가는 것','O'],
p11a:['힘든 것들은 모두','O'],p11b:['하늘 위를 가리키며','V'],p12a:['그 말을 믿었고','V'],p12b:['꼭대기가 목표가 되었다','V'],p13:['그곳은 어떤 모습일까','Q'],
p14a:['황금빛 초원','O'],p14b:['푸른 하늘이 있을 거라고','Q'],p15a:['이곳이든 그곳이든 모두 불타 버려서','V'],p15b:['부모님도 푸른 하늘도','O'],p15c:['전부 타 없어졌을 거라고','Q'],
p16a:['그럼에도','C'],p16b:['계속해서 먼저 들으러 오는','V'],p17a:['부모가 불길에 휩싸이는 모습을','O'],p17b:['눈앞에서 지켜보았다','V'],
p18a:['타오르는 불길에 뛰어들어','V'],p18b:['구하려 한 흔적','O'],p18c:['몸과 마음에 깊이','C'],p19a:['끼워 주지 않자','V'],p19b:['외톨이가 되었다','V'],p19c:['눈에 띄게 말이 없어졌다','V'],
p20a:['이야기를 시작할 때면','C'],p20b:['항상 먼저 앉아 들었다','V'],p21a:['열다섯 살이 되던 해','T'],p21b:['길을 잘못 들어','V'],p21c:['완전히 다른 길로','C'],
p22a:['엄청나게 커다란 광장','O'],p22b:['완전히 교단 밖','O'],p23:['먼저 벗어나기로 했다','V'],p24a:['뤼펀스','N'],p24b:['표냐','N'],p24c:['드류뱌','N'],p24d:['꿈에 대한 그림을 주었다','V'],
p25a:['놀림받을까 주지 않은','V'],p25b:['어릴 적 그린 그림','O'],p26a:['마지막 인사 때','T'],p26b:['이름을 밝혔다','V'],p26c:['마리에','N'],p26d:['다음에 꼭 만나자고','Q']};
/* 엮는 메모 — 기입관이 파편을 맞게 이은 것. lv 1 작은 정답 · 2 이방인을 파악함 · 3 대상은 하나 · 4 확정. x: 오래된 일이 낀 것은 30시간쯤에는 잘못 읽음 */
const MEMO_W=[
{k:['p1a','p1b'],l:['같은 건. 붙임','이방인 유년기 항목으로 기입'],lv:1},
{k:['p2a','p2b'],l:['수량은 가정의 인원','붙임. 이방인 거처 항목'],lv:1},
{k:['p3a','p3b'],l:['아이들. 이방인도 그중 하나','붙임'],lv:1},
{k:['p5a','p5b'],l:['꿈속의 일. 오기 아님','분류: 꿈'],lv:1},
{k:['p21a','p21b','p21c'],l:['열다섯. 길. 붙임','다섯 살 건의 뒤'],lv:1},
{k:['p22a','p22b'],l:['장소 둘은 같은 곳','광장이 곧 교단 밖'],lv:1},
{k:['p24a','p24b','p24c'],l:['인명 셋. 한 줄로 수신된 것으로 봄','이방인과 친하게 지낸 자들'],lv:1},
{k:['p26c','p26b'],l:['인명. 마지막에 밝힌 이름','붙임'],lv:1},
{k:['p25a','p25b'],l:['그림 건. 붙임','품목: 그림'],lv:1},
{k:['p9a','p9b'],l:['이유와 답. 붙임','붉은 것은 불 때문'],lv:1},
{k:['g2a','g2b'],l:['호칭의 유래. 붙임','이방인 건과 무관해 보임 → 같은 접수. 보관'],x:['호칭의 유래?','서리: 계절 이름으로 봄. 겨울에 난 자들'],lv:1},
{k:['g13a','g13b'],l:['사라진 자와 남은 물건','품목: 레바테인'],x:['사라진 자가 남긴 것','레바테인: 유족의 이름?'],lv:1},
{k:['g26a','g26b'],l:['호칭. 붙임','인명: 수르트'],x:['만든 물건에 붙인 상표?','품목: 수르트'],lv:1},
{k:['g10a','g10b','g10c'],l:['지명: 워그드라실','꼭대기에 신들. 붙임'],x:['워그드라실: 건물 이름으로 봄','꼭대기 층에 입주자들'],lv:1},
{k:['g17b','g17a'],l:['로키 = 사생아. 붙임','인명 대장에 올림'],x:['로키와 사생아. 별개의 두 사람','붙이지 않음'],lv:1},
{k:['g7a','g7c'],l:['이미르 = 거인들의 영웅. 붙임','인명 대장에 올림'],x:['이미르: 영웅을 따르던 자?','붙임 → ~~붙임~~ 보류'],lv:1},
{k:['p5b','p7b','p10b'],l:['꿈 → 달림 → 목적. 순서 맞음','이방인 이동 사유: 꿈','사유란에 "꿈"이라고 적어도 되는가. 적음'],lv:2},
{k:['p1a','p21a'],l:['다섯, 열다섯. 사이 십 년','위탁 가정 건은 전부 이 사이에 둠'],lv:2},
{k:['p15c','p17b','p18a'],l:['타 없어졌을 거라 말한 아이 = 불길을 본 아이','같은 아이. 이방인 아님'],lv:2},
{k:['p16b','p20b','p26c'],l:['먼저 들으러 오는 아이 = 이름을 밝힌 아이','마리에'],lv:2},
{k:['p14a','p14b','p24d'],l:['그림의 내용: 초원과 하늘','이방인이 그림. 세 명에게 줌'],lv:2},
{k:['g9b','g9c','g10a'],l:['들어 올린 자의 몸과 재가 재료','만들어진 것: 워그드라실'],x:['재료 목록과 이름','워그드라실: 재로 빚은 그릇?'],lv:2},
{k:['g16a','g19','g18b'],l:['검은 주인에게만 반응','주인은 이미르','로키에게서 같은 것 → 맥동'],x:['검이 사람을 가림','주인: 로키로 봄','이미르: 로키의 다른 이름?'],lv:2},
{k:['p10b','g10b'],l:['"꼭대기" 두 건','같은 나무의 꼭대기'],x:['"꼭대기" 두 건','다른 나무로 봄. 나무가 둘?'],lv:2},
{k:['g7a','g13a','p1a'],l:['접수 번호가 전부 이방인 건으로 나옴','자명종은 틀리지 않음','대상은 하나'],lv:3},
{k:['g7c','p2b'],l:['영웅과 위탁 아동이 한 접수','~~나눔~~','나눌 수 없음. 나누지 않음'],lv:3},
{k:['g7a','p1a','g13a'],l:['~~대상은 둘~~','~~오기~~','이미르가 이방인.','기입함'],lv:4}];
const MEMO_KEYS=Object.keys(MEMO_F),MEMO_IDS=[...MEMO_KEYS.map(k=>'f:'+k),...MEMO_W.map((w,i)=>'w:'+i)],MEMO_FINAL='w:'+MEMO_W.findIndex(w=>w.lv===4);
/* 접수 번호 — 받은 순서도 시간 순서도 아닌, 자명종이 뱉은 대로의 번호 */
const MEMO_NO=(()=>{const r=mulberry(4127),a=MEMO_KEYS.map((k,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const o={};MEMO_KEYS.forEach((k,i)=>o[k]=String(31+a[i]*6+(i%5)).padStart(4,'0'));return o})();
/* 조각에서 기입관이 붙드는 낱말 */
const MEMO_KW={g1a:'세계수',g1b:'거인',g4a:'동굴',g5a:'괴수',g7c:'영웅',g9c:'재',g10a:'워그드라실',g13b:'레바테인',g14c:'검',g17a:'사생아',g20a:'거인',g23b:'시체',g25a:'괴수',g26a:'만들어진 자',g27a:'실험체',g27b:'적',g27c:'왕',
  p3b:'아이들',p4:'꿈',p6c:'감각',p9a:'붉은 것',p10b:'꼭대기',p11a:'힘든 것',p14a:'초원',p15b:'하늘',p17a:'불길',p18b:'흔적',p22a:'광장',p22b:'교단',p25b:'그림'};
/* 한 장씩 직접 쓴 조각 — [10시간, 20시간, 30시간, 40시간 이후] */
const MEMO_SPEC={
g5a:[['괴수? 신원미상-'],['괴수: 가축의 일종?','순서 미상'],['괴수: ~~가축~~ 가둬 두는 것','가둔 쪽 미수신','순서 미상'],['괴수: 가둬 두던 것이 풀려남','풀려난 뒤의 일은 다른 접수에 있음','순서: 앞쪽']],
g7a:[['이미르? 신원미상-'],['인명 추정','주민 대장에 없음'],['인명','이곳 사람 아님','~~이방인의 지인~~ 근거 없음'],['인명. 오래된 이름','같은 접수의 다른 조각에 다시 나옴','보류 → 보류 해제 못 함']],
g7c:[['영웅? 누구의-'],['호칭','거인: 키 큰 주민?'],['호칭','거인: ~~주민~~ 종족','누구를 가리키는지 미수신'],['호칭. 거인이라는 종족의 영웅','가리키는 자: 같은 접수 안에 있음','순서: 앞쪽']],
g13a:[['누가-'],['주어 미수신','사망? 실종?'],['주어 미수신','~~사망~~ 사라짐. 죽었다고는 안 함','뒤 조각 대기'],['사라진 자: 같은 접수 안의 인명','사망 기록 없음','사라진 뒤의 순서 미상']],
g9c:[['재? 무엇의-'],['재료 목록?','그: 누구'],['재료: 몸, 재','무엇을 만들었는지 미수신','그: ~~이방인~~ 아님'],['재료: 한 사람의 몸과 나무의 재','만든 것은 다른 접수에 있음','순서: 앞쪽']],
g10a:[['워그드라실? 신원미상-'],['이름','인명? 지명?'],['~~인명~~ 나무의 이름','이곳 나무와 같은 나무인지 미확인'],['지명: 워그드라실','이곳이 선 나무','"새로운"이라는 말이 붙어 옴. 이전 것이 있었나']],
g13b:[['레바테인? 신원미상-'],['품목','애병: 병의 일종?'],['품목: 무기','~~병~~ 애병 = 아끼는 무기','주인 미수신'],['품목: 무기 레바테인','주인은 사라진 자','지금 있는 곳 미상']],
g19:[['그것? 무엇-'],['비교','무엇이 같은지 미수신'],['두 사람에게서 같은 것이 느껴짐','느낀 쪽 미수신'],['느낀 쪽: 검','같은 것: 미수신. 적을 수 없음','보류']],
g22:[['누가-'],['주어 미수신','잠든 자?'],['기다린 쪽 여럿','깨어나는 쪽 하나','~~이방인의 부모~~ 아님'],['기다린 쪽: 거인들','깨어나는 쪽: 사람이 아님','순서: 앞쪽']],
g26b:[['수르트? 신원미상-'],['호칭','부른 쪽 미수신'],['인명: 수르트','~~주민~~ 아님','불린 자 미수신'],['인명: 수르트','부른 쪽: 거인들','이방인 건에 왜 섞였는지 미상. 보관']],
p1a:[['다섯 살. 누구-'],['시점','기준 연도 없음'],['시점: 이방인 다섯 살','이것만 순서 잡힘'],['시점: 이방인 다섯 살','유년기 항목 첫 줄','기입함']],
p1b:[['부모. 누구의-'],['실종?','신고 기록 없음'],['이방인의 부모','~~사망~~ 돌아오지 않음. 사유 미수신'],['이방인의 부모. 돌아오지 않음','다섯 살 건과 같은 해','가족 항목: 없음으로 기입']],
p2a:[['스무 명. 무엇의-'],['수량','무엇의?'],['수량: 사람','어디의 사람인지 미수신'],['수량: 위탁 가정의 인원','이방인 거처 항목에 덧붙임']],
p2b:[['맡겨짐. 누가-'],['거처 항목?','맡긴 쪽 미수신'],['이방인 거처 항목','맡긴 쪽: 교단으로 추정','다섯 살 건의 뒤'],['이방인 거처 항목으로 기입','맡긴 쪽: 교단','다섯 살과 열다섯 살 사이']],
p5b:[['하늘? 되었다-'],['분류: 직업?','하늘지기 같은 것인가'],['분류: ~~직업~~ → ~~사망?~~ → 미분류','사람이 하늘이 될 수는 없음. 오기로 처리할 것','~~오기로 처리~~ 자명종은 틀리지 않음'],['분류: 꿈','꿈속의 일로 기입','~~그런데 왜 꿈이 기록으로 나오는가~~']],
p10b:[['목적? 누구의-'],['이동 사유?','꼭대기: 어디'],['이방인 이동 목적','~~관광~~ 미분류'],['이방인 이동 목적: 세계수 꼭대기','이곳은 꼭대기가 아님. 경유지','기입함']],
p18b:[['흔적? 무엇의-'],['상처?','누구의'],['화상 흔적으로 추정','이방인의 것? 대조할 수 없음'],['화상 흔적','~~이방인~~ 다른 아이의 것','이방인 신체 항목에 적지 않음']],
p21a:[['열다섯 살. 누구-'],['시점','다섯 살 건과 같은 사람?'],['시점: 이방인 열다섯 살','다섯 살 건의 뒤'],['시점: 이방인 열다섯 살','위탁 가정을 나온 해','기입함']],
p23:[['누가-'],['주어 미수신','도주?'],['이방인','~~도주~~ 스스로 나옴','어디서: 미수신'],['이방인. 스스로 나옴','어디서: 아이들이 있는 곳','열다섯 살 건의 뒤. 기입함']],
p26c:[['마리에? 신원미상-'],['인명 추정','주민 대장에 없음'],['인명','이곳 사람 아님. 이방인이 온 곳의 사람','~~가족~~ 아님'],['인명: 마리에','이방인의 이야기를 듣던 아이','지인 항목으로 기입']]};
const memoStage=h=>h<10?0:h<20?1:h<30?2:h<40?3:4;
/* 분석의 진도 — st 0 받아 적기만 · 1 한 줄 쓰다 맒 · 2 추측과 물음표 · 3 분류 시도 · 4 그 조각에서 갈 수 있는 끝. 오래된 일(신화 쪽)은 끝까지 가도 덜 맞음 */
function memoLines(id,st){
  if(st<=0)return[];
  if(id[0]==='w'){const w=MEMO_W[+id.slice(2)];if(w.lv>=3)return w.l;if(st<=2)return['나란히 놓음','결론 없음-'];return st===3&&w.x?w.x:w.l}
  const k=id.slice(2),[tx,ty]=MEMO_F[k],myth=k[0]==='g',no=+MEMO_NO[k],kw=MEMO_KW[k];
  if(MEMO_SPEC[k])return MEMO_SPEC[k][st-1];
  if(st===1)return[ty==='N'?`${tx}? 신원미상-`:ty==='O'?`${kw||'무엇'}? 신원미상-`:ty==='T'?'언제의 누구-':ty==='C'?'앞뒤 없음-':ty==='Q'?'누가 한 말-':'누가-'];
  if(st===2)return ty==='N'?['인명 추정','대조할 명부 없음']:ty==='O'?[`${kw||'대상'}: 품목? 장소?`,'순서 미상']:ty==='T'?['시점 또는 수량','무엇의?']:ty==='C'?['이음말만 수신','앞 조각 대기']:ty==='Q'?['인용','화자 미상']:['주어 미수신','순서 미상'];
  const r=mulberry(no*7+3),pk=a=>a[Math.floor(r()*a.length)],nb=String(Math.max(31,no-(1+Math.floor(r()*9)))).padStart(4,'0');
  const T={N:[['인명 추정','대조할 명부 없음','보류'],['인명','이곳 사람 아님','보류'],['인명 추정','~~주민 대장 대조~~ 없음','보류']],
    V:[['주어 미수신','앞 조각 대기 → ~~대기~~','정렬 불가'],['누가?','~~이방인~~ 근거 없음','미분류'],['서술만 수신','주어 칸 비움','순서 미상'],['주어 미수신',`${nb}과 붙여 봄. 안 붙음`,'보류']],
    O:[['대상','무엇의?',`${nb}과 붙여 봄. 안 붙음`],['품목? 장소?','~~품목~~ → ~~장소~~ → 미분류'],['명사만 수신','서술 대기','보류'],['대상','누구의?','순서 미상']],
    T:[['시점','기준 연도 없음','이것만 순서 잡힘. 나머지 순서 미상'],['수량 또는 시점','무엇의?','단위 미수신']],
    C:[['이음말만 수신','앞뒤 없음','~~폐기~~ 자명종은 틀리지 않음. 보관'],['조각의 조각','앞 조각 대기','순서 미상'],['꾸밈말만 수신','꾸밀 것 미수신','보류']],
    Q:[['인용','화자 미상','보류'],['누가 한 말?','~~이방인~~ → 미상','순서 미상']]};
  let L=pk(T[ty]||T.V).slice();const d=r(),k2=3+Math.floor(r()*17);
  if(st>=4){if(myth)L=ty==='N'?[`인명: ${tx}`,'이곳 사람 아님. 오래된 이름','보류']:[L[0],'이방인 건과 무관해 보임 → 같은 접수. 보관','순서: 앞쪽?'];
    else L=ty==='N'?[`인명: ${tx}`,'이방인과 친하게 지낸 자','지인 항목으로 기입']:ty==='Q'?['인용','화자: 이방인 또는 곁의 아이','이방인 건으로 기입함']:[L[0].replace('주어 미수신','주어: 이방인 또는 곁의 아이').replace('누가?','이방인 또는 곁의 아이'),'다섯 살과 열다섯 살 사이로 봄','이방인 건으로 기입함']}
  /* 업무가 밀려 엉킨 흔적 */
  if(d<.12)L.push(`퇴근 전까지 ${k2}건`);else if(d<.2)L.unshift(`접수 ~~${nb}~~ ${MEMO_NO[k]}`);else if(d<.26)L.push('같은 조각 두 번 분류함. 하나 지움');else if(d<.31)L.push('점심 뒤 다시 볼 것 → ~~다시 봄~~');
  return L}
const memoStrike=s=>s.replace(/~~(.+?)~~/g,'<s>$1</s>');
function memoHTML(id,st=4,cls=''){const w=id[0]==='w'?MEMO_W[+id.slice(2)]:null,ks=w?w.k:[id.slice(2)],r=mulberry((+MEMO_NO[ks[0]])*13+(w?7:1)+st*31),L=memoLines(id,st);
  return`<div class="memo${w?' weave':''}${cls}" style="--mr:${(r()*3-1.5).toFixed(2)}deg"><div class="memo-no">접수 ${ks.map(k=>MEMO_NO[k]).join(' · ')}</div>
    <div class="memo-q${L.length?'':' bare'}">${ks.map(k=>MEMO_F[k][0]).join(' <i>/</i> ')}</div>${L.length?`<ul>${L.map(l=>`<li>${memoStrike(l)}</li>`).join('')}</ul>`:''}</div>`}
/* 겹친 메모 — 갱신된 것이 위에 덮이고 이전 것은 밑에 깔림. 누르면 펼쳐짐 */
function memoStack(e,open,attr){const s=e.s.slice().sort((a,b)=>b-a),n=s.length;
  return`<div class="mstack${n>1?' many u'+Math.min(3,n-1):''}${open?' open':''}" ${n>1?`${attr}="${e.i}" role="button" tabindex="0" aria-label="겹친 메모 ${n}장 — 누르면 ${open?'접힘':'펼쳐짐'}"`:''}>${(open?s:[s[0]]).map((st,j)=>memoHTML(e.i,st,j?' old':'')).join('')}${n>1&&!open?`<span class="mstack-n">${n}</span>`:''}</div>`}
const memoNoOf=id=>+MEMO_NO[id[0]==='w'?MEMO_W[+id.slice(2)].k[0]:id.slice(2)];
function memoStore(){let a=[];try{const v=localStorage.getItem('ashMemo2');if(v)a=JSON.parse(v);else{const o=JSON.parse(localStorage.getItem('ashMemo')||'[]');if(Array.isArray(o))a=o.map(i=>({i,s:[4]}))}}catch(e){}
  return Array.isArray(a)?a.filter(x=>x&&MEMO_IDS.includes(x.i)&&Array.isArray(x.s)&&x.s.length):[]}
let MEMO_MEM=null;/* 저장소를 쓸 수 없는 곳에서는 켜 둔 동안만 기억 */
function memoSeen(){return MEMO_MEM||(MEMO_MEM=memoStore())}
function memoAdd(id,st){const a=memoSeen();let e=a.find(x=>x.i===id);if(!e){e={i:id,s:[]};a.push(e)}if(!e.s.includes(st))e.s.push(st);try{localStorage.setItem('ashMemo2',JSON.stringify(a))}catch(x){}}
/* 노트가 갱신될 때 호출 — 조용히 섞여 옴(알림 없음). 같은 상태로는 다시 오지 않고, 더 진행된 상태로는 다시 올 수 있음(갱신) */
function memoRoll(){if(!jmOn())return false;const J=jmS(),h=ensureStock(S.run).h,st=memoStage(h);J.memos=(J.memos||[]).map(x=>typeof x==='string'?{i:x,s:[4]}:x);
  const seen=memoSeen(),top=id=>{const e=seen.find(x=>x.i===id);return e?Math.max(...e.s):-1},give=(id,s)=>{memoAdd(id,s);let e=J.memos.find(x=>x.i===id);if(!e){e={i:id,s:[]};J.memos.push(e)}if(!e.s.includes(s))e.s.push(s);return true};
  if(h>=50&&top(MEMO_FINAL)<0)return give(MEMO_FINAL,4);/* 50시간: 확정 메모는 반드시 */
  const due=J.open&&!J.memos.length;if(!(rnd()<.08||due))return false;
  const pool=MEMO_IDS.filter(id=>{if(id===MEMO_FINAL)return false;if(id[0]==='w'){const lv=MEMO_W[+id.slice(2)].lv;if(lv>=3)return st>=4&&top(id)<0;if(st<2)return false}return top(id)<st});
  if(!pool.length)return false;const id=pick(pool);return give(id,id[0]==='w'&&MEMO_W[+id.slice(2)].lv>=3?4:st)}
/* 메모 보관함 — 받은 만큼만 쌓임. 전체 장수는 보이지 않음 */
function openVault(back){const m=$('#modal');m.hidden=false;const seen=memoSeen();S.vaultSort=S.vaultSort||'got';
  const list=S.vaultSort==='no'?seen.slice().sort((a,b)=>memoNoOf(a.i)-memoNoOf(b.i)):seen.slice();
  m.innerHTML=`<div class="panel vault" style="width:min(980px,100%)"><div class="maphead"><div><div class="psub">${seen.length?`${seen.length}장`:'&nbsp;'}</div><div class="ptitle">보관함</div></div>
    <div style="display:flex;gap:10px">${seen.length>1?`<button class="btn-ghost" id="vSort">${S.vaultSort==='no'?'접수 번호 순서':'받은 순서'}</button>`:''}<button class="btn-ghost" id="mClose">닫기</button></div></div>
    ${seen.length?`<div class="vault-grid">${list.map(e=>memoStack(e,S.vaultOpen===e.i,'data-vm')).join('')}</div>`:'<div class="vault-empty">아직 모은 것이 없다...</div>'}</div>`;
  $('#mClose').onclick=()=>{S.vaultOpen=null;closeModal();if(back)back()};const vs=$('#vSort');if(vs)vs.onclick=()=>{S.vaultSort=S.vaultSort==='no'?'got':'no';openVault(back)};
  m.querySelectorAll('[data-vm]').forEach(el=>{const f=()=>{const sc=m.querySelector('.panel').scrollTop;S.vaultOpen=S.vaultOpen===el.dataset.vm?null:el.dataset.vm;openVault(back);m.querySelector('.panel').scrollTop=sc};el.onclick=f;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}})}
function jmNoteSync(){if(!jmOn())return;const J=jmS(),a=JSON.stringify(J.note||[]),nw=J.list.map(x=>({...x}));J.note=nw;if(JSON.stringify(nw)!==a){J.noteNew=true;toast('노트','관에서 쪽지가 떨어졌다');renderTop()}
  if(memoRoll()){J.noteNew=true;renderTop()}}
const jmNoted=id=>{if(!jmOn())return 0;const n=m2Node(id);if(!n||n.kind==='center')return 0;let v=0;for(const x of jmS().note||[])if(x.k==='noGo'&&(x.node===id||(x.reg&&x.reg===n.reg)))v=Math.max(v,x.fixed?2:1);return v};
function openNote(){if(S.modalLock||S.busy)return;const r=S.run,J=jmS(),m=$('#modal');m.hidden=false;J.noteNew=false;
  const N=J.note||[],row=x=>`<li class="${x.fixed?'fx':''}"><span>${jmLine(x)}</span>${x.fixed?'<i class="jm-seal">기입</i>':''}</li>`;
  const must=N.filter(x=>JM_MUST.has(x.k)),not=N.filter(x=>!JM_MUST.has(x.k));
  m.innerHTML=`<div class="panel jm-note" style="width:min(680px,100%)"><div class="maphead"><div><div class="psub">상점에 들어갈 때마다 관으로 내려온다</div><div class="ptitle">노트</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    ${J.ticket?`<div class="jm-ticket"><div><b>이방인 접수</b><span>도착 20시간 이후</span></div>${J.open?'<i class="jm-seal">호출</i>':`<em>앞으로 ${Math.max(1,21-ensureStock(r).h)}시간</em>`}</div>`:''}
    <div class="jm-h">당신이 해야 하는 것</div><ul class="jm-l">${must.map(row).join('')||'<li class="none">—</li>'}</ul>
    <div class="jm-h">당신이 하면 안 되는 것</div><ul class="jm-l">${not.map(row).join('')||'<li class="none">—</li>'}</ul>
    ${(J.memos||[]).length?`<div class="memo-row">${J.memos.map(x=>typeof x==='string'?{i:x,s:[4]}:x).map(e=>memoStack(e,S.noteMemoOpen===e.i,'data-nm')).join('')}</div>`:''}</div>`;
  m.querySelectorAll('[data-nm]').forEach(el=>{el.onclick=()=>{S.noteMemoOpen=S.noteMemoOpen===el.dataset.nm?null:el.dataset.nm;openNote()}});
  $('#mClose').onclick=()=>{closeModal();renderTop()};save()}

/* ================= 기입관 보스전 (V2.29.48.12) =================
   한 턴에 같은 카드(이름 기준)를 2번째 쓰면 검게 변해 경고, 3번째 쓰면 그 사용은 효과도 피해도 없이 자물쇠로 묶임(2턴이 지나야 풀림).
   그 턴에 가장 많이 쓴 카드(같으면 마지막에 쓴 카드)는 다음 1턴 동안 약하게 잠김 — 굳지 않음.
   카드 3장을 쓸 때마다 도장: 자물쇠로 묶인 카드 중 전투 누적으로 가장 많이 쓴 카드(같으면 마지막에 쓴 카드)가 굳어 전투가 끝날 때까지 못 씀. 묶인 카드가 없으면 버려짐. */
function jcOn(){const C=S.C;return!!(C&&!C.over&&S.screen==='combat'&&C.foes&&liveFoes().some(f=>f.key==='clerk'))}
function jcS(){const C=S.C;return C.jc||(C.jc={use:{},tot:{},ord:{},seq:0,weak:{},lock:{},fix:{},n3:0})}
function jcDeny(c){if(!jcOn())return null;const J=jcS(),id=c.id,T=S.C.turn;
  if(J.fix[id])return'기입됨 — 이 전투에서는 쓸 수 없습니다';
  if(J.lock[id]>=T)return`자물쇠 — ${J.lock[id]-T+1}턴 뒤에 풀립니다`;
  if(J.weak[id]>=T)return'잠김 — 다음 턴에 풀립니다';return null}
function jcPlay(c){if(!jcOn())return false;const J=jcS(),id=c.id,T=S.C.turn;J.use[id]=(J.use[id]||0)+1;J.tot[id]=(J.tot[id]||0)+1;J.ord[id]=++J.seq;J.n3++;
  if(J.use[id]>=3){J.lock[id]=T+2;clog(`기입: 「${CARDS[id].name}」 — 한 턴에 3번째 사용, 효과 없음 · 자물쇠 (2턴)`,'e');fxAt('player','자물쇠','info');return true}
  if(J.use[id]===2)clog(`기입: 「${CARDS[id].name}」 — 한 턴에 2번째 사용, 한 번 더 쓰면 묶인다`,'e');return false}
function jcAfter(){if(!jcOn())return;const J=jcS(),T=S.C.turn;if(J.n3<3)return;J.n3=0;
  const ids=Object.keys(J.lock).filter(id=>J.lock[id]>=T&&!J.fix[id]);
  if(!ids.length){clog('기입: 도장을 찍을 카드가 없다','e');return}
  ids.sort((a,b)=>((J.tot[b]||0)-(J.tot[a]||0))||((J.ord[b]||0)-(J.ord[a]||0)));const id=ids[0];J.fix[id]=1;
  clog(`기입: 「${CARDS[id].name}」에 도장 — 이 전투가 끝날 때까지 쓸 수 없다`,'e');fxAt('enemy','기입','info');toast('기입',`「${CARDS[id].name}」`)}
function jcEndTurn(){const C=S.C;if(!C||!C.jc)return;const J=C.jc,ids=Object.keys(J.use).filter(id=>J.use[id]>0);
  if(ids.length&&jcOn()){ids.sort((a,b)=>(J.use[b]-J.use[a])||((J.ord[b]||0)-(J.ord[a]||0)));const id=ids[0];
    if(!(J.lock[id]>=C.turn)&&!J.fix[id]){J.weak[id]=C.turn+1;clog(`기입: 이번 턴에 가장 많이 쓴 「${CARDS[id].name}」 — 다음 턴 잠김`,'e')}}
  J.use={}}
function jcMark(c){if(!jcOn())return null;const J=jcS(),id=c.id,T=S.C.turn;
  if(J.fix[id])return{cls:'jc-lock',m:'<span class="mark jcfix">기입</span>'};
  if(J.lock[id]>=T)return{cls:'jc-lock',m:`<span class="mark jclock">자물쇠 ${J.lock[id]-T+1}</span>`};
  if(J.weak[id]>=T)return{cls:'jc-lock',m:'<span class="mark jclock">잠김</span>'};
  if((J.use[id]||0)>=2)return{cls:'jc-warn',m:'<span class="mark jcwarn">경고</span>'};return null}


/* ================= 우편함 (V3.0) — 통합본 19-4-2 =================
   막을 이동할 때마다 기송관으로 서신이 하나 내려옴. 종류: 제한 통보 · 금액 · 스팸 (동료 편지는 소유자 보류).
   읽기만 하는 서신 — 효과 없음. 최근 30통만 보관. */
const MAIL_MAX=30;
const MAIL_SPAM=[
 ['스타인러 공방','새 동력 장치 입고. 고장 나면 고치러 오십시오. 고치는 값은 따로 받습니다.'],
 ['크리뷔스 공방','냉각기 점검 기간입니다. 점검 기간에는 문을 닫습니다. 점검 기간은 늘 입니다.'],
 ['아쉬부티 공방','이번 달 작품 전시. 입장료 없음. 나갈 때 받습니다.'],
 ['레미 공방','굴뚝 청소 인부 모집. 경력 무관. 숨은 참을 수 있어야 함.'],
 ['크리밀라 공방','사시는 곳이 기록과 다르면 기록이 맞습니다.'],
 ['중앙정부','기송관에 이물질을 넣지 마십시오. 넣은 사람은 기록됩니다.'],
 ['중앙정부','이 서신은 발신 전용입니다. 답장은 관을 막습니다.'],
 ['(발신인 없음)','당첨을 축하드립니다. 수령은 중앙정부 문이 열린 뒤 가능합니다.']];
function mailS(){const r=S.run;return r.mail||(r.mail={l:[],nw:0,seq:0})}
function mailArrive(){if(!jmOn()||S.run.mode!=='human')return;const r=S.run,B=mailS(),J=jmS(),opt=[];
  if(J.list.length)opt.push(['lim',35]);opt.push(['amt',25],['spam',40]);
  let w=rnd()*opt.reduce((a,o)=>a+o[1],0),k='spam';for(const o of opt){if((w-=o[1])<0){k=o[0];break}}
  const h=Math.floor(t2Now()/60),m={no:++B.seq,h,k};
  if(k==='lim'){const x=pick(J.list);m.from='중앙정부';m.t=`다음을 알립니다. 「${jmLine(x)}」 — ${x.fixed?'기입되었습니다.':'아직 기입되지 않았습니다.'}`}
  else if(k==='amt'){const mul=t2PriceMul();m.from='중앙정부 회계';m.t=`이방인 소지금 ${money(r.gold)}. 현재 물가 ×${mul.toFixed(2)}.${jmS().open?' 문이 열린 뒤로 물가는 오르기만 합니다.':` 중앙정부 ${t2DoorLeft()}.`}`}
  else{const s=pick(MAIL_SPAM);m.from=s[0];m.t=s[1]}
  B.l.unshift(m);if(B.l.length>MAIL_MAX)B.l.length=MAIL_MAX;B.nw++}
function openMail(){if(S.modalLock||S.busy)return;const B=mailS(),m=$('#modal');m.hidden=false;const nw=B.nw;B.nw=0;
  const K={lim:'제한 통보',amt:'금액',spam:'스팸'};
  m.innerHTML=`<div class="panel jm-note" style="width:min(680px,100%)"><div class="maphead"><div><div class="psub">막을 옮길 때마다 기송관으로 내려온다</div><div class="ptitle">우편함</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <ul class="mail-l">${B.l.map((x,i)=>`<li class="${i<nw?'nw ':''}${x.k}"><div><b>${x.from}</b><em>${K[x.k]} · ${x.h}시간째 · ${String(x.no).padStart(3,'0')}</em></div><span>${x.t}</span></li>`).join('')||'<li class="none">아직 온 서신이 없다</li>'}</ul></div>`;
  $('#mClose').onclick=()=>{closeModal();renderTop()};save()}

/* ================= 시각적 정보 최소화 (V3.0) — 지도에서 상점·주택 기송관, 돔 윤곽, 바닥 선, 받침대를 숨김 ================= */
function applyMinVis(){stage.classList.toggle('minvis',!!SET.minVis)}
function askMinVis(next){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%);text-align:center;align-items:center"><div class="ptitle">시각적 정보 최소화</div><div class="ptext" style="text-align:center">니다벨리르 지도에는 기송관과 돔 윤곽이 함께 그려진다.<br>켜면 공방으로 가는 관만 남기고 나머지 선을 숨긴다. 설정 → 환경 설정에서 언제든 바꿀 수 있다.</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn-ghost" id="mvNo">그대로 보기</button><button class="btn-main" id="mvOk">최소화 켜기</button></div></div>`;
  const go=v=>{SET.minVis=v;saveSet();applyMinVis();closeModal();next()};$('#mvNo').onclick=()=>go(false);$('#mvOk').onclick=()=>go(true)}
