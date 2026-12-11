"use strict";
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
  if(key==='contract'){const ws=pick(Object.keys(CONTRACT_P));r.rushWs=ws;key=CONTRACT_P[ws]}
  const es=key==='server'?[makeEnemy('server'),makeEnemy('server'),makeEnemy('server')]:[makeEnemy(key)];r.at={kind:'combat',enemies:es,rush:i};save();startCombat(JSON.parse(JSON.stringify(es)))}
/* 2장 안내 창(니다벨리르 안내)은 지움 (12월 11일). 아래는 공방 구역에 처음 들어설 때의 한 줄 장면만 예약 */
function a2GuideRegion(reg){const r=S.run;if(!reg||reg==='C')return;r.flags.reg=r.flags.reg||{};if(!r.flags.reg[reg]){r.flags.reg[reg]=1;}if(r.floor>=10&&r.mode==='human'&&!r.flags['zn'+reg]){r.flags['zn'+reg]=1;r.pendZone=reg}}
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
/* 동료(리테 · 공방 동료 · 견습생 동료 · 동료 말풍선)는 삭제 (소유자 결정 12월 10일, 보류안). 말풍선 sayShow/sayHide는 다른 곳에서 씀 */
let palHide=0;
/* 말풍선 (V2.28, V2.29.49.13 수정) — 모든 화면 맨 앞, 조작을 막지 않음, 어디든 누르면 사라짐, 안 누르면 몇 초 뒤 사라짐 */
function sayShow(who,t){let L=$('#saylayer');if(!L){L=document.createElement('div');L.id='saylayer';L.hidden=true;stage.appendChild(L);
    /* V2.29.49.13: 말풍선은 조작을 막지 않음 — 어디를 누르든 말풍선이 닫히고, 누른 것은 그대로 눌림 */
    document.addEventListener('pointerdown',()=>{const l=$('#saylayer');if(l&&!l.hidden&&Date.now()-(l._t||0)>250)sayHide()},true)}
  L.innerHTML=`<div class="sb" role="button" tabindex="0"><i class="sbface">${faceHTML(who)}</i><div><b>${who}</b><span>${t}</span></div></div>`;L.hidden=false;L._t=Date.now();palHide=setTimeout(sayHide,Math.min(6500,2400+t.length*55))}
function sayHide(){const L=$('#saylayer');if(L)L.hidden=true}
/* ---- 전투 버튼: 세로 화면에서 체력창 바로 밑 ---- */
/* 세로 화면: 체력창에 줄이 늘면(상태이상 · 불씨가 많아 넘친 줄) 아래가 아니라 위로 자람 — 아래 버튼과 패를 덮지 않게, 적도 그만큼 올라섬 */
function ppGrowUp(pp){let x=0;if(pp&&!pp.hidden){const sc=S.scale||1,nm=pp.querySelector('.pp-name'),hp=pp.querySelector('.pp-hp');
    if(nm&&hp){const base=Math.max(nm.getBoundingClientRect().bottom,hp.getBoundingClientRect().bottom)+parseFloat(getComputedStyle(pp).paddingBottom)*UIZ*sc;x=Math.round((pp.getBoundingClientRect().bottom-base)/sc)}}
  if(!(x>=8))x=0;if(x===(S.ppx||0))return;S.ppx=x;stage.style.setProperty('--ppx',x+'px');
  if(S.C&&!S.C.over&&S.screen==='combat'){positionScene();renderFoeFigs();try{gapRender()}catch(e){}}}
function dockFit(){requestAnimationFrame(()=>{const a=$('#dockL'),b=$('#dockR'),pp=$('#ppanel');if(!a||!b||!pp)return;const on=S.orient==='port'&&S.screen==='combat';try{ppGrowUp(on?pp:null)}catch(e){}for(const e of[a,b]){if(on){const o=stage.getBoundingClientRect(),sc=S.scale||1,t=(pp.getBoundingClientRect().bottom-o.top)/sc+8;e.style.top=t/UIZ+'px';e.style.bottom='auto'}else{e.style.top='';e.style.bottom=''}}})}
/* ---- 상태이상 설명 창 ---- */
const STATUS_INFO=[[/^권역/,'남은 거리가 최대의 절반 이하인 적은 남은 거리가 1 줄 때마다 최대 체력 2% 피해 · 보스 1% · 전투 동안 유지'],[/^일격필살/,'광역 가중치가 없는 공격 카드의 공격 % 합 +30% · 전투 동안 유지'],[/^필살의 집념/,'이전에 공격한 대상에게 적중할 때마다 그 대상 명중률 +5%p 누적 · 대상마다 최대 +50%p · 전투 동안 유지'],[/^해수면/,'회피에 실패한 공격을 턴마다 한 번 흘려 넘김 · 회피 불가 공격 제외 · 전투 동안 유지'],[/^몰아치는 격류/,'공격 시 25% 확률로 남은 거리 감소 2배, 데미지 2배'],[/^전설/,'준 데미지 누적 1000당 1단계, 최대 2 · 매 턴 단계만큼 불씨 +1, 드로우 +1'],[/^무아지경/,'준 데미지의 10%를 방어도로 획득'],[/^방어도 획득 불가/,'신검합일 사용 후 2턴간 방어도를 얻지 못함'],[/^합성 재료/,'합성에 쓴 카드는 2턴 동안 패에서 제외, 그 뒤 버린 패로 돌아옴'],[/^궁극기 \d+턴 뒤 복귀/,'쓴 궁극기는 2턴 동안 패에서 제외, 그 뒤 버린 패로 돌아옴'],[/노르드교 조잡한 단검/,WEAPON.n_dagger.t],[/^표식/,'맞힐 때마다 단계 상승 · 단계 1당 받는 데미지 +10% · 한 턴 동안 맞지 않으면 소멸'],[/약점 노출/,'이번 턴 유지'],[/^힘/,'위력 +1 · 턴 종료 시 소멸'],[/흘려 베기/,'회피 시 반격'],[/^처단/,'피해 3번 시 처단 사용 가능'],[/방어도 감소/,'턴마다 얻는 방어도 감소'],[/방어도/,'피해를 먼저 대신 받음 · 다음 턴 시작 시 50%만 남음'],[/회피/,'높을수록 공격이 빗나감 · 회피 주사위는 한 턴 최대 +30'],[/^허약/,'공격 데미지 -10% · 최대 10 · 턴 종료 시 소멸'],[/약화/,'위력 -1 · 턴 종료 시 소멸'],[/취약/,'받는 데미지 +10% · 최대 10 · 턴 종료 시 소멸'],[/전격/,'쌓인 만큼 고정 피해'],[/소각/,'턴마다 불타는 피해 · 냉매로 중화'],[/증기/,'증기 1당 받는 피해 +10% · 턴 종료 시 10 이상이면 10 소모해 열기 1'],[/열기/,'열기 1당 공격 주사위 +1 · 턴마다 1 감소 · 증기 10으로만 획득'],[/냉동/,'1턴 행동 불가 · 얼어 있을 때 공격받으면 깨짐 2단계 상승'],[/냉매/,'냉매 1당 남은 거리 +1, 불씨 -1 · 3 이상이면 냉동 · 소각 중화'],[/깨짐/,'1단계당 받는 피해 +50%'],[/먹기/,'음식 카드로 쌓임 · 턴이 끝나면 포만감으로 바뀜'],[/예술적 감각/,'같은 카드 또는 다른 카드 3번 연속 사용 시 상승 · 1당 드로우 +1, 불씨 +1 · 3이면 작품 준비 카드 생성'],[/작품 준비/,'턴마다 5~20% 확률로 작품-완성 · 턴이 지나도 유지'],[/작품/,'패에 있으면 공격 위력 +200%, 드로우 +3, 불씨 +2'],[/송출 대기/,'다음 행동 위력 +50%'],[/버팀/,'방어도가 다음 턴에도 전부 유지'],[/마비/,'명중 -10'],[/궁니르-명중/,'쌓인 만큼 궁니르 공격 연속'],[/복수심/,'맞을수록 공격 강화'],[/유희/,'쌓인 만큼 피해 증가'],[/단련/,'방패 찍기의 고정 피해 증가'],[/반동/,'공격받으면 그만큼 반사'],[/명령-보호|은빛 기사/,'은빛 기사가 살아 있는 동안 순수유물주의자의 피해를 대신 받음 · 50%는 전부, 50%는 75%를 대신 받고 나머지만 보스가 받음 · 대신 받은 기사는 다음 턴 행동 불가 · 기사는 대상 지정 불가'],[/페이즈/,'보스의 현재 단계'],[/분노/,'특수무기 사용 시마다 상승 · 3이면 이성 상실']];
function statusRule(t){if(TRAITS[t])return TRAITS[t].text;for(const[re,x]of STATUS_INFO)if(re.test(t))return x;for(const k in KW)if(KW[k].n===t)return KW[k].t;return''}
function stSheet(items,anchor){let b=$('#stsheet');if(!items){if(b)b.hidden=true;return}if(!b){b=document.createElement('div');b.id='stsheet';stage.appendChild(b);b.addEventListener('pointerdown',e=>e.stopPropagation())}
  b.innerHTML=items.map(([n,x])=>`<div><b>${n}</b><span>${x||'설명이 아직 없습니다.'}</span></div>`).join('');b.hidden=false;b.scrollTop=0;setTimeout(()=>tbEv('sheet'),0);
  const o=stage.getBoundingClientRect(),a=anchor.getBoundingClientRect(),sc=S.scale||1,w=440,h=Math.min(260,b.offsetHeight||260),W=o.width/sc,H=o.height/sc;let x=clamp((a.left-o.left)/sc+(a.width/sc)/2-w/2,12,W-w-12),y=(a.bottom-o.top)/sc+8;if(y+h>H-12)y=Math.max(60,(a.top-o.top)/sc-h-8);b.style.left=x+'px';b.style.top=y+'px';b.style.width=w+'px'}
stage.addEventListener('click',e=>{const kfg=e.target.closest('.knfig');if(kfg&&S.C){e.stopPropagation();stSheet([['명령-보호',statusRule('명령-보호')]],kfg);return}const sh=$('#stsheet');if(sh&&!sh.hidden&&!e.target.closest('#stsheet')){sh.hidden=true}
  const kwE=e.target.closest('.kwt[data-kw]');if(kwE&&!kwE.closest('#hand')){e.stopPropagation();e.preventDefault();stSheet([[kwE.dataset.kw,kwE.dataset.kx||statusRule(kwE.dataset.kw)]],kwE);return}
  const ch=e.target.closest('.chip');
  /* 상태 칩 — 따로 뜨던 작은 설명 창 대신 그 캐릭터의 상태창을 엶 (칩과 캐릭터의 누를 자리가 겹쳐 엉뚱한 창이 열리던 것) */
  if(ch&&S.C&&!S.C.over&&S.screen==='combat'&&ch.closest('#echips,#ppanel,#foefigs')){const t=chipText(ch),uf=ch.closest('.ufoe'),me=!!ch.closest('#ppanel'),f=me?null:uf?figFoes()[+uf.dataset.foe]:S.C.E;
    if(me||(f&&alive(f))){e.stopPropagation();if(me)openMePanel(t);else openFoePanel(f,null,t);setTimeout(()=>tbEv('sheet'),0);return}}
  if(ch&&ch.closest('#echips,#ppanel,#foebar,#foefigs')){e.stopPropagation();const box=ch.parentElement,all=[...box.querySelectorAll('.chip')],sorted=[ch,...all.filter(x=>x!==ch)];stSheet(sorted.map(x=>{const t=chipText(x),sv=x.classList.contains('kw')&&x.querySelector('svg');return[(sv?sv.outerHTML:'')+t,statusRule(t)]}),box);return}
  const it=e.target.closest('#intent');if(it&&S.C&&S.C.E&&ACT[S.C.E.intent]){e.stopPropagation();const E=S.C.E,g=gimOf(E),a=ACT[E.intent];stSheet([[E.intent,a.tag||(a.k==='atk'?'공격한다.':a.k==='def'?'방어도를 얻는다.':'효과를 발휘한다.')],...(g?[[GIM[g].n,GIM[g].t]]:[])],it)}},true);
/* 여관 — 2장 상점 막에 들어가면 25%로 여관. 5단화로 최대 체력 15% 회복, 쉴 때마다 8시간이 지나 주가가 움직임 */
