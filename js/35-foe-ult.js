"use strict";
/* ================= 적 궁극기 고유 연출 — 2장 정예 13개 =================
   기준: 전투 카드 구상 8장 [확정] 연출 (8-1 ~ 8-14, 퍼스널 컬러 8-11-5). 화풍 8-11-4: 거의 검은 바탕 · 회색 실루엣 · 강조색 하나.
   2장 정예는 아직 그림이 없어, 문서의 구도 · 행동 · 이펙트를 선과 실루엣으로 그림. 그림이 오면 실루엣만 바꾸면 됨.
   흐름 (21-ult.js foeUltFx): 공통 발동(멈춤 · 검은 띠 · 이름) → 여기의 뜸 들이기 → 주사위 → fx.impact() 타격 → fx.clean() 걷어 냄.
   공격이 아닌 궁극기(피사체의왜곡을경험 · 해체 분석)는 뜸 들이기 안에서 끝까지 감. 누르면 빨리 넘어감(w = 빨라지는 기다림).
   좌표는 1600×900 판 기준, 묶음 하나를 화면 가운데(세로 화면은 내 체력 칸 위)에 맞춰 놓음. 소리는 13-fx.js 의 재료만 씀 */
const FU_C={elder:['#e8742c','#4a210c'],masterA:['#ffe27a','#4d4010'],masterB:['#a04f2e','#3d1b10'],
  freezer:['#cfeeff','#183442'],carrier:['#3f8f8a','#10302d'],tuner:['#b9a8e8','#2a2246'],
  fate:['#5a6ca6','#141a30'],warp:['#b0206f','#380b25'],vigil:['#a08462','#30271a'],connector:['#c9643c','#3d1c10'],
  zoneChief:['#7d8046','#25271a'],observer:['#39d7e6','#0b3036']};
/* 궁극기 → 주인. 연출 보기에서 다른 상대로 틀어도 주인의 색과 눈으로 나옴 */
const FU_OWN={'꺼지지 않을 맥동':'elder','수만번의 담금질':'masterA','짓이겨주마!!!':'masterB','절대 영도':'freezer','끊이지 않는 행렬':'carrier','조 율':'tuner',
  '운명 절단':'fate','피사체의왜곡을경험':'warp','보존되어야 한다.':'vigil','아무것도.':'connector','책임 전달':'zoneChief','해체 분석':'observer','재창조':'observer'};
const fuKey=(E,name)=>FU_OWN[name]||(E&&E.key);
function fuCol(E,name){const c=FU_C[fuKey(E,name)];return c?{col:c[0],tone:c[1]}:null}
/* 눈빛 자리 — 2장 정예의 임시 실루엣은 얼굴 조각(.pt-head 첫 path: 폭 44, 눈은 가운데에서 ±9)에서 잡음.
   1 = 오른쪽 눈, -1 = 왼쪽 눈 (8-11-5). 오른쪽 눈 = 캐릭터의 오른쪽 = 화면 왼쪽 — 06-combat-enemy.js ULT_EYES 와 같은 기준 */
const FU_EYE={elder:1,masterA:-1,masterB:1,freezer:-1,carrier:1,tuner:-1,fate:-1,warp:1,vigil:-1,connector:-1,zoneChief:1,observer:-1};
function fuEye(E,name){const sd=FU_EYE[fuKey(E,name)];if(!sd)return null;const f=document.querySelector('#eart .pt-head path'),o=L[S.orient];
  if(!f)return{x:o.ex-sd*o.eh*.035,y:o.efeet-o.eh*.78};
  const c=stXY(f),w=f.getBoundingClientRect().width/(S.scale||1);return{x:c.x-sd*w*.2,y:c.y-w*.07}}
/* 예고 — 눈빛만 (소유자 12월 11일): 궁극기 조건이 차 있는 동안 5초마다 퍼스널 컬러 십자 눈빛. 커넥터는 제외.
   자세 · 맥박치는 가장자리는 아직 없음. 06-combat-enemy.js ultCheck 가 부름 */
const FUW={E:null,T:0};
function fuWarnSync(E){if(!S.C||S.C.over||(E&&(!FU_EYE[E.key]||E.key==='connector')))E=null;if(FUW.E===E)return;clearInterval(FUW.T);FUW.E=E;if(!E)return;
  const spark=()=>{if(FUW.E!==E||!S.C||S.C.over||S.C.E!==E||!E.ultArmed||E.ulting){clearInterval(FUW.T);if(FUW.E===E)FUW.E=null;return}
    const p=fuEye(E,E.ultArmed),c=fuCol(E,E.ultArmed);if(p&&c)eyeSpark(p.x,p.y,c.col)};
  setTimeout(spark,300);FUW.T=setInterval(spark,5000)}
const FU_G='#5d626b',FU_G2='#3a3e45',FU_D='#22252a',FU_W='#f4efe6';
const fuT=(x,y,r=0,s=1,sy)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s}${sy!=null?','+sy:''})`;
function fuOpen(E,fx,dim=.93){const o=L[S.orient],W=o.W,H=o.H,pt=S.orient==='port',sc=Math.min(W/1600,H/900)*(pt?1.55:.92),cy=H*(pt?.44:.5),col=(FU_C[fuKey(E,fx&&fx.name)]||['#c0392b'])[0];
  const root=usv('g',{}),bk=usv('rect',{x:-60,y:-60,width:W+120,height:H+120,fill:'#050506',opacity:0},root),g=usv('g',{transform:`translate(${W/2} ${cy}) scale(${sc}) translate(-800 -450)`},root);
  const an=(e,kf,op)=>e.animate(kf,Object.assign({fill:'forwards'},typeof op==='number'?{duration:op}:op));an(bk,[{opacity:0},{opacity:dim}],200);
  const U={E,o,W,H,sc,col,g,root,an,el:(t,a,p)=>usv(t,a,p||g),
    /* 무대 좌표 → 판 좌표 (내 체력 칸 · 패 같은 화면 요소를 가리킬 때) */
    toD:p=>({x:800+(p.x-W/2)/sc,y:450+(p.y-cy)/sc}),
    me(){const pp=$('#ppanel');return U.toD(pp?stXY(pp):{x:W*.2,y:H*.8})},
    fade(to,ms=200){an(root,[{opacity:getComputedStyle(root).opacity},{opacity:to}],ms)},
    hold(){U.fade(.32,260)},
    close(ms=280){if(U.dead)return;U.dead=true;U.fade(0,ms);setTimeout(()=>root.remove(),ms+40)}};
  /* 검은 띠 사이로 보이는 칸 (판 좌표) — 화면 테두리를 두르는 연출용 */
  {const a=U.toD({x:0,y:H*.08}),b=U.toD({x:W,y:H*.92});U.box={x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y}}
  if(fx)fx.clean=()=>U.close();return U}
function fuRing(U,x,y,R,w=4,ms=600,delay=0,col=FU_W){const c=U.el('circle',{cx:x,cy:y,r:10,fill:'none',stroke:col,'stroke-width':w,opacity:0});U.an(c,[{r:'10px',opacity:1},{r:R+'px',opacity:0}],{duration:ms,delay,easing:'cubic-bezier(.1,.8,.3,1)'});return c}
function fuDraw(U,d,w=3,ms=300,col=FU_W,delay=0,p){const e=U.el('path',{d,fill:'none',stroke:col,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},p),Ln=e.getTotalLength()||1;e.style.strokeDasharray=Ln;e.style.strokeDashoffset=Ln;U.an(e,[{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:ms,delay,easing:'ease-out'});return e}
/* 금 — 한 점에서 방사형, 끝이 가늘게 빠짐 */
function fuCrack(U,x,y,n,len,w=4,col=FU_W,ms=220,flat=1){const out=[];for(let i=0;i<n;i++){let a=i/n*Math.PI*2+(rnd()-.5)*.5,cx=x,cy=y,d=`M${x} ${y}`;for(let s=0;s<5;s++){a+=(rnd()-.5)*.8;const l=len*(.14+rnd()*.12);cx+=Math.cos(a)*l;cy+=Math.sin(a)*l*flat;d+=` L${cx.toFixed(1)} ${cy.toFixed(1)}`}
    out.push(fuDraw(U,d,w,ms,col),fuDraw(U,d,Math.max(1,w*.35),ms*1.6,col))}return out}
function fuShards(U,x,y,n,sp,col,up=0){for(let i=0;i<n;i++){const a=up?-Math.PI/2+(rnd()-.5)*2.2:rnd()*Math.PI*2,d=sp*(.4+rnd()*.9),s=6+rnd()*12,p=U.el('path',{d:`M0 ${-s} L${s*.6} ${s*.4} L${-s*.6} ${s*.5}Z`,fill:col||FU_W});
    U.an(p,[{transform:fuT(x,y),opacity:1},{transform:fuT(x+Math.cos(a)*d,y+Math.sin(a)*d+50,(rnd()-.5)*500,.5),opacity:0}],{duration:520+rnd()*320,easing:'cubic-bezier(.15,.8,.4,1)'})}}
/* 실루엣 조각 — 전부 (0,0) 둘레에 그려서 fuT 로 옮김 */
function fuHand(U,fill='#7d838c'){const g=U.el('g',{});U.el('rect',{x:-58,y:-20,width:116,height:130,rx:34,fill},g);
  [[-56,-118,24,112],[-27,-140,24,134],[3,-134,24,128],[32,-108,24,104]].forEach(([x,y,w,h])=>U.el('rect',{x,y,width:w,height:h,rx:12,fill},g));
  U.el('rect',{x:-104,y:-10,width:26,height:88,rx:13,fill,transform:'rotate(-28 -80 60)'},g);return g}
function fuCard(U,w=84,h=118,col=FU_W,fill='#16181c'){const g=U.el('g',{});U.el('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:7,fill,stroke:col,'stroke-width':3},g);U.el('rect',{x:-w/2+10,y:-h/2+12,width:w-20,height:h*.42,rx:3,fill:FU_G2},g);return g}
function fuFrame(U,w,h,col,fill='#0b0c0e'){const g=U.el('g',{});U.el('rect',{x:-w/2,y:-h/2,width:w,height:h,fill,stroke:FU_G,'stroke-width':14},g);U.el('rect',{x:-w/2+16,y:-h/2+16,width:w-32,height:h-32,fill:'none',stroke:FU_G2,'stroke-width':3},g);
  if(col)for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]])U.el('path',{d:`M${sx*(w/2+7)} ${sy*(h/2-34)} L${sx*(w/2+7)} ${sy*(h/2+7)} L${sx*(w/2-34)} ${sy*(h/2+7)}`,fill:'none',stroke:col,'stroke-width':8},g);return g}
const FUX={};

/* 8-1 재능있는 엘더 드워프 — 정면, 가슴 위에 펼친 맨손 하나. 손바닥으로 가슴을 누르듯 치고 흰 동심원 세 겹, 주황은 손바닥 아래 한 점 */
FUX['꺼지지 않을 맥동']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  U.el('path',{d:'M380 960 Q400 560 610 450 Q800 390 990 450 Q1200 560 1220 960Z',fill:FU_G2});U.el('path',{d:'M650 300 Q800 190 950 300 L925 455 Q800 540 675 455Z',fill:FU_D});
  const dot=U.el('ellipse',{cx:800,cy:770,rx:150,ry:44,fill:U.col,opacity:0,filter:'url(#ugl2)'});
  const h=fuHand(U),dot2=U.el('circle',{cx:800,cy:742,r:11,fill:U.col,opacity:0});U.an(h,[{transform:fuT(800,860,0,1.5),opacity:0},{transform:fuT(800,600,0,1.5),opacity:1}],{duration:280,easing:'cubic-bezier(.2,.9,.3,1)'});await w(480);
  const beat=k=>{try{sfx('rumble',k)}catch(e){}shake(.7*k);U.an(h,[{transform:fuT(800,600,0,1.5)},{transform:fuT(800,575,0,1.58),offset:.4},{transform:fuT(800,668,0,1.36),offset:.62},{transform:fuT(800,650,0,1.4)}],{duration:300,easing:'cubic-bezier(.6,0,.8,.5)'});
    setTimeout(()=>{for(const d of[dot,dot2])U.an(d,[{opacity:.2},{opacity:1},{opacity:.8}],260);for(let i=0;i<3;i++)fuRing(U,800,650,260+i*170,6-i*1.5,760,i*150)},180)};
  beat(1);await w(330);fuDraw(U,'M150 650 L560 650 L610 650 L640 560 L690 760 L730 600 L760 650 L1040 650 L1070 590 L1110 720 L1140 650 L1450 650',3,620);await w(900);U.hold();
  fx.impact=async()=>{U.fade(1,50);beat(1.3);await wait(300);uFlash(.35,160);await wait(240);U.close()}};

/* 8-2 공격에 능한 마스터 드워프 — 측면, 물통 위에서 무기가 위아래로 잔상 여러 겹. 흰 김이 화면을 덮었다 걷히면 무기 끝이 백열 */
FUX['수만번의 담금질']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  U.el('path',{d:'M610 700 L990 700 L950 900 L650 900Z',fill:FU_G2});U.el('rect',{x:596,y:686,width:408,height:26,rx:8,fill:FU_G});
  const blade=(o=1)=>{const g=U.el('g',{opacity:o});U.el('rect',{x:-16,y:-330,width:32,height:330,rx:6,fill:FU_G},g);U.el('rect',{x:-44,y:-350,width:88,height:26,rx:6,fill:FU_G2},g);U.el('rect',{x:-9,y:-470,width:18,height:124,rx:6,fill:FU_G2},g);g.tip=U.el('rect',{x:-16,y:-70,width:32,height:70,rx:6,fill:U.col},g);return g};
  const b=blade();U.an(b,[{transform:fuT(800,640,0,1),opacity:0},{transform:fuT(800,560,0,1),opacity:1}],220);for(let i=0;i<3;i++){const s=U.el('ellipse',{cx:760+i*40,cy:690,rx:26,ry:12,fill:FU_W,opacity:0,filter:'url(#ugl)'});U.an(s,[{opacity:0,transform:'translate(0,0)'},{opacity:.5,offset:.4},{opacity:0,transform:`translate(${(i-1)*30}px,-150px)`}],{duration:900,delay:i*120})}await w(520);
  /* 박았다 뺀다 → 0.5초 안에 같은 동작 잔상이 겹쳐 한 줄 띠 */
  try{sfx('ws_stein')}catch(e){}U.an(b,[{transform:fuT(800,560)},{transform:fuT(800,860),offset:.45},{transform:fuT(800,560)}],{duration:320,easing:'cubic-bezier(.5,0,.5,1)'});await w(150);
  const veil=U.el('rect',{x:-200,y:-200,width:2000,height:1300,fill:FU_W,opacity:0,filter:'url(#ugl2)'});U.an(veil,[{opacity:0},{opacity:.9,offset:.25},{opacity:.9,offset:.7},{opacity:0}],900);
  for(let i=0;i<4;i++)for(const sg of[-1,1]){const p=U.el('ellipse',{cx:800,cy:700,rx:60,ry:26,fill:FU_W,opacity:0,filter:'url(#ugl)'});U.an(p,[{opacity:.9,transform:'translate(0,0) scale(1)'},{opacity:0,transform:`translate(${sg*(260+i*120)}px,${-40-i*18}px) scale(${2+i*.5})`}],{duration:620,delay:i*40,easing:'cubic-bezier(.1,.8,.3,1)'})}
  for(let i=0;i<10;i++){const gh=blade(.3);U.an(gh,[{transform:fuT(800,560+(i%2?260:0)),opacity:.42},{transform:fuT(800,560+(i%2?0:260)),opacity:0}],{duration:110,delay:i*50,easing:'linear'});if(i<4)setTimeout(()=>{try{sfx('ws_stein')}catch(e){}},i*120)}
  const band=U.el('rect',{x:784,y:230,width:32,height:600,rx:8,fill:FU_W,opacity:0});U.an(band,[{opacity:0},{opacity:.5,offset:.3},{opacity:0}],{duration:520,delay:60});await w(900);
  U.an(b.tip,[{fill:U.col},{fill:'#ffffff'},{fill:U.col}],{duration:500});const glow=U.el('circle',{cx:800,cy:530,r:70,fill:U.col,opacity:0,filter:'url(#ugl2)'});U.an(glow,[{opacity:0},{opacity:.9}],300);await w(420);U.hold();
  fx.impact=async()=>{U.fade(1,50);U.an(b,[{transform:fuT(800,560,0)},{transform:fuT(700,300,-24),offset:.35},{transform:fuT(900,760,40,1.25)}],{duration:200,easing:'cubic-bezier(.6,0,.9,.4)'});fuDraw(U,'M560 120 Q900 380 1040 860',12,140,U.col);fuDraw(U,'M560 120 Q900 380 1040 860',4,140);try{sfx('cleave')}catch(e){}await wait(170);uFlash(.5,150);shake(1);await wait(240);U.close()}};

/* 8-3 찢어죽이는 마스터 드워프 — 위에서 내려다보는 각도, 망치 머리가 화면 아래쪽을 꽉 채움. 내려찍고 두 손으로 비틀어 짓이김, 화면이 두 번 흔들리고 방사형 금 */
FUX['짓이겨주마!!!']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  const ham=U.el('g',{});U.el('rect',{x:-34,y:-560,width:68,height:420,rx:18,fill:FU_G2},ham);U.el('rect',{x:-260,y:-150,width:520,height:300,rx:30,fill:FU_G},ham);U.el('rect',{x:-260,y:-150,width:520,height:46,rx:20,fill:'#6e737c'},ham);
  for(const sx of[-1,1])U.el('ellipse',{cx:sx*22,cy:-420+sx*46,rx:62,ry:40,fill:'#8a9099'},ham);
  U.an(ham,[{transform:fuT(800,330,-6,.5),opacity:0},{transform:fuT(800,300,4,.56),opacity:1}],240);
  /* 어깨가 거칠게 들썩임 */
  for(let i=0;i<3;i++){U.an(ham,[{transform:fuT(800,300,4,.56)},{transform:fuT(800,268,-5,.6),offset:.5},{transform:fuT(800,300,4,.56)}],{duration:230});await w(240)}
  U.an(ham,[{transform:fuT(800,300,4,.56)},{transform:fuT(800,150,-10,.5)}],{duration:260,easing:'ease-out'});await w(300);U.hold();
  fx.impact=async()=>{U.fade(1,40);U.an(ham,[{transform:fuT(800,150,-10,.5)},{transform:fuT(800,690,0,1.5)}],{duration:120,easing:'cubic-bezier(.7,0,1,.5)'});await wait(120);
    try{sfx('rumble',1.3)}catch(e){}shake(1.5);uFlash(.5,120);fuCrack(U,800,800,11,900,6,FU_W,200);fuShards(U,800,780,16,520,U.col,1);await wait(260);
    /* 찍은 자리에서 한 번 더 비틀어 짓이김 */
    U.an(ham,[{transform:fuT(800,690,0,1.5)},{transform:fuT(800,716,24,1.56)}],{duration:200,easing:'cubic-bezier(.3,0,.2,1)'});await wait(120);try{sfx('gore')}catch(e){}shake(1.3);fuCrack(U,800,810,7,1100,3,FU_W,260);fuShards(U,800,800,10,640,U.col,1);await wait(380);U.close()}};

/* 8-6 동결자 — 정면, 펼친 손바닥이 가운데 크게. 냉매가 손으로 빨려 가며 소리가 줄고, 테두리가 얼음으로 닫힘 → 멈춤 → 손바닥 타격, 얼음판처럼 금 */
FUX['절대 영도']=async(E,fx,w)=>{const U=fuOpen(E,fx),h=fuHand(U),me=U.me();
  for(const[x,y]of[[-45,-140],[-16,-162],[14,-156],[43,-130]])U.el('rect',{x:x-12,y,width:24,height:30,rx:11,fill:'#16181b'},h);
  U.an(h,[{transform:fuT(800,520,0,1.3),opacity:0},{transform:fuT(800,470,0,1.7),opacity:1}],300);const dot=U.el('circle',{cx:800,cy:520,r:12,fill:U.col,opacity:0,filter:'url(#ugl)'});U.an(dot,[{opacity:0},{opacity:1}],300);await w(360);
  /* 손바닥에서 흰 결정이 바깥으로 가지를 침 */
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.26,x1=800+Math.cos(a)*330,y1=520+Math.sin(a)*330;fuDraw(U,`M800 520 L${x1} ${y1}`,3,420,FU_W,i*30);
    for(const k of[.45,.7])for(const sg of[-1,1]){const bx=800+Math.cos(a)*330*k,by=520+Math.sin(a)*330*k,b2=a+sg*.9;fuDraw(U,`M${bx} ${by} L${bx+Math.cos(b2)*70} ${by+Math.sin(b2)*70}`,1.6,260,FU_W,200+i*30)}}
  const n=3;for(let i=0;i<n;i++){const c=U.el('circle',{cx:0,cy:0,r:13,fill:U.col,filter:'url(#ugl)'});U.an(c,[{transform:fuT(me.x+i*34,me.y-40),opacity:1},{transform:fuT(800,520,0,.4),opacity:.2}],{duration:300,easing:'cubic-bezier(.5,0,.9,.5)'});
    try{sfx('ws_kriv',1-i*.38)}catch(e){}const m=16+i*34,B=U.box,r=U.el('rect',{x:B.x+m,y:B.y+m,width:B.w-m*2,height:B.h-m*2,fill:'none',stroke:i?FU_W:U.col,'stroke-width':26-i*6,opacity:0});U.an(r,[{opacity:0},{opacity:.75-i*.15}],{duration:260,delay:240});await w(360)}
  await w(500);U.hold();/* 한 박자 완전히 멈춤 */
  fx.impact=async()=>{U.fade(1,40);U.an(h,[{transform:fuT(800,470,0,1.7)},{transform:fuT(800,430,0,1.5),offset:.3},{transform:fuT(800,520,0,3.4)}],{duration:170,easing:'cubic-bezier(.7,0,1,.5)'});await wait(150);
    try{sfx('shatter')}catch(e){}uFlash(.6,140);shake(1.2);fuCrack(U,800,520,12,1300,5,FU_W,180);fuShards(U,800,520,18,620,U.col);await wait(460);U.close()}};

/* 8-7 운반자 — 측면, 맨 앞사람 등의 통이 크게, 뒤로 같은 실루엣이 작아지며 줄. 왼쪽에서 오른쪽으로 지나가며 통을 내려침, 행렬을 따라 흰 선 세 줄 */
FUX['끊이지 않는 행렬']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  const man=(first)=>{const g=U.el('g',{});U.el('ellipse',{cx:6,cy:-250,rx:34,ry:38,fill:FU_G},g);U.el('path',{d:'M-40 -210 Q10 -230 50 -200 L70 0 L30 0 L10 -90 L-20 0 L-60 0Z',fill:FU_G},g);
    U.el('rect',{x:-128,y:-236,width:92,height:150,rx:22,fill:FU_G2},g);U.el('rect',{x:-128,y:-180,width:92,height:20,fill:first?U.col:'#4a4f57'},g);U.el('path',{d:'M-40 -214 L-70 -150',stroke:FU_D,'stroke-width':8},g);
    const br=U.el('ellipse',{cx:70,cy:-262,rx:20,ry:10,fill:FU_W,opacity:.4,filter:'url(#ugl)'},g);return g};
  for(let i=0;i<3;i++)fuDraw(U,`M-100 ${560+i*70} L1700 ${560+i*70}`,i===1?3:1.5,900,FU_W,i*80);
  const N=5,row=[];for(let i=N-1;i>=0;i--){const g=man(i===0),s=1.25-i*.2,y=760-i*24;row.push([g,s,y,i]);U.an(g,[{transform:fuT(-260-i*190,y,0,s),opacity:0},{transform:fuT(520-i*190,y,0,s),opacity:1-i*.14}],{duration:620,easing:'cubic-bezier(.2,.7,.3,1)'})}
  try{sfx('cut:step')}catch(e){}await w(360);try{sfx('cut:step')}catch(e){}await w(420);
  /* 줄지어 지나가며 하나씩 통을 내려침 */
  for(let k=0;k<3;k++){for(const[g,s,y,i]of row)U.an(g,[{transform:fuT(520-i*190+k*230,y,0,s)},{transform:fuT(520-i*190+k*230+115,y-16,6,s),offset:.5},{transform:fuT(520-i*190+(k+1)*230,y,0,s)}],{duration:260,easing:'ease-in-out'});
    await w(240);try{sfx('rumble',.6)}catch(e){}shake(.45);fuRing(U,640+k*230,780,170,4,420);fuShards(U,640+k*230,770,5,180,FU_W,1);await w(90)}
  U.hold();
  fx.impact=async()=>{U.fade(1,40);const[g,s,y]=row[row.length-1];U.an(g,[{transform:fuT(1210,y,0,s)},{transform:fuT(1160,y-40,-14,s*1.06),offset:.4},{transform:fuT(1260,y+10,22,s*1.1)}],{duration:200,easing:'cubic-bezier(.6,0,.9,.4)'});
    const brl=U.el('rect',{x:-46,y:-75,width:92,height:150,rx:22,fill:FU_G2,stroke:U.col,'stroke-width':6});U.an(brl,[{transform:fuT(1150,520,0,1)},{transform:fuT(820,640,-120,2.6)}],{duration:180,easing:'cubic-bezier(.6,0,1,.6)'});await wait(180);
    try{sfx('rumble',1)}catch(e){}uFlash(.4,130);shake(1);fuRing(U,820,640,520,7,520);fuShards(U,820,640,14,560,U.col);U.an(brl,[{opacity:1},{opacity:0}],160);await wait(380);U.close()}};

/* 8-8 조율자 — 측면 가까이, 쇠막대를 쥔 손과 냉각관이 화면을 가로지름. 두 번 침(조, 율): 첫 음에 내 상태가 같은 높이로 떨리고 둘째 음에 금이 감 → 막대 끝으로 찌름 */
FUX['조 율']=async(E,fx,w)=>{const U=fuOpen(E,fx),me=U.me();
  U.el('rect',{x:-100,y:560,width:1800,height:70,fill:FU_G2});for(const x of[260,820,1380])U.el('rect',{x:x-14,y:548,width:28,height:94,rx:6,fill:FU_G});
  const rod=U.el('g',{});U.el('rect',{x:-6,y:-300,width:12,height:300,rx:5,fill:FU_G},rod);U.el('rect',{x:-6,y:-22,width:12,height:22,rx:5,fill:U.col},rod);
  U.el('ellipse',{cx:0,cy:-300,rx:30,ry:22,fill:'#787d86'},rod);U.el('rect',{x:-36,y:-340,width:22,height:60,rx:10,fill:'#787d86'},rod);U.el('rect',{x:-8,y:-346,width:22,height:62,rx:10,fill:'#787d86'},rod);
  U.an(rod,[{transform:fuT(900,420,24),opacity:0},{transform:fuT(860,470,18),opacity:1}],240);await w(320);
  const tap=async(i)=>{U.an(rod,[{transform:fuT(860,470,18)},{transform:fuT(820,556,4),offset:.4},{transform:fuT(860,470,18)}],{duration:260,easing:'ease-in-out'});await w(110);try{sfx('chime',i?2:4)}catch(e){}
    for(let k=0;k<4;k++){const e=U.el('ellipse',{cx:820,cy:560,rx:12,ry:5,fill:'none',stroke:FU_W,'stroke-width':k?1.5:3,opacity:0});U.an(e,[{rx:'12px',ry:'5px',opacity:1},{rx:(340+k*200)+'px',ry:(150+k*90)+'px',opacity:0}],{duration:900,delay:k*110,easing:'cubic-bezier(.1,.7,.3,1)'})}
    const pp=$('#ppanel');if(pp)pp.animate(i?[{transform:'none'},{transform:'translateY(-5px)'},{transform:'translateY(4px)'},{transform:'none'}]:Array.from({length:9},(_,q)=>({transform:`translateY(${q%2?-4:0}px)`})),{duration:i?260:520});
    if(i){fuCrack(U,me.x+60,me.y-20,6,300,3,FU_W,160,.7);for(let s=0;s<3;s++)fuDraw(U,`M${300+s*30} ${700+s*40} L${1300-s*40} ${690+s*46}`,1.4,300,U.col,s*120)}};
  await tap(0);await w(620);await tap(1);await w(620);U.hold();
  fx.impact=async()=>{U.fade(1,40);U.an(rod,[{transform:fuT(860,470,18)},{transform:fuT(900,380,34),offset:.35},{transform:fuT(800,560,0,3.2)}],{duration:170,easing:'cubic-bezier(.7,0,1,.5)'});await wait(150);
    const d=U.el('circle',{cx:800,cy:520,r:10,fill:U.col,filter:'url(#ugl)'});U.an(d,[{r:'10px',opacity:1},{r:'120px',opacity:0}],360);try{sfx('shatter')}catch(e){}uFlash(.5,130);shake(1);fuCrack(U,800,520,9,1100,4,FU_W,170);await wait(420);U.close()}};

/* 8-13-1 운명의 방직자 — 손 두 개 사이에 팽팽한 실 한 줄이 화면을 가로지름. 카드 3장이 실에 꿰이고, 엄지손톱으로 한 가닥을 튕겨 끊음. 끊긴 실 두 끝이 말려 날아감 → 실을 채찍처럼 휘둘러 벰 */
FUX['운명 절단']=async(E,fx,w)=>{const U=fuOpen(E,fx),hx=Math.max(210,U.box.x+150),hy=1600-hx,cg=Math.min(240,(hy-hx)*.22);
  const hl=fuHand(U),hr=fuHand(U);for(const h of[hl,hr])for(let i=0;i<4;i++)U.el('path',{d:`M${-52+i*29} ${-70+i*6} l22 4`,stroke:FU_D,'stroke-width':3},h);
  U.an(hl,[{transform:fuT(hx-150,560,96,1.1),opacity:0},{transform:fuT(hx,520,96,1.1),opacity:1}],260);U.an(hr,[{transform:fuT(hy+150,560,-96,1.1),opacity:0},{transform:fuT(hy,520,-96,1.1),opacity:1}],260);
  const th=fuDraw(U,`M${hx+120} 500 L${hy-120} 500`,3,260,FU_W,180);await w(520);
  const cards=[800-cg,800,800+cg].map((x,i)=>{const c=fuCard(U);U.an(c,[{transform:fuT(x,980,(i-1)*8),opacity:0},{transform:fuT(x,560,(i-1)*3),opacity:1}],{duration:320,delay:i*90,easing:'cubic-bezier(.2,.9,.3,1)'});fuDraw(U,`M${x} 500 L${x} 512`,3,80,FU_W,300+i*90);return c});
  try{sfx('aim')}catch(e){}await w(700);
  /* 손톱으로 톡 — 가운데 가닥 */
  const pt=U.el('circle',{cx:800,cy:500,r:9,fill:U.col,filter:'url(#ugl)',opacity:0});U.an(pt,[{opacity:0,r:'4px'},{opacity:1,r:'16px'},{opacity:0,r:'40px'}],420);try{sfx('quiver')}catch(e){}U.an(th,[{opacity:1},{opacity:0}],60);
  for(const sg of[-1,1]){const e=fuDraw(U,sg<0?`M790 500 Q${(790+hx+120)/2} 470 ${hx+120} 500`:`M810 500 Q${(810+hy-120)/2} 470 ${hy-120} 500`,3,10);U.an(e,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${sg*-90}px,-130px) rotate(${sg*-14}deg)`,opacity:0}],{duration:520,easing:'cubic-bezier(.1,.8,.3,1)'})}
  U.an(cards[1],[{transform:fuT(800,560),opacity:1},{transform:fuT(800,640,18,.7),opacity:0}],360);fuShards(U,800,560,10,220,FU_W);for(const i of[0,2])U.an(cards[i],[{opacity:1},{opacity:.35}],300);await w(620);U.hold();
  fx.impact=async()=>{U.fade(1,40);try{sfx('swing_sword')}catch(e){}fuDraw(U,'M120 820 Q500 120 900 430 T1560 120',10,160,U.col);fuDraw(U,'M120 820 Q500 120 900 430 T1560 120',3,160);await wait(150);try{sfx('cleave')}catch(e){}uFlash(.45,130);shake(1);fuShards(U,880,430,12,420,FU_W);await wait(380);U.close()}};

/* 8-13-2 제멋대로 곡해자 — 정면, 빈 액자틀 너머로 일그러진 인물. 틀 안쪽 선이 소용돌이로 휘고, 화면이 틀 안으로 당겨짐 → 틀로 내리침 → 손패가 거울처럼 뒤집힘 (공격이 아닌 궁극기라 끝까지 감) */
FUX['피사체의왜곡을경험']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  const fig=U.el('g',{});U.el('ellipse',{cx:0,cy:-150,rx:70,ry:84,fill:FU_G},fig);U.el('path',{d:'M-170 260 Q-150 -40 0 -50 Q150 -40 170 260Z',fill:FU_G},fig);U.an(fig,[{transform:fuT(800,470),opacity:0},{transform:fuT(800,470),opacity:1}],200);
  const fr=fuFrame(U,560,640,U.col,'none');for(const sx of[-1,1])U.el('rect',{x:sx*286-14,y:60,width:28,height:210,rx:13,fill:'#787d86'},fr);
  U.an(fr,[{transform:fuT(800,980,0,1),opacity:0},{transform:fuT(800,450,0,1),opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});await w(460);
  let d='M800 450';for(let q=1;q<=70;q++){const a=q*.42,r=q*3.6;d+=` L${(800+Math.cos(a)*r).toFixed(1)} ${(450+Math.sin(a)*r*1.1).toFixed(1)}`}fuDraw(U,d,2.5,700);
  U.an(fig,[{transform:fuT(800,470,0,1,1)},{transform:fuT(830,470,7,1.16,.84),offset:.35},{transform:fuT(770,470,-8,.84,1.2),offset:.7},{transform:fuT(800,470,4,1.08,.94)}],{duration:800,easing:'ease-in-out'});
  /* 화면이 틀 안으로 빨려 들듯 당겨짐 */
  for(const el of[$('#scene'),$('#bg')])if(el)el.animate([{transform:'scale(1)'},{transform:'scale(1.12) skewX(2deg)',offset:.6},{transform:'scale(1)'}],{duration:800,easing:'ease-in-out'});try{sfx('rise')}catch(e){}await w(860);
  U.an(fr,[{transform:fuT(800,450,0,1)},{transform:fuT(800,300,-8,1.05),offset:.4},{transform:fuT(800,640,6,1.9)}],{duration:230,easing:'cubic-bezier(.6,0,1,.5)'});await w(220);
  try{sfx('rumble',1)}catch(e){}shake(1.1);uFlash(.4,130);fuShards(U,800,640,12,480,U.col);
  const hd=$('#hand');if(hd)hd.animate([{transform:'scaleX(1)'},{transform:'scaleX(-1)',offset:.35},{transform:'scaleX(-1)',offset:.7},{transform:'scaleX(1)'}],{duration:900,easing:'ease-in-out'});await w(700);U.close()};

/* 8-13-3 기다림의 보존좌 — 측면, 서판과 펜을 쥔 손. 펜으로 한 줄을 긋고, 펜 끝에서 네모 테두리가 퍼져 진열장처럼 닫힘. 세피아로 바래며 멈춤 */
FUX['보존되어야 한다.']=async(E,fx,w)=>{const U=fuOpen(E,fx);
  const tb=U.el('g',{});U.el('rect',{x:-250,y:-170,width:500,height:340,rx:10,fill:FU_G2},tb);U.el('path',{d:'M250 170 L250 110 L190 170Z',fill:U.col},tb);for(let i=0;i<3;i++)U.el('rect',{x:-200,y:-120+i*52,width:400-i*70,height:5,fill:'#787d86'},tb);
  U.an(tb,[{transform:fuT(700,560,-8),opacity:0},{transform:fuT(700,520,-8),opacity:1}],240);
  const pen=U.el('g',{});U.el('rect',{x:-6,y:-230,width:12,height:230,rx:5,fill:FU_G},pen);U.el('path',{d:'M-6 0 L0 22 L6 0Z',fill:FU_W},pen);U.el('ellipse',{cx:0,cy:-200,rx:44,ry:30,fill:'#787d86'},pen);
  U.an(pen,[{transform:fuT(560,480,30),opacity:0},{transform:fuT(520,560,30),opacity:1}],240);await w(360);
  try{sfx('cut:step',.5)}catch(e){}U.an(pen,[{transform:fuT(520,560,30)},{transform:fuT(900,520,30)}],{duration:420,easing:'ease-in-out'});fuDraw(U,'M510 588 L890 546',4,420);await w(520);
  /* 펜 끝에서 네모 테두리가 퍼져 진열장처럼 닫힘 */
  for(let i=0;i<3;i++){const r=U.el('rect',{x:890,y:546,width:2,height:2,fill:'none',stroke:i===2?U.col:FU_W,'stroke-width':i===2?8:3,opacity:0});U.an(r,[{x:'890px',y:'546px',width:'2px',height:'2px',opacity:1},{x:(U.box.x+14+(2-i)*56)+'px',y:(U.box.y+14+(2-i)*30)+'px',width:(U.box.w-28-(2-i)*112)+'px',height:(U.box.h-28-(2-i)*60)+'px',opacity:i===2?1:.5}],{duration:520,delay:i*120,easing:'cubic-bezier(.2,.8,.3,1)'})}
  await w(760);try{sfx('lock')}catch(e){}for(const sel of['#enemy','#ppanel']){const e=$(sel);if(e)e.animate([{filter:'none'},{filter:'sepia(1) saturate(.6)',offset:.3},{filter:'sepia(1) saturate(.6)',offset:.8},{filter:'none'}],{duration:1600})}
  const gl=U.el('path',{d:'M260 40 L420 40 L300 860 L260 860Z',fill:FU_W,opacity:0});U.an(gl,[{opacity:0,transform:'translate(0,0)'},{opacity:.16,offset:.3},{opacity:0,transform:'translate(900px,0)'}],700);await w(620);U.hold();
  fx.impact=async()=>{U.fade(1,40);const B=U.box,r=U.el('rect',{x:B.x+14,y:B.y+14,width:B.w-28,height:B.h-28,fill:'none',stroke:U.col,'stroke-width':10});U.an(r,[{transform:'scale(1)',opacity:1},{transform:'scale(.2)',opacity:1}],{duration:160,easing:'cubic-bezier(.7,0,1,.5)'});r.style.transformOrigin='800px 460px';await wait(160);
    try{sfx('shatter')}catch(e){}uFlash(.45,130);shake(1);for(let i=0;i<2;i++){const q=U.el('rect',{x:700,y:380,width:200,height:160,fill:'none',stroke:FU_W,'stroke-width':i?3:8});q.style.transformOrigin='800px 460px';U.an(q,[{transform:'scale(.8)',opacity:1},{transform:`scale(${4+i*1.6})`,opacity:0}],{duration:360+i*140,easing:'cubic-bezier(.1,.8,.3,1)'})}await wait(420);U.close()}};

/* 8-10-12 커넥터 — 정면, 가운데 빈 유리 액자, 아래에서 손바닥을 위로 한 손. 오답 카드들이 액자 둘레에 걸리고 흰 선으로 이어져 한 점으로 접힘 → 주홍 선 하나가 꿰뚫음 */
FUX['아무것도.']=async(E,fx,w)=>{const U=fuOpen(E,fx),me=U.me(),n=Math.max(1,Math.min(7,(E.cn&&E.cn.wrong&&E.cn.wrong.length)||3));
  const fr=fuFrame(U,520,600);U.an(fr,[{transform:fuT(800,380,0,.9),opacity:0},{transform:fuT(800,400,0,1),opacity:1}],260);
  const sil=U.el('g',{opacity:.22});U.el('ellipse',{cx:800,cy:330,rx:46,ry:56,fill:FU_G},sil);U.el('path',{d:'M690 640 Q700 400 800 396 Q900 400 910 640Z',fill:FU_G},sil);
  const hd=fuHand(U);U.an(hd,[{transform:fuT(1060,1010,-64,1.05),opacity:0},{transform:fuT(1010,850,-64,1.05),opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});await w(480);
  /* 오답 카드가 버린 더미에서 날아올라 액자 둘레에 한 줄로 걸림 */
  const pos=[];for(let i=0;i<n;i++){const a=-Math.PI*(.12+.76*(n>1?i/(n-1):.5)),x=800+Math.cos(a)*430,y=470+Math.sin(a)*300;pos.push([x,y]);const c=fuCard(U,68,96);c.dataset.fu='c';U.an(c,[{transform:fuT(1420,900,40,.7),opacity:0},{transform:fuT(x,y,(i-(n-1)/2)*7,1),opacity:1}],{duration:340,delay:i*70,easing:'cubic-bezier(.2,.9,.3,1)'});setTimeout(()=>{try{sfx('card')}catch(e){}},i*70)}
  await w(360+n*70);const ls=[];for(let i=0;i<n-1;i++)ls.push(fuDraw(U,`M${pos[i][0]} ${pos[i][1]} L${pos[i+1][0]} ${pos[i+1][1]}`,2.5,160,FU_W,i*60));await w(260+n*60);
  /* 선이 액자 가운데 한 점으로 당겨지고 카드가 그 점으로 접혀 사라짐 */
  for(const l of ls)U.an(l,[{opacity:1},{opacity:0}],200);for(const[x,y]of pos)fuDraw(U,`M${x} ${y} L800 400`,2,240);await w(260);
  U.g.querySelectorAll('[data-fu="c"]').forEach(c=>{const t=getComputedStyle(c).transform;U.an(c,[{transform:t,opacity:1},{transform:fuT(800,400,0,.05),opacity:0}],{duration:260,easing:'cubic-bezier(.6,0,1,.6)'})});try{sfx('rise')}catch(e){}
  const knot=U.el('circle',{cx:800,cy:400,r:4,fill:FU_W,opacity:0});U.an(knot,[{opacity:0,r:'4px'},{opacity:1,r:'12px'}],260);await w(420);U.hold();
  fx.impact=async()=>{U.fade(1,40);U.an(hd,[{transform:fuT(1010,850,-64,1.05)},{transform:fuT(960,790,-70,1.1)}],120);
    fuDraw(U,`M800 400 L${me.x} ${me.y}`,14,90,U.col).setAttribute('filter','url(#ugl)');fuDraw(U,`M520 400 L1080 400`,5,90,U.col);fuDraw(U,`M800 400 L${me.x} ${me.y}`,5,90,U.col);try{sfx('slashEx',3)}catch(e){}await wait(110);
    uFlash(.4,130);shake(1);fuRing(U,me.x,me.y,240,5,420,0,U.col);await wait(420);U.close()}};

/* 8-14-1 구역 책임자 — 위에서, 책상 위 서류와 내리찍는 도장. 쪽지가 기송관 통에 들어가 퉁 하고 내 쪽으로 쏘아짐 → 도장으로 내리찍음, 흰 네모 충격선, 올리브는 도장 자국 */
FUX['책임 전달']=async(E,fx,w)=>{const U=fuOpen(E,fx),me=U.me();
  U.el('rect',{x:-100,y:300,width:1800,height:700,fill:FU_D});U.el('rect',{x:1160,y:340,width:260,height:330,fill:FU_G2,transform:'rotate(5 1290 500)'});U.el('rect',{x:1180,y:330,width:260,height:330,fill:'#4a4f57',transform:'rotate(-3 1310 495)'});
  const pap=U.el('g',{});U.el('rect',{x:-220,y:-150,width:440,height:300,fill:FU_W,opacity:.92},pap);for(let i=0;i<4;i++)U.el('rect',{x:-180,y:-110+i*40,width:300-i*40,height:6,fill:'#a9a59c'},pap);U.an(pap,[{transform:fuT(760,640,-4),opacity:0},{transform:fuT(760,600,-4),opacity:1}],220);
  const tube=U.el('g',{});U.el('rect',{x:-40,y:-400,width:80,height:400,fill:FU_G2},tube);U.el('rect',{x:-52,y:-20,width:104,height:30,rx:8,fill:FU_G},tube);U.an(tube,[{transform:fuT(330,440),opacity:0},{transform:fuT(330,440),opacity:1}],220);await w(320);
  /* 쪽지 → 기송관 통 → 퉁 */
  for(let i=0;i<3;i++){const s=U.el('rect',{x:-22,y:-14,width:44,height:28,fill:FU_W});U.an(s,[{transform:fuT(760+i*60,300,10),opacity:0},{transform:fuT(700,380,-10),opacity:1,offset:.3},{transform:fuT(330,420,-80,.5),opacity:0}],{duration:420,delay:i*110,easing:'ease-in'})}
  await w(700);try{sfx('cut:knock')}catch(e){}shake(.5);const cap=U.el('rect',{x:-26,y:-44,width:52,height:88,rx:24,fill:FU_G,stroke:FU_W,'stroke-width':3});U.an(cap,[{transform:fuT(330,440)},{transform:fuT(me.x,me.y,-200,1.2)}],{duration:260,easing:'cubic-bezier(.5,0,.9,.6)'});
  await w(260);fuRing(U,me.x,me.y,200,4,420);U.an(cap,[{opacity:1},{opacity:0}],140);const pp=$('#ppanel');if(pp)pp.animate([{transform:'none'},{transform:'translate(-6px,4px)'},{transform:'none'}],{duration:200});
  const st=U.el('g',{});U.el('rect',{x:-26,y:-330,width:52,height:230,rx:20,fill:FU_G},st);U.el('rect',{x:-110,y:-110,width:220,height:110,rx:14,fill:'#787d86'},st);U.el('rect',{x:-110,y:-22,width:220,height:22,fill:U.col},st);
  U.an(st,[{transform:fuT(900,420,8),opacity:0},{transform:fuT(860,330,-6),opacity:1}],260);await w(420);U.hold();
  fx.impact=async()=>{U.fade(1,40);U.an(st,[{transform:fuT(860,330,-6)},{transform:fuT(780,640,0,1.25)}],{duration:120,easing:'cubic-bezier(.7,0,1,.5)'});await wait(120);try{sfx('rumble',1.1)}catch(e){}shake(1.2);uFlash(.4,120);
    for(let i=0;i<2;i++){const q=U.el('rect',{x:640,y:560,width:280,height:140,rx:6,fill:'none',stroke:FU_W,'stroke-width':i?3:9});q.style.transformOrigin='780px 630px';U.an(q,[{transform:'scale(.9)',opacity:1},{transform:`scale(${3+i*1.2})`,opacity:0}],{duration:340+i*140,easing:'cubic-bezier(.1,.8,.3,1)'})}
    U.an(st,[{transform:fuT(780,640,0,1.25)},{transform:fuT(830,420,10,1.1)}],{duration:240,delay:160});const mk=U.el('rect',{x:650,y:586,width:260,height:110,rx:10,fill:'none',stroke:U.col,'stroke-width':12,opacity:0,transform:'rotate(-4 780 640)'});U.an(mk,[{opacity:0},{opacity:1}],{duration:60,delay:200});await wait(520);U.close()}};

/* 8-14-2 재구성 관찰자 — 정면, 렌즈 낀 눈 앞에 떠 있는 카드 한 장이 선으로 갈라짐. 풀린 선이 빈 카드 틀로 모여 복제 카드가 됨 (공격이 아닌 궁극기라 끝까지 감) */
FUX['해체 분석']=async(E,fx,w)=>{const U=fuOpen(E,fx),C=S.C,id=C&&C.lastCardId,nm=id&&CARDS[id]?CARDS[id].name:'';
  U.el('ellipse',{cx:1180,cy:330,rx:150,ry:180,fill:FU_G2});const lens=U.el('circle',{cx:1130,cy:320,r:54,fill:'#0b0c0e',stroke:U.col,'stroke-width':8});U.el('circle',{cx:1130,cy:320,r:20,fill:U.col,filter:'url(#ugl)'});
  /* 외눈 렌즈가 내 손패를 한 번 훑는 시안 빛 */
  const beam=U.el('path',{d:'M1130 320 L-200 900 L-200 1100 L600 1100Z',fill:U.col,opacity:0});U.an(beam,[{opacity:0,transform:'translate(0,0)'},{opacity:.28,offset:.2},{opacity:.28,offset:.8,transform:'translate(900px,0)'},{opacity:0,transform:'translate(1000px,0)'}],700);
  const hd=$('#hand');if(hd)hd.animate([{filter:'none'},{filter:'brightness(1.5) hue-rotate(140deg)',offset:.5},{filter:'none'}],{duration:700});try{sfx('aim')}catch(e){}await w(760);
  const c=fuCard(U,220,310);if(nm){const t=U.el('text',{x:0,y:60,'text-anchor':'middle','font-size':26,'font-weight':700,fill:FU_W},c);t.textContent=nm}
  U.an(c,[{transform:fuT(560,960,-10),opacity:0},{transform:fuT(560,470,-4),opacity:1}],{duration:360,easing:'cubic-bezier(.2,.9,.3,1)'});await w(520);
  /* 설계도처럼 격자선으로 풀림 */
  const grid=[];for(let i=0;i<=4;i++)grid.push(`M${450+i*55} 315 L${450+i*55} 625`);for(let j=0;j<=5;j++)grid.push(`M450 ${315+j*62} L670 ${315+j*62}`);
  const gl=grid.map((d,i)=>fuDraw(U,d,2,200,FU_W,i*24));U.an(c,[{opacity:1},{opacity:.15}],{duration:300,delay:200});try{sfx('ws_krim')}catch(e){}await w(560);
  const slot=fuCard(U,150,210,U.col,'#0b0c0e');U.an(slot,[{transform:fuT(1150,640,6),opacity:0},{transform:fuT(1150,640,6),opacity:.6}],200);
  gl.forEach((l,i)=>U.an(l,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${590+(i%3)*8}px,${170+(i%4)*6}px) scale(.3)`,opacity:0}],{duration:420,delay:i*26,easing:'cubic-bezier(.5,0,.8,.5)'}));await w(620);
  U.an(slot,[{opacity:.6},{opacity:1}],160);fuRing(U,1150,640,220,4,420,0,U.col);try{sfx('lock')}catch(e){}await w(560);U.close()};

/* 8-14-2 재창조 — 측면, 손에서 조립되는 큰 카드. 시안 전격선으로 다시 조립되어 두 배 크기로 떠오르고, 시안 선이 궤적을 두 겹으로 따라가며 침 */
FUX['재창조']=async(E,fx,w)=>{const U=fuOpen(E,fx),id=E.copyId,nm=id&&CARDS[id]?CARDS[id].name:'';
  const arm=U.el('g',{});U.el('rect',{x:-420,y:-40,width:420,height:80,rx:36,fill:FU_G2},arm);U.el('ellipse',{cx:10,cy:0,rx:60,ry:50,fill:FU_G},arm);U.el('rect',{x:20,y:-46,width:70,height:26,rx:12,fill:'#2a2c30'},arm);
  U.an(arm,[{transform:fuT(300,760,-14),opacity:0},{transform:fuT(520,720,-14),opacity:1}],260);await w(300);
  const cx=820,cy=440,cw=300,ch=420,pc=[];for(let i=0;i<=4;i++)pc.push(`M${cx-cw/2+i*cw/4} ${cy-ch/2} L${cx-cw/2+i*cw/4} ${cy+ch/2}`);for(let j=0;j<=5;j++)pc.push(`M${cx-cw/2} ${cy-ch/2+j*ch/5} L${cx+cw/2} ${cy-ch/2+j*ch/5}`);
  pc.forEach((d,i)=>{const l=fuDraw(U,d,2,180,U.col,i*40);l.setAttribute('filter',i%2?'':'url(#ugl)')});try{sfx('ws_krim')}catch(e){}await w(620);
  const c=fuCard(U,cw,ch,U.col);if(nm){const t=U.el('text',{x:0,y:90,'text-anchor':'middle','font-size':34,'font-weight':700,fill:U.col},c);t.textContent=nm}
  U.an(c,[{transform:fuT(cx,cy,0,.5),opacity:0},{transform:fuT(cx,cy,0,1.08),opacity:1,offset:.7},{transform:fuT(cx,cy,0,1),opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});try{sfx('lock')}catch(e){}fuRing(U,cx,cy,420,4,520,100,U.col);await w(520);U.hold();
  fx.impact=async()=>{U.fade(1,40);U.an(c,[{transform:fuT(cx,cy,0,1)},{transform:fuT(cx-140,cy+40,-70,1,.2),offset:.3},{transform:fuT(cx+520,cy-160,-76,1.3,.16),opacity:0}],{duration:200,easing:'cubic-bezier(.5,0,.9,.5)'});
    try{sfx('swing_sword')}catch(e){}for(const k of[0,26]){fuDraw(U,`M260 ${760+k} Q760 ${200+k} 1460 ${240+k}`,k?4:12,160,U.col);}fuDraw(U,'M260 760 Q760 200 1460 240',3,160);await wait(160);
    try{sfx('cleave')}catch(e){}uFlash(.45,130);shake(1);fuShards(U,900,400,12,460,U.col);await wait(360);U.close()}};
