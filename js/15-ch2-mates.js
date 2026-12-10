"use strict";
const FAV_WS=['stein','kriv','ash','remi'];
const favOf=ws=>(S.run.fav&&S.run.fav[ws])||0;
const isFriend=ws=>{const r=S.run;return!!(r.friend&&r.friend[ws]&&favOf(ws)>=70)};
function favAdd(ws,n,notes){const r=S.run;r.fav=r.fav||{};const v=clamp(favOf(ws)+n,0,100);r.fav[ws]=v;if(v>=100){r.friend=r.friend||{};r.friend[ws]=true}if(notes)notes.push(`${WS2[ws].n} 친호도 ${n>0?'+':''}${n} (${v})`);
  r.joinAsked=r.joinAsked||{};if(v>=50&&!r.guild&&!r.joinAsked[ws]&&r.mode==='human')r.pendJoin=ws;if(n>0)r.pendFav=true}
function favHit(ws){const r=S.run;if(!FAV_WS.includes(ws))return;r.favHit=r.favHit||{};const c=r.favHit[ws]=(r.favHit[ws]||0)+1,d=[5,15,25,50][Math.min(c,4)-1];r.fav=r.fav||{};r.fav[ws]=Math.max(0,favOf(ws)-d);if(r.friend&&r.friend[ws]&&r.fav[ws]<70)r.friend[ws]=false;toast('친호도',`${WS2[ws].n} 친호도 -${d} (${r.fav[ws]})`)}
function showJoin(){const r=S.run,ws=r.pendJoin,W=WS2[ws];r.pendJoin=null;r.joinAsked=r.joinAsked||{};r.joinAsked[ws]=true;save();S.screen='event';renderTop();viewFor('map');
  const sc=openScreen('',{dim:true});sc.innerHTML=`<div class="panel evpanel" style="width:min(800px,100%)"><div><div class="psub">공방 입단 제의</div><div class="ptitle">${W.n}</div></div><div class="ptext">${W.n}에서 함께하자는 제의가 왔다.</div>
    <div class="choices"><button class="choice" id="jYes"><b>입단한다</b><span>입단은 한 곳만 할 수 있다 · 이 지역 상점 가격 -20%</span></button><button class="choice" id="jNo"><b>거절한다</b><span>친호도는 그대로 남는다</span></button></div></div>`;
  $('#jYes').onclick=()=>{r.guild=ws;toast('입단',`${W.n}에 입단했다`);save();showMap()};$('#jNo').onclick=()=>{save();showMap()}}
function showContract(){const r=S.run,ws=regWS(r.dir||'E'),W=WS2[ws],then=r.at.then;S.screen='event';renderTop();viewFor('map');
  eventPanel('계약-공방',`특수 이벤트 · ${W.n}`,`전투 없이 ${r.quiet}곳을 지났다. ${W.n}이(가) 계약을 제안한다.`,[
    {b:'계약한다',s:`${W.n} 카드 1장과 공방 장비 1개를 지원받는다 — 정예 러시 세 번째 상대가 ${ENEMY[CONTRACT_P[ws]].name}(계약 파기 전투)가 되고, 그 전투에서는 ${W.n} 카드를 쓸 수 없다`,f:()=>{
      r.contract=ws;const cid=pick(W.cards);if(cid)addToDeck(cid);
      const gk=pick(Object.keys(GEAR).filter(k=>GEAR[k].ws2===ws));save();toast('계약',`${W.n}와(과) 계약했다${cid?` · 「${CARDS[cid].name}」`:''}`);
      gainGear(gk,()=>{r.at=then;save();then?resumeAt():showMap()})}},
    {b:'계약하지 않는다',s:'지원 없음',f:()=>{r.at=then;save();then?resumeAt():showMap()}}])}
/* 정예 러시 — 정예 → 정예 → 정예 → 정예 → 보스, 정예 사이에 회복 없음 */
for(const k in GEAR)if(GEAR[k].s==='arm')GEAR[k].s='rh';
/* 정예 러시 (2장 조율안) — 무작위 정예 → 무작위 정예 → 공방의 사람 → 무작위 정예 → 마지막 기입관, 사이에 회복 없음 */
const RUSH=['elite','elite','contract','elite','clerk'];
const RUSH_POOL=['elder','masterA','masterB','freezer','carrier','tuner','fate','warp','vigil','zoneChief','observer'];
function startRush(){const r=S.run,i=r.at.i||0;let key=RUSH[i];if(!key){r.at=null;save();return showMap()}
  if(i===0)r.rushUsed=[];
  const next=()=>{r.at={kind:'rush',i:i+1};save();transition(resumeAt)};
  if(key==='elite'){const pool=RUSH_POOL.filter(k=>ENEMY[k]&&!(r.rushUsed||[]).includes(k));key=pick(pool.length?pool:RUSH_POOL);r.rushUsed=(r.rushUsed||[]).concat(key)}
  if(key==='contract'){const ws=pick(Object.keys(CONTRACT_P));r.rushWs=ws;key=CONTRACT_P[ws];
    if(isFriend(ws)||r.guild===ws){const h=Math.round(r.maxHp*.15);r.hp=Math.min(r.maxHp,r.hp+h);toast('공방의 사람',`${WS2[ws].n} 사람이 길을 비켜 주었다 · 체력 +${h}`);return next()}}
  const es=key==='server'?[makeEnemy('server'),makeEnemy('server'),makeEnemy('server')]:[makeEnemy(key)];r.at={kind:'combat',enemies:es,rush:i};save();startCombat(JSON.parse(JSON.stringify(es)))}
/* 2장 튜토리얼 — 지점(방향)마다 다르게, 상점부터 키워드 설명 (문서: 튜토리얼 · 2장 튜토리얼) */
const A2_GUIDE={
  equip:['장비',['공방 상점에서는 장비를 살 수 있어요. 산 장비는 바로 적용되지 않고 장비 보관함으로 들어가요.','장비 보관함에서 장비를 눌러 머리, 몸통, 다리, 오른손, 왼손, 발 칸에 착용해요.']],
  fav:['공방 친호도',['공방 사건의 선택에 따라 그 공방의 친호도가 올라요.','친호도가 50이 되면 공방에서 입단을 제의해요. 입단은 한 곳만 할 수 있어요.','입단하면 그 지역 상점이 20% 싸져요. 거절해도 친호도는 그대로예요. 다들 괜찮다고 웃어 주실 거예요. 기억은 하시겠지만요.','친호도가 100이 되면 친우가 돼요.','공방 사건에서 벌어지는 전투는 적대로 이어지지 않아요.']],
  shop:['니다벨리르 상점',['니다벨리르는 미드가르드보다 물건값이 훨씬 비싸요. 놀라지 마세요. 돈이 없는 건 게으르다는 증거라고들 하니까요.','니다벨리르부터 일반 카드는 나오지 않아요. 공방 상점에서는 희귀와 영웅 등급을 팔아요.','범용 장비는 착용하지 않아도 보관함에 넣어 두기만 하면 효과가 적용돼요. 같은 범용 장비는 하나만 가질 수 있고, 할인 효과는 서로 겹치지 않아요.','상점에서 전투를 고르면 모든 공방이 적대하고 상점이 닫혀요. 부디 그러지 마세요. 걱정돼서 그래요.']],
  gov:['중앙정부',['이곳은 공방이 아니라 모든 것을 정의하는 곳이에요.','여기서 사망으로 기록되면, 맞든 틀리든 그날부터 돌아가신 분이에요. 서류는 꼭 확인하세요. 걱정돼서 그래요.']],
  krim:['크리밀라 공방',['인간의 기술로 신의 능력을 따라 하는 곳이에요. 꿈이 있는 분들은 참 멋지죠. 옆자리 분이 사라져도 놀라지 마세요. 새로운 분이 금방 오시거든요.']],
};
const A2G_KEY='ash-midgard-a2guide-v1';
function a2GuideSeen(){try{return JSON.parse(localStorage.getItem(A2G_KEY)||'{}')}catch(e){return{}}}
function a2Guide(k,then){const g=A2_GUIDE[k];if(!g)return;const seen=a2GuideSeen();if(seen[k]&&tutDone())return then&&a2Guide(then);seen[k]=1;try{localStorage.setItem(A2G_KEY,JSON.stringify(seen))}catch(e){}
  setTimeout(()=>{const m=$('#modal');if(!m.hidden)return;m.hidden=false;let i=0;const draw=()=>{m.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="maphead"><div><div class="psub">${S.run&&S.run.pal&&S.run.pal.k==='girl'?'리테':'니다벨리르 안내'} · ${i+1} / ${g[1].length}</div><div class="ptitle">${g[0]}</div></div><button class="btn-ghost" id="gSkip">건너뛰기</button></div>
    <div class="ptext">${g[1][i]}</div><div class="choices"><button class="btn-main" id="gNext">${i<g[1].length-1?'다음':'알겠다'}</button></div></div>`;
    const end=()=>{closeModal();if(then)a2Guide(then)};$('#gSkip').onclick=end;$('#gNext').onclick=()=>{if(i<g[1].length-1){i++;draw()}else end()}};draw()},REDUCED?50:450)}
function a2GuideRegion(reg){const r=S.run;if(!reg||reg==='C')return;r.flags.reg=r.flags.reg||{};if(!r.flags.reg[reg]){r.flags.reg[reg]=1;{r.flags.melReg=r.flags.melReg||{};r.flags.melReg[reg]=r.flags.melReg[reg]||1}}if(r.floor>=10&&r.mode==='human'&&!r.flags['zn'+reg]){r.flags['zn'+reg]=1;r.pendZone=reg}}
/* ================= 이야기 장면 · 동료 · 상태이상 설명 (V37) ================= */
/* 장면: '글' | ['이름','대사'] | {c:[{b:'선택지',f:함수,then:[이어지는 장면]}]} */
/* V2.28.47.11 대화 장면 — 비주얼 노벨식 (허리 위 인물, 이름표, 아래 대사창). 그림은 PORTRAIT에 이름으로 넣는다: {img, face:{x,y,w}, ar} — x·y·w는 그림 가로 기준 비율, ar은 세로/가로 */
const PORTRAIT={};
const VN_NOFIG=new Set(['주인공','나','']);
function vnFig(n){const P=PORTRAIT[n]||(n==='순수유물주의자'&&typeof BISHOP_BODY!=='undefined'?{img:BISHOP_BODY}:null);
  return P?`<img class="vn-img" src="${P.img}" alt="${n}">`:`<div class="vn-sil" aria-hidden="true"><i></i><u></u></div>`}
function faceHTML(n){const P=PORTRAIT[n];if(!P||!P.face)return '<span class="fsil" aria-hidden="true"><i></i><u></u></span>';
  const f=P.face,W=100/f.w,ar=P.ar||2;return `<img class="fimg" alt="" src="${P.img}" style="width:${W}%;left:${-(f.x-f.w/2)*W}%;top:${-(f.y*ar-f.w/2)*W}%">`}
function showScene(list,done,opt){opt=opt||{};let vnL='',vnR='',vnLast='',vnHist=[],vnAuto=false,vnPrev=null;
  const vnTop=()=>{const r=S.run,loc=r?(r.act===2?`2장 · ${r.dir&&typeof DIR2!=='undefined'&&DIR2[r.dir]?zoneName(r.dir)+' 구역':'니다벨리르'}`:'1장 · 미드가르드'):'';return `<div class="vn-top"><span>${loc}</span><span class="vn-tools"><button class="vn-tool" id="vnLog">기록</button><button class="vn-tool${vnAuto?' on':''}" id="vnAuto">자동</button></span></div>`};
  const vnBind=next=>{const l=$('#vnLog'),a=$('#vnAuto');if(l)l.onclick=e=>{e.stopPropagation();const o=document.createElement('div');o.className='vn-log';o.innerHTML=`<div class="vn-logbox">${vnHist.map(h=>`<p>${h[0]?`<b>${h[0]}</b>`:''}${h[1]}</p>`).join('')||'<p>아직 없음</p>'}<small>눌러서 닫기</small></div>`;o.onclick=()=>o.remove();$('#modal .vn').appendChild(o)};
    if(a)a.onclick=e=>{e.stopPropagation();vnAuto=!vnAuto;a.classList.toggle('on',vnAuto);if(vnAuto&&next)next()}};
  const vnStage=w=>{if(w&&!VN_NOFIG.has(w)){if(w!==vnL&&w!==vnR){if(!vnR)vnR=w;else if(!vnL)vnL=w;else if(vnLast==='r')vnL=w;else vnR=w}vnLast=w===vnR?'r':'l'}
    const one=(n,sd)=>n?`<div class="vn-p ${sd}${n===w?' on':''}">${vnFig(n)}</div>`:'';return `<div class="vn-ps">${one(vnL,'l')}${one(vnR,'r')}</div>`};
  const m=$('#modal');list=list.slice();$('#tut').hidden=true;stage.removeAttribute('data-tut');m.hidden=false;m.classList.add('scn');m.classList.remove('scn-sky','scn-dark','scn-lite');if(opt.sky)m.classList.add('scn-sky');if(opt.lite)m.classList.add('scn-lite');S.modalLock=true;let i=0,tmr=0;
  const end=()=>{clearTimeout(tmr);S.modalLock=false;closeModal();if(done)done()};
  const dark=()=>{m.classList.add('scn-dark');m.classList.remove('scn-sky')};
  const draw=()=>{clearTimeout(tmr);const it=list[i];if(it==null)return end();
    if(it.fx==='fade'){dark();vnL=vnR='';i++;return draw()}
    if(it.c){const pv=vnPrev;m.innerHTML=`<div class="vn">${vnTop()}${vnStage(pv&&pv[0]||'')}<div class="vn-box vn-ch">${pv&&pv[0]?`<div class="vn-name">${pv[0]}</div>`:''}${pv?`<div class="scn-t">${pv[1]}</div>`:''}<div class="vn-chrow">${it.c.map((x,j)=>`<button class="vn-cb" data-sc="${j}">${x.b}</button>`).join('')}</div></div></div>`;vnBind();
      m.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{const x=it.c[+b.dataset.sc];jmAct();if(x.f)x.f();if(x.then)list.splice(i+1,0,...x.then);i++;draw()});return}
    /* 타이핑 — 한 글자씩, 건너뛸 수 없음, 다 나온 뒤 1초 후 다음 */
    if(it.ty==='typing'){m.innerHTML=`<div class="panel scene"><div class="scn-t" id="scT"></div><div class="scn-b"><span></span><button class="btn-main" id="scNext" style="visibility:hidden">다음</button></div></div>`;
      const el=$('#scT'),tx=it.t;let k=0;const step=()=>{if(!el.isConnected)return;k++;el.textContent=tx.slice(0,k);
        if(k<tx.length)tmr=setTimeout(step,80);else tmr=setTimeout(()=>{const b=$('#scNext');if(b&&b.isConnected){b.style.visibility='';b.onclick=()=>{i++;draw()}}},1000)};tmr=setTimeout(step,300);return}
    const who=Array.isArray(it)?it[0]:(it.who||''),tx=Array.isArray(it)?it[1]:(typeof it==='string'?it:it.t);
    /* 자동 진행 — 누를 것 없이 넘어감 (손에 이끌림) */
    if(it.auto){m.innerHTML=`<div class="panel scene ${it.cls||''}">${who?`<div class="scn-who">${who}</div>`:''}<div class="scn-t">${tx}</div></div>`;tmr=setTimeout(()=>{i++;draw()},it.auto);return}
    vnHist.push([who,tx]);vnPrev=[who,tx];m.innerHTML=`<div class="vn">${vnTop()}${vnStage(who)}<div class="vn-box">${who?`<div class="vn-name">${who}</div>`:''}<div class="scn-t">${tx}</div><div class="scn-b"><button class="btn-ghost" id="scSkip">건너뛰기</button><button class="btn-main" id="scNext">다음</button></div></div></div>`;
    const go=()=>{clearTimeout(tmr);i++;draw()};$('#scNext').onclick=go;m.querySelector('.scn-t').onclick=go;vnBind(()=>{clearTimeout(tmr);tmr=setTimeout(go,1600+String(tx).length*45)});if(vnAuto)tmr=setTimeout(go,1600+String(tx).length*45);$('#scSkip').onclick=()=>{clearTimeout(tmr);/* 스토리 전부 건너뛰기 — 선택지는 맨 위의 것으로 */for(let j=i+1;j<list.length;j++){const x=list[j];if(x&&x.c){const c0=x.c[0];if(c0.f)c0.f();if(c0.then)list.splice(j+1,0,...c0.then)}}i=list.length;end()}};
  draw()}
ENEMY.nordJudge={name:'노르드교 이행자',sub:'노르드교',tier:'elite',lv:35,hp1:250,st:{hp:[200,300],atk:[45,70],def:[40,65]},acc:90,eva:60,ap:[5,7],art:'cultist',nord:1,
  deck:{'행동-약점 찢기':3,'행동-표식 강제 부여':2,'행동-파쇄':2,'행동-처형 집행':1},
  passives:[['표식','노르드교 공통 패시브 — 한 턴에 대상을 공격으로 맞히면 다음 턴에 표식Ⅰ, 표식이 붙은 턴에 다시 맞히면 약점 노출, 그다음 턴에 표식 단계가 오름, 최대 Ⅴ, 표식이 붙은 턴에 한 번도 맞히지 못하면 소멸, 단계 1당 표식을 건 쪽에게 받는 데미지 +10%'],['도망 불가','이 전투에서는 도망칠 수 없음']]};
const ZONE_TXT={N:'이전에 느껴본 적 없는 종류의 추위가 살결을 얼린다. 이번 거대 공방은 멈춤의 공방인 것 같다.',E:'매캐한 연기와 습한 분위기, 익숙한 분위기가 나를 반긴다. 이번 공방은 압력의 공방인 것 같다.',W:'역겨우면서도 달콤한 냄새가 코를 강타한다. 이번 공방은 배부름의 공방인 것 같다.',S:'이해할 수 없는 알 수 없는 무언가들이 나를 환영한다. 이번 공방은 교육과 예술의 공방인 것 같다.'};
const DIR_VIRTUE={N:'본능',E:'욕구',S:'갈망',W:'허기'};
const MEL_REGION={N:'여기 춥지? 사람들도 딱 날씨만큼 차가워. 말 걸 땐 손부터 녹이고 혀.',E:'여긴 전부 손으로 만드는 동네여. 증기 조심혀, 데면 손가락부터 세어 봐야 혀.',S:'작품 보면 그냥 \'오...\' 하고 지나가. 뭐냐고 물었다간 해설만 반나절 듣는 거여.',W:'밥은 맛있어. 뭘로 만들었는지만 묻지 마. 그럼 다들 친절혀.'};
const josaUl=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c%28?'을':'를')};
/* 2장 진입 — 하늘을 보고(하늘 배경) 페이드 아웃, 멜헬름과 대화, 선택 없이 손에 이끌려 상점으로 */
function sceneA2(dir){const M='멜헬름';
  return['뚫린 공간에 몸을 던졌다.','그곳에서 나는 내가 바라던 하늘을 보았다. 모든 게 밝고, 환하며, 푸르렀다.',{ty:'typing',t:'나는 한동안 멍하니 그 광경을 바라보았다.'},{fx:'fade'},
   [M,'허허, 또 하나 떨어졌구먼. 주기적으로 내려오는 그 자살 집단 생존자여?'],[M,'여긴 니다벨리르여. 꿈이랑 기술의 동네지. 공방 다섯 개가 동서남북이랑 가운데에 하나씩 있고.'],'나는 위를 가리켰다.',[M,'저거? 하늘이여.'],
   {c:[{b:'하늘이 무엇입니까?'}]},[M,'하늘이니까 하늘이지 뭐. 그렇게 정해진 거여. 이미 정해진 거에 꼭 뜻이 있어야 하나?'],'그렇다면, 왜 나는 당연한 걸 갈망한 것인가.','그렇다면, 그 꿈은 이곳에 오라고 나를 불렀던 것인가.','고개를 내리지 못하고 멍하니 하늘을 바라보는 나를, 상점 주인이 훑는다. 꾀죄죄한 몰골, 이가 나간 칼날, 해진 옷.',
   [M,'나는 멜헬름이여. 행색 보아하니 주머니가 텅 비었구먼.'],
   {auto:2200,t:'멜헬름이 대답도 듣지 않고 내 손목을 덥석 잡는다.'},{auto:2000,who:M,t:'일단 들어와. 밖에서 하늘만 보다간 목 꺾여.'},{auto:2100,cls:'tug',t:'나는 이끌리는 대로 상점 안으로 들어갔다.'}]}
/* 첫 상점 — 멜헬름이 털털하게 설명하고 첫 종목을 줌 */
function sceneMelShop(){const r=S.run,M='멜헬름';
  const stk=k=>()=>{};/* 주식 삭제 */
  return[[M,'자, 여기가 내 가게여. 미드가르드보다 값이 좀 셀 거여. 놀라지 말고.'],[M,'여기선 돈 없는 걸 게으르다고들 혀. 나 말고 딴 사람들이.'],[M,'니다벨리르부터는 흔해 빠진 카드는 안 팔아. 희귀랑 영웅 등급만 갖다 놓지.'],
   [M,'산 카드랑 장비는 바로 손에 안 붙어. 보관함에 들어가니까 정비할 때 꺼내 써.'],[M,'장비는 머리, 몸통, 다리, 오른손, 왼손, 발에 차는 거여.'],
   [M,'물건이 맘에 안 들면 새로고침 눌러. 그것도 돈이여.'],[M,'돈 버는 법 하나 알려 줄까. 주식이라는 거여. 물질적으로 만들어 낸, 기업에 대한 인정이지.'],[M,'그 인정의 값은 사람들이 얼마나 갖고 있냐에 따라 한 시간마다 바뀌어.'],
   '전자음과 함께 기송관에서 문서 하나가 내려온다.',[M,'마침 시세표 왔구먼. 첫 종목은 내가 쏘는 거여. 골라 봐.'],{c:['stein','kriv','ash','remi'].map(k=>({b:WS2[k].n,f:stk(k)}))},
   [M,'아, 그리고 내 가게에서 칼 뽑을 생각은 하지 마. 공방들이 전부 등 돌리고 가게도 문 닫아. 그래도 덤비면 도망은 못 가는 거여.']]}
/* 2장 첫 사건 막 — 그 전에 아무도 쓰러뜨리지 않았으면 구출(리테 합류), 비는 언제나 */
function sceneRescue(dir){const v=DIR_VIRTUE[dir]||'갈망',M='멜헬름',G='피투성이 청년',R='리테';
  const join=()=>{};/* 동료 삭제 */
  return['이곳에선 들려서는 안 될, 살이 터지는 피육음이 들린다.','상점 주인들이 사람 하나를 둘러싸고 있다.','나는 검을 뽑으려다, 이곳에선 그러면 안 된다고 생각해 다시 집어넣었다.',
   ['상점 주인','훔쳐볼 눈빛으로 가판대를 쳐다봤다네.'],[G,'그냥... 멋있어서요. 돈이 없어서 못 샀어요.'],['상점 주인','생김새부터 직위, 재화, 목표까지 하급인 부랑아일세. 가판대를 쳐다볼 자격이 없지.'],['상점 주인','자네도 곧 같아질 걸세.'],{c:[{b:'여기가 어딥니까?'}]},['상점 주인',`여긴 ${WS_LAB[dir]||'니다벨리르'} 구역일세. 이곳에선 ${josaUl(v)} 따르는 사람만 존중받아.`],['상점 주인','변화가 멈추면 그 자리에서 벗어날 수 없거든. 현실에 안주한 사람은 더 나아갈 수도, 그 자리를 지킬 수도 없는 하급품이 되지.'],
   {c:[{b:'죽일 생각이라면 이 검으로 확실히 죽여라',then:['멜헬름이 검을 쥐고 망설인다.',['주인공','이곳에선 그런 모습은 어울리지 않는다고 하지 않았나.'],['주인공','당신도 상점 주인이라는 현실에 만족하고 살면서, 왜 자신에겐 그 인식이 없지?']]},{b:'이곳의 법칙대로 하고 있으니 존중해 달라',then:['상점 주인들이 물러나고, 멜헬름이 다른 주인들을 몰아 해산시킨다.',[M,'자자, 구경 끝났어! 다들 장사들 하러 가!']]}]},
   '나는 피투성이가 된 청년을 일으켜 세웠다.',{c:[{b:'이름을 묻는다'}]},
   [R,'리테예요. 저, 살았어요? 와... 은인님이세요! 생명의 은인이에요!'],[R,'저 따라가도 돼요? 주신 걸로 충분해요! 아, 아직 아무것도 안 주셨구나.'],{c:[{b:'고개를 끄덕인다',f:join}]}]}
function sceneRain(pal){const R='리테',M='멜헬름';
  return['철제 돔 위쪽에서 묽고 투명한 액체가 떨어진다.','이것은 물이다. 미드가르드에서의 물은 구원에 가까운 생명력이었다.','나는 손을 모으고 입을 벌렸다. 곧 통을 꺼내 물을 받았다.',...(pal?[[R,'은인님, 그거 곧 소리 나요.']]:[]),
   '지직거리는 소리와 함께, 태엽을 감은 듯한 이질적인 목소리가 들려온다.',['음성','스타인러 공방의 온도 급상승으로, 비 행위를 10분간 지속합니다.'],'이것은 물인데. 떨어진다는 이유만으로 비라는 행위가 되었다.','떨어지든, 올라가든, 엎어지든 물은 물이었다.','나는, 나도 모른 채 나만의 하늘을 뺏겨 버린 건 아닐까.',
   {c:[{b:'비를 모은 양동이를 샘물이라 하고 판다',then:['사람들은 처음 듣는 샘물이라는 말에 관심을 보였고, 양동이는 금방 동났다.']},{b:'이것을 누가 정했는지 묻는다',then:[pal?[R,'저 목소리요? 가운데 있는 크리밀라에서 나온대요. 왜 그런지는 저도 몰라요.']:[M,'저 소리? 가운데 크리밀라에서 나오는 거여. 왜냐고는 묻지 마. 다들 모르니께.']]}]}]}
function showA2First(){const r=S.run,at=r.at;if(at.node!=null&&r.m2){const n=r.m2.nodes[at.node];if(n)n.cleared=true}S.screen='event';renderTop();
  const resc=!r.flags.a2Felled,list=resc?sceneRescue(r.dir):sceneRain(false);if(resc)r.flags.pendRain=1;
  showScene(list.filter(x=>!(x&&x.fx==='none')),()=>{r.at=null;save();transition(()=>showMap())})}
function showA2Rain(){const r=S.run,at=r.at;if(at&&at.node!=null&&r.m2){const n=r.m2.nodes[at.node];if(n)n.cleared=true}S.screen='event';renderTop();
  showScene(sceneRain(false),()=>{r.at=null;save();transition(()=>showMap())})}
function storyMap(){return false}
/* 동료(리테 · 공방 동료 · 견습생 동료 · 동료 말풍선)는 삭제 (소유자 결정 12월 10일, 보류안). 말풍선 sayShow/sayHide는 다른 곳에서 씀 */
let palHide=0;
/* 말풍선 (V2.28, V2.29.49.13 수정) — 모든 화면 맨 앞, 조작을 막지 않음, 어디든 누르면 사라짐, 안 누르면 몇 초 뒤 사라짐 */
function sayShow(who,t){let L=$('#saylayer');if(!L){L=document.createElement('div');L.id='saylayer';L.hidden=true;stage.appendChild(L);
    /* V2.29.49.13: 말풍선은 조작을 막지 않음 — 어디를 누르든 말풍선이 닫히고, 누른 것은 그대로 눌림 */
    document.addEventListener('pointerdown',()=>{const l=$('#saylayer');if(l&&!l.hidden&&Date.now()-(l._t||0)>250)sayHide()},true)}
  L.innerHTML=`<div class="sb" role="button" tabindex="0"><i class="sbface">${faceHTML(who)}</i><div><b>${who}</b><span>${t}</span></div></div>`;L.hidden=false;L._t=Date.now();palHide=setTimeout(sayHide,Math.min(6500,2400+t.length*55))}
function sayHide(){const L=$('#saylayer');if(L)L.hidden=true}
/* ---- 전투 버튼: 세로 화면에서 체력창 바로 밑 ---- */
function dockFit(){requestAnimationFrame(()=>{const a=$('#dockL'),b=$('#dockR'),pp=$('#ppanel');if(!a||!b||!pp)return;const on=S.orient==='port'&&S.screen==='combat';for(const e of[a,b]){if(on){const o=stage.getBoundingClientRect(),sc=S.scale||1,t=(pp.getBoundingClientRect().bottom-o.top)/sc+8;e.style.top=t/UIZ+'px';e.style.bottom='auto'}else{e.style.top='';e.style.bottom=''}}})}
/* ---- 상태이상 설명 창 ---- */
const STATUS_INFO=[[/^권역/,'남은 거리가 최대의 절반 이하인 적은 남은 거리가 1 줄 때마다 최대 체력 2% 피해 · 보스 1% · 전투 동안 유지'],[/^일격필살/,'광역 가중치가 없는 공격 카드의 공격 % 합 +30% · 전투 동안 유지'],[/^필살의 집념/,'이전에 공격한 대상에게 적중할 때마다 그 대상 명중률 +5%p 누적 · 대상마다 최대 +50%p · 전투 동안 유지'],[/^해수면/,'회피에 실패한 공격을 턴마다 한 번 흘려 넘김 · 회피 불가 공격 제외 · 전투 동안 유지'],[/^몰아치는 격류/,'공격 시 25% 확률로 남은 거리 감소 2배, 데미지 2배'],[/^전설/,'준 데미지 누적 1000당 1단계, 최대 2 · 매 턴 단계만큼 불씨 +1, 드로우 +1'],[/^무아지경/,'준 데미지의 10%를 방어도로 획득'],[/^방어도 획득 불가/,'신검합일 사용 후 2턴간 방어도를 얻지 못함'],[/^합성 재료/,'합성에 쓴 카드는 2턴 동안 패에서 제외, 그 뒤 버린 패로 돌아옴'],[/노르드교 조잡한 단검/,WEAPON.n_dagger.t],[/^표식/,'맞힐 때마다 단계 상승 · 단계 1당 받는 데미지 +10% · 한 턴 동안 맞지 않으면 소멸'],[/약점 노출/,'이번 턴 유지'],[/^힘/,'위력 +1 · 턴 종료 시 소멸'],[/흘려 베기/,'회피 시 반격'],[/^처단/,'피해 3번 시 처단 사용 가능'],[/방어도 감소/,'턴마다 얻는 방어도 감소'],[/방어도/,'피해를 먼저 대신 받음 · 다음 턴 시작 시 50%만 남음'],[/회피/,'높을수록 공격이 빗나감 · 회피 주사위는 한 턴 최대 +30'],[/^허약/,'공격 데미지 -10% · 최대 10 · 턴 종료 시 소멸'],[/약화/,'위력 -1 · 턴 종료 시 소멸'],[/취약/,'받는 데미지 +10% · 최대 10 · 턴 종료 시 소멸'],[/전격/,'쌓인 만큼 고정 피해'],[/소각/,'턴마다 불타는 피해 · 냉매로 중화'],[/증기/,'증기 1당 받는 피해 +10% · 턴 종료 시 10 이상이면 10 소모해 열기 1'],[/열기/,'열기 1당 공격 주사위 +1 · 턴마다 1 감소 · 증기 10으로만 획득'],[/냉동/,'1턴 행동 불가 · 얼어 있을 때 공격받으면 깨짐 2단계 상승'],[/냉매/,'냉매 1당 남은 거리 +1, 불씨 -1 · 3 이상이면 냉동 · 소각 중화'],[/깨짐/,'1단계당 받는 피해 +50%'],[/먹기/,'먹기 1당 최대 체력 +5% · 10이면 배부름 · 배부름 3턴 지속 시 포화 누적'],[/예술적 감각/,'같은 카드 또는 다른 카드 3번 연속 사용 시 상승 · 1당 드로우 +1, 불씨 +1 · 3이면 작품 준비 카드 생성'],[/작품 준비/,'턴마다 5~20% 확률로 작품-완성 · 턴이 지나도 유지'],[/작품/,'패에 있으면 공격 위력 +200%, 드로우 +3, 불씨 +2'],[/송출 대기/,'다음 행동 위력 +50%'],[/버팀/,'방어도가 다음 턴에도 전부 유지'],[/마비/,'명중 -10'],[/궁니르-명중/,'쌓인 만큼 궁니르 공격 연속'],[/복수심/,'맞을수록 공격 강화'],[/유희/,'쌓인 만큼 피해 증가'],[/단련/,'방패 찍기의 고정 피해 증가'],[/반동/,'공격받으면 그만큼 반사'],[/명령-보호|은빛 기사/,'은빛 기사가 살아 있는 동안 순수유물주의자의 피해를 대신 받음 · 50%는 전부, 50%는 75%를 대신 받고 나머지만 보스가 받음 · 대신 받은 기사는 다음 턴 행동 불가 · 기사는 대상 지정 불가'],[/페이즈/,'보스의 현재 단계'],[/분노/,'특수무기 사용 시마다 상승 · 3이면 이성 상실']];
function statusRule(t){if(TRAITS[t])return TRAITS[t].text;for(const[re,x]of STATUS_INFO)if(re.test(t))return x;return''}
function stSheet(items,anchor){let b=$('#stsheet');if(!items){if(b)b.hidden=true;return}if(!b){b=document.createElement('div');b.id='stsheet';stage.appendChild(b);b.addEventListener('pointerdown',e=>e.stopPropagation())}
  b.innerHTML=items.map(([n,x])=>`<div><b>${n}</b><span>${x||'설명이 아직 없습니다.'}</span></div>`).join('');b.hidden=false;b.scrollTop=0;setTimeout(()=>tbEv('sheet'),0);
  const o=stage.getBoundingClientRect(),a=anchor.getBoundingClientRect(),sc=S.scale||1,w=440,h=Math.min(260,b.offsetHeight||260),W=o.width/sc,H=o.height/sc;let x=clamp((a.left-o.left)/sc+(a.width/sc)/2-w/2,12,W-w-12),y=(a.bottom-o.top)/sc+8;if(y+h>H-12)y=Math.max(60,(a.top-o.top)/sc-h-8);b.style.left=x+'px';b.style.top=y+'px';b.style.width=w+'px'}
stage.addEventListener('click',e=>{const kfg=e.target.closest('.knfig');if(kfg&&S.C){e.stopPropagation();stSheet([['명령-보호',statusRule('명령-보호')]],kfg);return}const sh=$('#stsheet');if(sh&&!sh.hidden&&!e.target.closest('#stsheet')){sh.hidden=true}
  const ch=e.target.closest('.chip');if(ch&&ch.closest('#echips,#ppanel,#foebar,#foefigs')){e.stopPropagation();const box=ch.parentElement,all=[...box.querySelectorAll('.chip')],sorted=[ch,...all.filter(x=>x!==ch)];stSheet(sorted.map(x=>{const t=chipText(x),sv=x.classList.contains('kw')&&x.querySelector('svg');return[(sv?sv.outerHTML:'')+t,statusRule(t)]}),box);return}
  const it=e.target.closest('#intent');if(it&&S.C&&S.C.E&&ACT[S.C.E.intent]){e.stopPropagation();const E=S.C.E,g=gimOf(E),a=ACT[E.intent];stSheet([[E.intent,a.tag||(a.k==='atk'?'공격한다.':a.k==='def'?'방어도를 얻는다.':'효과를 발휘한다.')],...(g?[[GIM[g].n,GIM[g].t]]:[])],it)}},true);
/* 여관 — 2장 상점 막에 들어가면 25%로 여관. 5단화로 최대 체력 15% 회복, 쉴 때마다 8시간이 지나 주가가 움직임 */
