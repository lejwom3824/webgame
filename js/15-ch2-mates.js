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
function a2GuideRegion(reg){const r=S.run;if(!reg||reg==='C')return;r.flags.reg=r.flags.reg||{};if(!r.flags.reg[reg]){r.flags.reg[reg]=1;if(r.pal&&r.pal.k==='girl')palSay(PAL_REGION[reg],true);else{r.flags.melReg=r.flags.melReg||{};r.flags.melReg[reg]=r.flags.melReg[reg]||1}}if(r.floor>=10&&r.mode==='human'&&!r.flags['zn'+reg]){r.flags['zn'+reg]=1;r.pendZone=reg}}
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
  const m=$('#modal');list=list.slice();$('#tut').hidden=true;stage.removeAttribute('data-tut');palRender(false);m.hidden=false;m.classList.add('scn');m.classList.remove('scn-sky','scn-dark','scn-lite');if(opt.sky)m.classList.add('scn-sky');if(opt.lite)m.classList.add('scn-lite');S.modalLock=true;let i=0,tmr=0;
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
const PAL_REGION={N:'차가워요... 들은 얘긴데, 여기선 마음보다 손가락이 먼저 언대요.',E:'여기 사람들은 전부 손으로 한대요. 증기에 데면 손가락부터 세어 보래요.',S:'여기선 작품을 보면 \'오...\'라고만 하래요. 왜인지는 저도 몰라요.',W:'재료만 안 물어보면 다들 친절하대요. 뭔가 엄청난 냄새!'};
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
  const stk=k=>()=>{const st=ensureStock(r),o=st.own[k]=st.own[k]||{n:0,cost:0};o.n+=1;toast('주식',`${WS2[k].n} 1주`)};
  return[[M,'자, 여기가 내 가게여. 미드가르드보다 값이 좀 셀 거여. 놀라지 말고.'],[M,'여기선 돈 없는 걸 게으르다고들 혀. 나 말고 딴 사람들이.'],[M,'니다벨리르부터는 흔해 빠진 카드는 안 팔아. 희귀랑 영웅 등급만 갖다 놓지.'],
   [M,'산 카드랑 장비는 바로 손에 안 붙어. 보관함에 들어가니까 정비할 때 꺼내 써.'],[M,'장비는 머리, 몸통, 다리, 오른손, 왼손, 발에 차는 거여.'],
   [M,'물건이 맘에 안 들면 새로고침 눌러. 그것도 돈이여.'],[M,'돈 버는 법 하나 알려 줄까. 주식이라는 거여. 물질적으로 만들어 낸, 기업에 대한 인정이지.'],[M,'그 인정의 값은 사람들이 얼마나 갖고 있냐에 따라 한 시간마다 바뀌어.'],
   '전자음과 함께 기송관에서 문서 하나가 내려온다.',[M,'마침 시세표 왔구먼. 첫 종목은 내가 쏘는 거여. 골라 봐.'],{c:['stein','kriv','ash','remi'].map(k=>({b:WS2[k].n,f:stk(k)}))},
   [M,'아, 그리고 내 가게에서 칼 뽑을 생각은 하지 마. 공방들이 전부 등 돌리고 가게도 문 닫아. 그래도 덤비면 도망은 못 가는 거여.']]}
/* 2장 첫 사건 막 — 그 전에 아무도 쓰러뜨리지 않았으면 구출(리테 합류), 비는 언제나 */
function sceneRescue(dir){const v=DIR_VIRTUE[dir]||'갈망',M='멜헬름',G='피투성이 청년',R='리테';
  const join=()=>{S.run.pal={k:'girl',cards:[],gear:[],away:false,first:null,ind:0,hp:0};save()};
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
  showScene(sceneRain(!!(r.pal&&r.pal.k==='girl')),()=>{r.at=null;save();transition(()=>showMap())})}
function storyMap(){const r=S.run;if(r&&r.pal&&r.pal.k==='nord')r.pal=null;return false}
/* ---- 동료 ---- */
const PAL_FIG='<svg viewBox="0 0 48 64" aria-hidden="true"><circle cx="24" cy="15" r="10" fill="#14171b" stroke="#6b7178" stroke-width="1.5"/><path d="M6 62 C6 40 14 28 24 28 C34 28 42 40 42 62Z" fill="#14171b" stroke="#6b7178" stroke-width="1.5"/></svg>';
const PAL_LINES={girl:{rest:'편하네요~'},smith:{rest:'망치는 쉬어도 손은 안 쉰다.'},otto:{rest:'불 쬐어라. 얼기 전에.'},cadet:{rest:'잠깐 스케치 좀 할게요.'}};
/* ================= 동료 대사 (V2.28) — 상황마다 확률 없이 매번, 여러 줄 중 하나 ================= */
const PAL_TALK={
 girl:{
  start:['은인님, 저 뒤에 있을게요! 아, 앞이 나은가?','싸워요? 지금요? 네, 네! 준비됐어요!','저 사람 눈빛이 무서워요... 그래도 은인님이 계시니까요!','들은 얘긴데, 먼저 때리는 쪽이 이긴대요. 아마도요.','심호흡... 심호흡... 좋아요, 가요!','은인님, 다치시면 안 돼요. 제가 다치는 건 괜찮아요!'],
  turn:['다음은 뭐 하실 거예요?','은인님 차례예요! 아, 알고 계시죠?','저 사람이 뭔가 준비하는 것 같아요.','손에 든 카드 많네요! 다 좋은 거죠?','천천히 하셔도 돼요. 저 사람은 안 기다려 주겠지만요.'],
  def:['막아요, 막아요!','그거 단단해 보여요!','좋아요, 이제 안 아프겠죠?','방패... 저도 하나 갖고 싶어요.','잘 막으셨어요! 아직 안 맞았지만요!'],
  eva:['피하는 거죠? 저도 따라 해 볼게요!','휙휙! 멋있어요!','몸 낮추는 거, 저도 맞을 때 많이 했어요.','바람처럼요!','오, 안 맞을 것 같아요!'],
  hit:['맞았어요! 맞았어요!','와, 아프겠다... 저 사람이요!','은인님 최고예요!','방금 소리 들으셨어요? 퍽!','그렇게 치는 거구나... 외워 둘게요!'],
  big:['우와아! 저게 사람이 낼 수 있는 힘이에요?','엄청나요! 저 사람 휘청거려요!','방금 거 한 번 더요! 한 번 더!','은인님 진짜 은인님이세요!','저 바닥 금 간 거 아니에요?'],
  miss:['아깝다! 진짜 아깝다!','괜찮아요, 다음엔 맞을 거예요!','저 사람 너무 잘 피해요... 반칙 아니에요?','공기를 베셨어요! 공기도 아팠을 거예요!','아앗, 조금만 더 왼쪽이었으면!'],
  hurt:['은인님!! 괜찮으세요?!','피 나요, 피!','저 사람 나빠요! 은인님을 때렸어요!','아파 보여요... 제가 대신 맞을걸.','조심하세요! 저 사람 또 와요!'],
  low:['은인님, 숨 쉬고 계신 거죠? 그렇죠?','안 돼요, 쓰러지시면 안 돼요!','물러나도 돼요! 제가 시간 벌게요!','제발요... 저 혼자 남기 싫어요.','피가 너무 많이 나요...!'],
  block:['막았어요! 하나도 안 들어갔어요!','쾅! 그런데 멀쩡하세요!','방어도 최고예요!','저 사람 손 아프겠다.','그렇게 막는 거구나!'],
  dodge:['안 맞았어요! 휙!','저 사람 헛손질했어요!','은인님 너무 빨라요!','방금 봤어요? 머리카락만 스쳤어요!','피했다! 피했다!'],
  kill:['한 명 쓰러졌어요!','남은 사람도 금방이에요!','잘하셨어요! 아직 끝은 아니에요!','휴... 한 명 줄었어요.','다음 사람이요!'],
  win:['이겼어요! 이겼어요!','은인님 다치신 데 없죠? 다행이다...','역시 은인님이에요!','끝났어요... 다리가 후들거려요.','이긴 거 맞죠? 그렇죠?','저도 조금은 도움이 됐죠? 그렇다고 해 주세요!'],
  follow:['거들게요!','저도요! 저도 칠게요!','에잇!','은인님이 주신 걸로요!','제 차례예요!'],
  out:['죄송해요 조금만 쉴게요..','더는 못 버티겠어요... 금방 올게요!','잠깐만요, 숨 좀...','은인님, 저 빼고 이기셔야 해요!'],
  back:['다시 도와드릴게요!','저 왔어요! 많이 기다리셨죠?','다 나았어요! 거의요!','이번엔 안 쓰러질게요!'],
  map:['이쪽이에요? 좋아요!','어디로 가든 따라갈게요!','저기 가판대 반짝거려요...','발 아파요. 아, 아니에요! 괜찮아요!','니다벨리르는 길이 너무 꼬불꼬불해요.','은인님 발걸음 빠르시다...'],
  shop:['우와, 다 비싸 보여요!','구경만 해도 되죠?','저거, 저거 멋있어요! 아니에요, 그냥 본 거예요.','여기 주인 아저씨 무서워요...','돈은 있으세요? 저는 없어요!'],
  buy:['샀어요! 좋은 거예요?','와, 그거 진짜 멋있어요!','돈 쓰는 거 처음 봐요. 아니, 처음은 아니지만요.','그거 저도 만져 봐도 돼요?'],
  leave:['안 사요? 그럼 저도 안 볼게요.','다음에 또 와요!','저 주인 아저씨가 쳐다봐요... 빨리 가요!'],
  event:['무슨 일이에요?','저 사람들 뭐 하는 거예요?','조심하세요, 니다벨리르 사람들은 웃으면서 찔러요.','뭔가 재밌는 일이에요? 무서운 일이에요?','저 여기 가 본 적 있어요! 아마도요.'],
  rest:['편하네요~','은인님도 좀 주무세요. 제가 지킬게요!','불 따뜻하다...','이런 거 처음이에요. 누구랑 같이 쉬는 거.','내일은 어디 가요?'],
  bag:['보관함이다! 저 뭐 주실 거예요?','이거 다 은인님 거예요? 부자다...','저기 저거 빛나요!','정리 잘하시네요. 저는 다 바닥에 둬요.'],
  give:['저 주시는 거에요? 진짜요? 와.. 진짜 감사해요! 은인님!','소중히 쓸게요! 진짜로요!','이걸로 은인님 지켜 드릴게요!','받아도 돼요? 진짜로요?'],
  fN:['차가워요... 손가락이 안 움직여요.','숨 쉴 때마다 코가 아파요!','여기 사람들은 어떻게 사는 거예요?','은인님, 체온 괜찮으세요?'],
  fE:['숨이 막혀요... 몸이 눅눅해져요.','여기 연기 냄새 너무 나요!','증기가 자꾸 몸에 붙어요.','덥다... 아니 축축하다...'],
  fS:['저기 누가 우리 쪽으로 와요!','도망쳐요! 아, 늦었다.','여기 사람들은 왜 다 손을 잡고 끌고 가요?'],
  fix:['저기 누가 있어요. 말 걸어 볼까요?','저 사람, 우리 같이 갈 수 있을까요?','저기 혼자 있는 사람이요, 왠지 신경 쓰여요.'],
  idle:['은인님... 아, 바쁘시구나.','돌멩이를 세고 있어요. 다섯 개예요.','심심해요... 아니에요, 괜찮아요.','저 지금 말 걸어도 돼요? 걸었네요.','은인님, 자요? 아, 눈 뜨고 계시네.','저기 비둘기... 아니 기계 새다.']},
 smith:{
  start:['그거 소중한 거야? 아니면 내 거 써.','부술 거 많네. 좋아.','망치 데워졌다. 가자.','저놈 무기 좋아 보이네. 부숴도 되지?','물러서 있어. 파편 튄다.','실패하면 다시 두드리면 돼. 넌 실패하지 마.'],
  turn:['뭐 해. 휘둘러.','손이 놀잖아.','다음 거. 빨리.','생각하지 말고 쳐. 생각은 부서진 다음에.','그 카드 날 무뎌 보인다. 그래도 써.'],
  def:['막는 건 내 취향 아닌데.','방패도 결국 맞으면 깨져.','그거 누가 만든 거야? 이음새가 엉망이네.','막을 거면 단단히 막아.','쳇, 방어냐.'],
  eva:['피해? 맞고 고치면 되잖아. 아, 난 안 고치지.','잘 빠지네.','도망치는 건 망치질이 아니야.','움직임은 괜찮다.'],
  hit:['좋은 소리.','방금 그거, 손목 잘 썼다.','더 세게.','그래, 그렇게 내려치는 거야.','갈라졌다. 좋아.'],
  big:['하! 그게 망치질이지!','방금 거 내 작업장에서 해 볼래?','저거 다시 붙일 수도 없겠다.','좋아, 아주 좋아. 박살이다.','그 소리 오랜만이다.'],
  miss:['허공을 쳤네.','빗나간 망치는 손목만 상해.','다시. 실패는 다시 하라는 뜻이야.','하, 나도 그렇게 빗나간 적 많다.','눈 감고 휘둘렀냐?'],
  hurt:['맞았냐? 어디 부서졌어?','부서지면 말해. 새로 만들어 줄게. 사람은 못 만들지만.','이 자식이.','피 닦아. 손 미끄러진다.','아프면 소리 질러. 그게 낫다.'],
  low:['야. 아직 서 있냐.','그거 소중한 거야? 네 목숨 말이야.','물러나. 부서진 건 못 고쳐.','쓰러지지 마. 난 고치는 거 안 한다고.','...젠장, 버텨.'],
  block:['막았네. 방패가 버텼다.','쾅. 멀쩡하냐? 방패 말고 너.','좋은 막음이다.','저놈 손목 나갔겠다.'],
  dodge:['빠지네.','맞을 뻔했다.','운 좋은 줄 알아.','눈은 좋네.'],
  kill:['하나.','부서졌다.','다음 거.','잘 깨졌다.'],
  win:['끝. 무기는 멀쩡하냐?','부술 거 다 부쉈다.','실패 없이 끝났네. 재미없게.','다친 데 있으면 말해. 고치진 않지만.','좋아, 망치 식히자.'],
  follow:['부서지면 말해!','비켜!','내리친다!','두드린다!','이건 내 거다!'],
  out:['망치 좀 식히고 온다.','손목 나갔다. 잠깐.','젠장, 쉬었다 간다.','부서진 건 나였네.'],
  back:['다시 두드린다.','식었다. 간다.','손목 돌아왔다.','나 없어서 심심했냐.'],
  map:['길 좁네.','저 집 기둥 금 갔다. 부숴 주고 싶다.','어디 가. 빨리 가.','저기 대장간이다. 들르지 마. 내 거 써.','걷는 것도 망치질이랑 같아. 박자.'],
  shop:['그거 사지 마. 내 게 더 좋아.','이 가게 물건 이음새 다 엉망이야.','돈 아까워. 내 거 써.','저 망치 누가 만든 거야. 부숴 버리고 싶네.','구경만 해. 사는 건 나한테서.'],
  buy:['그걸 샀다고?','...뭐, 부서지면 가져와. 내 거 줄게.','남이 만든 걸. 흥.','돈 많네.'],
  leave:['잘했어. 아무것도 사지 마.','그래, 나가자.','내 거 써.'],
  event:['또 무슨 일이야.','부술 거면 불러.','말로 하는 건 네가 해.','시끄럽네.'],
  rest:['망치는 쉬어도 손은 안 쉰다.','불 좋다. 쇠 달구기 딱이네.','자. 나는 좀 두드릴게.','...가끔 꿈에 펜던트가 나와. 아무것도 아니야.'],
  bag:['잡동사니 많네.','저거 다 부숴도 돼?','이건 소중한 거야? 이건? 이건?','정리 좀 해. 망치 찾기 힘들다.'],
  give:['남이 만든 거네. …뭐, 써 보지.','이거 이음새 다시 해야겠다. 아, 고치는 건 안 하지.','받아 둔다. 부서지면 말할게.','내 게 더 좋은데.'],
  fN:['쇠가 얼어. 망치질 못 하겠다.','이 동네는 화로가 없냐.','손가락 감각 없다.','추운 데선 쇠가 쉽게 깨져. 사람도.'],
  fE:['아, 익숙한 냄새.','여긴 내 동네다.','증기 조심해. 데면 손가락부터 세.','망치 소리 들리지? 고향이다.'],
  fS:['저놈들 또 납치하냐.','예술가들은 부수는 맛을 몰라.','뭐 하는 놈들이야.'],
  fix:['저기 누가 있네. 말 걸든지.','저 사람 무기 좋아 보인다. 부숴도 돼?','동료 늘리게? 그래, 부서질 사람 많을수록 좋지.'],
  idle:['안 가?','망치 근질근질하다.','뭐 부술 거 없냐.','...','저기 저 문 경첩 삐걱거린다. 신경 쓰여.','빨리 가자.']},
 otto:{
  start:['어이, 신입. 뒤에 서.','...또 싸우나.','몸 굳기 전에 끝내라.','자네는 내 뒤다. 알겠나.','추운 데서 싸우는 법은 하나다. 빨리.','이번엔 아무도 안 얼어.'],
  turn:['서두르지 마라. 그렇다고 늦지도 말고.','손 녹았나.','다음.','숨 고르고.','...보고 있다.'],
  def:['그래, 막아라.','막는 건 잘하는군.','버텨라. 버티는 놈이 산다.','좋다.'],
  eva:['피하는 것도 기술이다.','발 미끄러지지 마라.','...잘 빠지는군.','그렇게 살아남는 거다.'],
  hit:['됐다.','좋다.','...나쁘지 않군.','한 번 더.','그렇지.'],
  big:['허, 신입치고는.','...잘했다.','저건 오래 남겠군.','힘 조절은 나중에 가르쳐 주지.'],
  miss:['빗나갔다.','괜찮다. 다시.','눈이 얼었나.','서두르니까 그렇다.'],
  hurt:['...또 이러는군.','어이, 신입.','피 멈추게 눌러라.','움직여라. 서 있으면 언다.','내 앞에 서지 말라고 했지.'],
  low:['...또 이러는군.','물러나라. 지금.','넷째도 그렇게 서 있다가 갔다.','쓰러지지 마라. 부탁이다.','어이. 대답해.'],
  block:['잘 막았다.','...그래.','버텼군.','좋다. 그렇게만 해라.'],
  dodge:['잘 피했다.','...휴.','다음엔 맞는다. 조심해.','좋은 발이다.'],
  kill:['하나 갔다.','...다음.','끝까지 봐라.','쓰러졌다.'],
  win:['끝났다. 불 쬐어라.','...살았군. 다행이다.','다친 데 보여 봐라. 아니, 됐다.','오늘도 아무도 안 얼었다.','가자. 해 지기 전에.'],
  follow:['뒤에 서라.','비켜.','...간다.','내가 하마.'],
  out:['…잠깐 몸 좀 녹이마.','다리가 굳었다. 잠깐.','늙은이는 쉬어야지.','먼저 가라. 따라가마.'],
  back:['아직 안 얼었다.','왔다.','...쉬었다.','괜찮다. 가자.'],
  map:['발밑 조심해라.','길이 미끄럽다.','...이쪽인가.','천천히 가도 된다. 얼지만 않으면.','나는 뒤에서 가마.'],
  shop:['필요한 것만 사라.','장갑은 있나.','...비싸군.','따뜻한 거 사라.'],
  buy:['...그래.','잘 샀다.','그거 오래 쓸 수 있겠군.'],
  leave:['그래, 가자.','돈은 아껴라.','...잘했다.'],
  event:['조심해라.','...무슨 일이지.','남의 일에 끼면 언다.','말은 자네가 해라.'],
  rest:['불 쬐어라. 얼기 전에.','자라. 내가 보고 있으마.','...녀석들도 이렇게 같이 앉곤 했지.','손 내밀어 봐라. 차군. 더 가까이 앉아.','내일도 걸어야 한다. 자라.'],
  bag:['정리 잘해라. 급할 때 못 찾는다.','장갑 어디 있나.','...잡동사니가 많군.'],
  give:['…받아 두마.','이건 자네가 써라. ...알았다, 받으마.','고맙다는 말은 안 한다.','...따뜻하군.'],
  fN:['고향이다.','손 비벼라. 계속.','여기선 멈추면 언다. 걸어라.','...녀석들이 여기서 얼었지.','숨은 코로 쉬어라.'],
  fE:['덥군.','증기 냄새는 싫다.','...얼지는 않겠군.'],
  fS:['저놈들 조심해라. 끌고 간다.','...예술은 모르겠다.','따라가지 마라.'],
  fix:['누가 있군.','...말 걸어 봐라.','혼자 두면 얼 놈 같은데.'],
  idle:['...','어이, 신입. 안 가나.','손 녹이고 있다.','...녀석들 이름을 세고 있었다.','가자.']},
 cadet:{
  start:['오늘은 뭔가 보일 것 같아요.','전투도 작품이에요! 아마도요.','선배들이 그러는데 첫 획이 중요하대요!','저 사람 구도가 좋아요. 아, 지금 그럴 때가 아니죠.','붓 준비됐어요!'],
  turn:['다음 획은 뭐예요?','이번엔 어느 파벌 방식으로 하실 거예요?','손이 근질근질해요!','보고 배울게요!','방금 거 스케치해 둘게요.'],
  def:['보존파 선배라면 박수 쳤을 거예요!','단단한 구도네요.','막는 것도 하나의 표현이에요!','정석이에요, 정석!'],
  eva:['방직파 같아요! 실 위를 걷는 것처럼!','우아해요!','휙, 선 하나가 지나갔어요!','저도 저렇게 움직이고 싶어요.'],
  hit:['좋은 선이에요!','획이 살아 있어요!','방금 거 그려도 돼요?','이게 해석이구나!','명중! 붓이 아니라 칼로요!'],
  big:['걸작이에요! 걸작!','곡해파 선배가 봤으면 울었을 거예요!','저 균열 모양 좀 보세요!','이건 전시해야 해요!'],
  miss:['괜찮아요, 습작이에요!','선이 빗나갔어요! 지울 수 있어요!','실패도 작품이래요. 선배가 그랬어요.','아깝다, 구도는 완벽했는데!'],
  hurt:['물감이... 아니 피예요!','괜찮으세요? 색이 안 좋아요!','저 사람 해석이 너무 거칠어요!','아파 보여요...!'],
  low:['안 돼요, 이 작품 아직 미완성이에요!','물러나세요! 지금 구도가 안 좋아요!','은... 아니 이방인님! 버티세요!','끝까지 그려야 해요, 제발요!'],
  block:['완벽한 방어예요!','보존파 정석!','막아냈어요!'],
  dodge:['피했다! 선이 흔들렸어요!','우아한 회피예요!','저도 저렇게 피하고 싶어요!'],
  kill:['한 작품 끝났어요!','다음 작품이요!','쓰러졌어요... 마무리 획이네요.'],
  win:['다 끝났어요! 이건 전시감이에요!','방금 전투, 그림으로 남겨도 돼요?','이방인님 덕분에 또 배웠어요!','제 방향이 조금 보인 것 같아요!'],
  follow:['제 차례예요!','습작이지만요!','에잇, 표현!','해석해 볼게요!'],
  out:['물감이… 다 떨어졌어요.','붓이 부러졌어요... 잠깐만요!','영감이 바닥났어요...'],
  back:['다시 그려 볼게요!','새 붓 챙겼어요!','영감 돌아왔어요!'],
  map:['저 건물 선이 예뻐요!','여기 풍경 스케치하고 싶어요.','어디 가요? 아카데미보다 재밌는 데요?','길도 하나의 선이래요.','저 그림자 좀 보세요!'],
  shop:['물감 파는 데는 없나요?','이 진열 구도 좋다...','저거 곡해파 작품 같은데요?','다 사고 싶어요!'],
  buy:['그거 보관함에 넣으실 거죠? 제 방향이 바뀔지도!','좋은 선택이에요!','어느 파벌 거예요?'],
  leave:['다음에 또 와요!','구경만 해도 영감 받았어요!'],
  event:['무슨 일이에요? 스케치감이에요?','아, 이거 선배들한테 들은 거예요!','재밌겠다!'],
  rest:['잠깐 스케치 좀 할게요.','불빛 색이 좋아요.','오늘 그린 거 보실래요? 아직 미완성이에요.','이방인님 자는 얼굴 그려도 돼요? 농담이에요.'],
  bag:['보관함을 보면 제 방향이 보여요!','곡해파 카드 많네요... 저 곡해파 가요?','방직파 실이다!','보존파 교재다!'],
  give:['와, 이걸로 뭘 그려 볼까요?','소중히 쓸게요!','이거 어느 파벌 거예요?','영감이 와요!'],
  fN:['물감이 얼어요!','손이 굳어서 선이 떨려요...','추운 색이네요, 여기.'],
  fE:['연기가 붓에 묻어요.','증기도 하나의 질감이에요!','습해서 종이가 울어요...'],
  fS:['고향이다! 아, 선배들 조심하세요. 끌고 가요.','저 납치하는 선배들 다 아는 사람이에요...','여기선 정중하게 거절하면 안 돼요!'],
  fix:['저 사람 그려 봐도 될까요?','누가 있어요! 동료 될까요?'],
  idle:['스케치 중이에요.','이방인님, 이 선 어때요?','아직 방향을 모르겠어요...','붓 씻고 있어요.','저기 저 구름, 아니 돔 무늬 좋다.']},
 nord:{
  start:['형제여, 칼을 들게나.','저들도 결국 재가 될 걸세.','자네 등 뒤는 내가 보겠네. 이 몸으로라도.','노른교 놈들이로군.','불이 붙기 전에 끝내세나.'],
  turn:['형제여, 다음은?','서두르지 말게나.','보고 있네.','자네 차례일세.'],
  def:['잘 막았네. 살아 있어야 태울 수도 있지 않겠나.','막는 것도 싸움일세.','단단하군.'],
  eva:['그렇지, 피하게나.','몸이 가볍군.','칼은 피하면 그만일세.'],
  hit:['멋진 공격이다!','그렇지!','타올라라!','좋네, 형제여!'],
  big:['감탄스러운 실력이군','자네는 우리 사람이야!','저건 재도 안 남겠군!'],
  miss:['허공을 베었군. 괜찮네, 나무는 도망가지 않으니.','다음엔 맞을 걸세.','서두르지 말게.'],
  hurt:['형제여 칼을 왜 피하지 않는겐가? 그렇다면 맞을것인데?','괜찮은가!','피가 나는군. 닦게나.'],
  low:['형제여, 뒤로 물러나는 것도 칼질일세.','쓰러지지 말게!','자네가 쓰러지면 누가 태우나.'],
  block:['잘 막았네. 살아 있어야 태울 수도 있지 않겠나.','단단하군!'],
  dodge:['형제여 잘했다 이번엔 멋지게 피했군','잘 피했네!'],
  kill:['하나 쓰러졌군.','재가 되어라.'],
  win:['형제여, 살아남았군.','오늘도 불빛이 붉군.','잘했네.'],
  map:['이쪽으로 가세나','이쪽이 더 빠를 거네','마땅한 선택이네','다리가 무겁군. 그래도 가세.'],
  shop:['양심껏 챙기게나.','필요한 것만 사게.','돈은 재가 되면 쓸모없네.'],
  event:['조심하게, 형제여.','무슨 일인가.'],
  rest:['오늘도 불빛이 붉군. 곧 전부 재가 될 걸세.','자게나, 형제여. 내가 보겠네.','이 불도 언젠가 꺼지겠지.'],
  bag:['짐이 많군.','필요 없는 건 태우게나.'],
  idle:['형제여, 가지 않는가?','...다리가 쑤시는군.','저 불빛 보이나.']}};
for(const k in PAL_TALK){const o=PAL_LINES[k]||(PAL_LINES[k]={});for(const s in PAL_TALK[k])o[s]=PAL_TALK[k][s]}

const PAL_NAME={nord:'부상당한 노르드교 단원',girl:'리테',smith:'제바르크',otto:'오토',cadet:'견습생'};
/* 2장 공방 동료 (11/6) — 스타인러 단조 · 크리뷔스 물질 · 아쉬부티 예술 · 크리밀라 자유(리테), 레미는 미정 */
const MATE={girl:{n:'리테',a:.6,d:.6,h:.5},
  smith:{n:'제바르크',a:.7,d:.5,h:.5,die:A(60,85),dn:'망치질',hit:'부서지면 말해!',start:'그거 소중한 거야? 아니면 내 거 써.',back:'다시 두드린다.',out:'망치 좀 식히고 온다.',kw:'steam'},
  otto:{n:'오토',a:.5,d:.8,h:.7,die:A(50,70),dn:'얼음 곡괭이',hit:'뒤에 서라.',start:'어이, 신입. 뒤에 서.',low:'…또 이러는군.',back:'아직 안 얼었다.',out:'…잠깐 몸 좀 녹이마.',kw:'cool'},
  cadet:{n:'견습생',a:.55,d:.55,h:.5,die:A(50,70),dn:'습작',hit:'제 차례예요!',start:'오늘은 뭔가 보일 것 같아요.',back:'다시 그려 볼게요!',out:'물감이… 다 떨어졌어요.'}};
const MATE_GIVE={girl:'저 주시는 거에요? 진짜요? 와.. 진짜 감사해요! 은인님!',smith:'남이 만든 거네. …뭐, 써 보지.',otto:'…받아 두마.',cadet:'와, 이걸로 뭘 그려 볼까요?'};
const MATE_SAY={girl:'주신 걸로 충분해요!',smith:'그거 소중한 거야? 아니면 내 거 써.',otto:'조수는 아니다. 따라가는 것뿐이야.',cadet:'보관함을 보면 제 방향이 보일 것 같아요.'};
const isMate=p=>!!(p&&MATE[p.k]);
const CARD_FAC={w_a1:'gok',w_a4:'gok',w_a6:'gok',w_a7:'gok',w_a13:'gok',w_a3:'pres',w_a9:'pres',w_a12:'pres',w_a5:'spin',w_a8:'spin',w_a10:'spin',w_a11:'spin',w_a14:'spin'};
const FAC_N={gok:'곡해파',pres:'보존파',spin:'방직파'},FAC_T={gok:['노비스','인터프리터','비저너리'],pres:['코디네이터','테크니션','컨서베이터'],spin:['스피너','위버','룸마스터']};
const mateN=p=>!p?'':p.k==='cadet'&&p.title?`견습생 · ${p.title}`:(PAL_NAME[p.k]||'');
/* 견습생 승급 파벌 — 카드 보관함에 보관 중인 아쉬부티 카드 중 어느 분파의 카드가 더 많은지 */
function cadetFac(){const n={gok:0,pres:0,spin:0};for(const c of S.run.store||[]){const f=CARD_FAC[c.id];if(f)n[f]++}let b=null;for(const k of['gok','pres','spin'])if(n[k]&&(!b||n[k]>n[b]))b=k;return b}
const hasMate=k=>{const r=S.run;return!!((r.pal&&r.pal.k===k)||(r.mates&&r.mates[k]))};
function mateJoin(k){const r=S.run,o={k,cards:[],gear:[],away:false,first:null,ind:0,hp:0};r.mates=r.mates||{};
  if(isMate(r.pal)){r.mates[k]=o;toast('동료',`${MATE[k].n} 합류 — 정비의 동료 탭에서 함께 갈 동료를 바꿀 수 있다`)}else{r.pal=o;toast('동료',`${MATE[k].n} 합류`)}
  const n=r.m2&&r.m2.nodes.find(x=>x.fix===k);if(n)n.fixDone=true;save()}
function mateSwap(k){const r=S.run;if(!r.mates||!r.mates[k]||!isMate(r.pal))return;r.mates[r.pal.k]=r.pal;r.pal=r.mates[k];delete r.mates[k];r.pal.away=false;save();toast('동료',`이제 ${mateN(r.pal)}와(과) 함께 간다`)}
function cadetWork(v,nm){const C=S.C,E=liveFoes().find(f=>f.key==='cadet');if(!E)return;E.work=Math.min(100,(E.work||0)+v);fxAt('enemy',`작품 제작 ${E.work}%`,'info');clog(`${nm}: 견습생의 작품 제작 +${v}% (현재 ${E.work}%)`,'h');
  if(E.work>=100){E.fled=true;E.spared=true;S.run.flags.cadetJoin=1;toast('작품 완성','견습생이 붓을 내려놓았다 — 처치하지 않고 끝남');if(!liveFoes().length)winCombat({});else{C.E=liveFoes()[0];renderCombat()}}else renderCombat()}
const palUp=()=>{const r=S.run;return!!(r&&isMate(r.pal)&&!r.pal.away&&S.C&&!S.C.over)};
function palStats(){const r=S.run,p=r.pal,Q=MATE[p.k]||MATE.girl,rb=p.k==='cadet'?.1*(p.rank||0):0;let atk=Math.round(r.atk*(Q.a+rb)),def=Math.round(r.def*Q.d),acc=r.acc,hp=Math.round(r.maxHp*Q.h);for(const k of p.gear||[]){const e=GEAR[k];if(!e||!e.fx)continue;atk+=e.fx.atk||0;def+=e.fx.def||0;acc+=e.fx.acc||0;hp+=e.fx.hp||0}return{atk,def,acc,maxHp:hp}}
function palStart(){const r=S.run,p=r.pal;if(!isMate(p))return;const back=p.away,Q=MATE[p.k];p.away=false;p.lowSaid=false;p.hp=palStats().maxHp;if(back)setTimeout(()=>palEv('back'),400)}
let palT=0,palHide=0;
function palRender(on){let b=$('#palbox');const r=S.run,show=on!==false&&r&&r.pal&&(S.screen==='combat'||S.screen==='map');
  if(!show){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('div');b.id='palbox';b.innerHTML='<div class="pfig"></div><div class="pinfo"></div><div class="psay" hidden></div>';stage.appendChild(b)}
  const p=r.pal,gone=p.away||(p.k==='nord'&&r.flags.riftDone);b.hidden=false;b.className=(S.screen==='combat'?'fight':'')+(gone?' gone':'');b.querySelector('.pfig').innerHTML=faceHTML(p.k==='nord'?PAL_NAME.nord:mateN(p));
  const st=isMate(p)?palStats():null,pct=st?clamp(p.hp/st.maxHp*100,0,100):0;
  b.querySelector('.pinfo').innerHTML=`<b>${mateN(p)}</b>${st&&S.screen==='combat'?`<div class="pbar"><i style="width:${pct}%"></i><u></u><span>${Math.max(0,p.hp)} / ${st.maxHp}</span></div>`:''}${p.away?'<em>퇴각</em>':''}`;
  if(S.screen==='combat'){b.style.left='30px';b.style.top=(S.orient==='port'?112:76)+'px';b.style.bottom='auto'}else{b.style.left='28px';b.style.top='auto';b.style.bottom=(S.orient==='port'?108:104)+'px'}}
function palSay(t){const r=S.run;if(!r||!r.pal||!t)return;{const bx=$('#palbox');if(bx){bx.classList.remove('talk');void bx.offsetWidth;bx.classList.add('talk');clearTimeout(bx._tk);bx._tk=setTimeout(()=>bx.classList.remove('talk'),2600)}}{const bx=$('#palbox'),q=bx&&bx.querySelector('.psay');if(S.screen==='combat'&&q&&!bx.hidden){q.textContent=t;q.hidden=false;clearTimeout(q._t);q._t=setTimeout(()=>{q.hidden=true},Math.min(6000,2200+t.length*55));return}}sayShow(r.pal.k==='nord'?PAL_NAME.nord:mateN(r.pal),t)}
/* 말풍선 (V2.28, V2.29.49.13 수정) — 모든 화면 맨 앞, 조작을 막지 않음, 어디든 누르면 사라짐, 안 누르면 몇 초 뒤 사라짐 */
function sayShow(who,t){let L=$('#saylayer');if(!L){L=document.createElement('div');L.id='saylayer';L.hidden=true;stage.appendChild(L);
    /* V2.29.49.13: 말풍선은 조작을 막지 않음 — 어디를 누르든 말풍선이 닫히고, 누른 것은 그대로 눌림 */
    document.addEventListener('pointerdown',()=>{const l=$('#saylayer');if(l&&!l.hidden&&Date.now()-(l._t||0)>250)sayHide()},true)}
  L.innerHTML=`<div class="sb" role="button" tabindex="0"><i class="sbface">${faceHTML(who)}</i><div><b>${who}</b><span>${t}</span></div></div>`;L.hidden=false;L._t=Date.now();clearTimeout(palHide);palHide=setTimeout(sayHide,Math.min(6500,2400+t.length*55))}
function sayHide(){clearTimeout(palHide);const L=$('#saylayer');if(L)L.hidden=true}
function palEv(k){const r=S.run;if(!r||!r.pal)return;if(r.pal.away&&S.C&&!S.C.over&&k!=='back'&&k!=='out')return;const L=PAL_LINES[r.pal.k],v=L&&L[k];if(!v)return;palSay(Array.isArray(v)?pick(v):v)}
function bagTalk(){const n=Date.now();if(n-(S.bagT||0)>10000){S.bagT=n;palEv('bag')}}
function palBark(key,line,kw){const r=S.run;if(!r||!r.pal||r.pal.k!=='girl')return;r.flags.barks=r.flags.barks||{};if(r.flags.barks[key])return;r.flags.barks[key]=1;palSay(line,true);if(kw)setTimeout(()=>{document.querySelectorAll('.chip').forEach(c=>{if(chipText(c).includes(kw)){c.classList.add('pulse');setTimeout(()=>c.classList.remove('pulse'),2600)}});if(kw==='행동'){const i=$('#intent');i.classList.add('pulse');setTimeout(()=>i.classList.remove('pulse'),2600)}},60)}
function palWatch(){const C=S.C,r=S.run;if(!C||!r||!r.pal||C.over)return;if(isMate(r.pal)&&r.pal.k!=='girl')return;if(r.pal.k!=='girl')return;const E=C.E;
  if(C.pSteam)palBark('steam','숨이 막혀요... 몸이 눅눅해지는 것 같아요.','증기');if(C.heat)palBark('heat','뜨거워요! 뭔가 힘이 나는데요? 금방 식을 것 같아요.','열기');
  if(C.pCool)palBark('cool','차가워요... 몸이 잘 안 움직여요.','냉매');if(C.pFrozen)palBark('frozen','얼었어요! 움직일 수가 없어요!','냉동');if(C.pCrack)palBark('crack','언 부분을 맞았더니 엄청 아파요..!','깨짐');
  if(C.art)palBark('art','방금 그거, 왠지 멋있었어요. 왜인지는 모르겠어요.','예술적');if(C.hand.some(c=>c.id==='art_wip'))palBark('wip','뭔가 만들어지고 있어요.');if(typeof masterOn==='function'&&masterOn())palBark('done','다 됐어요! 잘은 모르겠는데 대단해요!','작품');
  if(C.food)palBark('food','뭔가 엄청난 맛! 맛있어요!','먹기');if(C.full)palBark('full','배불러요, 이제 열심히 해 볼게요!','포만감');if(C.sat)palBark('sat','뭔가 더 강하게 내려칠 수 있을 것 같아요! 하지만.. 이제 조금 속이 안 좋네요.','포화');
  if(E){const g=gimOf(E);if(g==='guard')palBark('g_guard','위험해 보여요!','행동');if(g==='read')palBark('g_read','저 사람, 어디를 칠지 보고 있어요!','행동');if(g==='stagger')palBark('g_stag','뭔가 더 아플 것 같아요!','행동');}}
async function palHit(){const r=S.run,C=S.C,p=r.pal;if(!palUp())return;const E=C.E;if(!E||!alive(E))return;const Q=MATE[p.k]||MATE.girl;
  const atkC=(p.cards||[]).filter(c=>(CARDS[c.id].d||[]).some(x=>x.t==='atk'));if(!atkC.length&&!Q.die)return;
  const c=atkC.length?pick(atkC):null,die=c?CARDS[c.id].d.find(x=>x.t==='atk'):Q.die,cn=c?CARDS[c.id].name:Q.dn,st=palStats(),nm=mateN(p);
  /* 견습생 동료 기믹 — 졸업작품 생성 10% (성공하면 승급, 파벌은 카드 보관함 기준) · 실패하면 작품 던지기(명중률 -30%, 공격력 +50%) */
  let mul=1,accD=0;
  if(p.k==='cadet'&&(p.rank||0)<3){const f=rnd()<.1?cadetFac():null;
    if(f){p.rank=(p.rank||0)+1;p.fac=f;p.title=FAC_T[f][p.rank-1];toast('졸업작품',`견습생이 ${FAC_N[f]} ${p.title}(으)로 승급했다`);clog(`졸업작품 성공 — ${FAC_N[f]} ${p.title}`,'h');palSay('됐어요! 제 방향이 보여요!',true);palRender()}
    else{mul=1.5;accD=-30;palSay('작품 던질게요!',true)}}
  else palEv('follow');
  await wait(220);
  const v=rollDie(die)+gapP(st.atk,E.def),ch=Math.max(5,hitChance(st.acc,E.eva+E.evaB)+accD),hit=ri(1,100)<=ch;
  if(!hit){fxAt('enemy','빗나감','miss');clog(`${nm} · ${cn}${mul>1?' (작품 던지기)':''} → 빗나감`);return}
  const f=formula(v,0,st.atk,[],E.def),fin=Math.round(f.fin*mul),bl=Math.min(E.block,fin),loss=fin-bl;E.block-=bl;E.hp-=loss;E.dmgTurn=(E.dmgTurn||0)+loss;clog(`${nm} · ${cn}${mul>1?' (작품 던지기)':''} 주사위 ${v} → 피해 ${loss}`);fxAt('enemy',String(loss),'');sfx('hit');
  if(Q.kw&&E.hp>0)a2Hit(Q.kw,1,E);
  renderCombat();
  if(E.hp<=0&&!E.boss)E.dotKill=true;checkEnemy();await wait(160)}
async function palHurt(die){const C=S.C,E=C.E,r=S.run,p=r.pal,st=palStats();const v=eAdj(rollDie(die)),f=formula(v,0,E.atk,eTraits(),st.def),dmg=Math.round(f.fin*(E.dmgMul||1));await wait(240);p.hp-=dmg;clog(`${E.name}의 공격이 ${mateN(p)}에게 — 피해 ${dmg}`,'e');toast(mateN(p),`-${dmg}`);const box=$('#palbox');if(box){box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit')}
  if(p.hp<=st.maxHp*.5){p.away=true;palEv('out')}renderCombat();await wait(200);return 0}
let palIdleT=0;
const PAL_SOLO=['길가의 가판대를 들여다보고 있다.','주워 온 나사를 닦고 있다.','받은 물건을 이리저리 돌려 보고 있다.','할 일을 찾아 두리번거린다.'];
const PAL_BORED=['은인님... 아, 바쁘시구나.','돌멩이를 세고 있다. 다섯 개다.','심심해요... 아니에요, 괜찮아요.'];
function palIdle(){clearTimeout(palIdleT);const r=S.run;if(!r||!r.pal)return;const scr=S.screen;let n=0;
  const tick=()=>{if(S.screen!==scr||!S.run||!S.run.pal)return;palEv('idle');if(++n<6)palIdleT=setTimeout(tick,15000)};palIdleT=setTimeout(tick,12000)}
function openPalTab(){const r=S.run,p=r.pal,m=$('#modal'),fight=S.screen==='combat'&&S.C&&!S.C.over;m.hidden=false;S.prepTab='pal';const st=palStats();
  const say=S.palLine||MATE_SAY[p.k]||'주신 걸로 충분해요!';const row=(c,attr,lb)=>`<div class="cardpick">${staticCard(c.id,false,c)}<button class="plate-btn" ${attr}="${c.uid}">${lb}</button></div>`;
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead">${prepTabs(r,'pal')}<button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="psub">${mateN(p)}${p.k==='cadet'?` (${p.fac?FAC_N[p.fac]:'방향 없음'})`:''} · 공 ${st.atk} · 방 ${st.def} · 명중 ${st.acc} · 체력 ${st.maxHp}${p.first?` · 처음 받은 장비: ${GEAR[p.first]?GEAR[p.first].n:''}`:''} — "${say}"</div>
    <div style="overflow:auto;flex:1;min-height:0;display:block"><div class="ap-h">${MATE[p.k].n}에게 준 카드 ${p.cards.length}장</div><div class="cardgrid" style="overflow:visible;height:auto;max-height:none">${p.cards.map(c=>row(c,'data-pback','돌려받기')).join('')||'<div class="hint">아직 없음 · 공격 카드를 주면 함께 공격한다</div>'}</div>
    <div class="ap-h">카드 보관함</div><div class="cardgrid" style="overflow:visible;height:auto;max-height:none">${(r.store||[]).map(c=>row(c,'data-pgive','건네기')).join('')||'<div class="hint">비어 있음</div>'}</div>
    <div class="ap-h">${MATE[p.k].n}의 장비</div><div class="gb-g">${(p.gear||[]).map((k,i)=>`<button class="gb-c" data-pgb="${i}"><b>돌려받기</b><span>${GEAR[k].n}</span></button>`).join('')||'<div class="hint">없음</div>'}</div>
    <div class="ap-h">장비 보관함</div><div class="gb-g">${(r.bag||[]).map((k,i)=>GEAR[k]?`<button class="gb-c" data-pgg="${i}"><b>건네기</b><span>${GEAR[k].n}</span></button>`:'').join('')||'<div class="hint">비어 있음</div>'}</div>
    ${!fight&&r.mates&&Object.keys(r.mates).length?`<div class="ap-h">함께 갈 동료 바꾸기</div><div class="gb-g">${Object.keys(r.mates).map(k=>`<button class="gb-c" data-mswap="${k}"><b>함께 간다</b><span>${mateN(r.mates[k])}</span></button>`).join('')}</div>`:''}</div></div>`;
  bindPrepTabs(m);bindStatic(m);$('#mClose').onclick=()=>{S.palLine=null;S.prepTab='card';prepClose(fight)};
  m.querySelectorAll('[data-mswap]').forEach(b=>b.onclick=()=>{mateSwap(b.dataset.mswap);S.palLine=null;openPalTab()});
  m.querySelectorAll('[data-pgive]').forEach(b=>b.onclick=()=>{const c=r.store.find(x=>x.uid===+b.dataset.pgive);if(!c)return;r.store.splice(r.store.indexOf(c),1);p.cards.push(c);S.palLine=MATE_GIVE[p.k]||'';palEv('give');save();openPalTab()});
  m.querySelectorAll('[data-pback]').forEach(b=>b.onclick=()=>{const c=p.cards.find(x=>x.uid===+b.dataset.pback);if(!c)return;p.cards.splice(p.cards.indexOf(c),1);r.store.push(c);save();openPalTab()});
  m.querySelectorAll('[data-pgg]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pgg,k=r.bag[i];r.bag.splice(i,1);p.gear.push(k);S.palLine=p.k!=='girl'?MATE_GIVE[p.k]:p.first?`주신 걸로 충분해요! ${GEAR[p.first].n}도 아직 잘 있어요.`:'주신 걸로 충분해요!';p.first=p.first||k;save();openPalTab()});
  m.querySelectorAll('[data-pgb]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pgb,k=p.gear[i];p.gear.splice(i,1);r.bag.push(k);save();openPalTab()})}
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
