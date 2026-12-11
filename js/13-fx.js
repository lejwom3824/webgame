"use strict";
/* ================= fx ================= */
function fxAt(who,txt,cls){
  if(who==='player'&&cls==='info'&&typeof txt==='string'){try{if(SFX_BUFF_RE.test(txt))sfx('buff');else if(SFX_BAD_RE.test(txt))sfx('bad')}catch(e){}}
  const o=L[S.orient];let x,y;
  if(who==='enemy'){x=o.ex+(rnd()-.5)*90;y=o.efeet-o.eh*.55+(rnd()-.5)*50}
  else{if(S.orient==='land'){x=170+(rnd()-.5)*60;y=630+(rnd()-.5)*20}else{x=450+(rnd()-.5)*160;y=790}}
  const el=document.createElement('div');el.className='fnum '+(cls||'');el.textContent=txt;el.style.left=x+'px';el.style.top=y+'px';
  $('#fx').appendChild(el);setTimeout(()=>el.remove(),1150);
}
function hitEnemyAnim(big){const en=$('#enemy');en.classList.remove('hit');void en.offsetWidth;en.classList.add('hit');if(big)shake()}
function flashHurt(big){const v=$('#vignette');v.classList.add('on');setTimeout(()=>v.classList.remove('on'),big?140:70);
  const pp=$('#ppanel');if(pp){pp.classList.remove('jolt');void pp.offsetWidth;pp.classList.add('jolt')}
  sfx('hurt',big?1.3:.8);if(big)shake(.9)}
/* 넉백 (V3.0) — 적의 남은 거리(행동 포인트)를 늘리는 카드에만: 밀려났다가 돌아옴, 늘어난 양만큼 멀리 */
function knockFx(E,n){const C=S.C;if(!C||!E||n<=0||E!==C.E)return;const en=$('#enemy');if(!en)return;en.style.setProperty('--kb',Math.min(3,n));en.classList.remove('knock');void en.offsetWidth;en.classList.add('knock');setTimeout(()=>en.classList.remove('knock'),560)}
/* 치명타 (V3.0) — 적이 하얗게 크게 번쩍이고 금빛 테가 번짐 · 설정 '번쩍임 연출'을 켰을 때만 */
function critFx(){const en=$('#enemy');if(!en||REDUCED||!SET.flash)return;en.classList.remove('critfl');void en.offsetWidth;en.classList.add('critfl');setTimeout(()=>en.classList.remove('critfl'),520)}
function shake(k=1){if(REDUCED||!SET.shake)return;stage.style.setProperty('--sh',k);stage.classList.remove('shake');void stage.offsetWidth;stage.classList.add('shake')}
/* ================= 타격감 ================= */
function fxEl(cls,x,y,vars,life){const el=document.createElement('div');el.className=cls;el.style.left=x+'px';el.style.top=y+'px';
  for(const k in vars)el.style.setProperty(k,vars[k]);$('#fx').appendChild(el);setTimeout(()=>el.remove(),life||600);return el}
function slashFx(x,y,tier,sc=1){if(REDUCED)return;const n=1;
  for(let i=0;i<n;i++){const a=(i?135:-25)+(rnd()-.5)*30;fxEl('slash',x+(rnd()-.5)*30,y+(rnd()-.5)*30,{'--a':a+'deg','--w':(260+tier*90)*sc+'px','--h':(4+tier*2.5)*sc+'px'},400)}}
function sparks(x,y,n,col,tier=1,sc=1){if(REDUCED)return;for(let i=0;i<n;i++){const r=rnd()*360;
  fxEl('spark',x,y,{'--r':r+'deg','--d':(60+rnd()*90*(1+tier*.35))*sc+'px','--l':(8+rnd()*12)*sc+'px','--t':(.32+rnd()*.25)+'s',...(col?{'--c':col}:{})},650)}}
function ringFx(x,y,tier){if(REDUCED)return;fxEl('shock',x,y,{'--rs':tier>=3?5:3.5},450)}
/* 효과음 — sfx/ 폴더의 WAV 파일을 재생 (V3.2.4.0). 브라우저에서 합성하던 소리는 전부 지움.
   sfx(이름): SFX_KIND 에 있는 이름만 소리가 남. 없는 이름은 조용함 — 파일이 생기면 표에 한 줄 추가 */
let AC=null;
/* 음량 (환경설정) — 모든 효과음이 지나는 출구. SET.vol 0~100, 기본 100 */
const sfxVol=()=>Math.max(0,Math.min(100,SET.vol==null?100:SET.vol))/100;
function sfxOut(a){if(!sfxOut.g||sfxOut.a!==a){sfxOut.g=a.createGain();/* V3.5.0.1 높은 소리가 피로하다는 소유자 피드백 — 2.5kHz 위를 12dB 깎음 */const f=a.createBiquadFilter();f.type='highshelf';f.frequency.value=2500;f.gain.value=-12;sfxOut.g.connect(a.destination);f.connect(sfxOut.g);sfxOut.f=f;sfxOut.a=a}sfxOut.g.gain.value=sfxVol();return sfxOut.g}
const SFX_FILE={draw:'sfx/u_card_draw.wav',warn:'sfx/u_warning.wav',card:'sfx/n_card.mp3',dead:'sfx/n_dead.mp3',block:'sfx/05_block.wav',miss:'sfx/06_miss.wav',reach:'sfx/07_enemy_reach.wav',breath:'sfx/09_optional_hurt_breath.wav',
  /* 타격 — 무기마다 3가지를 돌려 씀 (V3.5.0.0) */
  sword1:'sfx/h_sword_1.wav',sword2:'sfx/h_sword_2.wav',sword3:'sfx/h_sword_3.wav',spear1:'sfx/h_spear_1.wav',spear2:'sfx/h_spear_2.wav',spear3:'sfx/h_spear_3.wav',
  hammer1:'sfx/n_snap_a.wav',hammer2:'sfx/n_snap_b.wav',foeDown:'sfx/n_puff.wav',hurt:'sfx/hurt_2.wav',
  /* 무기 모션 */
  pose:'sfx/10_pose.wav',swSword:'sfx/11_sword_swing.wav',aim:'sfx/12_spear_aim.wav',swSpear:'sfx/13_spear_thrust.wav',quiver:'sfx/14_spear_quiver.wav',swHammer:'sfx/15_hammer_swing.wav',rumble:'sfx/16_hammer_rumble.wav',
  /* 합성 카드 · 궁극기 */
  rise:'sfx/17_rise.wav',cleave:'sfx/18_cleave.wav',slashEx:'sfx/19_slash_ex.wav',shatter:'sfx/20_shatter.wav',ult:'sfx/21_ult_start.wav',ultHit:'sfx/22_ult_hit.wav',chime:'sfx/23_chime.wav',chord:'sfx/24_chord.wav',lock:'sfx/25_lock.wav',gore:'sfx/26_gore.wav',
  /* 화면 · 사건 · 장면 */
  diceTick:'sfx/27_dice_tick.wav',diceOk:'sfx/28_dice_ok.wav',diceNg:'sfx/29_dice_fail.wav',door:'sfx/30_door.wav',link:'sfx/31_link.wav',
  'cut:knock':'sfx/sc_knock.wav','cut:step':'sfx/n_step.wav','cut:low':'sfx/sc_low.wav','cut:flesh':'sfx/sc_flesh.wav',
  /* 공방 카드가 맞을 때 덧붙는 소리 */
  ws_stein:'sfx/ws_steam.wav',ws_kriv:'sfx/ws_ice.wav',ws_krim:'sfx/ws_electric.wav'};
/* 이름 → 파일. 표에 없는 이름은 조용함. 'wpn' 은 지금 낸 카드의 무기(검 · 창 · 둔기)에 맞는 타격음, 'swing' 은 그 무기의 휘두름 */
const SFX_KIND={draw:'draw',warn:'warn',bad:'bad',buff:'buff',foeDown:'foeDown',dead:'dead',card:'card',hit:'wpn',block:'block',miss:'miss',reach:'reach',hurt:'hurt',test:'card',swing:'swing'};
for(const k of['pose','aim','quiver','rumble','rise','cleave','slashEx','shatter','ult','ultHit','chime','chord','lock','gore','diceTick','diceOk','diceNg','door','link','cut:knock','cut:step','cut:low','cut:flesh'])SFX_KIND[k]=k;
/* 숫자가 단계인 소리 — 한 단계에 온음 하나씩 높아짐(1~5) */
const SFX_STEP={slashEx:1,chime:1};
/* V3.5.0.1 '띵 똥 땅' 으로 들리는 순음 소리는 끔 (소유자 피드백) — 파일은 남겨 두고, 새 소리가 오면 여기서 이름을 지움 */
const SFX_MUTE={aim:1,swHammer:1,chime:1,chord:1,lock:1,diceTick:1,diceOk:1,diceNg:1,link:1,pose:1};
/* V3.5.1.0 녹음된 소리(소유자가 고른 것) — 높은 대역을 깎지 않고, 파일 앞의 무음은 건너뜀. 출처는 SFX_CREDIT */
const SFX_REAL={draw:1,warn:1,card:1,dead:1,'cut:step':1,hammer1:1,hammer2:1,foeDown:1},SFX_OFF={};
/* 무기마다 돌려 쓰는 타격음 수 · 한 번 난 뒤 이만큼은 다시 안 나는 소리(초) */
const SFX_POOL={sword:3,spear:3,hammer:2},SFX_GAP={foeDown:1.5,bad:.3,buff:.3,warn:2};let SFX_DRAWQ=0;
/* V3.5.3.0 버프 · 디버프 — 쓰러짐 소리를 변형해서 씀 (소유자 지시). 디버프: 음높이를 낮춰 늘린 뒤 짧게 끊음 · 버프: 빠르게 줄인 뒤 압축 */
const SFX_VAR={/* 경고음은 앞 0.6초만 짧게 (소유자 지시) */warn:{k:'warn',rate:1,cut:.6,vol:.9},bad:{k:'dead',rate:.6,cut:.45,vol:.8},buff:{k:'dead',rate:1.8,cut:.22,vol:.9,comp:1}};
const SFX_BUFF_RE=/^(회피 \+|힘 \+|명중률 \+|받는 피해 -|데미지 \+|전설|불씨 \+|치명타|단조 활성화|감동)/,SFX_BAD_RE=/^(약화|취약|허약|왜곡|묶임|다음 턴 드로우 -|깨짐|출혈|풍화|전격|소각 \+|골절|약점 노출|자물쇠|표식)/;
const SFX_CREDIT=[['카드 내기','Puzzle piece picked up from table','el_boss','CC0','https://freesound.org/s/560699/'],['쓰러짐','Player death via endless pit','ZY7','CC BY 4.0','https://freesound.org/s/791967/'],['발소리','Footsteps - Stone, Rock, Concrete, Cement','SecureSubset','CC0','https://freesound.org/s/813622/'],['둔기 타격','branch break snap crunch nice','kyles','CC0','https://freesound.org/s/452109/'],['적이 쓰러짐','Puff of Smoke','qubodup','CC0','https://freesound.org/s/714257/']];
const SFX_BUF={},SFX_LAST={};
function sfxCtx(){if(!SET.sound)return null;try{const a=AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(a.state==='suspended')a.resume();return a}catch(e){return null}}
function sfxLoad(a){if(sfxLoad.on)return;sfxLoad.on=true;
  for(const k in SFX_FILE)fetch(SFX_FILE[k]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,ng)=>a.decodeAudioData(b,ok,ng))).then(b=>{SFX_BUF[k]=b;if(SFX_REAL[k]){const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.02)i++;SFX_OFF[k]=Math.max(0,i/b.sampleRate-.003)}}).catch(()=>{})}
/* 같은 소리가 겹치면: 0.05초 안은 건너뛰고, 0.22초 안은 작게. rate: 재생 속도(음높이), lk: 겹침을 따질 이름 */
function sfxPlay(k,vol=1,rate=1,lk,cut,comp){if(SFX_MUTE[k])return;const a=sfxCtx();if(!a)return;sfxLoad(a);const b=SFX_BUF[k];if(!b)return;lk=lk||k;
  const now=a.currentTime,gap=now-(SFX_LAST[lk]==null?-9:SFX_LAST[lk]);if(gap<.05)return;if(gap<.22)vol*=.6;SFX_LAST[lk]=now;
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=Math.max(0,Math.min(1.6,vol));const out=sfxOut(a);let to=SFX_REAL[k]?out:sfxOut.f;
  if(comp){if(!sfxOut.c||sfxOut.ca!==a){const c=a.createDynamicsCompressor();c.threshold.value=-30;c.ratio.value=12;c.attack.value=.002;c.release.value=.08;const m=a.createGain();m.gain.value=2;c.connect(m).connect(out);sfxOut.c=c;sfxOut.ca=a}to=sfxOut.c}
  s.connect(g).connect(to);s.start(0,SFX_OFF[k]||0);
  if(cut){const v=g.gain.value;g.gain.setValueAtTime(v,now+cut*.7);g.gain.linearRampToValueAtTime(0,now+cut);s.stop(now+cut+.02)}}
function sfxWpn(id){const C=S.C,key=id||(C&&C.fxCard),d=CARDS[key]||{},w=(typeof CARD_WPN!=='undefined'&&CARD_WPN[key])||[],rw=S.run&&WCLS[S.run.weapon];
  const cls=d.hammer?'둔기':d.sword?'검':(d.spear||(w.length===1&&w[0]==='창'))?'창':rw;return cls==='둔기'?'hammer':cls==='창'?'spear':'sword'}
const SFX_SW={sword:'swSword',spear:'swSpear',hammer:'swHammer'};let SFX_ROT=0;
function sfx(kind,amt=1,id){const m=SFX_KIND[kind];if(!m)return;
  if(SFX_GAP[m]){const t=performance.now()/1000;if(t-(SFX_GAP['_'+m]||-9)<SFX_GAP[m])return;SFX_GAP['_'+m]=t}
  /* 카드 뽑기 — 한꺼번에 여러 장을 뽑아도 한 장씩 차례로 들리게 (소유자가 만든 소리) */
  if(m==='draw'){if(SFX_DRAWQ>=6)return;const d=SFX_DRAWQ++*70;setTimeout(()=>{SFX_DRAWQ=Math.max(0,SFX_DRAWQ-1);sfxPlay('draw',.8,1,'draw'+d)},d);return}
  if(SFX_VAR[m]){const v=SFX_VAR[m];sfxPlay(v.k,v.vol,v.rate,m,v.cut,v.comp);return}
  if(kind==='hurt'){sfxPlay('hurt',Math.min(1.3,.75+amt*.25));if(amt>1)sfxPlay('breath',.45);return}
  if(m==='wpn'){const w=sfxWpn(id),key=typeof id==='string'?id:(S.C&&S.C.fxCard),ws=CARDS[key]&&CARDS[key].ws2;
    sfxPlay(w+(1+(SFX_ROT++%SFX_POOL[w])),Math.min(1.5,.7+amt*.3),1,w);if(ws&&SFX_FILE['ws_'+ws])sfxPlay('ws_'+ws,.55);return}
  if(m==='swing'){sfxPlay(SFX_SW[sfxWpn(id)],Math.min(1.2,amt));return}
  if(SFX_STEP[m]){const st=Math.max(1,Math.min(6,Math.round(amt)||1));sfxPlay(m,1,Math.pow(2,(st-1)*2/12),m+st);return}
  sfxPlay(m,typeof amt==='number'?Math.max(.2,Math.min(1.3,amt)):1)}
addEventListener('pointerdown',()=>{const a=sfxCtx();if(a)sfxLoad(a)},{once:true});
/* ================= 카드로 베기 · 카드별 모션과 소리 (V2.30.52.14) =================
   공격 카드는 눕혀져 칼날처럼 적을 베고 지나감. 검 카드는 한 장씩, 공방 카드는 공방별 움직임 × 타격 순서·위력.
   소리는 맞는 순간 무기 타격음 하나 (sfx/ 파일). 한 타격의 연출은 0.4초 안, AUTO 중에는 눕는 동작 생략. */
const CUT_SWORD={slash:'clumsy',ms_slash:'cut',f_pi:'pi',ms_split:'split',f_ryeo:'ryeo',ms_flash:'flash',f_dae:'dae',ms_kendo:'kendo',ms_kendo2:'kendo2',f_shin:'kendo',f_yeon:'kendo2'};
const CUT={
  clumsy:{p:[[-150,90],[130,-60]],dur:150,w:.7,col:'#f1e6d0',wob:1},
  cut:{p:[[-190,140],[190,-140]],dur:110,w:.8,col:'#fff3d6'},
  pi:{p:[[30,-300],[-10,170]],dur:150,w:1.9,col:'#ffe2a8',stop:50,pre:120,fix:1},
  split:{p:[[0,-270],[0,190]],dur:130,w:1.1,col:'#fff3d6',open:1,fix:1},
  ryeo:{p:[[-170,-40],[-60,130],[110,110],[170,-50]],dur:230,w:1,col:'#ffe9c4'},
  flash:{p:[[-620,10],[620,-10]],dur:60,w:.6,col:'#ffffff',late:90,noflat:1},
  dae:{p:[[-560,210],[560,-210]],dur:150,w:2.6,col:'#ffd98f',stop:80,pre:200,shake:1,fix:1},
  kendo:{p:[[0,-280],[0,150]],dur:110,w:.9,col:'#fff3d6',fix:1,ret:1},
  kendo2:{p:[[-160,-110],[160,110]],dur:90,w:.7,col:'#fff3d6'},
  stein:{p:[[0,-320],[0,60]],dur:120,w:1.5,col:'#ff8a3c',stop:30,fix:1,steam:1},
  kriv:{p:[[-420,150],[420,120]],dur:150,w:.7,col:'#8fe0f0',frost:1},
  ash:{p:[[-190,60],[-40,-120],[90,60],[200,-90]],dur:220,w:1.2,col:'#e0508c',paint:1},
  remi:{p:[[40,-200],[10,40]],dur:70,w:.8,col:'#d9744f',fix:1,jit:1},
  krim:{p:[[-560,260],[0,0]],dur:170,w:.8,col:'#d9b45a',glow:'#9a6be0',spin:1,end:1}
};
const cutKind=id=>CUT_SWORD[id]||(CARDS[id]&&CARDS[id].ws2&&CUT[CARDS[id].ws2]?CARDS[id].ws2:'cut');
/* 카드가 눕혀져 적을 베고 지나감 — 적을 지나는 순간에 돌아와 타격이 들어감 */
async function cardCut(hit){
  const C=S.C;if(!C||!C.fxCard||S.screen!=='combat')return null;
  if(SPX[C.fxCard])return SPX[C.fxCard](hit);/* 고유 카드 연출 (21-ult.js) */
  if(typeof wpnCut==='function')return wpnCut(hit);/* 무기별 기본 연출 (33-hammer.js) — 아래는 그 파일이 없을 때만 */
  const id=C.fxCard,kind=cutKind(id),K=CUT[kind],n=C.fxN||0;C.fxN=n+1;
  const o=L[S.orient],cx=o.ex,cy=o.efeet-o.eh*.55,sc=S.orient==='port'?.82:1;
  let P=K.p.map(q=>[q[0]*sc,q[1]*sc]);
  if(!K.fix){if(n%2===1)P=P.map(q=>[-q[0],q[1]]);if(n%3===2)P=P.map(q=>[q[0],q[1]*.25])}
  if(K.jit){const j=(rnd()-.5)*120;P=P.map(q=>[q[0]+j,q[1]])}
  const dirx=Math.sign(P[P.length-1][0]-P[0][0])||1,res={kind,K,n,id,dirx};
  if(REDUCED)return res;
  const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  const el=document.createElement('div');el.className='cblade';el.style.left=cx+'px';el.style.top=cy+'px';el.style.setProperty('--bc',K.col);$('#fx').appendChild(el);
  const a0=ang(P[0],P[1]),flat=K.noflat?.16:.22,T0=(x,y,r,sx,o2=1)=>({transform:`translate(${x}px,${y}px) rotate(${r+90}deg) scaleX(${sx})`,opacity:o2});
  const lay=n===0&&!K.noflat&&!SET.auto?100:0,pre=n===0&&!SET.auto?(K.pre||0):0;
  if(lay||pre){const bx=-Math.cos(a0*Math.PI/180)*(pre?46:0),by=-Math.sin(a0*Math.PI/180)*(pre?46:0);
    el.animate([T0(P[0][0],P[0][1],-90+(K.wob?8:0),1,0),T0(P[0][0],P[0][1],-90,1,1),T0(P[0][0]+bx,P[0][1]+by,a0,flat)],{duration:lay+pre,easing:'ease-out',fill:'forwards'});await wait(lay+pre)}
  const kf=P.map((q,i)=>T0(q[0],q[1],(K.spin?i*720:0)+ang(P[Math.max(0,i-1)],P[Math.min(P.length-1,i===0?1:i)])+(K.wob?(i%2?7:-7):0),flat));
  const last=P[P.length-1],ex=K.end?last:[last[0]+(last[0]-P[P.length-2][0])*.5,last[1]+(last[1]-P[P.length-2][1])*.5];
  if(!K.end)kf.push(T0(ex[0],ex[1],ang(P[P.length-2],last),flat,0));
  el.animate(kf,{duration:K.dur+(K.end?0:70),easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});
  const trail=()=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const mk=(ox,cls)=>fxEl('cuttrail'+(hit?'':' miss')+(cls||''),cx+(a[0]+b[0])/2+ox,cy+(a[1]+b[1])/2,{'--a':ang(a,b)+'deg','--w':len*1.08+'px','--h':(5+4*K.w)+'px','--bc':K.paint?pick(['#e8a0c8','#8fd0e8','#f0d070']):K.col,'--dl':(i*K.dur/(P.length-1))+'ms'},520);
      if(K.open){mk(-6,' openL');mk(6,' openR')}else mk(0)}};
  if(K.late){await wait(K.dur);setTimeout(()=>el.remove(),120);await wait(K.late);trail()}
  else{trail();await wait(K.end?K.dur:K.dur*.5);setTimeout(()=>el.remove(),K.end?260:K.dur*.5+90)}
  if(hit){if(K.steam)sparks(cx,cy+40*sc,5,'#e8eef2',1);if(K.frost)sparks(cx,cy,5,'#bfe9ff',1);if(K.shake)shake(1.2);
    if(K.ret)setTimeout(()=>castFx('def'),120)}
  else{const en=$('#enemy');en.style.setProperty('--kx',-dirx);en.classList.remove('dodge');void en.offsetWidth;en.classList.add('dodge');setTimeout(()=>en.classList.remove('dodge'),260)}
  return res}
/* 방어 카드는 내 앞에 세워졌다가 방패 고리로, 기술 카드는 떠올라 빛으로 흩어짐 */
function castFx(type){if(REDUCED||S.screen!=='combat')return;const land=S.orient==='land',x=land?250:450,y=land?600:780;
  const el=document.createElement('div');el.className='cblade cast';el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--bc',type==='def'?'#74c2d8':'#dba054');$('#fx').appendChild(el);
  if(type==='def'){blueWash();el.animate([{transform:'translate(0,30px) scale(.6)',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1,offset:.5},{transform:'translate(0,0) scale(1.15)',opacity:0}],{duration:260,fill:'forwards'});
    setTimeout(()=>fxEl('shock guard',x,y,{'--rs':3.2},450),120)}
  else{el.animate([{transform:'translate(0,20px) scale(.7)',opacity:0},{transform:'translate(0,-20px) scale(.9)',opacity:1,offset:.4},{transform:'translate(0,-90px) scale(.5)',opacity:0}],{duration:300,fill:'forwards'});
    setTimeout(()=>sparks(x,y-60,5,'#f3d9a0',1,.8),150)}
  setTimeout(()=>el.remove(),340)}
function guardFx(){if(REDUCED)return;const land=S.orient==='land';fxEl('shock guard',land?250:450,land?600:780,{'--rs':3.6},450)}
function swayFx(){if(REDUCED)return;const sc=$('#scene');sc.classList.remove('sway');void sc.offsetWidth;sc.classList.add('sway');setTimeout(()=>sc.classList.remove('sway'),260)}
/* 체력 막대: 깎인 양을 밝게 먼저 보여 주고 뒤따라 줄어듦 */
function hpLag(prev,now){if(REDUCED||!(prev>now))return;setTimeout(()=>{const b=document.querySelector('#eplate .ebar');if(!b)return;const u=document.createElement('u');u.className='hplag';u.style.left=Math.max(0,now*100)+'%';u.style.width=(prev-Math.max(0,now))*100+'%';b.appendChild(u);
  u.animate([{transform:'scaleX(1)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.35},{transform:'scaleX(0)',opacity:.6}],{duration:520,fill:'forwards'});setTimeout(()=>u.remove(),540)},20)}
/* 적에게 준 피해 연출 — 피해량에 따라 3단계 */
function impactEnemy(loss,bl,CK){
  const C=S.C,E=C&&C.E;if(!E)return 0;const o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55;
  if(loss<=0){if(bl){sparks(x,y,7,'#cfe6ff');sfx('block')}return 0}
  const fr=loss/Math.max(1,E.maxHp),tier=(fr>=.12||loss>=60)?3:(fr>=.05||loss>=25)?2:1;
  if(!CK)slashFx(x,y,tier);sparks(x,y,3+tier*2,CK?CK.K.col:null,tier);if(tier>=3)ringFx(x,y,tier);
  sfx('hit',tier,CK&&CK.id);if(CK)$('#enemy').style.setProperty('--kx',CK.dirx);if(tier>=3)shake(.9);
  return tier;
}
/* ===== 결정적인 순간 연출 (V2.35.71.19) — 표식 종소리 · 내 궁극기 1인칭 돌진 · 보스 제압 ===== */
/* 표식이 오를 때마다 종소리가 한 음씩 높아지고, Ⅴ에서 화음이 완성되며 표식이 금빛으로 잠김 */
function markChime(lv){try{sfx('chime',lv)}catch(e){}if(lv<5||REDUCED)return;
  setTimeout(()=>{try{sfx('lock');sfx('chord')}catch(e){}const en=$('#enemy');if(en){en.classList.remove('mk5');void en.offsetWidth;en.classList.add('mk5');setTimeout(()=>en.classList.remove('mk5'),1500)}
    const o=L[S.orient];fxEl('mk5ring',o.ex,o.efeet-o.eh*.55,{},1300);fxAt('enemy','표식Ⅴ','info')},260)}
/* 패의 궁극기 카드가 쓸 수 있게 되면 금빛으로 숨 쉼 */
function ultReadyMark(){const C=S.C;if(!C)return;for(const el of handEls.values()){const c=el._uids&&C.hand.find(x=>x.uid===el._uids[0]);el.classList.toggle('ultok',!!(c&&CARDS[c.id]&&CARDS[c.id].rar==='ult'&&!canPlay(c)))}}
/* 내 궁극기 — 흑백으로 멈추고 카드 이름, 표식(처단은 칼날 셋)이 빨려 든 뒤 적에게 돌진 */
let ULT_ON=false;
async function ultDash(id){if(REDUCED)return;const C=S.C,E=C.E,o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55,W=o.W,H=o.H;ULT_ON=true;
  stage.classList.add('ultme');const nm=document.createElement('div');nm.className='ultname';nm.textContent=CARDS[id].name;$('#fx').appendChild(nm);
  const cx=W/2,cy=H*.42;
  if(id==='u_exec'){const n=Math.max(1,Math.min(5,(E&&E.pmk&&E.pmk.lv)||5));for(let i=1;i<=n;i++){setTimeout(()=>{const g=fxEl('ultmk',x+(i-3)*34,y-40,{'--tx':(cx-x-(i-3)*34)+'px','--ty':(cy-y+40)+'px'},900);g.textContent=ROMAN[i];try{sfx('chime',i)}catch(e){}},120+i*110)}await wait(260+n*110+420);
    /* V2.39.85.24 내 처형 집행 — 이행자의 교차 베기를 표식 단계만큼, 내 색(옅은 하늘빛)으로: 칼선이 적을 가로질러 금이 가고, 마지막엔 아래에서 위로 올려 베어 금이 간 하늘을 깨뜨림 */
    if(typeof uSlash==='function'){const k=o.eh/400,lines=[],cr=[];stage.classList.remove('ultme');
      for(let i=0;i<n;i++){const a=(i%2?-1:1)*(.42+.16*(i>>1))+(rnd()-.5)*.12,ux=Math.cos(a),uy=Math.sin(a),X1=x-ux*W,Y1=y-uy*W,X2=x+ux*W,Y2=y+uy*W;
        uSlash(X1,Y1,X2,Y2,22+i*3,70,'#3f9bff','#58b4ff',300);uSlash(X1,Y1,X2,Y2,9+i*2,70,'#eef9ff','#8fd3ff',260);lines.push([X1,Y1,X2,Y2]);setTimeout(()=>{const g=uCrack(X1,Y1,X2,Y2);if(g)cr.push(g)},70);
        uSparks(x,y,6+i*2,180,'#cdeeff');try{sfx('slashEx',i)}catch(e){}shake(.5+i*.14);
        const mk=fxEl('mkbreak',x+(i-(n-1)/2)*30,y-70*k,{},900);mk.textContent=ROMAN[i+1];await wait(Math.max(160,300-i*35))}
      await wait(260);const yb=o.efeet+20,yt=-80;uSlash(x,yb,x+6,yt,40,90,'#3f9bff','#58b4ff',700);uSlash(x,yb,x+6,yt,18,90,'#eef9ff','#8fd3ff',700);lines.push([x,yb+200,x+6,yt]);try{sfx('cleave')}catch(e){}
      await wait(90);uFlash(.85,140);{const fl=$('#uflash');if(fl)fl.style.background='#e3f4ff'}await wait(60);cr.forEach(g=>g.remove());try{sfx('shatter')}catch(e){}
      const sh=shatterBG(lines,x,y,24,380);await wait(150);nm.classList.add('out');setTimeout(()=>nm.remove(),600);ULT_ON=false;await sh;return}}
  else{for(let i=0;i<3;i++)setTimeout(()=>{const g=fxEl('ultblade',cx+(i-1)*90,cy+160,{'--r':((i-1)*18)+'deg'},900);try{sfx('chime',3+i)}catch(e){}},150+i*140);await wait(900)}
  try{sfx('rise')}catch(e){}
  for(const el of[$('#scene'),$('#bg')]){el.style.transformOrigin=`${x/W*100}% ${y/H*100}%`;el.animate([{transform:'scale(1)'},{transform:'scale(1.5)'}],{duration:230,easing:'cubic-bezier(.65,0,.95,.45)',fill:'forwards'})}
  await wait(220);fxEl('ultline',W/2,y,{},700);try{sfx('ultHit')}catch(e){}shake(1.5);nm.classList.add('out');setTimeout(()=>nm.remove(),600)}
async function ultBack(){if(!ULT_ON)return;ULT_ON=false;const els=[$('#scene'),$('#bg')];
  const an=els.map(el=>el.animate([{transform:'scale(1.5)'},{transform:'scale(.95)',offset:.65},{transform:'scale(1)'}],{duration:440,easing:'ease-out',fill:'forwards'}));
  await wait(450);ultReset()}
/* 궁극기 돌진의 확대를 완전히 걷어 냄 — 앞으로 당긴 확대(fill forwards)까지 지워야 화면이 원래대로 돌아옴 */
function ultReset(){ULT_ON=false;for(const el of[$('#scene'),$('#bg')]){if(!el)continue;el.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation)&&!(window.CSSTransition&&a instanceof CSSTransition))a.cancel()});el.style.transformOrigin=''}stage.classList.remove('ultme');document.querySelectorAll('#fx .ultname').forEach(x=>x.remove())}
/* 보스 제압 — 마지막 일격 뒤 멈춤, 하얗게 번쩍, 무릎 꿇음, 화면 틀이 깨졌다가 맞춰지고 글자 */
async function bossFinish(){if(REDUCED)return;const o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55,W=o.W,H=o.H;let skip=false;const sk=()=>{skip=true};
  const w2=ms=>skip?Promise.resolve():wait(ms);setTimeout(()=>stage.addEventListener('pointerdown',sk,{once:true}),300);
  const en=$('#enemy');stage.classList.add('finning');en.classList.remove('dead');en.classList.add('hstop');const fl=document.createElement('div');fl.className='finflash';stage.appendChild(fl);try{sfx('ultHit')}catch(e){}
  await w2(650);en.classList.remove('hstop');en.classList.add('kneel');await w2(500);
  const sh=document.createElement('div');sh.className='finshatter';const R=Math.hypot(W,H);let p='';
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2+rnd()*.35;let px=x,py=y,d='M'+x+' '+y;for(let k=1;k<=5;k++){const rr=R*k/5,aa=a+(rnd()-.5)*.28;px=x+Math.cos(aa)*rr;py=y+Math.sin(aa)*rr;d+=' L'+px.toFixed(0)+' '+py.toFixed(0)}p+=`<path d="${d}"/>`}
  for(let k=1;k<=3;k++){const rr=60*k+rnd()*30;let d='';for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,q=rr*(.8+rnd()*.4);d+=(i?' L':'M')+(x+Math.cos(a)*q).toFixed(0)+' '+(y+Math.sin(a)*q).toFixed(0)}p+=`<path d="${d}Z" class="ring"/>`}
  sh.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${p}</svg>`;stage.appendChild(sh);try{sfx('shatter')}catch(e){}shake(1.8);stage.classList.add('fincrack');
  await w2(900);sh.classList.add('mend');stage.classList.remove('fincrack');
  const t=document.createElement('div');t.className='finword';t.textContent=((S.run&&S.run.act)||1)===1?'제압':'처치';stage.appendChild(t);try{sfx('chord')}catch(e){}
  await w2(1500);[fl,sh,t].forEach(e=>e.remove());en.classList.add('dead');en.classList.remove('kneel');stage.classList.remove('fincrack','finning');stage.removeEventListener('pointerdown',sk)}
/* ===== 적 궁극기 연출 도구 — 칼날 궤적 · 불꽃 (연출 본체는 21-ult.js) ===== */
function stXY(el){const o=stage.getBoundingClientRect(),a=el.getBoundingClientRect(),sc=S.scale||1;return{x:(a.left-o.left+a.width/2)/sc,y:(a.top-o.top+a.height/2)/sc}}
/* 칼날 궤적 — 가운데가 두껍고 양 끝이 가는 초승달, 휘두르는 방향으로 훑고 지나간 뒤 상처로 남음 */
function bladeArc(x,y,len,th,ang,bend,dur,kind=''){const d=document.createElement('div');d.className='fublade '+kind;const L=len,k=th*2.4*bend,h=Math.abs(k)+th*2;
  d.style.cssText=`left:${x}px;top:${y}px;width:${L}px;height:${h}px;margin:${-h/2}px 0 0 ${-L/2}px;transform:rotate(${ang}deg);--dur:${dur}ms`;
  const m=h/2+k/2,id='fb'+(UID++);
  d.innerHTML=`<svg viewBox="0 0 ${L} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-opacity="0"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><path class="glow" d="M0 ${m} Q${L/2} ${m-k} ${L} ${m} Q${L/2} ${m-k+th*bend*2} 0 ${m}Z"/><path class="core" fill="url(#${id})" d="M0 ${m} Q${L/2} ${m-k} ${L} ${m} Q${L/2} ${m-k+th*bend*.9} 0 ${m}Z"/><path class="scar" d="M${L*.06} ${m} Q${L/2} ${m-k+th*bend*.35} ${L*.94} ${m}"/></svg>`;
  $('#fx').appendChild(d);requestAnimationFrame(()=>d.classList.add('go'));setTimeout(()=>d.classList.add('rest'),dur+60);setTimeout(()=>d.remove(),6000);return d}
function lineSparks(x,y,ang,n,spread=0,kind=''){const a0=ang*Math.PI/180;for(let i=0;i<n;i++){const t=(rnd()-.5)*2,px=x+Math.cos(a0)*t*(spread||120),py=y+Math.sin(a0)*t*(spread||120),side=rnd()<.5?1:-1,dir=a0+side*(Math.PI/2)+(rnd()-.5)*.9,dist=40+rnd()*120;
  fxEl('fuspark '+kind,px,py,{'--x':(Math.cos(dir)*dist).toFixed(0)+'px','--y':(Math.sin(dir)*dist).toFixed(0)+'px','--r':(dir*180/Math.PI).toFixed(0)+'deg','--t':(260+rnd()*260|0)+'ms'},700)}}
async function hitStop(tier,ex=0){if((tier<2&&!ex)||REDUCED)return;const en=$('#enemy');en.classList.add('hstop');await wait((tier>=3?60:tier>=2?30:0)+ex);en.classList.remove('hstop')}
function toast(title,msg){
  const t=$('#toast');const el=document.createElement('div');el.className='tmsg';el.innerHTML=(title?`<b>${title}</b>`:'')+(msg||'');
  t.appendChild(el);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>el.remove(),2300);
}
let speechT=0;
function say(line){
  if(!line)return;{const fk=LINE_FACE.get(line);if(fk)setFace(fk,Math.max(2800,line.length*85))}const sp=$('#speech');sp.hidden=false;sp.style.opacity=1;sp.textContent=line;
  clearTimeout(speechT);speechT=setTimeout(hideSpeech,Math.max(2800,line.length*85));
}
function hideSpeech(){$('#speech').hidden=true;clearTimeout(speechT)}

/* ================= 화면 전환 팁 (웹게임 문서: 게임 팁 · 세계관 한 줄) ================= */
const TIPS=['카드를 한 번 누르면 뒤집혀서 자세한 설명을 볼 수 있습니다.',
  '적중률은 내 명중에서 상대 회피를 뺀 만큼 정해집니다. 회피가 높은 적에게는 공격이 자주 빗나갑니다.',
  '노르드교 단원은 체력이 절반 아래로 떨어지면 도망칩니다. 도망치면 보상을 얻을 수 없습니다.',
  '순수유물주의자 앞에서 특수무기를 휘두르면, 그녀는 그것을 용서하지 않습니다.'];
const WORLD=['세계수는 꼭대기부터 촛불처럼 타들어 가고 있다.','미드가르드에는 이제 막이 없다. 이곳에서 결핍은 자연스러운 것이다.',
  '니다벨리르는 스스로 세계수와의 연결을 도려냈다.','은빛 기사들은 미드가르드 식량의 7할을 만든다. 그들에게는 자아가 없다.',
  '노르드교에는 고정된 위계가 없다. 뜻이 같다면 적도 형제다.','미미르의 샘은 대가를 후불로 받는다.','1단화는 미드가르드에서 석 달을 살 수 있는 돈이다.',
  '신들은 모두 이름에 마침표를 찍었다.','레바테인은 마침표가 찍힌 자들의 무기를 흉내 낸다.','다인슬레이프는 주인의 신념에 영향 받는다.','막은 세계수에서 열린 과피다','지역은 세계수에 매달린 열매다.',
  '멸망과 리셋. 어울리지 않는 두 단어가 붙어 있었다.','모든 존재는 자신이 무엇을 박탈당했는지도 모른 채, 결핍에 조종당했다.','신들의 이름에, 하나둘 마침표가 찍혔다.','수르트의 검은 신들의 무기 모습을 흉내 냈다.','라그나로크는 끝나야 했다. 세계수가 불타는 것 말고는, 아무것도 끝나지 않았다.','— 드워프님들은 언제 돌아오시냐고.',
  '헬헤임은 유일하게 세계수에서 떨어져 나온 열매다.','하늘에서 떨어지는 마실 수 있는 액체는 \'비\'다.','니다벨리르에서 돈이 없다며 약한 소리를 하면, 아랫지형으로 보내 버리라는 농담이 있다.'];
/* 다인을 골랐을 때만 로딩 화면에 확률적으로 (V31.17.5) */
let veilT=0;
let veilTok=0;
function transition(fn){
  if(!SET.tips||REDUCED){fn();return}
  const isW=rnd()<.3;
  const v=$('#veil'),line=isW?pick(WORLD):pick(TIPS),tok=++veilTok;
  v.querySelector('.vlbl').textContent=isW?'':'팁';v.querySelector('.vtip').textContent=line;v.classList.toggle('world',isW);
  v.hidden=false;v.classList.remove('in');void v.offsetWidth;v.classList.add('in');
  let ran=false,done=false;clearTimeout(veilT);
  const finish=()=>{if(done||!ran||tok!==veilTok)return;done=true;clearTimeout(veilT);v.classList.remove('in');setTimeout(()=>{if(tok===veilTok)v.hidden=true},320)};
  setTimeout(()=>{if(tok!==veilTok){fn();return}ran=true;fn();veilT=setTimeout(finish,Math.min(2400,Math.max(1100,line.length*30)))},280);
  v.onclick=finish;
}
function confirmBox(title,text,okLabel,onOk){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%);text-align:center;align-items:center"><div class="ptitle">${title}</div><div class="ptext" style="text-align:center">${text}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn-ghost" id="cfNo">취소</button><button class="btn-main" id="cfOk">${okLabel}</button></div></div>`;
  $('#cfNo').onclick=closeModal;$('#cfOk').onclick=()=>{closeModal();onOk()};
}

function cardName(id,inst){const rd=inst&&S.C&&S.screen==='combat'&&S.C.redef&&S.C.redef[inst.uid];return (rd&&rd.name||(inst&&inst.nick)||CARDS[id].name)}

