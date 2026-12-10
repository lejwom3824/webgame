"use strict";
/* ================= 2장 진행 — 낙하 · 방향 · 지도 ================= */
const DIR2={E:{n:'동',ws:'stein',v:[1,0]},S:{n:'남',ws:'ash',v:[0,1]},W:{n:'서',ws:'remi',v:[-1,0]},N:{n:'북',ws:'kriv',v:[0,-1]}};
const DIR_ORDER=['E','S','W','N'];
/* 방향을 고를 때 나오는 간략한 설명 (원전 설정의 공방 설명) */
const DIR_DESC_OLD={E:'스타인러 공방 — 증기 중심, 전부 수동, 장인과 드워프의 손길이 남은 곳',N:'크리뷔스 공방 — 냉매제 중심, 생산이 가장 힘들고 소모가 크며 대부분의 공방이 협업하는 곳',
  S:'아쉬부티 공방 — 유물 중심, 지금은 예술품과 교육을 내세우는 곳',W:'레미 공방 — 식품 중심, 모든 식품업체가 이곳을 통해 물자를 받는 곳'};
const D99_OK=100;/* 위로 올라간다·아래로 내려간다는 둘 다 무조건 실패 판정 (사용자 확정) */
/* 임시 (V2.28) — 설정에서 2장으로 건너뛰기 */
function skipToA2(){let r=S.run;if(r&&r.act===2&&r.m2){closeModal();return toast('2장','이미 2장이다')}
  closeModal();try{endTitleScene()}catch(e){}sayHide();if(S.C){S.C.over=true}S.C=null;try{hideCombatUI()}catch(e){}
  if(!r||!r.deck){S.run=newRun(rollHero('easy'));r=S.run}
  r.tut=false;r.tutStep=999;r.pal=null;r.flags.sOpen=1;r.flags.sNord=1;r.flags.riftDone=r.flags.riftDone||'left';r.flags.sRift=1;r.at=null;save();
  toast('2장','2장으로 건너뛴다');transition(a2Begin)}
function a2Begin(){const r=S.run;r.at={kind:'fall'};save();showFall()}
function showFall(){
  const r=S.run;S.screen='fall';renderTop();hideCombatUI();
  const sc=openScreen('',{full:true});sc.innerHTML=`<div class="fallcut" id="fallcut"><div class="fstreaks">${[...Array(36)].map(()=>`<i style="left:${ri(0,100)}%;animation-delay:${(rnd()*1.6).toFixed(2)}s;animation-duration:${(.5+rnd()*.7).toFixed(2)}s"></i>`).join('')}</div>
    <div class="fbody"><div class="psub">세계수 아래로</div><div class="ptitle">2장 · 니다벨리르</div></div></div>`;
  S.bg='black';
  const go=()=>{if(S.screen!=='fall')return;
    /* 지역 이동 로딩 — 레바테인 사건 1% */
    landDome()};
  setTimeout(go,REDUCED?200:2600);sc.onclick=()=>{sc.onclick=null;go()};
}
function landDome(){const r=S.run;
  if(!r.flags.landed){r.flags.landed=true;const l=Math.round(r.hp*.4);r.hp=Math.max(1,r.hp-l);r.flags.fallLoss=l}
  r.act=2;r.floor=0;r.next=null;r.flags.actF={};r.at={kind:'land'};save();showLand()}
function showLand(){const r=S.run;S.screen='event';renderTop();viewFor('map');
  eventPanel('철제 돔','2장 · 니다벨리르',`철제 돔의 허술한 부분에 떨어졌다. 현재 체력의 40%가 깎였다 (−${r.flags.fallLoss||0}).`,[
    {b:'미드가르드로 돌아가려 세계수를 타고 올라간다',s:`d99 판정 · 무조건 실패 — 낙하, 현재 체력의 20% 소모, 무작위 방향으로 튕겨 나감`,f:()=>d99('up')},
    {b:'이 돔 밑으로 내려갈 방법을 찾는다',s:`d99 판정 · 무조건 실패 — 접지름, 현재 체력의 5% 소모`,f:()=>d99('down')}])}
function d99(way){const r=S.run,roll=ri(1,99),ok=false;
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel evpanel" style="width:min(640px,100%);align-items:center;text-align:center"><div><div class="psub">${way==='up'?'위로 올라간다':'아래로 내려간다'}</div><div class="ptitle">d99</div></div>
    <div class="d99" id="d99">—</div><div class="lines" style="min-width:min(420px,100%)"><div><span>목표</span><b>무조건 실패</b></div></div>
    <div class="dres" id="dres" hidden></div><button class="btn-main" id="dGo" hidden>계속</button></div>`;
  const fin=()=>{const el=$('#d99');if(!el)return;el.textContent=roll;el.className='d99 '+(ok?'ok':'ng');sfx(ok?'block':'hurt',.6);
    let txt;if(ok)txt='성공';else if(way==='up'){const l=Math.round(r.hp*.2);r.hp=Math.max(1,r.hp-l);txt=`낙하 — 체력 -${l}. 눈앞이 깜깜해진 뒤 무작위 방향으로 튕겨 나갔다.`}else{const l=Math.max(1,Math.round(r.hp*.05));r.hp=Math.max(1,r.hp-l);txt=`접지름 — 체력 -${l}`}
    save();const dr=$('#dres');dr.hidden=false;dr.className='dres '+(ok?'ok':'ng');dr.innerHTML=`<b>${ok?'성공':'실패'}</b><span>${txt}</span>`;
    const g=$('#dGo');g.hidden=false;g.onclick=()=>{if(!ok&&way==='up')startDir(pick(DIR_ORDER));else showDirPick()}};
  if(REDUCED)return fin();let n=0;const tick=()=>{const el=$('#d99');if(!el)return;if(n++>=14)return fin();el.textContent=ri(1,99);setTimeout(tick,45+n*6)};tick();}
/* 어디 방향으로 내려갈까? — 검은 화면, 사분면 끝 지점의 반짝이는 선택지, 중앙은 막혀 있음 */
/* 방향 고르기 — 어느 쪽이 어느 공방인지는 내려가 봐야 앎 (전부 ???) */
function showDirPick(sel){const r=S.run;r.at={kind:'dir'};save();S.screen='event';renderTop();S.bg='black';
  const pos={N:[80,20],E:[80,80],S:[20,80],W:[20,20]};
  const sc=openScreen('',{full:true});
  sc.innerHTML=`<div class="dirpick"><div class="dtitle">어디 방향으로 내려갈까?</div>
    ${COMPASS.map(k=>`<button class="dspark${sel===k?' on':''}" data-d="${k}" style="left:${pos[k][0]}%;top:${pos[k][1]}%" aria-label="???"><i></i><b>???</b></button>`).join('')}
    <div class="dcenter">막혀 있는 곳</div>
    ${sel?`<div class="dinfo"><b>???</b><span>무엇이 있는지 알 수 없다. 내려가 봐야 안다.</span><div class="choices" style="flex-direction:row;justify-content:center"><button class="btn-main" id="dGo">이쪽으로 내려간다</button><button class="plate-btn" id="dNo">다시 고른다</button></div></div>`:''}</div>`;
  sc.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>showDirPick(b.dataset.d));
  if(sel){$('#dGo').onclick=()=>startDir(sel);$('#dNo').onclick=()=>showDirPick()}}
function startDir(cp){const r=S.run;if(SET.minVis==null&&r.mode==='human')return askMinVis(()=>startDir(cp));r.m2=genMap2(cp);r.dir=r.m2.pos[cp];r.hostile=false;r.contract=null;r.quiet=0;r.at=null;save();
  toast('2장 · 니다벨리르','어딘가의 구역에서 시작');if(r.mode==='human'&&!r.flags.sA2){r.flags.sA2=1;r.flags.a2New=1;r.at={kind:'shop2',node:r.m2.cur,intro:1};save();return showScene(sceneA2(r.dir),()=>transition(resumeAt),{sky:true})}transition(()=>showMap())}
/* ================= 2장 지도 (V2.45) — 도넛 고리 · 공방 건물 층 던전 · 중앙정부 · 심층 =================
   기준: 「콘텐츠 기획서」 2장 지도 · 「카드구상」 맵구상 · 소유자 결정 (2026-12-10)
   바깥 고리: 도넛을 4조각으로 나눔, 이웃 순서 레미 → 크리뷔스 → 스타인러 → 아쉬부티 고정, 판마다 고리 전체가 돎, 방위는 표시하지 않음
     처음에는 전부 ???, 그 구역 상점에 들어가면 이름이 보임 · 막은 상점 8 : 사건 7 (상점 막 25% 여관)
     적대 전에는 전투 없음, 한 번이라도 싸우면 모든 공방이 적대하고 모든 막이 전투 · 칸 종류는 바로 앞칸만 보임 (보유 장비로 넓어짐)
   공방 건물: 미드가르드식 막 비율의 층 던전, 모든 막을 밟을 수 있고 위아래로 오갈 수 있음, 입구층으로 내려와야 나감
     안에서 하는 전투는 적대로 치지 않고, 지면 체력 1로 건물 밖으로 쫓겨남 (「카드구상」 공방 내부 전투 규칙)
   중앙정부: 20시간이 넘으면 문이 열림, 문을 넘으면 바깥으로 돌아오지 못함
     문 안에 작은 니다벨리르 같은 구역이 또 펼쳐지고, 거기서 심층으로 들어감 → 심층은 미드가르드처럼 한 방향 → 전력 생산실 → 정예 러시 → 마지막 기입관
   node.reg는 공방을 가리키는 글자 (N 크리뷔스 · E 스타인러 · S 아쉬부티 · W 레미 · C 중앙) — 위치(방위)와는 별개 */
const RING_ORDER=['W','N','E','S'];/* 레미 → 크리뷔스 → 스타인러 → 아쉬부티 */
/* 구역 한가운데 각도 — 경계선이 위·오른쪽·아래·왼쪽에 오도록 구역은 대각선 방향 (소유자 스케치 2026-12-10) */
const COMPASS=['N','E','S','W'],CANG={N:-45,E:45,S:135,W:-135};
const M2R=500,M2D=430,M3_IN=175,M3_OUT=480,M3_PER=14;
const A2RULE={combat:false,elite:false};
const WS_LAB={N:'크리뷔스 공방',E:'스타인러 공방',S:'아쉬부티 공방',W:'레미 공방',C:'중앙정부'};
function segCross(a,b,c,d){const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));if(a===c||a===d||b===c||b===d)return false;return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
function segDist0(a,b){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy||1,t=clamp(-(a.x*dx+a.y*dy)/L,0,1);return Math.hypot(a.x+t*dx,a.y+t*dy)}
function ringRoll(){const k=ri(0,3),d=rnd()<.5?1:-1,pos={};COMPASS.forEach((c,i)=>{pos[c]=RING_ORDER[((k+d*i)%4+4)%4]});return pos}
/* 가까운 막끼리 겹치지 않게 길을 잇고, 모두 이어지게 한 뒤 일부를 지워 갈림길을 만듦 */
function m3Link(nodes,o){const adj=nodes.map(()=>new Set()),E=[],md=o.md,hub=o.hub;
  if(hub!=null)for(const n of nodes)if(n.gate){adj[hub].add(n.id);adj[n.id].add(hub);E.push([hub,n.id])}
  for(const[a,b]of o.pre||[]){adj[a].add(b);adj[b].add(a);E.push([a,b])}
  const okSeg=(A,B)=>!(o.hole&&segDist0(A,B)<o.hole),cap=n=>n.kind==='ws'?2:4;
  const cand=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(i===hub||j===hub)continue;const A=nodes[i],B=nodes[j],d=Math.hypot(A.x-B.x,A.y-B.y);if(d<=md*2.3&&okSeg(A,B))cand.push([d,i,j])}
  cand.sort((a,b)=>a[0]-b[0]);
  for(const[,i,j]of cand){if(adj[i].size>=cap(nodes[i])||adj[j].size>=cap(nodes[j]))continue;if(E.some(([a,b])=>segCross(nodes[i],nodes[j],nodes[a],nodes[b])))continue;adj[i].add(j);adj[j].add(i);E.push([i,j])}
  const root=hub!=null?hub:0,reach=()=>{const seen=new Set([root]),q=[root];while(q.length){for(const n of adj[q.pop()])if(!seen.has(n)){seen.add(n);q.push(n)}}return seen};
  for(let g=0;g<90;g++){const seen=reach();if(seen.size===nodes.length)break;let best=null;
    for(const a of seen)if(a!==hub)for(const n of nodes)if(!seen.has(n.id)&&n.id!==hub){const d=Math.hypot(nodes[a].x-n.x,nodes[a].y-n.y)+(okSeg(nodes[a],n)?0:1e5);if(!best||d<best[0])best=[d,a,n.id]}
    if(!best)break;adj[best[1]].add(best[2]);adj[best[2]].add(best[1]);E.push([best[1],best[2]])}
  for(let i=E.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[E[i],E[j]]=[E[j],E[i]]}
  for(const[a,b]of E){if(a===hub||b===hub||rnd()>.3||adj[a].size<3||adj[b].size<3)continue;adj[a].delete(b);adj[b].delete(a);if(reach().size!==nodes.length){adj[a].add(b);adj[b].add(a)}}
  nodes.forEach((n,i)=>{n.adj=[...adj[i]]})}
function genMap2(cp){cp=COMPASS.includes(cp)?cp:pick(COMPASS);const pos=ringRoll(),P=(a,rd)=>[Math.round(rd*Math.cos(a*Math.PI/180)),Math.round(rd*Math.sin(a*Math.PI/180))];
  const nodes=[{id:0,kind:'center',reg:'C',x:0,y:0}];
  /* 공방 건물은 구역 한가운데 축 위 중앙 원 바로 옆, 길목(문으로 통하는 칸)은 그 바로 옆 — 네 구역 모두 같은 자리라 대칭 */
  const pre=[];for(const c of COMPASS){const L=pos[c],a=CANG[c];let[x,y]=P(a-22,M3_IN+40);const g=nodes.length;nodes.push({id:g,kind:'room',reg:L,x,y,gate:c});[x,y]=P(a,M3_IN+42);nodes.push({id:g+1,kind:'ws',reg:L,x,y});pre.push([g,g+1])}
  const cnt={};for(const c of COMPASS)cnt[pos[c]]=0;let md=84,tries=0;
  while(Object.values(cnt).some(v=>v<M3_PER)){if(++tries%3000===0)md*=.93;
    const a=rnd()*360,rd=M3_IN+75+rnd()*(M3_OUT-M3_IN-100),c=COMPASS[Math.floor(((a+90)%360)/90)],L=pos[c];if(cnt[L]>=M3_PER)continue;
    if(Math.abs(((a-CANG[c]+540)%360)-180)>40)continue;const[x,y]=P(a,rd);if(nodes.some(n=>Math.hypot(n.x-x,n.y-y)<md))continue;
    nodes.push({id:nodes.length,kind:'room',reg:L,x,y});cnt[L]++}
  m3Link(nodes,{md,hub:0,hole:M3_IN-6,pre});
  for(const L of RING_ORDER){const bag=[];[4,4,4,3].forEach((c,v)=>{for(let i=0;i<c;i++)bag.push(v)});shuffle(bag);nodes.filter(n=>n.kind==='room'&&n.reg===L).forEach((n,i)=>n.v=bag[i%bag.length])}
  const L0=pos[cp];let st=null;for(const n of nodes){if(n.kind!=='room'||n.reg!==L0||n.gate||n.adj.includes(0))continue;const d=Math.hypot(n.x,n.y);if(!st||d<st[0])st=[d,n]}
  st=st?st[1]:nodes.find(n=>n.kind==='ws'&&n.reg===L0);st.vis=true;st.isStart=true;
  const M={v:3,pos,nodes,cur:st.id,start:st.id,walked:[],seen:{},known:{},layer:'ring',B:null,G:null,D:null,inside:null,wsNeed:null,wsDone:true,fixDone:true};m3Reveal(M,st.id);return M}
/* 예전 저장 (지도 v2) — 같은 구역에서 새 고리 지도로 다시 시작 */
function m3Migrate(r){const L=(r.dir&&WS_LAB[r.dir])?r.dir:'E';const tmp=genMap2('N');let cp='N';for(const c of COMPASS)if(tmp.pos[c]===L)cp=c;const M=genMap2(cp);r.dir=M.pos[cp];return M}
function m2AssignFix(M){M.fixDone=true}
/* 칸 공개 — 기본 바로 앞칸, 보유 장비로 2·3칸 (장비는 소유자가 정하면 붙임) */
function m3Range(){return 1+(eq('u_scope3')?2:eq('u_scope2')?1:0)}
function m3Reveal(M,id){M.seen=M.seen||{};let fr=[id];M.seen[id]=1;for(let d=0;d<m3Range();d++){const nx=[];for(const a of fr)for(const b of M.nodes[a].adj)if(!M.seen[b]){M.seen[b]=1;nx.push(b)}fr=nx}}
const m2Node=id=>S.run.m2.nodes[id];
const regWS=reg=>reg==='C'?'krim':DIR2[reg].ws;
const zoneKnown=L=>{const M=S.run&&S.run.m2;return L==='C'||!!(M&&M.known&&M.known[L])};
const zoneName=L=>zoneKnown(L)?WS_LAB[L]:'???';
/* 지금 층(바깥 고리 · 건물 · 중앙정부 · 심층)의 지도 */
function m3L(){const M=S.run.m2;return M.layer==='bldg'?M.B:M.layer==='gov'?M.G:M.layer==='deep'?M.D:M}
function m3NodeOf(at){const M=S.run.m2;if(!M||!at||at.node==null)return null;const L=at.layer==='bldg'?M.B:at.layer==='gov'?M.G:at.layer==='deep'?M.D:M;return L&&L.nodes[at.node]||null}
/* 막 종류 — 숫자를 그 지도의 '만약에' 규칙으로 읽음 */
function m2Type(n){const r=S.run;if(n.kind==='center')return'gate';if(n.kind==='ws')return'ws';if(n.isStart)return'begin';if(n.cleared)return'empty';
  if(r.hostile&&!isFriend(regWS(n.reg)))return'combat';
  let v=n.v;if(!A2RULE.combat&&v<=1)v=2;else if(!A2RULE.elite&&v>=2)v=1;return['combat','event','shop','elite'][v]}
function m3Type(n,L){const r=S.run,M=r.m2;L=L||m3L();if(L===M)return m2Type(n);
  if(['entry','dgate','power','rush'].includes(n.t))return n.t;if(n.cleared)return'empty';
  if(L===M.G&&r.hostile)return'combat';return n.t}
/* 지도에 그릴 모양 — 바깥 고리는 안 본 칸을 ??? 로 가림 */
function m3Shown(n,L){const M=S.run.m2;if(L===M&&n.kind==='room'&&!(M.seen&&M.seen[n.id])&&!n.cleared)return'unk';return m3Type(n,L)}
const M2N={begin:'시작 지점',shop:'상점',event:'사건',combat:'전투',elite:'정예',empty:'빈 칸',ws:'공방 건물',gate:'중앙정부 문',boss:'보스',unk:'???',rest:'휴식',entry:'입구',deep:'심부',dgate:'심층 입구',power:'전력 생산실',rush:'정예 러시'};
const M2IC={begin:'<path class="ic" d="M-5 9 V-9 L8 -5 L-5 -1"/>',shop:'<path class="ic" d="M-9 -1 L0 -9 L9 -1 M-6 -1 V8 H6 V-1"/>',event:'<text class="ic" x="0" y="7" text-anchor="middle">?</text>',
  combat:'<path class="ic" d="M-7 -7 L7 7 M7 -7 L-7 7"/>',elite:'<path class="ic" d="M0 -9 L8 -4 L8 5 L0 10 L-8 5 L-8 -4Z"/><circle class="ic" r="2.5"/>',
  empty:'<circle r="3" fill="#6b7178"/>',unk:'<circle class="ic" r="5" stroke-dasharray="2 3"/>',ws:'<path class="ic" d="M-10 -4 H10 L5 2 H-5Z M-3 2 V8 M3 2 V8 M-6 8 H6"/>',
  rest:'<path class="ic" d="M-9 6 H9 M-7 6 V-1 H7 V6 M-4 -1 V-5 H4 V-1"/>',entry:'<path class="ic" d="M-7 9 V-8 H7 V9 M2 1 H3"/>',deep:'<path class="ic" d="M-9 -6 L0 8 L9 -6Z M0 -1 V2"/>',
  dgate:'<path class="ic" d="M-8 9 V-3 A8 8 0 0 1 8 -3 V9 M-12 9 H12 M0 -1 V5"/>',power:'<path class="ic" d="M2 -10 L-6 1 H1 L-2 10 L6 -1 H-1Z"/>',
  rush:'<path class="ic" d="M-11 7 V-6 L-5 0 L0 -10 L5 0 L11 -6 V7Z"/>',boss:'<path class="ic" d="M-11 7 V-6 L-5 0 L0 -10 L5 0 L11 -6 V7Z"/>',gate:'<path class="ic" d="M-8 9 V-3 A8 8 0 0 1 8 -3 V9 M-12 9 H12"/>'};
/* ── 공방 건물 — 5층, 층마다 3칸 (꼭대기는 심부 하나), 칸 비율은 미드가르드 갈래 비율을 따름 ── */
const BLDG_FOE={N:['porter'],E:['mech'],S:['weaver','interp','keeper'],W:['server']};
function genBldg(L){const nodes=[];let shops=0;
  for(let f=1;f<=4;f++)for(let i=0;i<3;i++){let t;
    if(f===1)t=i===1?'entry':'combat';
    else{const w={combat:60,event:15};if(f>=3&&shops<2)w.shop=10;if(f>=4)w.rest=12;t=wpick(w);if(t==='shop')shops++}
    nodes.push({id:nodes.length,f,i,t,reg:L,x:(i-1)*190,y:330-(f-1)*160})}
  if(!nodes.some(n=>n.f===4&&n.t==='rest'))nodes[9+ri(0,2)].t='rest';
  if(L!=='W')nodes[6+ri(0,2)].t='elite';/* 레미 공방은 정예 없이 일반 전투만 */
  nodes.push({id:12,f:5,i:1,t:'deep',reg:L,x:0,y:330-640});
  for(const n of nodes){n.adj=nodes.filter(m=>m!==n&&((m.f===n.f&&Math.abs(m.i-n.i)===1)||(Math.abs(m.f-n.f)===1&&(m.i===n.i||n.f===5||m.f===5)))).map(m=>m.id)}
  return{reg:L,nodes,cur:1,entry:1,walked:[]}}
function bGroup(L){const n=ri(1,3);return[...Array(n)].map(()=>makeEnemy(pick(BLDG_FOE[L]||['appr'])))}
function bElite(L,deep){if(L==='S'&&deep)return[makeEnemy('connector')];const ks=ELITE_REG[L];if(!ks)return[makeEnemy('server'),makeEnemy('server'),makeEnemy('server')];return[makeEnemy(pick(ks))]}
/* ── 중앙정부 — 문 안의 작은 구역 (상점 · 사건), 맨 위에 심층 입구 ── */
function genGov(){const nodes=[{id:0,t:'entry',reg:'C',x:0,y:340}];let md=130,tries=0;
  while(nodes.length<9&&tries<40000){if(++tries%2000===0)md*=.93;const a=rnd()*Math.PI*2,rd=70+rnd()*250,x=Math.round(rd*Math.cos(a)),y=Math.round(rd*Math.sin(a));if(y>260||y<-250)continue;if(nodes.some(n=>Math.hypot(n.x-x,n.y-y)<md))continue;nodes.push({id:nodes.length,t:null,reg:'C',x,y})}
  nodes.push({id:nodes.length,t:'dgate',reg:'C',x:0,y:-350});
  const bag=shuffle(['shop','shop','shop','shop','event','event','event','event']);nodes.forEach(n=>{if(!n.t)n.t=bag.pop()||'event'});
  m3Link(nodes,{md});return{nodes,cur:0,walked:[]}}
/* ── 중앙정부 심층 — 미드가르드처럼 한 방향, 줄마다 갈래 3개 ── */
const DEEP_FOE=['demo','appr'];
function genDeep(){const rows=[['entry']];let shops=0;
  for(let k=1;k<=6;k++){if(k===3){rows.push(['elite']);continue}const ts=[];for(let i=0;i<3;i++){const w={combat:60,event:15};if(k>=2&&shops<2&&!ts.includes('shop'))w.shop=10;if(k>=4&&!ts.includes('rest'))w.rest=12;const t=wpick(w);if(t==='shop')shops++;ts.push(t)}
    if(k===6&&!ts.includes('rest'))ts[ri(0,2)]='rest';rows.push(ts)}
  rows.push(['power']);rows.push(['rush']);
  const nodes=[];rows.forEach((ts,k)=>ts.forEach((t,i)=>nodes.push({id:nodes.length,row:k,t,reg:'C',x:Math.round((i-(ts.length-1)/2)*200),y:Math.round(420-k*105)})));
  for(const n of nodes)n.adj=nodes.filter(m=>m.row===n.row+1).map(m=>m.id);
  return{nodes,cur:0,walked:[]}}
/* ── 공방 건물 = 공방 로고 (V2.45) — 공방마다 색과 문양이 다름, 이름을 모르는 동안은 빈 회색 배지
   스타인러 톱니+망치 · 크리뷔스 눈송이 · 아쉬부티 그림과 서명 · 레미 쏟은 것 위의 빵 · 중앙정부 문(빗장/열림) */
const WS_SEAL={E:{hi:'#dc8752'},N:{hi:'#7cbadd'},S:{hi:'#b394dc'},W:{hi:'#95c470'},C:{hi:'#dcb768'},X:{hi:'#6c7177'}};
const SEAL_SYM={
  /* 스타인러 — 톱니 여섯 자리 중 다섯은 톱니, 맨 위 하나는 망치가 대신함 (소유자 지시 2026-12-10) */
  E:'<g transform="translate(0 2.6)"><path d="'+(()=>{const P=(a,r)=>`${(r*Math.cos((a-90)*Math.PI/180)).toFixed(2)} ${(r*Math.sin((a-90)*Math.PI/180)).toFixed(2)}`;let d='';for(let i=0;i<6;i++){const t=i*60;if(i===0){d+=`M${P(t+16,7.4)}`;continue}d+=` A7.4 7.4 0 0 1 ${P(t-16,7.4)} L${P(t-11,10.4)} L${P(t+11,10.4)} L${P(t+16,7.4)}`}return d+` A7.4 7.4 0 0 1 ${P(-16,7.4)}`})()+'"/><circle r="3.4"/><rect x="-1.4" y="-13.6" width="2.8" height="14" rx=".5" class="fillcut"/><path d="M-7.4 -17.4 H5.6 Q7.6 -17.4 7.6 -15.4 V-13.2 Q7.6 -11.6 5.6 -11.6 H-7.4 L-8.8 -13 V-16 Z" class="fillcut"/><path d="M-4 -17.4 V-11.6 M4.6 -17.4 V-11.6" stroke-width="1"/></g>',
  /* 크리뷔스 — 눈송이 */
  N:[0,60,120].map(a=>`<path d="M0 -10 V10 M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" transform="rotate(${a})"/>`).join(''),
  /* 아쉬부티 — 몬드리안이 떠오르는 칸 나눈 그림 위로 휘갈긴 서명 (소유자 지시 2026-12-10) */
  S:'<g transform="translate(1 -3.4)"><rect x="-8.6" y="-7.6" width="16.4" height="13.2" stroke-width="1.5"/><path d="M-3.4 -7.6 V5.6 M-3.4 -1.6 H7.8 M3 -1.6 V5.6 M-8.6 1.8 H-3.4 M3 2.4 H7.8" stroke-width="1.5"/><rect x="-3.4" y="-7.6" width="11.2" height="6" class="fillhi" stroke="none" opacity=".85"/><rect x="-8.6" y="1.8" width="5.2" height="3.8" class="fillhi" stroke="none" opacity=".55"/><rect x="3" y="2.4" width="4.8" height="3.2" class="fillhi" stroke="none" opacity=".35"/></g><path class="cut" d="M-11.4 9.6 C-10 2.4 -6.4 1.6 -7.2 5.4 C-8 9.4 -4.4 9.6 -3.4 6 C-2.6 3.2 -.6 3.4 -1.2 6.2 C-1.8 9.2 1.6 9.4 2.6 6.2 C3.4 3.6 5 4 4.4 6.8 C3.8 9.6 7 9.2 8.4 6.6 C9.4 4.8 10.6 4.4 12 3.2 M-9 6.8 C-5 4.2 3 3.4 7.6 2.2" stroke-width="3.6"/><path d="M-11.4 9.6 C-10 2.4 -6.4 1.6 -7.2 5.4 C-8 9.4 -4.4 9.6 -3.4 6 C-2.6 3.2 -.6 3.4 -1.2 6.2 C-1.8 9.2 1.6 9.4 2.6 6.2 C3.4 3.6 5 4 4.4 6.8 C3.8 9.6 7 9.2 8.4 6.6 C9.4 4.8 10.6 4.4 12 3.2 M-9 6.8 C-5 4.2 3 3.4 7.6 2.2" stroke-width="1.3"/><path d="M-9.6 11.6 Q1 13.2 11.4 10" stroke-width="1"/>',
  /* 레미 — 사방으로 튄 얼룩 위에 비스듬히 놓인 빵 (소유자 스케치 2026-12-10) */
  W:'<path d="'+[...Array(19)].map((_,i)=>{const a=i*(360/19)+((i*53)%11)-5,r=i%2?6.4+((i*7)%3)*.6:11.6+((i*11)%5)*.9,P=(a,r)=>`${(r*Math.cos(a*Math.PI/180)+.8).toFixed(2)} ${(r*Math.sin(a*Math.PI/180)*.9).toFixed(2)}`;return`${i?'L':'M'}${P(a,r)}`}).join(' ')+' Z"/><circle cx="-6.8" cy="9.4" r=".8" class="dot"/><circle cx="4.6" cy="10.2" r=".6" class="dot"/><g transform="translate(-.6 .6) rotate(-20)"><path d="M-7.6 1.8 Q-8.4 -3.4 -2 -3.8 L5.6 -3.6 Q8.6 -2.6 7.4 1.6 Q6.4 3.8 -5 3.6 Q-7.2 3.4 -7.6 1.8Z" class="fillcut"/><path d="M-7.6 1.8 Q-6 -.6 -3.4 .4 Q-3.6 2.6 -5.6 3.4"/><path d="M-1.4 -3.2 Q.2 -1 -.6 1.4 M1.8 -3.4 Q3.4 -1.2 2.6 1.2 M4.8 -3 Q6.2 -1 5.6 1"/></g>',
  /* 중앙정부 문 — 닫힘: 빗장 · 열림: 문짝이 젖혀짐 */
  C0:'<path d="M-7 9 V-1 A7 7 0 0 1 7 -1 V9 M-10 9 H10 M0 -8 V9"/><path class="cut" d="M-9.5 2.5 H9.5" stroke-width="4.6"/><rect x="-9.5" y="1" width="19" height="3" rx=".6"/><path d="M-5 .4 V4.6 M5 .4 V4.6"/>',
  C1:'<path d="M-7 9 V-1 A7 7 0 0 1 7 -1 V9 M-10 9 H10"/><path d="M-7 9 L-11 6.4 V-3.2 L-7 -1" class="fillcut"/><path d="M7 9 L11 6.4 V-3.2 L7 -1" class="fillcut"/><path d="M-6 9 V0 A6 6 0 0 1 6 0 V9" stroke-dasharray="1.2 2.2"/>'};
/* 공방 로고 — 둥근 배지에 공방 색 테두리와 문양 하나, 그림자나 질감 없이 깔끔하게 (이름을 모르면 빈 회색 배지) */
const LOGO_BG='#15171a';
function m3Seal(key,R,stamped,symKey){const c=WS_SEAL[stamped?key:'X']||WS_SEAL.X,sym=SEAL_SYM[symKey||key]||'';
  return`<g class="logo" style="--wax:${LOGO_BG};--ink:${c.hi}"><circle r="${R}" fill="${LOGO_BG}" stroke="${c.hi}" stroke-width="2.4"/><circle r="${R-4.6}" fill="none" stroke="${c.hi}" stroke-width=".9" opacity=".45"/>
    ${stamped?`<g transform="scale(${(R/18.5).toFixed(2)})"><g class="seal-sym" stroke="${c.hi}">${sym}</g></g>`:''}</g>`}
function m3Shape(t,R,n){if(n&&n.kind==='ws')return`<circle class="halo2" r="${R}" fill="none"/>`+m3Seal(n.reg,R,zoneKnown(n.reg));if(n&&n.kind==='center')return m3Seal('C',R+4,true,jmS().open?'C1':'C0');return`<circle class="base" r="${R}"/>`}
const m3Ic=t=>M2IC[t]||'';
/* ── 고리 지도 입체 (V3.0) — 비스듬히 내려다본 시점, 칸은 높이가 다른 받침대, 공방·중앙정부는 로고 배지, 중앙에서 솟은 기송관 ── — 건물 그림은 쓰지 않고 로고 배지만 (소유자 지시 2026-12-10) */
const M3K=.58,M3_TRUNK=168,M3_DOME=430,M3_IN_DOME=150;
function m3Z(n){if(n.kind==='center')return 14;if(n.kind==='ws')return 4;const t=clamp((Math.hypot(n.x,n.y)-M3_IN)/(M3_OUT-M3_IN),0,1);return Math.round(8+30*t+((n.id*37)%9))}
function m3P(n){const M=S.run.m2;return m3L()===M?{x:n.x,y:Math.round(n.y*M3K-m3Z(n))}:{x:n.x,y:n.y}}
function m3SvgRing(mode){const r=S.run,M=r.m2,L=M,cur=L.nodes[L.cur],nb=new Set(cur.adj),walked=new Set(L.walked||[]),only=mode==='mini'?new Set([L.cur,...cur.adj]):null,P=m3P;let h='';
  const RY=M2R*M3K;h+=`<path class="slab" d="M${-M2R} 0 A${M2R} ${RY} 0 0 0 ${M2R} 0 V46 A${M2R} ${RY} 0 0 1 ${-M2R} 46Z"/><ellipse class="disc" rx="${M2R}" ry="${RY}"/><ellipse class="tier0" rx="${M3_IN-14}" ry="${(M3_IN-14)*M3K}"/>`;
  for(const c of COMPASS){const a=(CANG[c]+45)*Math.PI/180;h+=`<line class="ridge" x1="${(M3_IN-14)*Math.cos(a)}" y1="${(M3_IN-14)*Math.sin(a)*M3K}" x2="${M2R*Math.cos(a)}" y2="${M2R*Math.sin(a)*M3K}"/>`}
  const fogged=n=>n.kind==='room'&&!(M.seen&&M.seen[n.id]);
  /* 기송관 — 중앙에서 솟아 분수처럼 갈라짐: 공방은 굵게, 상점은 반투명, 나머지 일상은 아주 옅게 */
  let tb='';if(!only){const top=-M3_TRUNK;tb+=`<line class="tube trunk" x1="0" y1="-40" x2="0" y2="${top}"/>`;
    /* 돔 윤곽 (점선) — 스케치처럼 원판 양 끝에서 솟는 반원 */
    h=`<path class="dome" d="M${-M2R} 0 A${M2R} ${M3_DOME} 0 0 1 ${M2R} 0"/>`+h;
    /* 중앙정부는 작은 돔 안에 (소유자 스케치 2026-12-10) — 기송관 줄기가 작은 돔 꼭대기를 뚫고 솟음 */
    const ir=M3_IN-14;tb+=`<path class="idome" d="M${-ir} 0 A${ir} ${M3_IN_DOME} 0 0 1 ${ir} 0"/>`;
    /* 모든 칸에 관이 닿는다 — 중앙이 모든 걸 안다 (안개 낀 칸도 옅게) */
    for(const n of L.nodes){if(n.kind==='center')continue;const sh=fogged(n)?'unk':m3Shown(n,L),cls=n.kind==='ws'?'tube ws':sh==='shop'?'tube shop':'tube life';
      const p=P(n),ey=p.y-(n.kind==='ws'?40:6),c1=n.x*.12,c2=n.x*.92,cy=top-10-(n.kind==='ws'?6:0);tb+=`<path class="${cls}" d="M0 ${top} C${c1.toFixed(0)} ${cy} ${c2.toFixed(0)} ${(cy+ey*.15).toFixed(0)} ${n.x} ${ey}"/>`}}
  for(const n of L.nodes)for(const j of n.adj){if(j<n.id)continue;const pk=nb.has(j)&&n.id===L.cur||(j===L.cur&&nb.has(n.id));if(only&&!pk)continue;const m=L.nodes[j],a=P(n),b=P(m);
    h+=`<line class="edge${n.id===0||j===0?' gp':''}${walked.has(Math.min(n.id,j)+'-'+Math.max(n.id,j))?' walked':''}${pk?' pick':''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`}
  if(!only){const fz=L.nodes.filter(fogged);if(fz.length)h+=`<defs><filter id="m3fog" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><clipPath id="m3clip"><ellipse rx="${M2R-4}" ry="${RY-4}"/><rect x="${-M2R}" y="${-RY-90}" width="${M2R*2}" height="${RY}"/></clipPath></defs><g clip-path="url(#m3clip)"><g class="fog" filter="url(#m3fog)">${fz.map(n=>{const p=P(n);return`<ellipse cx="${p.x}" cy="${p.y}" rx="${58+((n.id*37)%20)}" ry="${(58+((n.id*37)%20))*.8}"/>`}).join('')}</g></g>`}
  h+=tb;
  const list=L.nodes.filter(n=>!(only&&!only.has(n.id))&&!(fogged(n)&&!nb.has(n.id))).sort((a,b)=>a.y-b.y);
  for(const n of list){const t=m3Shown(n,L),bld=n.kind==='ws'||n.kind==='center',big=t==='rush'||t==='dgate'?30:24,ch=nb.has(n.id),here=n.id===L.cur,jn=jmNoted(n.id),p=P(n),z=m3Z(n);
    const R=bld?(n.kind==='center'?34:30):big,pw=Math.round(R*.5);
    const body=`<rect class="pillar" x="${-pw}" y="0" width="${pw*2}" height="${z}"/><ellipse class="pillar" cy="${z}" rx="${pw}" ry="${(pw*M3K*.6).toFixed(1)}"/><ellipse class="plat" rx="${R}" ry="${(R*M3K*.6).toFixed(1)}"/>`+
      `<g transform="translate(0 ${-Math.round(R*.72)})"><circle class="halo" r="${R+10}"/>${bld?m3Shape(t,R,n):`<circle class="base" r="${R}"/><g transform="scale(1.4)">${m3Ic(t)}</g>`}</g>`;
    h+=`<g class="node ${t}${here?' here':''}${ch?' choice':''}${n.vis&&!here?' seen':''}${jn?(jn>1?' jmfix':' jmno'):''}" ${ch?`data-id="${n.id}"`:''} transform="translate(${p.x} ${p.y})">${body}${n.used&&t==='shop'?`<text class="used" y="${big+14}" text-anchor="middle">사용함</text>`:''}<title>${M2N[t]||''}</title></g>`}
  if(mode==='full'){for(const c of COMPASS){const a=CANG[c]*Math.PI/180;h+=`<text class="lab" x="${Math.round(M2R*.93*Math.cos(a))}" y="${Math.round(M2R*.93*Math.sin(a)*M3K)+(Math.sin(a)>0?44:-6)}">${zoneName(M.pos[c])}</text>`}h+=`<text class="lab small" x="0" y="34">중앙정부</text>`}
  if(mode==='mini'&&cur.kind!=='center'){const half=m2MiniHalf(),pc=P(cur),c0=P(L.nodes[0]),a=Math.atan2(c0.y-pc.y,c0.x-pc.x),x=pc.x+Math.cos(a)*half*.84,y=pc.y+Math.sin(a)*half*.84;h+=`<g class="m2arrow" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*180/Math.PI).toFixed(1)}) scale(${(half/170).toFixed(2)})"><path d="M-18 -13 L18 0 L-18 13 L-9 0Z"/></g>`}
  return h}
function m3Svg(mode){const r=S.run,M=r.m2,L=m3L(),cur=L.nodes[L.cur],deep=L===M.D;
  if(L===M)return m3SvgRing(mode);
  const nb=new Set(cur.adj),walked=new Set(L.walked||[]),only=mode==='mini'?new Set([L.cur,...cur.adj]):null;let h='';
  if(L===M){h+=`<circle r="${M2R}" class="disc"/><circle r="${M3_IN-14}" class="tier0"/>`;
    for(const c of COMPASS){const a=(CANG[c]+45)*Math.PI/180;h+=`<line class="ridge" x1="${(M3_IN-14)*Math.cos(a)}" y1="${(M3_IN-14)*Math.sin(a)}" x2="${M2R*Math.cos(a)}" y2="${M2R*Math.sin(a)}"/>`}
    for(const n of M.nodes)if(n.kind==='ws')h+=`<line class="tube" x1="${n.x}" y1="${n.y}" x2="0" y2="0"/>`}
  else h+=`<rect class="m3floor" x="-420" y="-470" width="840" height="940" rx="26"/>`;
  if(L===M.B)for(let f=1;f<=5;f++)h+=`<text class="lab small" x="-360" y="${330-(f-1)*(f===5?160:160)+6}">${f===5?'심부':f+'층'}</text>`;
  for(const n of L.nodes)for(const j of n.adj){if(!deep&&j<n.id)continue;const pk=nb.has(j)&&n.id===L.cur||(!deep&&j===L.cur&&nb.has(n.id));if(only&&!pk)continue;const m=L.nodes[j];
    h+=`<line class="edge${L===M&&(n.id===0||j===0)?' gp':''}${walked.has(Math.min(n.id,j)+'-'+Math.max(n.id,j))?' walked':''}${pk?' pick':''}" x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}"/>`}
  const fogged=n=>L===M&&n.kind==='room'&&!(M.seen&&M.seen[n.id]);
  if(L===M&&!only){const fz=L.nodes.filter(fogged);if(fz.length)h+=`<defs><filter id="m3fog" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><clipPath id="m3clip"><circle r="${M2R-4}"/></clipPath></defs><g clip-path="url(#m3clip)"><g class="fog" filter="url(#m3fog)">${fz.map(n=>`<circle cx="${n.x}" cy="${n.y}" r="${58+((n.id*37)%20)}"/>`).join('')}</g></g>`}
  for(const n of L.nodes){if(only&&!only.has(n.id))continue;if(fogged(n)&&!nb.has(n.id))continue;const t=m3Shown(n,L),big=n.kind==='center'||t==='rush'||t==='dgate'?34:n.kind==='ws'?30:26,ch=nb.has(n.id),here=n.id===L.cur,jn=L===M?jmNoted(n.id):0;
    h+=`<g class="node ${t}${here?' here':''}${ch?' choice':''}${n.vis&&!here?' seen':''}${jn?(jn>1?' jmfix':' jmno'):''}" ${ch?`data-id="${n.id}"`:''} transform="translate(${n.x} ${n.y})"><circle class="halo" r="${big+11}"/>${m3Shape(t,big,n)}${n.kind==='ws'||n.kind==='center'?'':`<g transform="scale(1.55)">${m3Ic(t)}</g>`}${n.used&&t==='shop'?`<text class="used" y="${big+16}" text-anchor="middle">사용함</text>`:''}<title>${M2N[t]||''}</title></g>`}
  if(mode==='full'){if(L===M){for(const c of COMPASS){const a=CANG[c]*Math.PI/180;h+=`<text class="lab" x="${Math.round(M2R*.92*Math.cos(a))}" y="${Math.round(M2R*.92*Math.sin(a))+8}">${zoneName(M.pos[c])}</text>`}h+=`<text class="lab small" x="0" y="60">중앙정부</text>`}
    else h+=`<text class="lab" x="0" y="-440">${L===M.B?WS_LAB[L.reg]+' 안':L===M.G?'중앙정부':'중앙정부 심층'}</text>`}
  if(mode==='mini'&&L===M&&cur.kind!=='center'){const half=m2MiniHalf(),a=Math.atan2(-cur.y,-cur.x),x=cur.x+Math.cos(a)*half*.84,y=cur.y+Math.sin(a)*half*.84;h+=`<g class="m2arrow" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*180/Math.PI).toFixed(1)}) scale(${(half/170).toFixed(2)})"><path d="M-18 -13 L18 0 L-18 13 L-9 0Z"/></g>`}
  return h}
const m2Svg=m3Svg;
/* 중앙정부까지 남은 막 수 (안 가 본 길도 셈) */
function m2Dist(src=0){const N=S.run.m2.nodes,d=N.map(()=>Infinity);d[src]=0;const q=[src];while(q.length){const a=q.shift();for(const b of N[a].adj)if(d[b]===Infinity){d[b]=d[a]+1;q.push(b)}}return d}
function m2Bearing(n){const a=(Math.atan2(n.x,-n.y)*180/Math.PI+382.5)%360;return['북','북동','동','남동','남','남서','서','북서'][Math.floor(a/45)%8]}
function m2MiniHalf(){const L=m3L(),c=m3P(L.nodes[L.cur]);let m=60;for(const j of L.nodes[L.cur].adj){const p=m3P(L.nodes[j]);m=Math.max(m,Math.hypot(p.x-c.x,p.y-c.y))}return m+85}
function m2MiniBox(){const L=m3L(),half=m2MiniHalf(),c=m3P(L.nodes[L.cur]);return`${c.x-half} ${c.y-half-30} ${half*2} ${half*2}`}
function m3Where(){const r=S.run,M=r.m2,L=m3L(),n=L.nodes[L.cur],t=m3Type(n,L);
  if(L===M.B)return`${WS_LAB[L.reg]} 안 · ${n.f===5?'심부':n.f+'층'} · ${M2N[t]}`;
  if(L===M.G)return`중앙정부 · ${M2N[t]}`;if(L===M.D)return`중앙정부 심층 · ${M2N[t]}`;
  if(n.kind==='ws')return zoneKnown(n.reg)?WS_LAB[n.reg]+' 건물':'??? 공방 건물';if(n.kind==='center')return'중앙정부 문';return`${zoneName(n.reg)} 구역 · ${M2N[t]}`}
function showMap2(full){const r0=S.run;heavySync(r0);
  if(r0.artNext){const a=r0.artNext;r0.artNext=null;save();return m2Arrive(a.id,a.first)}
  if(r0.flags&&r0.flags.cadetJoin===1){r0.flags.cadetJoin=2;save();return cadetJoinScene()}
  if(S.run.pendJoin)return showJoin();if(S.run.pendZone){const z=S.run.pendZone;S.run.pendZone=null;save();return showScene([ZONE_TXT[z]],()=>showMap2())}if(S.run.pendFav){S.run.pendFav=false;setTimeout(()=>a2Guide('fav'),0)}
  const r=S.run;if(!r.m2||r.m2.v!==3)r.m2=m3Migrate(r);const M=r.m2,L=m3L();S.screen='map';viewFor('map');hideCombatUI();closeModal();r.at=null;renderTop();save();
  const cur=L.nodes[L.cur],t=m3Type(cur,L),ring=L===M,deep=L===M.D;
  const DIST=ring?m2Dist():null;
  const what=ring?(r.hostile?'모든 공방이 적대 — 모든 막이 전투':`전투 없이 지난 막 ${r.quiet||0}`):L===M.B?'모든 막을 밟을 수 있다 · 나가려면 입구층으로 내려와야 한다':L===M.G?'문 안의 구역 · 바깥으로는 돌아갈 수 없다':'앞으로만 간다';
  const guide=ring&&cur.kind!=='center'?`중앙정부까지 최소 <b>${DIST[M.cur]}막</b> · ${m2Bearing({x:-cur.x,y:-cur.y})}쪽`:'';
  const zr=zoneRuleLine(),door=ring?`<span>${jmS().open?'중앙정부의 문이 열려 있다':`중앙정부의 문은 닫혀 있다 · ${t2DoorLeft()}`}</span>`:'';
  const optBtn=(attr,type,name,note,cls)=>`<button class="m2opt ${type}${cls||''}" ${attr}><svg viewBox="-15 -15 30 30" aria-hidden="true">${m3Ic(type)}</svg><b>${name}</b>${note?`<small>${note}</small>`:''}</button>`;
  let here='';
  if(t==='shop')here+=optBtn('data-act="shop"','shop',cur.inn?'여관에 들어간다':'상점에 입장한다','들르지 않고 지나가도 된다',' near');
  if(ring&&cur.kind==='ws')here+=optBtn('data-act="bldg"','ws','건물에 들어간다',zoneKnown(cur.reg)?WS_LAB[cur.reg]:'???',' near');
  if(L===M.B&&t==='entry')here+=optBtn('data-act="out"','entry','건물에서 나간다','바깥 고리로',' near');
  if(t==='rest')here+=optBtn('data-act="rest"','rest','쉰다',`1시간 · 체력 +${Math.round(r.maxHp*BREST_HEAL)}`,' near');
  if(L===M.G&&t==='dgate')here+=optBtn('data-act="deep"','dgate','심층으로 내려간다','앞으로만 간다',' near');
  if(!deep)here+=optBtn('data-act="pass"','rest','시간 보내기','10분마다 체력 1%','');
  const opts=[...cur.adj].sort((a,b)=>ring?DIST[a]-DIST[b]:0).map(j=>{const n=L.nodes[j],ty=m3Shown(n,L);
    const name=ring&&n.kind==='ws'?(zoneKnown(n.reg)?WS_LAB[n.reg]:'공방 건물'):ring&&n.kind==='center'?'중앙정부':M2N[ty];
    const note=ring?`${m2Bearing2(cur,n)}쪽${n.kind==='center'&&!jmS().open?' · 문이 닫혀 있음':''}${jmNoted(j)?(jmNoted(j)>1?' · 기입':' · 보류'):''}`:L===M.B?(n.f===5?'심부':`${n.f}층`):'';
    return optBtn(`data-id="${j}"`,ty,name,note,ring&&DIST[j]<DIST[M.cur]?' near':'')}).join('');
  const LEG=ring?[['here','내 위치'],['can','갈 수 있는 곳'],['shop','상점'],['event','사건'],['combat','전투'],['ws','공방 건물'],['unk','모르는 칸'],['rush','중앙정부']]:[['here','내 위치'],['can','갈 수 있는 곳'],['shop','상점'],['event','사건'],['combat','전투'],['elite','정예'],['rest','휴식']];
  const sc=openScreen('');
  sc.innerHTML=`<div class="m2stage z${ring?cur.reg:L===M.B?L.reg:'C'}"><div class="m2head"><b>${m3Where()}</b>${guide?`<span>${guide}</span>`:''}<span class="${r.hostile&&ring?'bad':''}">${what}</span>${zr?`<span class="m2fld">${zr}</span>`:''}${door}</div><div class="m2opts">${here}${opts}</div>
    <div class="m2tag">누르면 전체 지도</div><div class="m2mini" id="m2mini" tabindex="0" role="button" aria-label="전체 지도 열기"><svg viewBox="${m2MiniBox()}">${m3Svg('mini')}</svg></div>
    <div class="m2full" id="m2full" hidden><svg id="m2fsvg" viewBox="-520 -520 1040 1040">${m3Svg('full')}</svg>
      <div class="m2legend">${LEG.map(([k,n])=>`<span class="lg ${k}"><i></i>${n}</span>`).join('')}</div>
      <div class="m2tools"><button class="btn-ghost" id="m2in" aria-label="확대">＋</button><button class="btn-ghost" id="m2out" aria-label="축소">－</button><button class="btn-ghost" id="m2me">내 위치</button><button class="btn-ghost" id="m2all">전체</button><button class="btn-ghost" id="m2close">작게 보기</button></div></div></div>`;
  const pickNode=e=>{const g=e.target.closest('[data-id]');if(!g)return false;e.stopPropagation();enterNode2(+g.dataset.id);return true};
  sc.querySelectorAll('.m2opt').forEach(b=>b.onclick=b.dataset.act?(e=>{e.stopPropagation();m3Act(b.dataset.act)}):pickNode);
  /* 전체 지도 — 내 위치에서 크게 시작, 끌어서 이동 · 휠이나 두 손가락으로 확대 */
  const fs=$('#m2fsvg'),box=$('#m2full'),me=m3P(cur),V={x:me.x,y:me.y,w:620},MIN=320,MAX=1060;
  const draw=()=>{const W=fs.clientWidth||1,H=fs.clientHeight||1,a=H/W;V.w=clamp(V.w,MIN,MAX);V.x=clamp(V.x,-M2R,M2R);V.y=clamp(V.y,-M2R,M2R);let w=V.w,h=V.w;if(a<1)w=V.w/a;else h=V.w*a;fs.setAttribute('viewBox',`${V.x-w/2} ${V.y-h/2} ${w} ${h}`)};
  const unit=()=>{const W=fs.clientWidth||1,H=fs.clientHeight||1;return(H<W?V.w/H:V.w/W)};
  const openFull=()=>{box.hidden=false;V.x=me.x;V.y=me.y;V.w=620;draw()};
  const pts=new Map();let moved=false,last=null,pinch=0;
  fs.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;last=[e.clientX,e.clientY];pinch=0});
  fs.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size>=2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){V.w*=pinch/d;draw()}pinch=d;moved=true;return}
    const dx=e.clientX-last[0],dy=e.clientY-last[1];if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;const u=unit()/(S.scale||1);V.x-=dx*u;V.y-=dy*u;last=[e.clientX,e.clientY];draw()});
  const up=e=>{pts.delete(e.pointerId);pinch=0;if(pts.size)last=[...pts.values()][0]};
  fs.addEventListener('pointerup',up);fs.addEventListener('pointercancel',up);fs.addEventListener('pointerleave',up);
  fs.addEventListener('wheel',e=>{e.preventDefault();V.w*=e.deltaY>0?1.15:.87;draw()},{passive:false});
  $('#m2mini').addEventListener('click',e=>{if(!pickNode(e))openFull()});
  $('#m2mini').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFull()}});
  fs.addEventListener('click',e=>{if(moved)return;pickNode(e)});
  $('#m2in').onclick=()=>{V.w*=.75;draw()};$('#m2out').onclick=()=>{V.w*=1.33;draw()};
  $('#m2me').onclick=()=>{V.x=me.x;V.y=me.y;V.w=620;draw()};$('#m2all').onclick=()=>{V.x=0;V.y=0;V.w=MAX;draw()};
  $('#m2close').onclick=()=>{box.hidden=true};
  if(full)openFull();
  palRender();palIdle();
}
function m2Bearing2(a,b){return m2Bearing({x:b.x-a.x,y:b.y-a.y})}
function a2Group(shopWs){const n=ri(1,3),o=[];for(let i=0;i<n;i++)o.push(pick(A2_NORMAL));const staff=shopWs&&SHOP_STAFF[shopWs];if(staff)o[0]=staff;return o.map(k=>makeEnemy(k))}
const BREST_HEAL=.3;
/* 지도에서 그 자리에서 하는 일 — 상점 · 건물 드나들기 · 휴식 · 시간 보내기 · 심층 */
function m3Act(k){const r=S.run,M=r.m2,L=m3L(),n=L.nodes[L.cur],lay=M.layer==='ring'?null:M.layer;if(S.busy)return;
  if(k==='shop'){if(m3Type(n,L)!=='shop')return;if(n.inn==null)n.inn=lay?false:rnd()<.25;if(!n.inn&&t2ShopClosed(regWS(n.reg)))return toast('상점','문이 닫혀 있다 — 중앙정부의 통제가 심해졌다');if(!n.inn)timeAdd(T2.shop);r.at=n.inn?{kind:'inn',node:n.id}:{kind:'shop2',node:n.id,layer:lay};save();return transition(resumeAt)}
  if(k==='bldg'){if(n.kind!=='ws')return;M.bld=M.bld||{};if(!M.bld[n.reg])M.bld[n.reg]=genBldg(n.reg);M.B=M.bld[n.reg];M.B.cur=M.B.entry;M.layer='bldg';timeAdd(T2.move);save();toast(zoneKnown(n.reg)?WS_LAB[n.reg]:'공방 건물','건물 안으로 들어왔다 — 나가려면 입구층으로');return transition(()=>showMap())}
  if(k==='out'){if(M.layer!=='bldg'||n.t!=='entry')return;M.layer='ring';M.B=null;timeAdd(T2.move);save();return transition(()=>showMap())}
  if(k==='rest'){if(m3Type(n,L)!=='rest')return;const h=Math.round(r.maxHp*BREST_HEAL);r.hp=Math.min(r.maxHp,r.hp+h);n.cleared=true;timeAdd(60);save();toast('휴식',`체력 +${h} · 1시간이 지났다`);return showMap()}
  if(k==='pass')return openPass();
  if(k==='deep'){if(M.layer!=='gov'||n.t!=='dgate')return;return confirmBox('중앙정부 심층','심층으로 내려간다 — 앞으로만 갈 수 있고, 끝에는 정예 4명과 마지막 기입관이 기다린다. 정예 사이에는 회복이 없다.','내려간다',()=>{M.D=genDeep();M.layer='deep';M.inside={layer:'deep'};timeAdd(T2.move);save();transition(()=>showMap())})}}
function enterNode2(id){
  const r=S.run,M=r.m2,L=m3L(),from=L.cur,n=L.nodes[id];if(!n||!L.nodes[from].adj.includes(id)||S.busy)return;
  if(L===M){
    if(n.kind==='center'&&!jmS().open){const J=jmS(),nw=!J.ticket;J.ticket=true;if(nw){J.noteNew=true;renderTop()}save();toast('중앙정부','이곳으로 갈 수 없습니다');if(nw)setTimeout(()=>toast('번호표','노트에 끼워졌다'),900);return}
    {const dn=jmMoveDeny(from,id);if(dn)return toast('안내',dn)}
    if(n.kind==='center')return confirmBox('중앙정부','중앙정부 안으로 들어간다 — 문을 넘으면 바깥 고리로 돌아올 수 없다.','들어간다',()=>{const a=Math.min(from,id),b=Math.max(from,id);M.walked.push(a+'-'+b);M.cur=id;M.G=genGov();M.layer='gov';M.inside={layer:'gov'};timeAdd(T2.move);save();transition(()=>showMap());a2Guide('gov','krim')})}
  const a=Math.min(from,id),b=Math.max(from,id);L.walked=L.walked||[];if(!L.walked.includes(a+'-'+b))L.walked.push(a+'-'+b);
  L.cur=id;const first=!n.vis;n.vis=true;r.floor=(r.floor||0)+1;timeAdd(T2.move);if(L===M){m3Reveal(M,id);jmAct();jmDoor();mailArrive()}palEv('map');
  if(L===M&&patrolStep(n))return;
  m2Arrive(id,first)}
function m2Arrive(id,first){const r=S.run,M=r.m2,L=m3L(),n=L.nodes[id],lay=M.layer==='ring'?null:M.layer;
  if(L===M&&A2_STORY){if(n.kind==='ws'&&n.reg==='S'&&r.mode==='human'){save();return gokStall()}}
  const t=m3Type(n,L);let at=null;
  if(L===M.B){
    if(t==='combat')at={kind:'combat',enemies:bGroup(L.reg),node:id,layer:'bldg',bfight:L.reg};
    else if(t==='elite'||t==='deep')at={kind:'combat',enemies:bElite(L.reg,t==='deep'),node:id,layer:'bldg',bfight:L.reg,bdeep:t==='deep'?regWS(L.reg):null};
    else if(t==='event'&&A2_STORY){const ev=pickEvent(L.reg);if(ev){timeAdd(T2.event);at={kind:'event',ev,node:id,layer:'bldg'}}}}
  else if(L===M.D){
    if(t==='combat')at={kind:'combat',enemies:[...Array(ri(1,3))].map(()=>makeEnemy(pick(DEEP_FOE))),node:id,layer:'deep'};
    else if(t==='elite')at={kind:'combat',enemies:[makeEnemy(pick(ELITE_REG.C))],node:id,layer:'deep'};
    else if(t==='event'&&A2_STORY){const ev=pickEvent('C');if(ev){timeAdd(T2.event);at={kind:'event',ev,node:id,layer:'deep'}}}
    else if(t==='power')return showPower();
    else if(t==='rush'){r.at={kind:'rush',i:0};save();return transition(resumeAt)}}
  else{
    if(t==='combat'){if(!r.hostile&&r.mode==='human'&&L===M){n.cleared=true;save();showMap();return confirmBox('적대','이곳의 사람들은 적대하지 않으면 싸우지 않는다. 적대하면 모든 공방이 플레이어를 적대한다.','적대한다',()=>{r.hostile=true;n.cleared=false;toast('적대','모든 공방이 플레이어를 적대한다');r.at={kind:'combat',enemies:a2Group(null),node:id};save();transition(resumeAt)})}
      at={kind:'combat',enemies:a2Group(L===M?regWS(n.reg):'krim'),node:id,layer:lay}}
    else if(t==='shop'||t==='event'){
      if(first&&L===M)r.quiet=(r.quiet||0)+1;
      if(t==='shop'){if(n.inn==null)n.inn=L===M&&rnd()<.25}
      else if(!A2_STORY){n.cleared=true}
      else if(r.mode==='human'&&r.flags.a2New&&!r.flags.a2Ev1){r.flags.a2Ev1=1;timeAdd(T2.event);at={kind:'a2first',node:id}}
      else if(r.mode==='human'&&r.flags.pendRain){r.flags.pendRain=0;timeAdd(T2.event);at={kind:'a2rain',node:id}}
      else{const ev=pickEvent(L===M?n.reg:'C');if(ev){timeAdd(T2.event);at={kind:'event',ev,node:id,layer:lay}}}}}
  r.at=at;save();if(!at)return showMap();transition(resumeAt);
}
/* 전력 생산실 — 마지막 기입관 앞 확정 사건 (「카드구상」 사건구상) · 갱신도는 아직 게임에 없어서 뽑아들기는 잠겨 있음 */
function showPower(){const r=S.run,L=m3L(),n=L.nodes[L.cur];S.screen='event';renderTop();
  eventPanel('전력 생산실','중앙정부 심층','여기만 올라가면 마지막이다. 눈앞에서 번개가 요동치며 괴상한 소리를 낸다. 전력 생산실이라고 적힌 방. 문을 열어 보니 접근 금지, 취급 주의, 그리고 묠니르라고 소개하는 문구가 붙어 있다.',[
    {b:'뽑아든다',s:'갱신도 60 이상일 때만 할 수 있다',f:()=>{toast('전력 생산실','아직 손이 닿지 않는다');showPower()},dis:true},
    {b:'기억만 해둔다',s:'지나간다',f:()=>{n.cleared=true;r.at=null;save();showMap()}}])}
/* 문이 열린 뒤 바깥을 도는 중앙정부 순찰 (조율안: 20~30시간 순찰, 30시간부터 늘어남) */
const PATROL_CH=[0,.06,.12,.2];
function patrolStep(n){const r=S.run,s=t2Stage();if(!s||n.kind!=='room'||rnd()>=PATROL_CH[s])return false;
  toast('순찰','중앙정부 순찰과 마주쳤다');r.at={kind:'combat',enemies:s>=3?[makeEnemy(pick(ELITE_REG.C))]:[...Array(ri(1,2))].map(()=>makeEnemy('demo')),node:null,patrol:true};save();transition(resumeAt);return true}

/* ================= 동료 영입 막 (11/6, 위치 고정) ================= */
function mateVisit(n){n.fixDone=true;save();return showMap();const k=n.fix;if(hasMate(k)){n.fixDone=true;save();return showMap()}if(k==='smith')return smithVisit(n);if(k==='otto')return ottoVisit(n);if(k==='cadet')return cadetVisit(n);showMap()}
const sceneDone=()=>{save();transition(()=>showMap())};
function smithVisit(n){const r=S.run,F=r.flags,SB='제바르크',price=Math.round(GEAR.x_sbh.p*.1);S.screen='event';renderTop();
  const buyF=()=>{if(r.gold<price){toast(SB,'돈이 모자라다');return}r.gold-=price;renderTop();gainGear('x_sbh')};
  const buy={b:`산다 (${money(price)})`,f:buyF,then:[[SB,'부서지면 가져와. 아, 고치는 건 안 해. 새로 줄게.']]},no={b:'안 산다',then:[[SB,'그래. 다음에 와.']]};
  if(F.sbMet&&wornGear(r).includes('x_sbh'))return showScene(['망치 소리가 멈춘다. 장인이 내 오른손을 본다.',[SB,'그거, 내 거잖아.'],[SB,'…써 주는구나.'],{c:[{b:'고개를 끄덕인다'}]},[SB,'좋아, 따라간다. 부서지면 바로 말해. 고치진 않아. 새로 만들어 줄게.'],{c:[{b:'함께 간다',f:()=>mateJoin('smith')}]}],sceneDone);
  if(F.sbMet)return showScene(['망치 소리가 여전하다.',[SB,'또 왔냐. 내 거 쓸 거야?'],{c:[buy,no]}],sceneDone);
  F.sbMet=1;const w=(r.gear&&r.gear.rh&&r.gear.rh[0])||null;
  const breakW=()=>{if(w){takeOff(r,'rh',0);toast(SB,`「${GEAR[w].n}」이(가) 산산조각 났다`);renderTop()}};
  const nope={b:'아뇨 딱히?',f:breakW,then:[w?'(망치가 무기를 내리꽂아 산산조각낸다)':'(망치가 허공을 내리찍는다. 내 손에는 부술 무기가 없었다.)',{c:[{b:w?'으악 내 무기!':'…방금 뭘 하려던 겁니까?'}]},[SB,'내 거 써. 90% 할인해 줄 테니깐.'],{c:[buy,no]}]};
  const yes={b:'네, 저한테 아주 소중한 거예요',then:[[SB,'그럼 나 말고 다른 장인한테 가 봐. 난 소중한 건 안 건드려. 아니, 못 건드려.']]};
  showScene(['증기 사이로 망치 소리가 울린다. 작업대 앞의 장인이 고개도 들지 않고 손을 내민다.',[SB,'이거 소중한 거야?'],{c:[{b:'왜요?',then:[[SB,'소중한 거냐고.'],{c:[nope,yes]}]},nope,yes]}],sceneDone)}
function ottoVisit(n){const r=S.run,F=r.flags,O='오토';S.screen='event';renderTop();
  const st=F.ottoSt||0,glove=(r.bag||[]).includes('x_otg')||wornGear(r).includes('x_otg');
  if(st===0){F.ottoSt=1;return showScene(['눈보라 속, 냉각기 옆에서 노인 하나가 혼자 냉매통을 나르고 있다.',{c:[{b:'조수로 받아 달라고 한다'}]},[O,'안 받는다.'],'노인은 다시 통을 들어 올린다. 더 말을 붙일 틈이 없다.'],sceneDone)}
  if(st===1){F.ottoSt=2;return showScene(['작업장에 아무도 없다. 냉각기만 웅웅거린다.','작업대 위에 두꺼운 장갑 한 켤레가 놓여 있다. 누군가 일부러 꺼내 둔 것처럼.'],()=>gainGear('x_otg',sceneDone))}
  if(glove&&r.hp<=r.maxHp*.5)return showScene(['노인이 내 꼴을 위아래로 훑는다.',[O,'…또 이러는군.'],[O,'자네 같던 사람이 이전에 넷 있었지.'],{c:[{b:'지금은 어디 있는데요?'}]},[O,'전부 얼어붙었네.'],{c:[{b:'아...'}]},[O,'저놈 혼자 두면 얼어 죽겠다.'],'노인이 장갑 낀 손으로 내 어깨를 툭 친다.',[O,'조수는 아니다. 따라가는 것뿐이야.'],{c:[{b:'함께 간다',f:()=>mateJoin('otto')}]}],sceneDone);
  showScene(['노인은 눈길도 주지 않는다.',[O,'어이, 신입. 여긴 놀러 오는 데 아니다.'],...(glove?[]:['장갑을 어디 두고 왔는지, 노인이 혀를 찬다.'])],sceneDone)}
function cadetVisit(n){const r=S.run,F=r.flags,CD='견습생';S.screen='event';renderTop();
  if(F.cadetGone){n.fixDone=true;save();return showScene(['아카데미 앞 계단이 비어 있다.'],sceneDone)}
  showScene(['아카데미 앞 계단에 생도 하나가 끝나지 않은 작품을 끌어안고 앉아 있다.',[CD,'이방인이시죠? 제 작품, 어느 파벌 것 같아요?'],[CD,'보존파 선배는 고증이 틀렸대요. 곡해파 선배는 너무 얌전하대요. 방직파는… 아직 실이 안 닿았대요.'],[CD,'말로는 모르겠어요. 직접 부딪혀 봐야 알 것 같아요.'],
    {c:[{b:'상대해 준다',f:()=>{F.cadetFight=1}},{b:'지나간다'}]}],()=>{if(F.cadetFight){F.cadetFight=0;r.at={kind:'combat',enemies:[makeEnemy('cadet')],evb:[],node:n.id};save();toast(CD,'체력이 70% 아래로 떨어지면 설득하기 카드가 생긴다');return transition(resumeAt)}sceneDone()})}
function cadetJoinScene(){const CD='견습생';showScene(['생도가 붓을 내려놓고, 다 된 작품을 한참 바라본다.',[CD,'…아직 어느 파벌인지는 모르겠어요.'],[CD,'그래도 처음으로 끝까지 그렸어요. 이방인 덕분이에요.'],[CD,'따라가도 돼요? 보관함에 뭘 넣고 다니시는지 보면, 제 방향도 정해질 것 같아요.'],{c:[{b:'함께 간다',f:()=>mateJoin('cadet')}]}],()=>{save();showMap()})}
/* 아쉬부티 공방 바로 옆 가판대 — 곡해파 예술가 (동료 아님, 대화할 수 있는 NPC, 이름 미정) */
const GOK_TALK=['오늘의 작품은 『붉은 망토의 등』. 천둥신이 등을 보이고 달아나는 그림이지. 다들 화를 내더군.','『자비라는 이름의 망치』. 그 망치가 연민이 아니라 질투였다면? 아, 그냥 해석이야.','『빛에게 먹힌 빛』. 빛의 신은 살해당한 게 아니라 자기 빛에 삼켜진 거라네.','『겁 많은 왕』. 주신은 지혜로웠던 게 아니라, 세상이 무서웠던 거지.','방직파도 보존파도 날 싫어하지. 그런데 매일 이 앞을 지나가면서 꼭 한 번씩은 보고 가더군.','고장 난 시계도 하루에 두 번은 맞는다네. 나는 그 두 번을 위해 하루 종일 틀리는 거고.'];
function gokStall(){const r=S.run,F=r.flags,G='곡해파 예술가',i=(F.gokTalk||0)%GOK_TALK.length;S.screen='event';renderTop();
  showScene([F.gokTalk?'아쉬부티 공방 바로 옆 가판대. 오늘도 그가 있다.':'아쉬부티 공방 바로 옆 가판대에, 누구도 감히 입에 올리지 못할 그림들이 걸려 있다. 지나가는 사람들이 얼굴을 찌푸리면서도 걸음을 늦춘다.',
    {c:[{b:'가판대의 작품을 본다',f:()=>{F.gokTalk=(F.gokTalk||0)+1},then:[[G,GOK_TALK[i]]]},{b:'지나간다'}]}],sceneDone)}
/* 지역 필드(냉기 · 예술 · 열기)는 삭제 — 구역 패시브(js/15-ch2-zone.js)가 대신함 */
/* 2장 상점 — 공방 상점 (영웅 등급 이하), 진열 카드 5 · 장비 5, 상점 오른쪽 아래 전투 선택지 */
