"use strict";
/* ================= 2장 진행 — 낙하 · 방향 · 지도 ================= */
const DIR2={E:{n:'동',ws:'stein',v:[1,0]},S:{n:'남',ws:'ash',v:[0,1]},W:{n:'서',ws:'remi',v:[-1,0]},N:{n:'북',ws:'kriv',v:[0,-1]}};
const DIR_ORDER=['E','S','W','N'];
/* 방향을 고를 때 나오는 간략한 설명 (원전 설정의 공방 설명) */
const DIR_DESC={E:'스타인러 공방 — 증기 중심, 전부 수동, 장인과 드워프의 손길이 남은 곳',N:'크리뷔스 공방 — 냉매제 중심, 생산이 가장 힘들고 소모가 크며 대부분의 공방이 협업하는 곳',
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
function showDirPick(sel){const r=S.run;r.at={kind:'dir'};save();S.screen='event';renderTop();S.bg='black';
  const pos={N:[50,12],E:[88,50],S:[50,88],W:[12,50]};
  const sc=openScreen('',{full:true});
  sc.innerHTML=`<div class="dirpick"><div class="dtitle">어디 방향으로 내려갈까?</div>
    ${DIR_ORDER.map(k=>`<button class="dspark${sel===k?' on':''}" data-d="${k}" style="left:${pos[k][0]}%;top:${pos[k][1]}%" aria-label="${DIR2[k].n}"><i></i><b>${DIR2[k].n}</b></button>`).join('')}
    <div class="dcenter">막혀 있는 곳</div>
    ${sel?`<div class="dinfo"><b>${DIR2[sel].n} · ${WS2[DIR2[sel].ws].n}</b><span>${DIR_DESC[sel]}</span><div class="choices" style="flex-direction:row;justify-content:center"><button class="btn-main" id="dGo">이쪽으로 내려간다</button><button class="btn-ghost" id="dNo">다른 곳을 본다</button></div></div>`:''}</div>`;
  sc.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>showDirPick(b.dataset.d));
  if(sel){$('#dGo').onclick=()=>startDir(sel);$('#dNo').onclick=()=>showDirPick()}}
function startDir(dir){const r=S.run;r.dir=dir;r.m2=genMap2(dir);r.hostile=false;r.contract=null;r.quiet=0;r.at=null;save();
  toast('2장 · 니다벨리르',`${DIR2[dir].n} · ${WS2[DIR2[dir].ws].n}에서 시작`);if(r.mode==='human'&&!r.flags.sA2){r.flags.sA2=1;r.flags.a2New=1;r.at={kind:'shop2',node:r.m2.cur,intro:1};save();return showScene(sceneA2(dir),()=>transition(resumeAt),{sky:true})}transition(()=>showMap())}
/* 2장 지도 (웹게임 문서: 2장 니다벨리르 · 맵 항목 무작위 배치)
   원 안에 계단식 피라미드, 꼭짓점 넷에 공방(북 크리뷔스 · 동 스타인러 · 남 아쉬부티 · 서 레미), 꼭대기(가운데)에 중앙정부
   칸은 줄 맞춤 없이 흩뿌리고, 가까운 막끼리 겹치지 않게 길을 이은 뒤 일부를 지워 갈림길을 만듦 · 지역마다 15막
   중앙정부로 가는 길목은 45도 틀어진 북동·남동·남서·북서에 하나씩, 중앙정부는 이 넷과만 이어짐
   숫자 주머니: 지역마다 0×4, 1×4, 2×4, 3×3 — 0 상점 · 1 전투 · 2 정예 · 3 사건
   만약에: 그 지도에 전투가 없으면 0·1을 상점으로, 정예가 없으면 2·3을 사건으로 (니다벨리르는 둘 다 없음 → 지역마다 상점 8 · 사건 7) */
const M2R=500,M2D=430,M2PER=15,M2BAG=[4,4,4,3];
const A2RULE={combat:false,elite:false};
const WS_POS={N:[0,-M2D],E:[M2D,0],S:[0,M2D],W:[-M2D,0]};
const regionOf=(x,y)=>-y>=Math.abs(x)?'N':y>=Math.abs(x)?'S':x>0?'E':'W';
function segCross(a,b,c,d){const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));if(a===c||a===d||b===c||b===d)return false;return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
function genMap2(dir){
  const nodes=[{id:0,kind:'center',reg:'C',x:0,y:0}];
  for(const k of'NESW')nodes.push({id:nodes.length,kind:'ws',reg:k,x:WS_POS[k][0],y:WS_POS[k][1]});
  const cnt={N:0,E:0,S:0,W:0};let md=92,tries=0;const A=150/Math.SQRT2;
  for(const[dx,dy,g,dk]of[[1,-1,'N','NE'],[1,1,'E','SE'],[-1,1,'S','SW'],[-1,-1,'W','NW']]){nodes.push({id:nodes.length,kind:'room',reg:g,x:dx*A,y:dy*A,gate:dk});cnt[g]++}
  while(Object.values(cnt).some(c=>c<M2PER)){if(++tries%4000===0)md*=.93;
    const x=(rnd()*2-1)*M2D,y=(rnd()*2-1)*M2D;if(Math.abs(x)+Math.abs(y)>M2D-22||Math.hypot(x,y)<120)continue;
    const g=regionOf(x,y);if(cnt[g]>=M2PER)continue;if(nodes.some(n=>Math.hypot(n.x-x,n.y-y)<(n.kind==='room'?md:md*1.15)))continue;
    nodes.push({id:nodes.length,kind:'room',reg:g,x,y});cnt[g]++}
  const adj=nodes.map(()=>new Set()),E=[];
  for(const n of nodes)if(n.gate){adj[0].add(n.id);adj[n.id].add(0);E.push([0,n.id])}
  const cand=[];for(let i=1;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y),lim=(nodes[i].kind==='room'&&nodes[j].kind==='room')?md*2.1:md*2.7;if(d<=lim)cand.push([d,i,j])}
  cand.sort((a,b)=>a[0]-b[0]);const cap=n=>nodes[n].kind==='room'?4:6;
  for(const[,i,j]of cand){if(adj[i].size>=cap(i)||adj[j].size>=cap(j))continue;if(E.some(([a,b])=>segCross(nodes[i],nodes[j],nodes[a],nodes[b])))continue;adj[i].add(j);adj[j].add(i);E.push([i,j])}
  const reach=()=>{const seen=new Set([0]),q=[0];while(q.length){for(const n of adj[q.pop()])if(!seen.has(n)){seen.add(n);q.push(n)}}return seen};
  for(let g=0;g<60;g++){const seen=reach();if(seen.size===nodes.length)break;let best=null;for(const a of seen)if(a!==0)for(const n of nodes)if(!seen.has(n.id)){const d=Math.hypot(nodes[a].x-n.x,nodes[a].y-n.y);if(!best||d<best[0])best=[d,a,n.id]}
    if(!best)break;adj[best[1]].add(best[2]);adj[best[2]].add(best[1]);E.push([best[1],best[2]])}
  for(let i=E.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[E[i],E[j]]=[E[j],E[i]]}
  for(const[a,b]of E){if(a===0||b===0||rnd()>.32||adj[a].size<3||adj[b].size<3)continue;adj[a].delete(b);adj[b].delete(a);if(reach().size!==nodes.length){adj[a].add(b);adj[b].add(a)}}
  for(const g of'NESW'){const bag=[];M2BAG.forEach((c,v)=>{for(let i=0;i<c;i++)bag.push(v)});shuffle(bag);nodes.filter(n=>n.kind==='room'&&n.reg===g).forEach((n,i)=>n.v=bag[i])}
  nodes.forEach((n,i)=>{n.adj=[...adj[i]];n.x=Math.round(n.x);n.y=Math.round(n.y)});
  /* 2장 시작 (11/6): 낙하한 방향 지역의 중앙 근처 막에서 시작 → 그 방향 공방 → 중앙정부 */
  const ws=nodes.find(n=>n.kind==='ws'&&n.reg===dir),st=m2PickStart(nodes,dir)||ws;st.vis=true;if(st!==ws)st.isStart=true;
  const M={v:2,nodes,cur:st.id,start:st.id,walked:[],inside:null,wsNeed:null,wsDone:true};m2AssignFix(M);return M;
}
function m2PickStart(nodes,dir){let best=null;for(const n of nodes){if(n.kind!=='room'||n.reg!==dir||n.gate||n.adj.includes(0))continue;const d=Math.hypot(n.x,n.y);if(!best||d<best[0])best=[d,n]}return best?best[1]:null}
/* 동료 영입 막 (위치 고정) — 스타인러 제바르크의 작업장 · 크리뷔스 오토의 냉각 작업장 · 아쉬부티 아카데미 앞 */
const FIX_N={smith:'제바르크의 작업장',otto:'오토의 냉각 작업장',cadet:'아카데미 앞'};
function m2AssignFix(M){M.fixDone=true;return;/* V2.29.48.12: 공방 동료 영입 막 롤백 */
  if(M.fixDone)return;for(const[g,k]of[['E','smith'],['N','otto'],['S','cadet']]){let best=null;
  for(const n of M.nodes){if(n.kind!=='room'||n.reg!==g||n.gate||n.isStart||n.fix||n.id===M.cur||n.cleared||n.used||n.shop)continue;const d=Math.abs(Math.hypot(n.x,n.y)-M2D*.55);if(!best||d<best[0])best=[d,n]}
  if(best)best[1].fix=k}M.fixDone=true}
const m2Node=id=>S.run.m2.nodes[id];
const regWS=reg=>reg==='C'?'krim':DIR2[reg].ws;
/* 막 종류 — 숫자를 그 지도의 '만약에' 규칙으로 읽음 */
function m2Type(n){const r=S.run;if(n.kind==='center')return'rush';if(n.kind==='ws')return r.m2&&n.id===r.m2.start?'start':'ws';if(n.isStart)return'begin';if(n.cleared)return'empty';
  if(r.hostile&&!isFriend(regWS(n.reg)))return'combat';
  let v=n.v;if(!A2RULE.combat&&v<=1)v=2;else if(!A2RULE.elite&&v>=2)v=1;return['combat','event','shop','elite'][v]}
const M2N={begin:'시작 지점',mate:'동료',shop:'상점',event:'사건',combat:'전투',elite:'정예',empty:'빈 칸',start:'시작',ws:'공방',rush:'중앙정부 · 정예 러시',gate:'중앙정부 입구',boss:'보스'};
const M2IC={begin:'<path class="ic" d="M-5 9 V-9 L8 -5 L-5 -1"/>',mate:'<circle class="ic" cy="-4" r="4.5"/><path class="ic" d="M-8 10 C-8 2 8 2 8 10"/>',shop:'<path class="ic" d="M-9 -1 L0 -9 L9 -1 M-6 -1 V8 H6 V-1"/>',event:'<text class="ic" x="0" y="7" text-anchor="middle">?</text>',
  combat:'<path class="ic" d="M-7 -7 L7 7 M7 -7 L-7 7"/>',elite:'<path class="ic" d="M0 -9 L8 -4 L8 5 L0 10 L-8 5 L-8 -4Z"/><circle class="ic" r="2.5"/>',
  empty:'<circle r="3" fill="#6b7178"/>',ws:'<path class="ic" d="M-10 -4 H10 L5 2 H-5Z M-3 2 V8 M3 2 V8 M-6 8 H6"/>',start:'<path class="ic" d="M-10 -4 H10 L5 2 H-5Z M-3 2 V8 M3 2 V8 M-6 8 H6"/>',
  rush:'<path class="ic" d="M-11 7 V-6 L-5 0 L0 -10 L5 0 L11 -6 V7Z"/>',boss:'<path class="ic" d="M-11 7 V-6 L-5 0 L0 -10 L5 0 L11 -6 V7Z"/>',gate:'<path class="ic" d="M-8 9 V-3 A8 8 0 0 1 8 -3 V9 M-12 9 H12"/>'};
const WS_LAB={N:'크리뷔스 공방',E:'스타인러 공방',S:'아쉬부티 공방',W:'레미 공방'};
/* 중앙정부 안 — 들어온 길목에서 계단을 시계 방향으로 한 층씩 올라 정예 1 → 2 → 3 → 4, 꼭대기에 보스 (앞으로만 감) */
function innerNodes(diag){const U={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},ord='NESW',G={NE:[1,-1],SE:[1,1],SW:[-1,1],NW:[-1,-1]};
  const i=ord.indexOf({NE:'E',SE:'S',SW:'W',NW:'N'}[diag]);const o=[{id:0,kind:'gate',x:G[diag][0]*M2D/2,y:G[diag][1]*M2D/2}];
  for(let j=1;j<=4;j++){const k=ord[(i+j-1)%4],s=M2D*(1-j*.2);o.push({id:j,kind:'re',n:j,x:U[k][0]*s,y:U[k][1]*s})}o.push({id:5,kind:'boss',x:0,y:0});return o}
function m2Svg(mode){const r=S.run,M=r.m2,IN=M.inside;
  let h=`<circle r="${M2R}" class="disc"/>`;const tiers=IN?5:4,st=IN?.2:.25;
  for(let k=0;k<tiers;k++){const s=M2D*(1-k*st);/* 계단식 테두리 */const p=[];const n=6;for(let q=0;q<4;q++)for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;const P=[[s*a,-s*(1-a)],[s*b,-s*(1-a)],[s*b,-s*(1-b)]];for(let[x,y]of P){for(let z=0;z<q;z++)[x,y]=[-y,x];p.push(`${x.toFixed(1)},${y.toFixed(1)}`)}}
    h+=`<polygon class="tier${k===0?' tier0':''}" points="${p.join(' ')}"/>`}
  for(const k of'NESW')h+=`<line class="ridge" x1="${WS_POS[k][0]}" y1="${WS_POS[k][1]}" x2="0" y2="0"/>`;
  if(IN){const nd=innerNodes(IN.diag);
    for(let j=0;j<5;j++)h+=`<line class="edge${j<IN.cur?' walked':''}${j===IN.cur?' pick':''}" x1="${nd[j].x}" y1="${nd[j].y}" x2="${nd[j+1].x}" y2="${nd[j+1].y}"/>`;
    for(const n of nd){const t=n.kind==='re'?'elite':n.kind,big=n.kind==='boss'?26:22,ch=n.id===IN.cur+1,here=n.id===IN.cur;if(mode==='mini'&&!ch&&!here)continue;
      h+=`<g class="node ${t}${here?' here':''}${ch?' choice':''}${n.id<IN.cur?' done':''}" ${ch?`data-in="${n.id}"`:''} transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})"><circle class="halo" r="${big+7}"/><circle class="base" r="${big}"/>${n.kind==='re'?`<text class="ic" x="0" y="7" text-anchor="middle">${n.n}</text>`:M2IC[t]}</g>`;
      if(mode!=='mini'||ch||here)h+=`<text class="lab small" x="${n.x}" y="${n.y+(n.kind==='boss'?52:46)}">${n.kind==='re'?'정예 '+n.n:n.kind==='boss'?'보스':'입구'}</text>`}
    if(mode==='full')h+=`<text class="lab" x="0" y="${-M2R+56}">중앙정부 안</text>`;
    return h}
  const cur=m2Node(M.cur),nb=new Set(cur.adj),walked=new Set(M.walked||[]),only=mode==='mini'?new Set([M.cur,...cur.adj]):null;
  for(const n of M.nodes)for(const j of n.adj){if(j<n.id)continue;const pk=(n.id===M.cur&&nb.has(j))||(j===M.cur&&nb.has(n.id));if(only&&!pk)continue;const m=M.nodes[j];
    h+=`<line class="edge${walked.has(n.id+'-'+j)?' walked':''}${pk?' pick':''}" x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}"/>`}
  for(const n of M.nodes){if(only&&!only.has(n.id))continue;const t=m2Type(n),big=n.kind!=='room'?(n.kind==='center'?36:32):26,ch=nb.has(n.id),here=n.id===M.cur;
    const jn=jmNoted(n.id);h+=`<g class="node ${t}${here?' here':''}${ch?' choice':''}${n.vis&&!here?' seen':''}${jn?(jn>1?' jmfix':' jmno'):''}" ${ch?`data-id="${n.id}"`:''} transform="translate(${n.x} ${n.y})"><circle class="halo" r="${big+9}"/><circle class="base" r="${big}"/><g transform="scale(1.55)">${M2IC[t]}</g>${n.used&&t==='shop'?`<text class="used" y="${big+16}" text-anchor="middle">사용함</text>`:''}<title>${M2N[t]}</title></g>`;
    }
  if(mode==='full'){const off={N:-52,E:66,S:72,W:66};for(const k of'NESW')h+=`<text class="lab" x="${WS_POS[k][0]}" y="${WS_POS[k][1]+off[k]}">${WS_LAB[k]}</text>`;h+=`<text class="lab small" x="0" y="66">중앙정부</text>`}
  if(mode==='mini'&&cur.kind!=='center'){const half=m2MiniHalf(),lk=M.wsNeed!=null&&!M.wsDone?m2Node(M.wsNeed):null,a=lk?Math.atan2(lk.y-cur.y,lk.x-cur.x):Math.atan2(-cur.y,-cur.x),x=cur.x+Math.cos(a)*half*.84,y=cur.y+Math.sin(a)*half*.84;h+=`<g class="m2arrow" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*180/Math.PI).toFixed(1)}) scale(${(half/170).toFixed(2)})"><path d="M-18 -13 L18 0 L-18 13 L-9 0Z"/></g>`}
  return h}
/* 중앙정부까지 남은 막 수 (안 가 본 길도 셈) */
function m2Dist(src=0){const N=S.run.m2.nodes,d=N.map(()=>Infinity);d[src]=0;const q=[src];while(q.length){const a=q.shift();for(const b of N[a].adj)if(d[b]===Infinity){d[b]=d[a]+1;q.push(b)}}return d}
function m2Bearing(n){const a=(Math.atan2(n.x,-n.y)*180/Math.PI+382.5)%360;return['북','북동','동','남동','남','남서','서','북서'][Math.floor(a/45)%8]}
function m2MiniHalf(){const r=S.run,M=r.m2;let pts;if(M.inside){const nd=innerNodes(M.inside.diag);pts=[nd[M.inside.cur],nd[Math.min(5,M.inside.cur+1)]]}else{const c=m2Node(M.cur);pts=[c,...c.adj.map(j=>M.nodes[j])]}
  const c=pts[0];let m=60;for(const p of pts)m=Math.max(m,Math.hypot(p.x-c.x,p.y-c.y));return m+85}
function m2MiniBox(){const M=S.run.m2,half=m2MiniHalf(),c=M.inside?innerNodes(M.inside.diag)[M.inside.cur]:m2Node(M.cur);return`${c.x-half} ${c.y-half} ${half*2} ${half*2}`}
function showMap2(full){const r0=S.run;heavySync(r0);if(r0.m2)r0.m2.wsNeed=null;/* V2.30.51.14: 공방을 먼저 들를 필요 없음 — 문은 20시간이 넘으면 열림 */
  if(r0.m2&&r0.m2.v===2&&!r0.m2.fixDone)m2AssignFix(r0.m2);
  if(r0.artNext){const a=r0.artNext;r0.artNext=null;save();return m2Arrive(a.id,a.first)}
  if(r0.flags&&r0.flags.cadetJoin===1){r0.flags.cadetJoin=2;save();return cadetJoinScene()}
  if(S.run.pendJoin)return showJoin();if(S.run.pendZone){const z=S.run.pendZone;S.run.pendZone=null;save();return showScene([ZONE_TXT[z]],()=>showMap2())}if(S.run.pendFav){S.run.pendFav=false;setTimeout(()=>a2Guide('fav'),0)}
  const r=S.run;if(!r.m2||r.m2.v!==2)r.m2=genMap2(r.dir||'E');const M=r.m2;S.screen='map';viewFor('map');hideCombatUI();closeModal();r.at=null;renderTop();save();
  const IN=M.inside,cur=IN?null:m2Node(M.cur),t=IN?(IN.cur===0?'gate':IN.cur===5?'boss':'elite'):m2Type(cur);
  const where=IN?`중앙정부 안 · ${IN.cur===0?'입구':IN.cur>=5?'보스':'정예 '+IN.cur}`:`${cur.kind==='ws'?WS_LAB[cur.reg]:(cur.reg!=='C'?DIR2[cur.reg].n+' · ':'')+M2N[t]}`;
  const lockC=!IN&&M.wsNeed!=null&&!M.wsDone,DIST=IN?null:lockC?m2Dist(M.wsNeed):m2Dist(),tg=lockC?m2Node(M.wsNeed):{x:0,y:0};
  const what=IN?'앞으로만 간다 — 정예 1 → 2 → 3 → 4 → 보스, 사이에 회복 없음':r.hostile?'모든 공방이 적대 — 모든 막이 전투':`전투 없이 지난 막 ${r.quiet||0}${r.contract?` · 계약: ${WS2[r.contract].n}`:''}`;
  const guide=IN?'':lockC?`먼저 <b>${WS_LAB[r.dir]}</b>까지 최소 <b>${DIST[M.cur]}막</b> · ${m2Bearing({x:tg.x-cur.x,y:tg.y-cur.y})}쪽 · 그다음 중앙정부`:`중앙정부까지 최소 <b>${DIST[M.cur]}막</b> · ${m2Bearing({x:-cur.x,y:-cur.y})}쪽 방향`;
  const FL=!IN&&FIELD[cur.reg],fld=FL?`${FL.n} — ${FL.t}${cur.reg==='E'?` · 지금 증기 ${r.fSteam||0} / 10`:''}`:'';
  const optBtn=(attr,type,name,note,cls)=>`<button class="m2opt ${type}${cls||''}" ${attr}><svg viewBox="-15 -15 30 30" aria-hidden="true">${M2IC[type]}</svg><b>${name}</b>${note?`<small>${note}</small>`:''}</button>`;
  let opts,shopIn='';
  if(!IN&&cur.kind==='ws')shopIn+=optBtn('data-spar="1"','ws','대련장에 들어간다','언제든 그만둘 수 있다',' near');
  if(!IN&&m2Type(cur)==='shop')shopIn+=optBtn('data-shopin="1"','shop',cur.inn?'여관에 들어간다':'상점에 입장한다','들르지 않고 지나가도 된다',' near');
  if(IN){const nd=innerNodes(IN.diag),nx=nd[IN.cur+1];opts=nx?optBtn(`data-in="${nx.id}"`,nx.kind==='re'?'elite':nx.kind,nx.kind==='re'?'정예 '+nx.n:'보스','',''):''}
  else opts=[...cur.adj].sort((a,b)=>DIST[a]-DIST[b]).map(j=>{const n=M.nodes[j],ty=m2Type(n),close=DIST[j]<DIST[M.cur];return optBtn(`data-id="${j}"`,ty,n.kind==='ws'?WS_LAB[n.reg]:M2N[ty],`${m2Bearing2(cur,n)}쪽${close?(lockC?' · 공방 방향':' · 중앙정부 방향'):''}${n.kind==='center'&&lockC?' · 공방에 먼저 다녀와야 함':n.kind==='center'&&!jmS().open?' · 문이 닫혀 있음':''}${jmNoted(j)?(jmNoted(j)>1?' · 기입':' · 보류'):''}`,close?' near':'')}).join('');
  const shopGo=()=>{const n=M.nodes[M.cur];if(S.busy||m2Type(n)!=='shop')return;if(n.inn==null)n.inn=rnd()<.25;r.at=n.inn?{kind:'inn',node:n.id}:{kind:'shop2',node:n.id};save();transition(resumeAt)};
  const LEG=[['here','내 위치'],['can','갈 수 있는 곳'],['shop','상점'],['event','사건'],['combat','전투'],['elite','정예'],['ws','공방'],['rush','중앙정부']];
  const sc=openScreen('');
  sc.innerHTML=`<div class="m2stage"><div class="m2head"><b>${where}</b>${guide?`<span>${guide}</span>`:''}<span class="${r.hostile&&!IN?'bad':''}">${what}</span>${fld?`<span class="m2fld">${fld}</span>`:''}${IN?'':`<span>${jmS().open?'중앙정부의 문이 열려 있다':'중앙정부의 문은 닫혀 있다'}</span>`}${!IN&&cur.kind==='ws'?'<span>이 공방에는 대련장이 있다</span>':''}</div><div class="m2opts">${shopIn}${opts}</div>
    <div class="m2tag">누르면 전체 지도</div><div class="m2mini" id="m2mini" tabindex="0" role="button" aria-label="전체 지도 열기"><svg viewBox="${m2MiniBox()}">${m2Svg('mini')}</svg></div>
    <div class="m2full" id="m2full" hidden><svg id="m2fsvg" viewBox="-520 -520 1040 1040">${m2Svg('full')}</svg>
      <div class="m2legend">${LEG.map(([k,n])=>`<span class="lg ${k}"><i></i>${n}</span>`).join('')}</div>
      <div class="m2tools"><button class="btn-ghost" id="m2in" aria-label="확대">＋</button><button class="btn-ghost" id="m2out" aria-label="축소">－</button><button class="btn-ghost" id="m2me">내 위치</button><button class="btn-ghost" id="m2all">전체</button><button class="btn-ghost" id="m2close">작게 보기</button></div></div></div>`;
  const pickNode=e=>{const g=e.target.closest('[data-id],[data-in]');if(!g)return false;e.stopPropagation();if(g.dataset.in!=null)innerGo(+g.dataset.in);else enterNode2(+g.dataset.id);return true};
  sc.querySelectorAll('.m2opt').forEach(b=>b.onclick=b.dataset.shopin?(e=>{e.stopPropagation();shopGo()}):b.dataset.spar?(e=>{e.stopPropagation();openSpar()}):pickNode);
  /* 전체 지도 — 내 위치에서 크게 시작, 끌어서 이동 · 휠이나 두 손가락으로 확대 */
  const fs=$('#m2fsvg'),box=$('#m2full'),me=IN?innerNodes(IN.diag)[IN.cur]:cur,V={x:me.x,y:me.y,w:620},MIN=320,MAX=1060;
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
/* 중앙정부 안에서 다음 막으로 */
function innerGo(id){const r=S.run,IN=r.m2.inside;if(!IN||id!==IN.cur+1)return;stockTick();r.at={kind:'rush',i:id-1};save();transition(startRush)}
function enterNode2(id){
  const r=S.run,M=r.m2,n=m2Node(id),from=M.cur;M.wsNeed=null;if(!m2Node(from).adj.includes(id))return;
  if(n.kind==='center'&&M.wsNeed!=null&&!M.wsDone)return toast('중앙정부',`${WS_LAB[r.dir]}에 먼저 다녀와야 한다`);
  if(n.kind==='center'&&!jmS().open){const J=jmS(),nw=!J.ticket;J.ticket=true;if(nw){J.noteNew=true;renderTop()}save();toast('중앙정부','이곳으로 갈 수 없습니다');if(nw)setTimeout(()=>toast('번호표','노트에 끼워졌다'),900);return}
  {const dn=jmMoveDeny(from,id);if(dn)return toast('안내',dn)}
  const a=Math.min(from,id),b=Math.max(from,id);M.walked=M.walked||[];if(!M.walked.includes(a+'-'+b))M.walked.push(a+'-'+b);
  if(n.kind==='center'){const gate=m2Node(from).gate||'NE';return confirmBox('중앙정부','중앙정부 안으로 들어간다 — 정예 4명과 보스를 차례로 상대한다. 사이에 회복은 없고, 도망칠 수 없으며, 되돌아갈 수 없다.','들어간다',()=>{M.cur=id;n.vis=true;M.inside={diag:gate,cur:0};save();showMap();a2Guide('gov','krim')})}
  M.cur=id;const first=!n.vis;n.vis=true;r.floor=(r.floor||0)+1;stockTick();jmAct();jmDoor();palEv('map');
  if(fieldStep(n,id,first))return;
  m2Arrive(id,first)}
function m2Arrive(id,first){const r=S.run,M=r.m2,n=m2Node(id);
  a2GuideRegion(n.reg);
  if(n.kind==='ws'&&n.id===M.wsNeed&&!M.wsDone){M.wsDone=true;save();toast(WS_LAB[n.reg],'공방에 닿았다 — 이제 중앙정부로 향할 수 있다')}
  if(n.kind==='ws'&&n.reg==='S'&&r.mode==='human'){save();return gokStall()}
    const t=m2Type(n);let at=null;
  if((t==='combat'||t==='elite')&&!r.hostile&&r.mode==='human'){n.cleared=true;save();showMap();return confirmBox('적대','이곳의 사람들은 적대하지 않으면 싸우지 않는다. 적대하면 모든 공방이 플레이어를 적대한다.','적대한다',()=>{r.hostile=true;n.cleared=false;toast('적대','모든 공방이 플레이어를 적대한다');r.at={kind:'combat',enemies:a2Group(null),node:id};save();transition(resumeAt)})}
  if(t==='combat')at={kind:'combat',enemies:a2Group(n.v===0||n.shop?(n.shop?n.shop.ws:regWS(n.reg)):null),node:id};
  else if(t==='elite')at={kind:'combat',enemies:[makeEnemy('examiner')],node:id};
  else if(t==='shop'||t==='event'){
    if(first)r.quiet=(r.quiet||0)+1;
    if(t==='shop'){
      if(false){r.flags.mjolSeen=true;at={kind:'mjol',node:id}}
      else{if(n.inn==null)n.inn=rnd()<.25;at=null/* V2.29.50.14: 자동 입장 없음 — 지도에서 '상점에 입장한다'를 눌러야 들어감 */}}
    else if(r.mode==='human'&&r.flags.a2New&&!r.flags.a2Ev1){r.flags.a2Ev1=1;at={kind:'a2first',node:id}}
    else if(r.mode==='human'&&r.flags.pendRain){r.flags.pendRain=0;at={kind:'a2rain',node:id}}
    else{const ev=pickEvent(n.reg);at=ev?{kind:'event',ev,node:id}:null}
    /* 특수 대장장이 — 노드에 들어갔을 때 1% */
  }
  r.at=at;save();if(!at)return showMap();transition(resumeAt);
}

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
/* ================= 지역 필드 (11/6) — 그 공방 구역 안에서 막을 옮길 때마다 발동, 필드 이름은 같은 이름의 키워드와 별개 ================= */
const FIELD={N:{n:'냉기 필드',t:'움직일 때마다 최대 체력의 5%씩 체력 감소, 이것으로 쓰러질 수 있음'},S:{n:'예술 필드',t:'어느 막에 가든 10% 확률로 이벤트가 먼저 발동'},E:{n:'열기 필드',t:'움직일 때마다 증기 +1, 최대 10, 다음 전투에 적용'}};
function artEvent(){const ks=Object.keys(GEV).filter(k=>GEV[k].zone==='S'),kid=ks.filter(k=>/납치/.test(GEV[k].title)),thr=ks.filter(k=>/(^|\s)실(\s|$)/.test(GEV[k].title));const pool=rnd()<.7?kid:thr;return pool.length?pick(pool):(kid[0]||thr[0]||null)}
function fieldStep(n,id,first){const r=S.run,F=FIELD[n.reg];if(!F||n.kind==='center')return false;
  r.flags.fld=r.flags.fld||{};if(!r.flags.fld[n.reg]){r.flags.fld[n.reg]=1;toast(F.n,F.t)}
  if(n.reg==='N'){const d=Math.max(1,Math.round(r.maxHp*.05));r.hp-=d;renderTop();toast('냉기 필드',`체력 -${d}`);palEv('fN');if(r.hp<=0){r.hp=0;r.at=null;save();gameOver();return true}}
  if(n.reg==='E'){const v=Math.min(10,(r.fSteam||0)+1);if(v!==(r.fSteam||0)){r.fSteam=v;toast('열기 필드',`증기 ${v} / 10`)}palEv('fE');}
  if(n.reg==='S'&&rnd()<.1){const ev=artEvent();if(ev){r.artNext={id,first};r.at={kind:'event',ev,node:null};save();toast('예술 필드','막에 들어서기 전에 무언가가 먼저 다가온다');palEv('fS');transition(resumeAt);return true}}
  save();return false}
/* 2장 상점 — 공방 상점 (영웅 등급 이하), 진열 카드 5 · 장비 5, 상점 오른쪽 아래 전투 선택지 */
