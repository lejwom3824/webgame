"use strict";
/* ================= hand ================= */
const handEls=new Map();
function costHTML(c){
  const k=costOf(c);
  if(k.none)return`<div class="cost none"></div>`;
  if(k.hp!=null)return`<div class="cost hp${k.down?' down':''}"><b>HP<br>${k.pct}%</b></div>`;
  return`<div class="cost${k.down?' down':''}"><b>${k.e}</b></div>`;
}
/* 카드 그림 — 사용자가 보내 주면 카드 id별로 넣음 (지금은 빈 틀) */
const CARD_ART={};
const CARD_FRONT={"어설픈 베기":"어설프게 베어 피해를 입힙니다","막기":"공격을 막습니다","숨 고르기":"카드를 뽑습니다","찌르기":"적을 가볍게 타격합니다","연속 베기":"적을 2회 타격합니다","내려찍기":"적을 강하게 타격합니다","방패 세우기":"공격을 단단히 막습니다","빈틈 노리기":"적을 타격하고 취약하게 만듭니다","레미 공방의 건빵":"체력을 조금 회복합니다","노른교의 기도":"공격을 막고 카드를 뽑습니다","몸 낮추기":"공격을 피할 준비를 하고 조금 막습니다","흘려 베기":"공격을 피할 준비를 하고 적을 타격합니다","정리":"카드를 버리고 그만큼 새로 뽑습니다","스타인러 공방의 증기 장치":"다음 턴 불씨를 늘립니다","크리밀라 공방의 모조 무구":"적을 강하게 타격하고 특수무기 카드를 가져옵니다","아쉬부티 공방의 파편 장식":"다음 카드의 불씨를 줄입니다","등반가의 갈고리":"적을 타격합니다","단련":"이번 전투 동안 공격 카드가 강해집니다","글레이프니르의 실":"적의 다음 행동을 취소합니다","드라우프니르의 파편":"패의 카드를 복제합니다","결계의 기억":"매 턴 방어도를 얻습니다","미미르의 한 모금":"카드를 많이 뽑는 대신 최대 체력을 잃습니다","베기":"깔끔하게 베어 피해를 입힙니다","갈라내기":"세게 갈라 큰 피해를 입힙니다","일섬":"순식간에 베어 피해를 입힙니다","검도-정석":"베면서 몸을 지킵니다","검도-변화":"베고, 다시 벱니다","피륙":"살을 찢어 큰 피해를 입힙니다","도려내기":"깊게 도려내 큰 피해를 입힙니다","대절단":"크게 베어 압도적인 피해를 입힙니다","고치":"다음 턴을 쉬고 그다음 턴에 크게 강해집니다","후긴의 눈":"적 전체에 궁니르-명중을 부여합니다","무닌의 기억":"버린 투척 카드를 되찾고 카드를 뽑습니다","아홉 밤의 매달림":"체력을 바쳐 궁니르-명중 한도를 늘립니다","슬레이프니르":"8회 타격하며 궁니르-명중을 쌓습니다","메긴기요르드":"빗나갈수록 다음 공격이 강해집니다","야른그레이프르":"묠니르를 바로 되찾고 불씨와 카드를 얻습니다","염소 구이":"유희만큼 체력을 회복합니다","뇌우":"적 전체의 전격을 2배로 만듭니다","무스펠의 숨":"적 전체와 나를 불태웁니다","재가 된 이름":"적의 소각을 전부 터뜨립니다","흉내 낸 칼날":"처치한 적의 공격을 따라 합니다","꺼지지 않는 불씨":"매 턴 적을 불태웁니다","뽑힌 칼은":"체력을 써서 강하게 타격합니다","아물지 않는 상처":"체력을 써서 타격하고 적의 회복을 막습니다","신념의 균열":"체력이 낮을 때 이번 턴 체력 소모를 없앱니다","거인의 식탁":"체력을 써서 강하게 타격합니다","압력 배출":"증기를 없애고 그만큼 방어도를 얻습니다","과열 가동":"증기를 얻고 카드를 뽑습니다","냉각수 밸브":"적을 식히고 증기를 줄이며 불씨를 얻습니다","수동 피스톤":"적을 3회 타격합니다","냉기 분사":"적을 식히고 카드를 뽑습니다","온기 주머니":"냉기를 없애고 카드와 불씨를 얻습니다","체온 유지":"매 턴 냉매를 줄이고 방어도를 얻습니다","얼음 깨기":"적을 강하게 타격합니다","진열대":"예술적 감각을 얻고 카드를 뽑습니다","해설":"다음 카드 2장의 불씨를 줄이고 카드를 뽑습니다","감정서":"패의 카드에 특수능력을 붙입니다","유물 모사화":"특수무기 카드의 효과를 발동합니다","고기 수프":"체력을 회복하고 배를 채웁니다","진한 차":"불씨를 얻고 배를 조금 채웁니다","보존식":"체력을 회복하고 배를 채웁니다","레미 정식":"배를 크게 채우고 이번 전투 동안 강해집니다","모조 전격":"적을 타격하고 전격을 부여합니다","모조 소각":"적을 크게 불태웁니다","시제품":"적에게 무작위 나쁜 효과를 3개 겁니다","모조 필중":"방어도를 무시하고 반드시 맞힙니다","작품 준비":"언젠가 작품으로 완성됩니다","작품-완성":"패에 있으면 공격이 크게 강해집니다","꼬마 드워프의 망치질":"적을 타격하고 증기를 얻습니다","증기 밸브 잠금":"공격을 막고 증기를 얻습니다","압력계 확인":"공격을 막습니다","증기 장막":"공격을 피할 준비를 하고 증기를 얻습니다","응급 용접":"체력을 회복하고 증기를 얻습니다","증기 분사기":"적에게 증기를 뿜습니다","수동 크랭크":"불씨를 얻고 증기도 얻습니다","배기관 청소":"증기를 줄이고 카드를 뽑습니다","마스터의 한 수":"적을 강하게 타격합니다","마이티의 망치":"열기를 모두 써서 적을 매우 강하게 타격합니다","증기 갑주":"턴이 끝날 때 증기만큼 방어도를 얻습니다","연막 배출":"공격을 잘 피할 준비를 하고 증기를 줄입니다","장인의 휴식":"체력을 크게 회복하고 증기를 얻습니다","엘더의 조언":"카드를 많이 뽑고 증기를 얻습니다","장인의 고집":"열기 한도를 늘리고 열기가 줄지 않습니다","고드름 던지기":"적을 타격합니다","눈벽 쌓기":"공격을 막고 적을 식힙니다","냉각관 연결":"공격을 막고 적을 식힙니다","눈보라 속으로":"공격을 피할 준비를 하고 적을 식힙니다","얼음 찜질":"체력을 회복하고 냉매를 줄입니다","연차 수당":"3턴째부터 불씨와 카드를 얻습니다","따뜻한 한마디":"냉매를 줄이고 체력을 조금 회복합니다","화가 난 고참":"적을 강하게 타격합니다","눈사태":"깨짐을 모두 써서 적을 매우 강하게 타격합니다","얼음판":"공격을 잘 피할 준비를 하고 적의 다음 공격을 빗나가게 합니다","뜨거운 국물":"체력을 크게 회복하고 냉매를 없앱니다","고참의 경고":"적을 깨뜨리고 다음 공격을 빗나가게 합니다","24시간 냉각기":"매 턴 적을 식힙니다","살아남은 자":"전투가 길어질수록 공격 카드가 강해집니다","납치 권유":"적을 타격하고 다음 공격을 빗나가게 합니다","아카데미 교재":"공격을 막습니다","특색 있는 의상":"공격을 피할 준비를 하고 조금 막습니다","치유의 실":"체력을 회복합니다","곡해 주입":"적을 약화시키고 취약하게 만듭니다","억지 해석":"예술적 감각을 얻고 카드를 버립니다","실 한 가닥":"카드를 뽑습니다","고증 완료":"적을 강하게 타격합니다","실 위로 걷기":"공격을 잘 피할 준비를 하고 카드를 뽑습니다","봉합":"체력을 크게 회복하고 약화와 취약을 없앱니다","전시 개막":"예술적 감각을 크게 얻습니다","강제 강의":"적의 행동을 늦추고 취약하게 만듭니다","선택받은 실":"매 턴 카드를 더 뽑습니다","비누":"나쁜 효과를 전부 씻어내고 카드를 뽑습니다","국자 들기":"적을 타격합니다","식감 찍어내기":"공격을 막고 배를 조금 채웁니다","미끄러운 기름":"공격을 피할 준비를 하고 배를 조금 채웁니다","퇴비 수프":"체력을 회복하고 배를 채웁니다","진흙 경단":"체력을 조금 회복하고 배를 조금 채웁니다","불량 식품":"배를 채우는 대신 다음 턴 불씨가 줄어듭니다","야간 교대":"체력을 써서 카드를 뽑습니다","공방 없는 노동":"적을 3회 타격합니다","무쇠 솥":"공격을 단단히 막습니다","몸 낮춘 노동":"공격을 잘 피할 준비를 하고 체력을 회복합니다","경험 찍어내기":"체력을 회복하고 배를 채우며 카드를 뽑습니다","과식":"체력을 써서 배를 크게 채웁니다","쉬지 않는 노동":"매 턴 배를 채웁니다","기도":"공격을 막습니다","냉각통 내려놓기":"공격을 막습니다","시식":"공격을 막습니다","실 걸기":"공격을 막습니다","원전 대조":"공격을 막습니다","움츠리기":"공격을 막습니다","지팡이":"적을 타격합니다","증기 분사":"적을 타격합니다","압력 렌치":"적을 타격합니다","냉매 투척":"적을 타격합니다","국자 내려치기":"적을 타격합니다","북 던지기":"적을 타격합니다","액자 휘두르기":"적을 타격합니다","복원 망치":"적을 타격합니다","시제품 시험":"적을 타격합니다","실패작 던지기":"적을 타격합니다","주먹질":"적을 타격합니다","불씨":"적을 가볍게 타격합니다","기습":"적을 2회 타격합니다"};
const frontOf=d=>CARD_FRONT[d.name]||d.front||(d.type==='atk'?'적을 타격합니다':d.type==='def'?'공격을 막습니다':'효과를 발휘합니다');
/* 카드 기준 적 — 마지막으로 상태창을 본 적, 본 적이 없거나 그 적이 쓰러졌으면 첫 번째 적 */
function refFoe(){const C=S.C;if(!C)return null;const r=C.refFoe;if(r&&alive(r)&&foes().includes(r))return r;return liveFoes()[0]||C.E}
function atRef(fn){const C=S.C,prev=C.E,f=refFoe();if(f)C.E=f;try{return fn()}finally{C.E=prev}}
const liveCard=inst=>!!(inst&&S.C&&!S.C.over&&S.screen==='combat'&&S.C.hand&&S.C.hand.includes(inst));
/* 위력 — 내 버프·디버프와 기준 적의 조건을 모두 적용한 값 (공격레벨·적 방어 감소는 제외) */
function cardPower(c,x){const o=cardStrikeOpts(c),[a,b]=pDieRange(x),sc=atkScale()*(o.scale||1),ms=masterOn()?3:1,oo={...o,nul:nulled(c)};
  const tt=pTraits(o),m=Math.max(0,1+tt.filter(t=>!t.r).reduce((s,t)=>s+t.v,0))*Math.max(0,1+tt.filter(t=>t.r).reduce((s,t)=>s+t.v,0))*(o.x||1)*trMul(),f=v=>Math.max(0,Math.round((Math.round(pAdj(v,oo,b)*sc*ms)+o.flat)*m));return[f(a),f(b)]}
/* 카드 앞면 수치 — 전투 중 패에 있으면 적용된 값, 그 밖에는 기본 값 */
function frontVals(id,inst){const live=liveCard(inst),dice=((live?cdef(inst):CARDS[id]).d)||[];if(!dice.length)return'';
  const g=[];for(const x of dice){const l=g[g.length-1];if(l&&l.t===x.t&&l.a===x.a&&l.b===x.b)l.n++;else g.push({...x,n:1})}
  if(live&&id==='s2_piston'&&(S.C.heat||0)>0)g.forEach(x=>{if(x.t==='atk')x.n=5});
  return g.map(x=>{let lo=x.a,hi=x.b,cls='';
    if(live){if(x.t==='atk')[lo,hi]=atRef(()=>cardPower(inst,x));else if(x.t==='def'){const f=v=>Math.round(v*(pt('defUp')?1.25:1)*(pt('defDown')?.75:1));lo=f(x.a);hi=f(x.b)}
      cls=lo+hi>x.a+x.b?' up':lo+hi<x.a+x.b?' dn':''}
    return`<span class="cv ${x.t}${cls}">${x.t==='atk'?'위력':x.t==='def'?'방어':'회피'} <em>${lo===hi?lo:`${lo}~${hi}`}</em>${x.n>1?` × ${x.n}`:''}</span>`}).join('')}
/* 카드 조건 — 지금 켜진 조건은 뒷면에서 빛남 (결과로 정해지는 조건은 미리 켜지지 않음) */
const otherSame=(c,C)=>C.hand.some(x=>x.id===c.id&&x.uid!==c.uid);
const CARD_COND=[
  [/방어 카드로 방어도를 얻었으면/,(c,C)=>!!C.blockGot],
  [/패에 (같은 카드|파편|다른 실 한 가닥)(이|가) 있으면/,otherSame],
  [/^없으면 모든 카드/,(c,C)=>!otherSame(c,C)],
  [/약점 노출 대상에게/,(c,C,E)=>pExpo(E)],
  [/표식이 있으면/,(c,C,E)=>!!(E.pmk&&E.pmk.lv>0)],
  [/노르드교에게/,(c,C,E)=>!!E.nord],
  [/대상의 현재 체력이 더 높으면/,(c,C,E,r)=>E.hp>r.hp],
  [/체력 25% 이하일 때/,(c,C,E,r)=>r.hp<=r.maxHp*.25],
  [/열기가 있으면/,(c,C)=>(C.heat||0)>0],
  [/대상이 냉동이면/,(c,C,E)=>!!(E.frozen||E.frozeSkip)],
  [/(\d+)턴째부터/,(c,C,E,r,m)=>C.turn>=+m[1]],
  [/세 번째 사용시/,(c,C)=>((C.useN&&C.useN[c.id])||0)===2],
  [/작품-완성이나 작품-준비가 있으면/,(c,C)=>C.hand.some(x=>x.id==='art_wip'||x.id==='art_done')],
  [/작품-준비가 있으면/,(c,C)=>C.hand.some(x=>x.id==='art_wip')],
  [/작품-완성이 있으면/,(c,C)=>C.hand.some(x=>x.id==='art_done')],
  [/^패에 있으면/,()=>true],
  [/적중 시|적중 실패 시|치명타 시|회피 성공 시|처치 시|이상이면/,()=>false]];
function condOn(p,inst){const k=CARD_COND.find(([re])=>re.test(p));if(!k)return null;if(!liveCard(inst))return false;const m=p.match(k[0]);try{return!!atRef(()=>k[1](inst,S.C,S.C.E,S.run,m))}catch(e){return false}}
/* 카드 뒷면 글 — 기본 수치와 조건 */
function cardLines(d,inst){
  return d.text.split('\n').map(l=>`<span class="ln">${l.split(', ').map(p=>{const on=condOn(p,inst);
    const t=p.replace(/공격 (\d+)~(\d+)/g,'위력 $1~$2').replace(/(\d+)~(\d+)/g,'<span class="rng">$1~$2</span>');
    return on==null?t:`<span class="cd${on?' on':''}">${t}</span>`}).join(', ')}</span>`).join('<br>')}
function facesHTML(id,costBlock,inst,n=1){
  const d=CARDS[id],nm=cardName(id,inst)+(n>1?` ×${n}`:'');const long=false;
  const rd=inst&&S.C&&S.screen==='combat'&&S.C.redef&&S.C.redef[inst.uid];
  const txt=(rd?`<span class="modline">재정의${rd.dc?` · 불씨 ${rd.dc>0?'+1':'-1'}`:''}${rd.swap?' · 공격↔방어':''}</span><br>`:'')+(inst&&S.C&&S.C.nullKinds&&S.screen==='combat'&&S.C.hand&&S.C.hand.includes(inst)&&nulled(inst)?'<span class="modline">무효로 정의됨 — 주사위 값 0</span><br>':'')+kwDeco(cardLines(d,inst));const dense=false;
  const tl=(RAR_LABEL[d.rar]?`${RAR_LABEL[d.rar]} · ${TYPE_LABEL[d.type]}`:TYPE_LABEL[d.type]);
  return`<div class="lift"><div class="inner">
    <div class="face front r-${d.rar} gr-${cardGrade(id)||'none'} t-${d.type}">${costBlock}<div class="cname${long?' long':''}"><span>${nm}</span></div><div class="art">${CARD_ART[id]?`<img src="${CARD_ART[id]}" alt="">`:''}</div>${(fv=>`<div class="ctext${fv?' hasv':''}"><div><div class="cfx">${kwDeco(frontOf(d))}</div>${fv?`<div class="cvals">${fv}</div>`:''}</div></div>`)(frontVals(id,inst))}<div class="ctype">${tl}</div><div class="marks"></div></div>
    <div class="face back r-${d.rar} gr-${cardGrade(id)||'none'} t-${d.type}"><div class="bname">${nm}</div><div class="btext${dense?' dense':''}"><div>${txt}</div></div></div>
  </div></div>`;
}
/* 카드 앞면 주사위 — 전투 중이면 예상 피해 범위와 적중률을 함께 표시 */
function diceRowHTML(id,inst){
  const d=CARDS[id];if(!d.d||!d.d.length)return'';
  const C=S.C,live=inst&&C&&!C.over&&C.hand&&C.hand.includes(inst)&&S.screen==='combat';
  const g=[];for(const x of d.d){const l=g[g.length-1];if(l&&l.t===x.t&&l.a===x.a&&l.b===x.b)l.n++;else g.push({...x,n:1})}
  return g.map(x=>{let p='';
    if(live&&S.screen==='combat'){
      if(x.t==='atk'){const v=pPreview(inst,x);p=`<span><em>${v.lo}~${v.hi}</em> · 적중 ${v.ch}%</span>`}
      else if(x.t==='def'){const f=v=>Math.round(v*(pt('defUp')?1.25:1)*(pt('defDown')?.75:1));p=`<span><em>+${f(x.a)}~${f(x.b)}</em></span>`}
      else{const room=Math.max(0,EVA_DICE_CAP-C.evaB);p=`<span>적중 ${eHit(C.E)}→<em>${eHit(C.E,0,Math.min(x.b,room))}%</em></span>`}}
    if(!p)return'';
    return`<div class="dz ${x.t}"><b>${x.t==='atk'?'예상 피해':x.t==='def'?'방어도':'적 적중'}${x.n>1?` ×${x.n}`:''}</b>${p}</div>`}).join('');
}
function staticCard(id,showBack,inst){
  const d=CARDS[id],lt=0;
  let cb;
  if(d.unplayable)cb='<div class="cost none"></div>';
  else cb=`<div class="cost${lt?' down':''}"><b>${Math.max(0,(d.cost||0)-lt)}</b></div>`;
  return`<div class="scard${showBack?' flipped':''}" tabindex="0" role="button" aria-label="${cardName(id,inst)}: ${d.text.replace(/\n/g,' ')}">${facesHTML(id,cb,inst)}</div>`;
}
function flipCard(el){if(REDUCED){el.classList.toggle('flipped');return}if(el.classList.contains('turning'))return;el.classList.add('turning');setTimeout(()=>el.classList.toggle('flipped'),150);setTimeout(()=>el.classList.remove('turning'),310)}
/* 앞면 글이 넘치면 효과 문장을 한 줄로 줄임 */
function fitFront(root){if(!root)return;root.querySelectorAll('.ctext.hasv').forEach(t=>{if(!t.clientHeight)return;t.classList.remove('fit','fit2');if(t.scrollHeight>t.clientHeight+1){t.classList.add('fit');if(t.scrollHeight>t.clientHeight+1)t.classList.add('fit2')}})}
function bindStatic(root){fitFront(root);root.querySelectorAll('.scard').forEach(el=>{const f=()=>flipCard(el);el.addEventListener('click',f);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})})}
/* 같은 카드는 한 뭉치로 묶음 (찌르기 ×2) — 뭉치는 한 번에 모두 사용, 행동 포인트도 장수만큼 줄어듦 */
function stackKey(c){const C=S.C;return[c.id,(c.mods||[]).join(','),c.temp?'t':'',C.seal&&C.seal[c.uid]?'s'+C.seal[c.uid]:'',C.brand&&C.brand.includes(c.uid)?'b':'',c.w||''].join('|')}
/* 뭉치 합성 (임시) — 같은 카드 3장이 패에 모이면 합성 카드로 바뀜 */
const FUSE={hm_spin:{n:3,into:'hf_spin'},hm_lift:{n:3,into:'hf_big'},hm_throw:{n:3,into:'hf_inert'},hm_drop:{n:3,into:'hf_heavy'},ms_split:{n:3,into:'f_ryeo'},ms_flash:{n:3,into:'f_dae'},ms_kendo:{n:3,into:'f_shin'},ms_kendo2:{n:3,into:'f_yeon'},sp_push:{n:3,into:'sp_zone'},sp_first:{n:3,into:'sp_tri'},sp_focus:{n:3,into:'sp_pierce'},sp_swirl:{n:3,into:'sp_wave'}};
/* 연속절단: 코스트 1 + 합성 뒤 패에 남는 다른 카드 수 */
const fuseCost=into=>into==='f_yeon'?1+Math.max(0,S.C.hand.length-3):(CARDS[into].cost||0);
const fusionOpen0=()=>!!(S.run&&(S.run.fuseOpen||['ms','msP','msH'].some(k=>S.run[k]&&S.run[k].step>=5)));
const fusionOpen=()=>!!(S.run&&(S.run.train||fusionOpen0()));
function handStacks(){const C=S.C,m=new Map();for(const c of C.hand){const k=stackKey(c);if(!m.has(k))m.set(k,[]);m.get(k).push(c)}
  const out=[];for(const[key,cards]of m){const f=S.screen==='combat'&&fusionOpen()&&FUSE[cards[0].id];
    if(f&&cards.length>=f.n&&!(cards[0].mods||[]).length&&!cards[0].temp){out.push({key:key+'|F',cards:cards.slice(0,f.n),fuse:f.into});if(cards.length>f.n)out.push({key,cards:cards.slice(f.n)})}
    else out.push({key,cards})}
  return out}
const fuseCanPlay=into=>{const C=S.C;return C.phase==='player'&&!C.over&&C.energy>=fuseCost(into)};
const stackOf=uid=>{for(const[k,el]of handEls){if(el._uids&&el._uids.includes(uid))return el}return null};
function renderHand(){
  const C=S.C,hand=$('#hand'),st=handStacks(),keys=new Set(st.map(x=>x.key));
  for(const[k,el]of handEls)if(!keys.has(k)){el.remove();handEls.delete(k)}
  st.forEach(({key,cards,fuse})=>{
    const c=cards[0],n=cards.length,html=fuse?facesHTML(fuse,`<div class="cost"><b>${fuseCost(fuse)}</b></div>`,null,1):facesHTML(c.id,costHTML(c),c,n),sig=html;
    let el=handEls.get(key);
    if(!el){el=document.createElement('div');el.className='card';el.dataset.key=key;el._sig='';
      const o=L[S.orient];el.style.transform=`translate(${o.W-120}px,${o.H+40}px) rotate(10deg)`;
      hand.appendChild(el);handEls.set(key,el);bindCard(el,key);}
    el._uids=cards.map(x=>x.uid);el._fuse=fuse||null;
    if(el._sig!==sig){el._sig=sig;el.innerHTML=html}
    else if(!fuse){const cb=el.querySelector('.cost');const tmp=document.createElement('div');tmp.innerHTML=costHTML(c);cb.replaceWith(tmp.firstChild);
      const dr=el.querySelector('.dicerow');if(dr)dr.innerHTML=diceRowHTML(c.id,c)}
    el.classList.toggle('stack',n>1);el.classList.toggle('fused',!!fuse);el.dataset.n=n;el.classList.toggle('wk',!fuse&&cdef(c).type==='atk'&&(C.pWkF||0)>(C.pStr||0));
    const why=C.phase==='player'&&!C.over?(fuse?(fuseCanPlay(fuse)?null:'x'):canPlay(c)):'x';
    el.classList.toggle('cant',!!why&&C.phase==='player');
    {const ty=(fuse?CARDS[fuse]:cdef(c)).type,gt=why?'':({atk:'atk',def:'def'}[ty]||'sup');if(gt){if(el.dataset.gl!==gt)el.dataset.gl=gt}else if(el.dataset.gl)delete el.dataset.gl;}
    const marks=[];
    if(C.seal[c.uid])marks.push(`<span class="mark seal">봉인 ${C.seal[c.uid]}</span>`);
    if(C.brand.includes(c.uid))marks.push(`<span class="mark brand">낙인</span>`);
    if(c.temp)marks.push(`<span class="mark temp">복제</span>`);
    {const jm=!fuse&&jcMark(c);if(jm)marks.push(jm.m);el.classList.toggle('jc-warn',!!jm&&jm.cls==='jc-warn');el.classList.toggle('jc-lock',!!jm&&jm.cls==='jc-lock')}
    {const pk=C.select&&C.select.pick?cards.filter(x=>C.select.pick.includes(x.uid)).length:0;if(pk)marks.push(`<span class="mark temp">버림 ${pk}</span>`);el.classList.toggle('picked',pk>0)}
    el.querySelector('.marks').innerHTML=marks.join('');
    el.classList.toggle('sealed',!!C.seal[c.uid]);
  });
  fitFront(hand);requestAnimationFrame(layoutHand);
}
function handPos(i,n){
  const o=L[S.orient],cw=16.8*o.cfs,ch=23.6*o.cfs,mid=(n-1)/2,off=i-mid;
  /* 겹친 카드 뭉치 — 부채꼴로 겹쳐 펼치고, 마우스를 올린 카드만 앞으로 나옴 */
  if(S.orient==='land'){
    const hw=760-(UIZ-1)*300,hc=800-(UIZ-1)*50,sp=n>1?Math.min(cw*.98,(hw-cw)/(n-1)):0,rr=Math.min(4,24/Math.max(1,n));
    return{x:hc-cw/2+off*sp,y:o.H-ch*1.12-12+off*off*2.2,r:off*rr};
  }
  const sp=n>1?Math.min(cw*.92,(860-cw)/(n-1)):0,rr=Math.min(5,30/Math.max(1,n));
  return{x:450-cw/2+off*sp,y:handPortY()+Math.min(60,off*off*3),r:off*rr};
}
function layoutHand(){
  const C=S.C;if(!C)return;
  const st=handStacks(),n=st.length;
  st.forEach(({key},i)=>{const el=handEls.get(key);if(!el||el.classList.contains('dragging')||el.classList.contains('zoom'))return;
    const p=handPos(i,n);el.style.transform=`translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`;el.style.zIndex=10+i;});
}
/* 뭉치는 묶음 표시 — 쓰면 1장만 나가고 나머지는 패에 남음 */
async function playStack(uids){return playCard(uids[0])}
async function playFused(uids,into){
  const C=S.C;if(!fuseCanPlay(into)||S.busy)return;
  const cards=uids.map(u=>C.hand.find(x=>x.uid===u)).filter(Boolean);if(cards.length<uids.length)return;
  /* 합성 고유 카드: 재료 3장은 2턴 동안 패에서 제외, 그 뒤 버린 패로 돌아옴 */
  for(const c of cards){C.hand.splice(C.hand.indexOf(c),1);(C.lockDisc=C.lockDisc||[]).push({c,t:C.turn+3})}
  const f={uid:UID++,id:into,mods:[],fusedTmp:true};C.hand.push(f);
  clog(`합성: ${CARDS[cards[0].id].name} ${cards.length}장 → 「${CARDS[into].name}」`,'h');toast('합성',`「${CARDS[into].name}」`);
  try{await playCardRaw(f.uid,{noTick:true})}catch(e){console.error(e);clog('오류: '+e.message,'e')}finally{S.busy=false}
  for(const a of[C.disc,C.exh,C.hand]){const i=a.indexOf(f);if(i>=0)a.splice(i,1)}
  tutEvent('fuse');
  if(S.C===C&&!C.over&&!C.dead&&S.run.hp>0)await apTick((CARDS[into].ap||1)*(C.lastStorm?2:1));
  if(S.C&&!S.C.over)renderCombat();
}
let drag=null;
function bindCard(el,key){
  const first=()=>{const C=S.C;return C&&el._uids?C.hand.find(x=>x.uid===el._uids[0]):null};
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag)el.classList.add('hover')});
  el.addEventListener('pointerleave',()=>el.classList.remove('hover'));
  el.addEventListener('pointerdown',e=>{
    if(drag&&(!document.contains(drag.el)||drag.el===el))drag=null;
    if(e.button>0||drag)return;
    const C=S.C;if(!C||C.over)return;
    const c=first();if(!c)return;
    if(C.select){if(c){doSelect(c)}return}
    if(tutLocked('card',c))return;
    drag={el,sx:e.clientX,sy:e.clientY,moved:false,zoomed:el.classList.contains('zoom')};
    /* 길게 누르기: 끌지 않고 그 자리에서 길게 누르면 카드가 확대되어 화면 정중앙에 놓임 */
    if(!drag.zoomed)drag.lp=setTimeout(()=>{if(drag&&drag.el===el&&!drag.moved){drag.long=true;zoomCard(el,true)}},450);
    try{el.setPointerCapture(e.pointerId)}catch(err){}
  });
  el.addEventListener('pointermove',e=>{
    if(!drag||drag.el!==el)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(el.classList.contains('flipped')&&!drag.moved){const bt=el.querySelector('.btext');if(bt&&bt.scrollHeight>bt.clientHeight+2&&Math.abs(dy)>4){if(drag.st0==null)drag.st0=bt.scrollTop;bt.scrollTop=drag.st0-dy/(S.scale||1);drag.scrolled=true;clearTimeout(drag.lp);return}}
    if(!drag.moved&&Math.hypot(dx,dy)>5){drag.moved=true;clearTimeout(drag.lp);drag.single=!el._fuse&&(el._uids||[]).length>1;if(drag.long||drag.zoomed)showDragInfo(first());if(el.classList.contains('zoom'))zoomCard(el,false);el.classList.add('dragging');el.classList.toggle('single',drag.single);el.classList.remove('hover');if(S.tb)stage.classList.add('tbdrag')}
    if(!drag.moved)return;
    const o=L[S.orient],cw=16.8*o.cfs,ch=23.6*o.cfs;const pt=stageXY(e);
    el.style.transform=`translate(${pt.x-cw/2}px,${pt.y-ch*.55}px) rotate(0deg)`;
    const C=S.C,c=first(),fz=el._fuse&&!drag.single,dual=hamDual(fz?el._fuse:c&&c.id);let self=!fz&&selfCard(c);
    let tf=null,hot=null;drag.hs=false;if(dual&&myBarAt(e.clientX,e.clientY)){hot=myBar();self=true;drag.hs=true}else if(self&&myBarAt(e.clientX,e.clientY))hot=myBar();else{const h=foeBarAt(e.clientX,e.clientY);if(h){if(!self)tf=h.f;hot=h.el}}
    const can=c&&C.phase==='player'&&(fz?fuseCanPlay(el._fuse):!canPlay(c))&&!S.busy,ok=!!hot&&can;
    drag.tf=tf;drag.ok=ok;
    el.classList.toggle('armed',ok);{$('#enemy').classList.toggle('target',ok&&!self);dropGlow(can?(self?'self':'foe'):null,ok?hot:null);
      const ff=!self&&!fz&&can?tf:null;
      const pk=ff?c.uid+'|'+(drag.single?1:(el._uids||[]).length)+'|'+foes().indexOf(ff):'';if(drag.pk!==pk){drag.pk=pk;hpPreview(ff?c:null,drag.single?1:(el._uids||[]).length,ff)}}
  });
  const up=e=>{
    if(!drag||drag.el!==el)return;
    const d=drag;drag=null;clearTimeout(d.lp);showDragInfo(null);hpPreview(null);dropGlow(null);stage.classList.remove('tbdrag');el.classList.remove('dragging','armed','single');$('#enemy').classList.remove('target');
    if(!d.moved){if(d.scrolled)return;if(d.long&&!d.zoomed)return;if(d.zoomed){zoomCard(el,false);return}flipCard(el);tutEvent('flip');return}
    if(tutLocked('drag')){layoutHand();return}
    const C=S.C;
    if(e.type==='pointerup'&&d.ok&&C&&C.phase==='player'&&!S.busy&&!C.over){if(d.tf&&d.tf!==C.E)setTarget(d.tf);C.hamSelf=!!d.hs;if(el._fuse&&!d.single)playFused(el._uids.slice(),el._fuse);else playStack(d.single?el._uids.slice(0,1):el._uids.slice())}
    else layoutHand();
  };
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
/* V30 드래그 중 예상 체력 — 상대 위에 올리면 공격 후 남을 체력 범위를 체력 막대에 보여 줌 */
function hpPreview(c,n,f){
  document.querySelectorAll('.hppv,.hppvt').forEach(x=>x.remove());
  const C=S.C;if(!c||!C||!f||!alive(f)||S.screen!=='combat')return;
  const d=cdef(c),dice=(d.d||[]).filter(x=>x.t==='atk');if(!dice.length)return;
  const prev=C.E;C.E=f;let lo=0,hi=0,ch=100;
  try{for(const x of dice){const v=pPreview(c,x);lo+=v.lo;hi+=v.hi;ch=v.ch}}catch(e){C.E=prev;return}
  const o=(()=>{try{return cardStrikeOpts(c)}catch(e){return{}}})();C.E=prev;
  lo*=n;hi*=n;const bl=o.pierce?0:(f.block||0);
  const aLo=Math.max(0,f.hp-Math.max(0,hi-bl)),aHi=Math.max(0,f.hp-Math.max(0,lo-bl));
  let bar=null;
  if(foes().length>1){const i=foes().indexOf(f);bar=document.querySelector(`#foefigs .ufoe[data-foe="${i}"] .fhp`)}
  if(!bar)bar=f===C.E?document.querySelector('#eplate .ebar'):null;if(!bar)return;
  const P=v=>clamp(v/f.maxHp*100,0,100);
  const seg=document.createElement('b');seg.className='hppv';seg.style.left=P(aLo)+'%';seg.style.width=(P(f.hp)-P(aLo))+'%';
  const sure=document.createElement('b');sure.className='hppv sure';sure.style.left=P(aHi)+'%';sure.style.width=(P(f.hp)-P(aHi))+'%';
  bar.append(seg,sure);
  const t=document.createElement('div');t.className='hppvt';
  t.innerHTML=`${f.hp} → <b>${aLo===aHi?aLo:`${aLo}~${aHi}`}</b>${aLo<=0?(aHi<=0?' <em>처치</em>':' <em>처치 가능</em>'):''} · 적중 ${ch}%${dice.length*n>1?` · ${dice.length*n}회`:''}`;
  bar.after(t);
}
function showDragInfo(c){let el=$('#dragInfo');if(!c){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='dragInfo';$('#stage').appendChild(el)}
  const d=CARDS[c.id];el.innerHTML=`<b>${cardName(c.id,c)}</b>${d.text.replace(/\n/g,' · ')}`}
function zoomCard(el,on){
  if(on)tutEvent('zoom');
  handEls.forEach(x=>{if(x!==el&&x.classList.contains('zoom')){x.classList.remove('zoom')}});
  if(on){const o=L[S.orient],cw=16.8*o.cfs,ch=23.6*o.cfs,k=S.orient==='land'?2.3*CFS0.land/o.cfs:2.2*CFS0.port/o.cfs;
    el.classList.add('zoom');el.classList.remove('hover');el.style.zIndex=60;
    el.style.transform=`translate(${o.W/2-cw/2}px,${o.H/2-ch/2-(S.orient==='land'?20:120)}px) scale(${k})`}
  else{el.classList.remove('zoom');layoutHand()}
}
/* 버리기 — 카드 효과로 버린 장수는 이번 턴·이번 전투 동안 셈 */
function tossCards(list){const C=S.C;for(const c of list){const i=C.hand.indexOf(c);if(i<0)continue;C.hand.splice(i,1);C.disc.push(c);C.tossed=(C.tossed||0)+1;C.tossTurn=(C.tossTurn||0)+1;if(pt('focus')){if(C.focusT!==C.turn){C.focusT=C.turn;C.focusP=0}C.focusP+=5}}renderCombat()}
function pickToss(max,label){const C=S.C;if(!C.hand.length)return Promise.resolve(0);
  return new Promise(res=>{C.select={type:'toss',max:Math.min(max,C.hand.length),n:0,label,done:res};S.busy=false;renderCombat()}).then(n=>{S.busy=true;return n})}
function finishToss(){const C=S.C,s=C&&C.select;if(!s||s.type!=='toss')return;const list=C.hand.filter(x=>(s.pick||[]).includes(x.uid));C.select=null;$('#prompt').hidden=true;tossCards(list);s.n=list.length;clog(`${s.label}: ${s.n}장 버림`);renderCombat();s.done(s.n)}
/* 패 초과 버림도 고른 뒤 확인을 눌러야 버려짐 */
const overHand=()=>{const C=S.C,fz=fusionOpen()?handStacks().filter(x=>x.fuse).length*2:0;return Math.max(0,C.hand.length-fz-MAX_HAND)};
function finishDiscard(){const C=S.C,s=C&&C.select;if(!s||s.type!=='discard'||(s.pick||[]).length<overHand())return;for(const c of C.hand.filter(x=>s.pick.includes(x.uid))){C.hand.splice(C.hand.indexOf(c),1);C.disc.push(c);if(C.log)clog(`패 초과: 「${CARDS[c.id].name}」 버림`)}C.select=null;$('#prompt').hidden=true;renderCombat()}
/* 고르기: 같은 뭉치는 누를 때마다 1장씩 더 고르고, 한도에 닿으면 1장 뺌 */
function togglePick(c,max){const C=S.C,s=C.select,pk=s.pick=s.pick||[],same=C.hand.filter(x=>stackKey(x)===stackKey(c)),free=same.find(x=>!pk.includes(x.uid));if(free&&pk.length<max)pk.push(free.uid);else{const on=[...same].reverse().find(x=>pk.includes(x.uid));if(on)pk.splice(pk.indexOf(on.uid),1)}}
function doSelect(c){
  const C=S.C;if(!C.select)return;
  if(C.select.type==='toss'){
    togglePick(c,C.select.max);
  }else if(C.select.type==='discard'){
    togglePick(c,overHand());
  }
  $('#prompt').hidden=true;renderCombat();
}
function showSelectPrompt(){
  const C=S.C,p=$('#prompt');
  if(C&&C.select&&C.select.type==='toss'){p.hidden=false;p.innerHTML=`<span>${C.select.label} — 버릴 카드를 패에서 고른다 <b>${(C.select.pick||[]).length} / ${C.select.max}</b></span><button class="plate-btn" id="tossDone">확인</button>`;$('#tossDone').onclick=finishToss}
  else if(C&&C.select&&C.select.type==='discard'){p.hidden=false;p.innerHTML=`<span>패가 ${MAX_HAND}장을 넘었다 — 버릴 카드를 패에서 고른다 <b>${(C.select.pick||[]).length} / ${overHand()}</b></span><button class="plate-btn" id="discDone" ${(C.select.pick||[]).length<overHand()?'disabled':''}>확인</button>`;$('#discDone').onclick=finishDiscard}
  else if(C&&C.select){p.hidden=false;p.innerHTML=`복제할 카드를 패에서 고른다 <button class="plate-btn" id="selCancel">취소</button>`;$('#selCancel').onclick=()=>{C.select=null;p.hidden=true;renderCombat()}}
  else p.hidden=true;
}

