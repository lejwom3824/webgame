"use strict";
/* ================= 궁극기 · 고유 카드 연출 (V2.39.83.23) =================
   적 궁극기: 예고(자세 · 퍼스널 컬러로 맥박치는 가장자리 · 5초마다 십자 눈빛) → 발동 공통(멈춤 · 검은 띠 · 눈빛 · 베인 이름) → 동작
     이단심문관 처단: 세워 들기 → 상단 → 내려치기, 배경이 세로로 갈라짐
     노르드교 이행자 처형 집행: 표식 수만큼 역수 발도 · 역수 반대 · 정수로 고쳐 쥠 · 정수 반대(두 벌을 번갈아) → 스스로 안기 → 양옆으로 베기, 금을 따라 배경이 조각남
   화면 가르기: 배경만 갈라지고 캐릭터는 그대로, 틈의 빛이 캐릭터 앞을 가림
   고유 카드: 해체 검식(안에서 밖으로 세 번 찢음) · 대절단(가로로 가름) · 신검합일(방어도 흡수, 세로로 가름) · 연속절단(0.5초, 마지막 대각선)
     몰아치는 격류가 터지면 십자로 가름 */
const UNS='http://www.w3.org/2000/svg';
/* ---------- 자세별 그림 ---------- */
function layPt(fx,fy){const a=document.querySelector('#eart .lay');if(!a)return null;const st=stage.getBoundingClientRect(),r=a.getBoundingClientRect(),sc=S.scale||1;return{x:(r.left-st.left+r.width*fx)/sc,y:(r.top-st.top+r.height*fy)/sc}}
function kFrame(f){const a=document.querySelector('#eart .kfr');if(!a)return false;a.querySelectorAll('img.kf').forEach(i=>i.classList.toggle('on',i.dataset.k===f));if(f)a.dataset.f=f;else delete a.dataset.f;return true}
/* 자세를 바꾸며 앞 자세를 잔상으로 남김 */
function kPose(f,ghost=false,dx=0){const a=document.querySelector('#eart .kfr');if(!a)return false;const prev=a.dataset.f;
  if(ghost&&!REDUCED&&prev!==f){const src=prev?a.querySelector(`img.kf[data-k="${prev}"]`):a.querySelector('img.kf0');
    if(src){const g=document.createElement('img');g.className='kghost';g.alt='';g.src=src.src;if(!prev)g.style.cssText='top:0;height:100%;left:0;width:100%';a.appendChild(g);
      g.animate([{opacity:.45,transform:'none'},{opacity:0,transform:`translateX(${-dx*.6}px)`}],{duration:220,fill:'forwards'});setTimeout(()=>g.remove(),240)}}
  return kFrame(f)}
const eart=()=>$('#eart');
function eartAnim(k,o){const e=eart();return e&&!REDUCED?e.animate(k,o):null}
function eartReset(){const e=eart();if(e)e.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation))a.cancel()})}
/* ---------- 덧그림 (무대 좌표 SVG) ---------- */
function usvg(){let s=$('#usvg');const o=L[S.orient];
  if(!s){s=document.createElementNS(UNS,'svg');s.id='usvg';s.innerHTML='<defs><filter id="ugl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="ugl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>';$('#fx').appendChild(s)}
  s.setAttribute('viewBox',`0 0 ${o.W} ${o.H}`);return s}
function usv(tag,a,parent){const e=document.createElementNS(UNS,tag);for(const k in a)e.setAttribute(k,a[k]);(parent||usvg()).appendChild(e);return e}
/* 칼선 — 긋는 방향으로 드러남 */
function uSlash(x1,y1,x2,y2,w,dur,col,glow,life){if(REDUCED)return null;const s=usvg(),g=usv('g',{},s);const L2=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L2,ny=(x2-x1)/L2,mx=(x1+x2)/2,my=(y1+y2)/2;
  const lens=k=>`M${x1} ${y1} Q${mx+nx*w*k} ${my+ny*w*k} ${x2} ${y2} Q${mx-nx*w*k*.25} ${my-ny*w*k*.25} ${x1} ${y1}Z`;
  usv('path',{d:lens(1.6),fill:glow,opacity:.55,filter:'url(#ugl)'},g);usv('path',{d:lens(1),fill:col},g);
  const id='um'+(UID++),m=usv('mask',{id,maskUnits:'userSpaceOnUse',x:-3000,y:-3000,width:9000,height:9000},s.querySelector('defs'));
  const ln=usv('line',{x1,y1,x2,y2,stroke:'#fff','stroke-width':w*4+30,'stroke-dasharray':L2,'stroke-dashoffset':L2},m);g.setAttribute('mask',`url(#${id})`);
  ln.animate([{strokeDashoffset:L2},{strokeDashoffset:0}],{duration:dur,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
  g.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:life,delay:dur,fill:'forwards'});setTimeout(()=>{g.remove();m.remove()},dur+life+40);return g}
/* 남는 금 — 들쭉날쭉한 검붉은 선 */
function uCrack(x1,y1,x2,y2){if(REDUCED)return null;const n=16,pts=[],L2=Math.hypot(x2-x1,y2-y1)||1;for(let i=0;i<=n;i++){const s=i/n,j=(i&&i<n)?(rnd()-.5)*12:0;pts.push(`${(x1+(x2-x1)*s-(y2-y1)/L2*j).toFixed(1)},${(y1+(y2-y1)*s+(x2-x1)/L2*j).toFixed(1)}`)}
  const g=usv('g',{});const P=pts.join(' ');usv('polyline',{points:P,fill:'none',stroke:'#ff6a4a','stroke-width':7,opacity:.35,filter:'url(#ugl)'},g);usv('polyline',{points:P,fill:'none',stroke:'#1a0302','stroke-width':3.6},g);usv('polyline',{points:P,fill:'none',stroke:'#ffd2c0','stroke-width':.9,opacity:.8},g);
  g.animate([{opacity:0},{opacity:1}],{duration:80,fill:'forwards'});return g}
function uSparks(x,y,n,spd,col){if(REDUCED)return;for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=spd*(.4+rnd()),l=usv('line',{x1:x,y1:y,x2:x+Math.cos(a)*12,y2:y+Math.sin(a)*12,stroke:col,'stroke-width':3,'stroke-linecap':'round'});
  l.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`,opacity:0}],{duration:260+rnd()*200,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'});setTimeout(()=>l.remove(),520)}}
function uLayer(id,css,after){let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;if(after)after.after(e);else stage.appendChild(e)}if(css)e.style.cssText=css;return e}
function uFlash(a=.8,ms=160){if(REDUCED)return;const f=uLayer('uflash','position:absolute;inset:0;z-index:8;pointer-events:none;background:#fff8e6;opacity:0');f.animate([{opacity:a},{opacity:0}],{duration:ms,easing:'ease-out'})}
/* ---------- 배경 가르기 — 선들로 배경을 볼록 조각으로 나누어 벌렸다 붙임, 틈의 빛은 캐릭터 앞 ---------- */
function cutPoly(poly,p,d){const side=q=>(q[0]-p[0])*d[1]-(q[1]-p[1])*d[0],A=[],B=[];
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],sa=side(a),sb=side(b);(sa>=0?A:B).push(a);
    if(sa*sb<0){const t=sa/(sa-sb),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];A.push(q);B.push(q)}}
  return[A,B].filter(x=>x.length>=3)}
let SHATTER=null;
function shatterBG(lines,cx,cy,gap=24,hold=380){if(REDUCED||SHATTER)return SHATTER||Promise.resolve();
  SHATTER=(async()=>{const o=L[S.orient],W=o.W,H=o.H,bg=$('#bg');
    let pcs=[[[0,0],[W,0],[W,H],[0,H]]];for(const[x1,y1,x2,y2]of lines)pcs=pcs.flatMap(pl=>cutPoly(pl,[x1,y1],[x2-x1,y2-y1]));
    const box=uLayer('bgsplit','position:absolute;inset:0;z-index:0;pointer-events:none',bg);box.innerHTML='';
    const els=pcs.map(pl=>{const c=document.createElement('canvas');c.width=bg.width;c.height=bg.height;try{c.getContext('2d').drawImage(bg,0,0)}catch(e){}
      c.style.cssText=`position:absolute;inset:0;width:100%;height:100%;clip-path:polygon(${pl.map(q=>`${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`;box.appendChild(c);
      const mx=pl.reduce((s,q)=>s+q[0],0)/pl.length,my=pl.reduce((s,q)=>s+q[1],0)/pl.length,d=Math.hypot(mx-cx,my-cy)||1;return{c,tx:(mx-cx)/d*gap,ty:(my-cy)/d*gap,r:(rnd()-.5)*2.4}});
    bg.style.visibility='hidden';
    const gl=lines.map(([x1,y1,x2,y2])=>{const g=usv('g',{});const a=usv('line',{x1,y1,x2,y2,stroke:'#ffd2a0','stroke-width':0,opacity:.75,filter:'url(#ugl2)'},g),b=usv('line',{x1,y1,x2,y2,stroke:'#fffaf0','stroke-width':0},g);
      a.animate([{strokeWidth:0},{strokeWidth:gap*2}],{duration:140,fill:'forwards'});b.animate([{strokeWidth:0},{strokeWidth:gap*.8}],{duration:140,fill:'forwards'});return g});
    const op={duration:150,easing:'cubic-bezier(.1,.9,.2,1)',fill:'forwards'};els.forEach(e=>e.c.animate([{transform:'none'},{transform:`translate(${e.tx}px,${e.ty}px) rotate(${e.r}deg)`}],op));
    await wait(150+hold);const op2={duration:120,easing:'cubic-bezier(.7,0,1,.5)',fill:'forwards'};
    els.forEach(e=>e.c.animate([{transform:`translate(${e.tx}px,${e.ty}px) rotate(${e.r}deg)`},{transform:'none'}],op2));gl.forEach(g=>g.animate([{opacity:1},{opacity:0}],op2));
    await wait(120);try{sfx('ultHit')}catch(e){}shake(1.6);uFlash(.35,180);bg.style.visibility='';box.innerHTML='';gl.forEach(g=>g.remove())})();
  return SHATTER.finally(()=>{SHATTER=null})}
/* ---------- 눈빛 — 퍼스널 컬러, + 에서 시계 방향으로 45도 돌며 X 로 반짝 ---------- */
function mixW(hex,t){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,m=v=>Math.round(v+(255-v)*t);return`rgb(${m(r)},${m(g)},${m(b)})`}
function eyeSpark(x,y,col,big=false){if(REDUCED)return;const R=big?80:46,w=big?5.5:3.6,g=usv('g',{});const ray=k=>`M0 ${-R*k} L${w*k} 0 L0 ${R*k} L${-w*k} 0Z`;
  for(const r of[0,90]){usv('path',{d:ray(1),fill:col,opacity:.8,filter:'url(#ugl)',transform:`rotate(${r})`},g);usv('path',{d:ray(1),fill:mixW(col,.35),transform:`rotate(${r})`},g);usv('path',{d:ray(.55),fill:mixW(col,.85),transform:`rotate(${r})`},g)}
  usv('circle',{r:w*1.3,fill:mixW(col,.92)},g);const T=(r,s)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
  g.animate([{transform:T(0,0),opacity:1},{transform:T(15,1.15),opacity:1,offset:.25},{transform:T(30,.9),opacity:1,offset:.55},{transform:T(45,0),opacity:0}],{duration:big?600:500,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>g.remove(),big?640:540)/* V3.6.15.6 눈빛 소리는 끔 — 궁극기 예고 중 5초마다 반복돼서 거슬림 (소유자 지시) */}
function foeEye(E){const F=ENEMY_FRAMES[E.key];if(!F)return null;return layPt(F.eye[0],F.eye[1])}
/* ---------- 예고 — 자세 · 맥박치는 가장자리 · 5초마다 눈빛 ---------- */
const UW={E:null,T:0};
function ultWarnSync(E){if(!S.C||S.C.over)E=null;if(UW.E===E)return;const prev=UW.E;clearInterval(UW.T);UW.E=E;const vig=uLayer('uvig',null,$('#scene'));
  if(prev&&!prev.ulting&&prev===(S.C&&S.C.E))kPose('',true);
  if(!E){vig.classList.remove('on');return}
  try{sfx('warn')}catch(e){}/* 궁극기 예고가 켜지는 순간 — 소유자가 만든 경고음 */
  const F=ENEMY_FRAMES[E.key];vig.style.setProperty('--ut',F.tone);vig.classList.add('on');
  kPose(F.f.ready?'ready':'warn',true);eartAnim([{transform:'none'},{transform:'translateY(9px) scaleY(.98)',offset:.35},{transform:'none'}],{duration:460,easing:'ease-out'});
  const spark=()=>{if(UW.E!==E||!S.C||S.C.over||S.C.E!==E||!E.ultArmed||E.ulting){clearInterval(UW.T);return}const p=foeEye(E);if(p)eyeSpark(p.x,p.y,F.col)};
  setTimeout(spark,300);UW.T=setInterval(spark,5000)}
/* ---------- 발동 공통 ---------- */
async function ultIntro(E,name,w2){const F=ENEMY_FRAMES[E.key]||(typeof fuCol==='function'&&fuCol(E,name))||{col:'#c0392b',tone:'#7a1a14'},o=L[S.orient];try{sfx('ult')}catch(e){}
  $('#uvig')&&$('#uvig').classList.remove('on');
  const tn=uLayer('utone',null,$('#scene'));tn.style.background=F.tone;tn.animate([{opacity:0},{opacity:.32}],{duration:160,fill:'forwards'});
  for(const[id,pos]of[['ulbT','top:0'],['ulbB','bottom:0']]){const b=uLayer(id,`position:absolute;left:0;right:0;${pos};height:${Math.round(o.H*.08)}px;background:#000;z-index:8;pointer-events:none;transform-origin:50% ${id==='ulbT'?0:100}%`);
    b.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:220,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'})}
  await w2(220);const p=foeEye(E)||(typeof fuEye==='function'&&fuEye(E,name));if(p)eyeSpark(p.x,p.y,F.col,true);await w2(300);
  const nm=name.includes('-')?name.split('-').slice(1).join('-'):name,box=uLayer('uname',`position:absolute;left:0;right:0;top:${Math.round(o.H*.4)}px;height:${Math.round(o.H*.14)}px;z-index:8;pointer-events:none`);
  box.innerHTML=['0 0 50% 0','50% 0 0 0'].map(c=>`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--f-serif);font-size:${Math.round(o.H*.1)}px;font-weight:900;letter-spacing:.18em;color:#fff6e6;text-shadow:0 0 18px ${F.col},0 4px 0 #000;clip-path:inset(${c});opacity:0">${nm}</div>`).join('');
  const[T,B]=box.children;T.animate([{opacity:0,transform:'translateX(-80px)'},{opacity:1,transform:'translateX(-18px)',offset:.6},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
  B.animate([{opacity:0,transform:'translateX(80px)'},{opacity:1,transform:'translateX(18px)',offset:.6},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
  await w2(260);try{sfx('chord')}catch(e){}await w2(380);for(const e of box.children)e.animate([{opacity:1},{opacity:0,filter:'blur(6px)',transform:'scale(1.15)'}],{duration:200,fill:'forwards'});await w2(160);box.innerHTML=''}
async function ultOutro(){for(const id of['ulbT','ulbB']){const b=$('#'+id);if(b)b.animate([{transform:'scaleY(1)'},{transform:'scaleY(0)'}],{duration:300,fill:'forwards'})}
  const tn=$('#utone');if(tn)tn.animate([{opacity:getComputedStyle(tn).opacity},{opacity:0}],{duration:400,fill:'forwards'});await wait(REDUCED?0:400)}
/* ---------- 적 궁극기 ---------- */
/* 처형 집행 칼선 — 적 중심 기준(적 키 400 기준 단위), A: 뽑은 검이 화면 오른쪽 손 · B: 왼쪽 손 */
const XCUT={A:{r1:{a:[[150,200],[-180,-110]],dx:-26},r2:{a:[[-160,-60],[200,60]],dx:26},n1:{a:[[160,240],[-190,-190]],dx:-26},n2:{a:[[-170,200],[190,-190]],dx:26}},
  B:{r1:{a:[[-150,200],[180,-110]],dx:26},r2:{a:[[160,-60],[-200,60]],dx:-26},n1:{a:[[-160,240],[190,-190]],dx:26},n2:{a:[[170,200],[-190,-190]],dx:-26}}};
const XTYPE=['r1','r2','n1','n2'];
async function foeUltFx(E,name){const C=S.C;if(REDUCED||!C)return;const o=L[S.orient],W=o.W,H=o.H;let fast=false;const sk=()=>{fast=true};stage.addEventListener('pointerdown',sk);
  const w2=ms=>wait(fast?ms*.3:ms);const fx=C.ultFx={name,hitDone:false,impact:async()=>{},sh:null,cracks:[]};const F=ENEMY_FRAMES[E.key];
  try{
    if(F&&!document.querySelector('#eart .kfr[data-f]')){kPose(F.f.ready?'ready':'warn',true);await w2(200)}
    await ultIntro(E,name,w2);
    if(name==='명령 이행-처단'&&F){const t=layPt(.473,-.14),m=layPt(.473,.45);
      kPose('lift');try{sfx('rise')}catch(e){}if(t&&m)uSlash(t.x,m.y,t.x,t.y,5,170,'#fff4da','#ffd98f',200);
      eartAnim([{transform:'scaleY(.95)'},{transform:'scaleY(1.03)',offset:.55},{transform:'none'}],{duration:180,easing:'ease-out'});
      await w2(170);kPose('high');eartAnim([{transform:'translateY(5px)'},{transform:'translateY(-5px)',offset:.5},{transform:'none'}],{duration:220,easing:'ease-out'});
      await w2(230);if(t)eyeSpark(t.x,t.y,'#ffe6a0');await w2(300);
      fx.impact=async()=>{const t2=layPt(.473,-.14),s=layPt(.473,.615);kPose('down');
        if(t2&&s)uSlash(t2.x,t2.y,s.x,s.y+40,14,60,'#ffffff','#e8c46a',600);try{sfx('cleave')}catch(e){}
        await wait(45);kPose('cut');uFlash(.9,140);fx.step=eartAnim([{transform:'none'},{transform:'translateY(6px) scale(1.05)'}],{duration:70,easing:'cubic-bezier(.2,1,.3,1)',fill:'forwards'});
        await wait(90);if(s){fx.sh=shatterBG([[s.x,-40,s.x,H+40]],s.x,s.y,30,380);uSparks(s.x,s.y,14,200,'#fff2cf')}await wait(150)}}
    else if(name==='행동-처형 집행'&&F){const n=Math.max(1,Math.min(5,(C.mk&&C.mk.lv)||1)),cx=o.ex,cy=o.efeet-o.eh*.55,k=o.eh/400,lines=[],pp=$('#ppanel'),pc=pp?stXY(pp):{x:W*.2,y:H*.8};
      const s0=rnd()<.5?0:1;let x=0;
      for(let i=0;i<n;i++){const ty=XTYPE[i<4?i:2+(i%2)],set=(i+s0)%2?'B':'A',c=XCUT[set][ty],[[ax,ay],[bx,by]]=c.a.map(([u,v])=>[cx+u*k,cy+v*k]);
        kPose(set==='A'?ty:ty+'b',true,c.dx);x=Math.max(-40,Math.min(40,x+c.dx*.5));
        eartAnim([{transform:`translateX(${x-c.dx}px)`},{transform:`translateX(${x+c.dx*.25}px)`,offset:.4},{transform:`translateX(${x}px)`}],{duration:160,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
        const d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d,X1=ax-ux*W,Y1=ay-uy*W,X2=bx+ux*W,Y2=by+uy*W;
        uSlash(X1,Y1,X2,Y2,12+i*2,70,'#ffffff','#e0503c',260);lines.push([X1,Y1,X2,Y2]);setTimeout(()=>{const g=uCrack(X1,Y1,X2,Y2);if(g)fx.cracks.push(g)},70);
        uSparks((ax+bx)/2,(ay+by)/2,6+i*2,180,'#ffc0a8');try{sfx('slashEx',i)}catch(e){}shake(.55+i*.14);
        const g=fxEl('mkbreak',pc.x+(i-(n-1)/2)*30,pc.y-60,{},900);g.textContent=ROMAN[i+1];
        await w2(Math.max(170,320-i*35))}
      /* 스스로 안기 — 웅크리고 멈춤 */
      kPose('hug',true);eartAnim([{transform:`translateX(${x}px)`},{transform:'translateY(10px) scale(.97)'}],{duration:200,easing:'ease-out',fill:'forwards'});
      const tn=$('#utone');if(tn)tn.animate([{opacity:.32},{opacity:.55}],{duration:300,fill:'forwards'});await w2(520);
      fx.impact=async()=>{kPose('spread',true);fx.step=eartAnim([{transform:'translateY(10px) scale(.97)'},{transform:'translateY(-4px) scale(1.06)',offset:.3},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
        const y=cy+10*k;uSlash(cx,y,W+80,y-6,20,90,'#ffffff','#ff6a4a',700);uSlash(cx,y,-80,y-6,20,90,'#ffffff','#ff6a4a',700);lines.push([-80,y-6,W+80,y-6]);try{sfx('cleave')}catch(e){}
        await wait(90);uFlash(.9,140);await wait(60);fx.cracks.forEach(g=>g.remove());fx.cracks=[];try{sfx('shatter')}catch(e){}
        fx.sh=shatterBG(lines,cx,cy,24,420);await wait(150)}}
    /* 2장 정예 고유 연출 — 35-foe-ult.js */
    else if(typeof FUX==='object'&&FUX[name])await FUX[name](E,fx,w2);
  }finally{stage.removeEventListener('pointerdown',sk)}}
async function foeUltEnd(E,name){const C=S.C;if(!C)return;const fx=C.ultFx;C.ultFx=null;E.ulting=false;
  if(fx){if(fx.sh)await fx.sh;(fx.cracks||[]).forEach(g=>g.remove());if(fx.clean)try{fx.clean()}catch(e){}}
  if(document.querySelector('#eart .kfr[data-f]')){await wait(REDUCED?0:450);if(fx&&fx.step)fx.step.cancel();eartReset();kPose('',true);eartAnim([{opacity:.6},{opacity:1}],{duration:300})}
  await ultOutro();ultCheck()}
/* ---------- 고유 카드 ---------- */
const spRes=id=>{const C=S.C,n=C.fxN||0;C.fxN=n+1;const kind=cutKind(id);return{kind,K:CUT[kind],n,id,dirx:1}};
const ectr=()=>{const o=L[S.orient];return{o,cx:o.ex,cy:o.efeet-o.eh*.55,k:o.eh/400}};
function dodgeAnim(){const en=$('#enemy');en.style.setProperty('--kx',-1);en.classList.remove('dodge');void en.offsetWidth;en.classList.add('dodge');setTimeout(()=>en.classList.remove('dodge'),260)}
/* 해체 검식 — 몸 한가운데서 바깥으로 찢어 내기를 세 번, 상처가 벌어지고 살점 · 뼛조각이 튐 */
function uTear(x1,y1,x2,y2,w,dur,life){const s=usvg(),g=usv('g',{},s);const L2=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L2,uy=(y2-y1)/L2,nx=-uy,ny=ux,K=7;let up=[],dn=[];
  for(let i=0;i<=K;i++){const t=i/K,hw=w*(1-t)*(.75+rnd()*.5)/2,px=x1+ux*L2*t,py=y1+uy*L2*t;up.push(`${(px+nx*hw).toFixed(1)} ${(py+ny*hw).toFixed(1)}`);dn.unshift(`${(px-nx*hw).toFixed(1)} ${(py-ny*hw).toFixed(1)}`)}
  const d='M'+up.join(' L')+' L'+dn.join(' L')+'Z';usv('path',{d,fill:'#ff5a3c',opacity:.5,filter:'url(#ugl)'},g);usv('path',{d,fill:'#fff2e4'},g);
  const id='um'+(UID++),m=usv('mask',{id,maskUnits:'userSpaceOnUse',x:-3000,y:-3000,width:9000,height:9000},s.querySelector('defs'));
  const ln=usv('line',{x1,y1,x2,y2,stroke:'#fff','stroke-width':w*3+20,'stroke-dasharray':L2,'stroke-dashoffset':L2},m);g.setAttribute('mask',`url(#${id})`);
  ln.animate([{strokeDashoffset:L2},{strokeDashoffset:0}],{duration:dur,easing:'cubic-bezier(.3,.9,.4,1)',fill:'forwards'});
  g.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:life,delay:dur,fill:'forwards'});setTimeout(()=>{g.remove();m.remove()},dur+life+40)}
function uChunks(x,y,ang,n,spd){for(let i=0;i<n;i++){const a=ang+(rnd()-.5)*.7,d=spd*(.5+rnd()),bone=rnd()<.35,s=4+rnd()*6;
  const p=usv('path',{d:`M0 ${-s} L${s*.8} 0 L0 ${s*.9} L${-s*.7} ${s*.2}Z`,fill:bone?'#efe4cf':(rnd()<.5?'#8e1f1a':'#c2362a')});
  p.animate([{transform:`translate(${x}px,${y}px) rotate(0deg)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+70}px) rotate(${(rnd()-.5)*720}deg)`,opacity:0}],{duration:420+rnd()*260,easing:'cubic-bezier(.2,.7,.5,1)',fill:'forwards'});setTimeout(()=>p.remove(),720)}}
async function spRyeo(hit){const res=spRes('f_ryeo');if(REDUCED)return res;const{cx,cy,k}=ectr();
  const gash=usv('path',{d:'M0 -60 L14 -28 L8 0 L18 30 L0 62 L-16 30 L-9 0 L-15 -30Z',fill:'#2a0605',stroke:'#7a1612','stroke-width':3});gash.style.transform=`translate(${cx}px,${cy}px) scale(0)`;
  for(let w=0;w<3;w++){const R0=(6+w*10)*k,R1=(120+w*60)*k,off=rnd()*Math.PI*2;
    if(hit)gash.animate([{transform:`translate(${cx}px,${cy}px) scale(${w*.45*k})`},{transform:`translate(${cx}px,${cy}px) scale(${(w+1)*.45*k})`}],{duration:120,easing:'cubic-bezier(.2,1,.3,1)',fill:'forwards'});
    for(let i=0;i<4;i++){const a=off+i*Math.PI/2+(rnd()-.5)*.6;uTear(cx+Math.cos(a)*R0,cy+Math.sin(a)*R0,cx+Math.cos(a)*R1,cy+Math.sin(a)*R1,(14+w*6)*k,70,420);
      if(hit)uChunks(cx+Math.cos(a)*R0*2,cy+Math.sin(a)*R0*2,a,4+w*2,(90+w*50)*k);try{sfx('slashEx',w)}catch(e){}await wait(38)}
    shake(.4+w*.3);await wait(w<2?150:60)}
  gash.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:900,fill:'forwards'});setTimeout(()=>gash.remove(),920);if(!hit)dodgeAnim();return res}
/* 대절단 — 가로로 한 번, 배경이 위아래로 갈라짐 */
async function spDae(hit){const res=spRes('f_dae');if(REDUCED)return res;const{o,cy}=ectr();
  $('#ultShade').classList.add('on');try{sfx('rise')}catch(e){}await wait(300);$('#ultShade').classList.remove('on');
  uSlash(-60,cy+6,o.W+60,cy-6,22,90,'#ffffff','#ffd27a',900);try{sfx('cleave')}catch(e){}await wait(90);uFlash(.9,120);
  if(hit)shatterBG([[-60,cy+6,o.W+60,cy-6]],o.ex,cy,30,380);else dodgeAnim();await wait(120);return res}
/* 신검합일 — 방어도가 칼날로 빨려 들어감(카드를 낼 때) → 소리 없이 세로로 긋고 한 박자 뒤 터짐, 배경이 좌우로 갈라짐 */
async function shinSuck(n){if(REDUCED||!(n>0))return;const{cx,cy,o}=ectr(),pp=$('#ppanel'),p0=pp?stXY(pp):{x:o.W*.2,y:o.H*.8};
  const f=document.createElement('div');f.className='ushin';f.textContent=n;f.style.left=p0.x+'px';f.style.top=p0.y+'px';$('#fx').appendChild(f);
  try{sfx('rise')}catch(e){}f.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${cx-p0.x}px),calc(-50% + ${cy-o.eh*.7-p0.y}px)) scale(.3)`,opacity:0}],{duration:380,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'});
  const bw=6+Math.min(30,n/10),bl=document.createElement('div');bl.className='ushinb';bl.style.cssText=`left:${cx}px;top:${cy-o.eh*.75}px;width:${bw}px;margin-left:${-bw/2}px`;$('#fx').appendChild(bl);
  bl.animate([{height:'0px',opacity:0},{height:o.eh*.5+'px',opacity:1}],{duration:380,delay:200,fill:'forwards'});S.C.shinBlade=bl;await wait(600)}
async function spShin(hit){const res=spRes('f_shin');if(REDUCED)return res;const{o,cx,cy}=ectr(),C=S.C;
  if(C.shinBlade){C.shinBlade.remove();C.shinBlade=null}uSlash(cx+5,-40,cx-5,o.H+40,18,85,'#ffffff','#bcdcff',900);await wait(85);uFlash(.85,120);
  await wait(140);try{sfx('cleave')}catch(e){}if(hit)shatterBG([[cx,-40,cx,o.H+40]],cx,cy,30,380);else dodgeAnim();await wait(100);return res}
/* 연속절단 — 버린 장수와 상관없이 0.5초 안에 짧은 칼선이 몰아치고, 마지막 한 타는 대각선(버린 장수 홀수: 왼쪽 아래 → 오른쪽 위, 짝수: 오른쪽 아래 → 왼쪽 위) */
async function spYeon(hit){const res=spRes('f_yeon'),C=S.C,Y=C.yeonFast;if(REDUCED||!Y)return res;const{o,cx,cy,k}=ectr(),i=Y.i++;
  if(i<Y.n){const a=(i%2?1:-1)*(20+rnd()*55)*Math.PI/180+(rnd()<.3?Math.PI/2:0),Ln=(130+rnd()*100)*k,x=cx+(rnd()-.5)*90*k,y=cy+(rnd()-.5)*120*k;
    uSlash(x-Math.cos(a)*Ln/2,y-Math.sin(a)*Ln/2,x+Math.cos(a)*Ln/2,y+Math.sin(a)*Ln/2,10,Math.min(22,Y.dt*.5),'#fff4da','#ffcf86',220);
    if(!hit)dodgeAnim();await wait(Math.max(10,Y.dt*.7));return res}
  const deg=Y.n%2?-35:35,a=deg*Math.PI/180,dx=Math.cos(a)*o.W,dy=Math.sin(a)*o.W,x1=Y.n%2?cx-dx:cx+dx,y1=Y.n%2?cy-dy:cy+dy;
  try{sfx('rise')}catch(e){}await wait(120);uSlash(x1,y1,2*cx-x1,2*cy-y1,20,70,'#ffffff','#ffd27a',800);try{sfx('cleave')}catch(e){}await wait(70);uFlash(.9,120);
  if(hit)shatterBG([[cx-dx,cy-dy,cx+dx,cy+dy]],cx,cy,26,320);else dodgeAnim();await wait(100);return res}
/* 합성 카드 컷인 — 위아래 흰 선이 가로지르고, 비스듬한 띠가 왼쪽에서 열리며 카드 그림이 지나감 → 띠가 한 줄로 접히며 사라짐 */
const CUT_ART={f_ryeo:'img/card/f_ryeo.webp',f_dae:'img/card/f_dae.webp',f_shin:'img/card/f_shin.webp',f_yeon:'img/card/f_yeon.webp',sp_zone:'img/card/sp_zone.webp',sp_tri:'img/card/sp_tri.webp',sp_pierce:'img/card/sp_pierce.webp',sp_wave:'img/card/sp_wave.webp'};
async function fusionCut(id){if(REDUCED||!CUT_ART[id])return;const o=L[S.orient],bh=Math.round(Math.min(o.W/2.2,o.H*.5)),aw=Math.round(bh*2.2),top=Math.round(o.H*.42-bh/2);
  const dm=uLayer('ucdim','position:absolute;inset:0;z-index:7;pointer-events:none;background:#000;opacity:0');
  const bd=uLayer('ucut',`position:absolute;left:0;right:0;top:${top}px;height:${bh}px;z-index:8;pointer-events:none;opacity:0`);
  bd.innerHTML=`<div class="ucbg"></div><div class="ucart" style="width:${aw}px;margin-left:${-aw/2}px"><i style="background-image:url(${CUT_ART[id]})"></i><b style="font-size:${Math.round(bh*.075)}px">합성</b><em style="font-size:${Math.round(bh*.16)}px">${cardName(id)}</em></div>`;
  const art=bd.querySelector('.ucart'),im=art.querySelector('i'),nm=art.querySelector('em'),lb=art.querySelector('b');
  const eg=[0,1].map(i=>uLayer('ucutE'+i,`position:absolute;left:0;right:0;top:${i?top+bh-3:top}px;height:3px;z-index:8;pointer-events:none;background:#fff;box-shadow:0 0 12px #fff,0 0 26px #ffd98f;opacity:0`));
  dm.animate([{opacity:0},{opacity:.65}],{duration:90,fill:'forwards'});try{sfx('rise')}catch(e){}
  eg.forEach((e,i)=>e.animate([{opacity:1,transform:`translateX(${i?'':'-'}100%)`},{opacity:1,transform:'none'}],{duration:110,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'}));
  await wait(70);const full='polygon(0 9%,100% 0,100% 91%,0 100%)',line='polygon(0 52%,100% 48%,100% 50%,0 54%)';
  bd.animate([{opacity:1,clipPath:'polygon(0 9%,0 9%,0 100%,0 100%)'},{opacity:1,clipPath:full}],{duration:130,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
  im.animate([{transform:'translateX(4%) scale(1.06)'},{transform:'translateX(-3%) scale(1)'}],{duration:760,easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'});
  nm.animate([{opacity:0,transform:'translateX(-30px)'},{opacity:1,transform:'none'}],{duration:160,delay:90,easing:'cubic-bezier(.2,.9,.3,1)',fill:'both'});
  lb.animate([{opacity:0},{opacity:1}],{duration:160,delay:60,fill:'both'});
  await wait(560);const ez={duration:110,easing:'cubic-bezier(.7,0,1,.6)',fill:'forwards'};
  bd.animate([{opacity:1,clipPath:full},{opacity:1,clipPath:line}],ez);
  eg[0].animate([{opacity:1,transform:'none'},{opacity:1,transform:`translateY(${bh/2-3}px)`}],ez);eg[1].animate([{opacity:1,transform:'none'},{opacity:1,transform:`translateY(${-bh/2+3}px)`}],ez);
  await wait(110);for(const e of[bd,...eg])e.animate([{opacity:1},{opacity:0}],{duration:90,fill:'forwards'});dm.animate([{opacity:.65},{opacity:0}],{duration:140,fill:'forwards'});
  await wait(60);setTimeout(()=>{bd.innerHTML=''},120)}
/* ---------- V2.41.93.29 창 합성 카드 연출 ---------- */
/* 번쩍임(반전 프레임)은 설정 '번쩍임 연출'을 켰을 때만 — 기본 꺼짐 */
function spImpact(ms=70){if(REDUCED||!SET.flash)return;stage.animate([{filter:'grayscale(1) contrast(4) invert(1)'},{filter:'grayscale(1) contrast(4) invert(1)',offset:.55},{filter:'grayscale(1) contrast(2.5)',offset:.56},{filter:'none'}],{duration:ms+60})}
function spPunch(x,y,k=1.05,ms=260){if(REDUCED)return;for(const e of[$('#scene'),$('#fx')]){if(!e)continue;e.style.transformOrigin=`${x}px ${y}px`;e.animate([{scale:'1'},{scale:String(k),offset:.18},{scale:'1'}],{duration:ms,easing:'cubic-bezier(.2,.9,.3,1)'})}}
function spShards(x,y,n,spd,ang,spread){if(REDUCED)return;for(let i=0;i<n;i++){const a=(ang==null?rnd()*Math.PI*2:ang+(rnd()-.5)*(spread||1)),d=spd*(.45+rnd()*.9),s2=5+rnd()*11,
    p=usv('path',{d:`M0 ${-s2} L${s2*.55} ${s2*.35} L${-s2*.6} ${s2*.5}Z`,fill:rnd()<.25?'#d8c3a0':'#fff6e6'});
    p.animate([{transform:`translate(${x}px,${y}px) rotate(0deg) scale(1)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+30}px) rotate(${(rnd()-.5)*540}deg) scale(.4)`,opacity:0}],{duration:420+rnd()*300,easing:'cubic-bezier(.15,.8,.4,1)',fill:'forwards'});setTimeout(()=>p.remove(),760)}}
function spLine(d,w,dur,delay,glow,red){const g=usv('g',{});if(glow||red)usv('path',{d,fill:'none',stroke:red?'#c2271c':'#e7cfa6','stroke-width':w*(red?2.6:2.8),opacity:red?.45:.5,filter:'url(#ugl)','stroke-linecap':'round'},g);usv('path',{d,fill:'none',stroke:red?'#e2392a':'#fffaf0','stroke-width':w,'stroke-linecap':'round'},g);
  const Ln=g.lastChild.getTotalLength();for(const q of g.children){q.style.strokeDasharray=Ln;q.style.strokeDashoffset=Ln;q.animate([{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:dur,delay:delay||0,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'})}
  const life=dur*(red?2.6:2.2)+(delay||0);g.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:life,fill:'forwards'});setTimeout(()=>g.remove(),life+40);return g}
function spRing(x,y,R,w,du=340){const c=usv('circle',{cx:x,cy:y,r:4,fill:'none',stroke:'#fff3dc','stroke-width':w});c.animate([{r:4,opacity:1},{r:R,opacity:0}],{duration:du,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'});setTimeout(()=>c.remove(),du+30)}
function spSpeed(cx,cy,n,dur){const o=L[S.orient],Rm=Math.hypot(o.W,o.H),g=usv('g',{});for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,r0=Rm*(.35+rnd()*.25);usv('line',{x1:cx+Math.cos(a)*r0,y1:cy+Math.sin(a)*r0,x2:cx+Math.cos(a)*Rm,y2:cy+Math.sin(a)*Rm,stroke:'#fff4e2','stroke-width':1+rnd()*2.5,opacity:.55},g)}
  g.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:dur,fill:'forwards'});setTimeout(()=>g.remove(),dur+30)}
/* 살아 있는 적의 화면 위치 (왼쪽부터) */
function spFoes(){const C=S.C,out=[],all=figFoes();all.forEach((f,i)=>{if(!alive(f))return;const el=f===C.E?($('#eart')||$('#enemy')):(document.querySelector(`#foefigs .ufoe[data-foe="${i}"] .uf-art`)||document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`));
    if(!el)return;const r=el.getBoundingClientRect();if(!r.width)return;const p=stXY(el),h=r.height/(S.scale||1);out.push({f,el,x:p.x,y:p.y,h,feet:p.y+h*.45})});
  if(!out.length){const{cx,cy,o}=ectr();out.push({f:C.E,el:null,x:cx,y:cy,h:o.eh,feet:o.efeet})}return out.sort((a,b)=>a.x-b.x)}
function spJolt(t){if(t.el&&!REDUCED)t.el.animate([{filter:'brightness(1)'},{filter:'brightness(2.6)'},{filter:'brightness(1)'}],{duration:200})}
/* 권역 선포 — 내 발밑에 창을 꽂음 → 섬광과 가시 → 바닥을 따라 고리가 겹겹이 앞으로 퍼짐(마지막 고리 붉음) → 고리가 닿은 적 발밑에서 빛 가시가 솟음 → 바닥에 옅은 고리가 남음 */
let SP_ZONEG=null;
async function spZone(hit){const res=spRes('sp_zone');if(REDUCED)return res;const o=L[S.orient],px=o.W/2,fy=o.H*.97,T=spFoes();
  $('#ultShade').classList.add('on');try{sfx('rise')}catch(e){}await wait(220);$('#ultShade').classList.remove('on');
  const sp=[[7,'url(#ugl)'],[3,null]].map(([w,f])=>{const l=usv('line',{x1:px,y1:-40,x2:px,y2:fy,stroke:'#fffaf0','stroke-width':w});if(f)l.setAttribute('filter',f);l.animate([{opacity:0,transform:`translateY(${-o.H*.4}px)`},{opacity:1,transform:'none'}],{duration:110,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});return l});
  await wait(110);spImpact(80);spPunch(px,fy,1.06,320);await wait(70);uFlash(.55,160);shake(1.2);try{sfx('cleave')}catch(e){}uSparks(px,fy,22,o.W*.25,'#fff3dc');spShards(px,fy-10,26,o.W*.3,-Math.PI/2,2.6);
  for(let i=0;i<11;i++){const a=-Math.PI*(.05+.9*i/10),Ln=o.W*(.18+rnd()*.16),p=usv('path',{d:`M${px-6} ${fy} L${px+Math.cos(a)*Ln} ${fy+Math.sin(a)*Ln*.55} L${px+6} ${fy}Z`,fill:'#fff3dc'});p.style.transformOrigin=`${px}px ${fy}px`;p.animate([{opacity:.95,transform:'scale(.15)'},{opacity:0,transform:'scale(1.25)'}],{duration:380,fill:'forwards'});setTimeout(()=>p.remove(),400)}
  for(const l of sp){l.animate([{opacity:1},{opacity:0}],{duration:700,delay:250,fill:'forwards'});setTimeout(()=>l.remove(),980)}
  const RX=o.W*1.3,RY=o.H*.55,DU=1100;
  for(let r=0;r<5;r++){const e=usv('ellipse',{cx:px,cy:fy,rx:8,ry:3,fill:'none',stroke:r===4?'#e2392a':'#fff1d6','stroke-width':r===4?2:(r?3:7)});if(!r)e.setAttribute('filter','url(#ugl)');
    e.animate([{rx:8,ry:3,opacity:1},{rx:RX,ry:RY,opacity:0}],{duration:DU,delay:r*120,easing:'cubic-bezier(.15,.7,.35,1)',fill:'forwards'});setTimeout(()=>e.remove(),DU+r*120+40)}
  for(const t of T){const fr=Math.min(1,Math.max(0,(fy-t.feet)/RY)),tm=DU*(1-Math.pow(1-fr,1/2.2))*.75+60;
    setTimeout(()=>{spShards(t.x,t.feet,14,t.h*.5,-Math.PI/2,1.4);spLine(`M${t.x-t.h*.18} ${t.feet} L${t.x} ${t.feet-t.h*.55} L${t.x+t.h*.18} ${t.feet}`,2,90,0,true);uSparks(t.x,t.y,10,90*(t.h/400),'#fff3dc');spJolt(t)},tm)}
  await wait(DU*.8);
  if(SP_ZONEG)SP_ZONEG.remove();SP_ZONEG=usv('g',{opacity:0});for(let i=1;i<=5;i++)usv('ellipse',{cx:px,cy:fy,rx:RX*i/5.5,ry:RY*i/5.5,fill:'none',stroke:'#fff1d6','stroke-width':1.6},SP_ZONEG);
  SP_ZONEG.animate([{opacity:0},{opacity:.22},{opacity:.22,offset:.7},{opacity:0}],{duration:2600,fill:'forwards'});const zg=SP_ZONEG;setTimeout(()=>{zg.remove();if(SP_ZONEG===zg)SP_ZONEG=null},2650);
  if(!hit)dodgeAnim();return res}
/* 삼격 / 일격 — 타마다 화면 아래 밖에서 적의 한 점까지 길게 찌름, 앞서 가는 조준선, 마지막 타는 붉은 궤적 · 길게 멈춤 · 번쩍임 */
async function spTri(hit){const res=spRes('sp_tri');if(REDUCED)return res;const o=L[S.orient],C=S.C,{cx,cy,k}=ectr(),n=res.n,tot=C.fxTot||1,last=n>=tot-1,h=400*k;
  const st=[[-o.W*.08,o.H*1.02,-10],[o.W*.22,o.H*1.08,6],[-o.W*.12,o.H*.84,-2]][n%3],[x0,y0,dy]=st,ex=cx+((n%3)-1)*h*.04,ey=cy+dy*k;
  if(n===0)spSpeed(cx,cy,26,420);spLine(`M${x0} ${y0} L${ex} ${ey}`,1,60,0,false);await wait(n?40:120);
  uSlash(x0,y0,ex,ey,7,110,'#ffffff','#ffd27a',300);spLine(`M${x0-30} ${y0+20} L${ex-12} ${ey+10}`,1.6,140,20);spLine(`M${x0+40} ${y0+10} L${ex+10} ${ey-8}`,1.2,150,45);
  if(last)spLine(`M${x0+18} ${y0+6} L${ex+4} ${ey+2}`,2,110,10,false,true);try{sfx('slashEx',n)}catch(e){}await wait(110);
  if(!hit){dodgeAnim();return res}
  if(last){spImpact(70);await wait(80)}else await wait(35);spPunch(ex,ey,last?1.065:1.035,220);uFlash(.25,90);spRing(ex,ey,90*k,3);spShards(ex,ey,10+n*6,h*.55,Math.atan2(ey-y0,ex-x0),.9);shake(last?1.1:.5);
  if(last&&tot>1){spRing(cx,cy,170*k,5,420);try{sfx('cleave')}catch(e){}}return res}
/* 필중의 집념 — 사방의 선이 적 한 점으로 빨려 들어감 → 점이 조여듦 → 어두워진 뒤 아래에서 가는 한 줄이 꿰뚫음 → 그 점이 붉게, 길게 멈춤 → 터짐, 파편이 등 뒤로 */
async function spPierce(hit){const res=spRes('sp_pierce');if(REDUCED)return res;const o=L[S.orient],{cx:ecx,cy:ecy,k}=ectr(),cx=ecx,cy=ecy-30*k,Rm=Math.hypot(o.W,o.H),h=400*k;
  const g=usv('g',{});for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rnd()*.12,r0=Rm*(.7+rnd()*.2),l=usv('line',{x1:cx+Math.cos(a)*r0,y1:cy+Math.sin(a)*r0,x2:cx+Math.cos(a)*(r0+Rm*.25),y2:cy+Math.sin(a)*(r0+Rm*.25),stroke:'#fff2da','stroke-width':1.5+rnd()*3,'stroke-linecap':'round'},g);
    l.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.3},{transform:`translate(${-Math.cos(a)*r0*.97}px,${-Math.sin(a)*r0*.97}px)`,opacity:.15}],{duration:560,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'})}
  try{sfx('rise')}catch(e){}
  const pt=usv('circle',{cx,cy,r:60,fill:'none',stroke:'#fff7e8','stroke-width':2});pt.animate([{r:90,opacity:0},{r:7,opacity:1}],{duration:560,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'});
  const dot=usv('circle',{cx,cy,r:0,fill:'#fff',filter:'url(#ugl)'});dot.animate([{r:0},{r:10}],{duration:560,fill:'forwards'});
  await wait(580);g.remove();$('#ultShade').classList.add('on');await wait(300);
  const x0=o.W/2,y0=o.H+20,ln=usv('line',{x1:x0,y1:y0,x2:cx,y2:cy,stroke:'#ffffff','stroke-width':3}),L2=Math.hypot(cx-x0,cy-y0);ln.style.strokeDasharray=L2;ln.style.strokeDashoffset=L2;
  ln.animate([{strokeDashoffset:L2},{strokeDashoffset:0}],{duration:70,easing:'cubic-bezier(.8,0,1,.4)',fill:'forwards'});try{sfx('slashEx',2)}catch(e){}
  await wait(70);pt.remove();const rd=usv('circle',{cx,cy,r:5,fill:'#e2392a',filter:'url(#ugl)'});spImpact(90);await wait(160);dot.remove();rd.animate([{r:5,opacity:1},{r:24,opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>rd.remove(),320);
  $('#ultShade').classList.remove('on');spPunch(cx,cy,1.08,320);spSpeed(cx,cy,30,380);spShards(cx,cy,28,h*.9,Math.atan2(cy-y0,cx-x0),.7);
  uFlash(.45,150);shake(1.2);try{sfx('cleave')}catch(e){}spRing(cx,cy,220*k,6,420);spRing(cx,cy,120*k,2.5);uSparks(cx,cy,26,140*k,'#fff3dc');
  for(const sg of[-1,1]){const p=usv('path',{d:`M${cx} ${cy} L${cx+sg*o.W*.45} ${cy-3} L${cx+sg*o.W*.45} ${cy+3}Z`,fill:'#fff6e4'});p.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'});setTimeout(()=>p.remove(),340)}
  ln.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});setTimeout(()=>ln.remove(),280);if(!hit)dodgeAnim();return res}
/* 사분활 파도 — 발밑에서 나선으로 휘감아 오름 → 물결이 네 줄기로 갈라져 좌우를 번갈아 쓸고 지나감(넷째 줄기 붉음) → 번쩍임 → 배경이 십자로 네 조각 났다 붙음 → 내 둘레 물결 */
async function spWave(hit){const res=spRes('sp_wave');if(REDUCED)return res;const o=L[S.orient],W=o.W,H=o.H,T=spFoes(),ym=T.reduce((s2,t)=>s2+t.y,0)/T.length,cx=W/2;
  try{sfx('rise')}catch(e){}
  for(let j=0;j<2;j++){const pts=[];for(let q=0;q<=30;q++){const u=q/30,r=W*.3*(1-u)+8,a=j*Math.PI+u*Math.PI*2.2;pts.push(`${(cx+Math.cos(a)*r).toFixed(1)} ${(H*.86-u*H*.12+Math.sin(a)*r*.35).toFixed(1)}`)}spLine('M'+pts.join(' L'),Math.max(5,W*.008),300,j*60,true)}
  await wait(320);const amp=H*.09,Y=[ym-H*.12,ym+H*.1,ym-H*.02,ym+H*.18];
  for(let i=0;i<4;i++){const ltr=i%2===0,y=Y[i],x0=ltr?-W*.12:W*1.12,x1=ltr?W*1.12:-W*.12,dx=(x1-x0)/4,sg=i<2?1:-1;
    const d=`M${x0} ${y} C ${x0+dx*.5} ${y-amp*sg}, ${x0+dx*1.5} ${y+amp*sg}, ${x0+dx*2} ${y} S ${x0+dx*3.5} ${y-amp*sg}, ${x1} ${y}`;
    spLine(d,Math.max(7,W*.012)*(i===3?1.3:1),300,0,true);if(i===3)spLine(d,2,300,30,false,true);
    for(let f=0;f<3;f++)spLine(`M${x0} ${y+(f-1)*H*.025} C ${x0+dx*.5} ${y-amp*sg*.8+(f-1)*H*.02}, ${x0+dx*1.5} ${y+amp*sg*.8}, ${x0+dx*2} ${y+(f-1)*H*.02} S ${x0+dx*3.5} ${y-amp*sg*.7}, ${x1} ${y+(f-1)*H*.03}`,1.3,340,25+f*25);
    try{sfx('slashEx',i)}catch(e){}
    for(const t of T){const fr=ltr?(t.x-x0)/(x1-x0):(x0-t.x)/(x0-x1);setTimeout(()=>{uSparks(t.x,t.y+(y-ym)*.3,6,60*(t.h/400),'#e6f3ff');spShards(t.x,t.y+(y-ym)*.3,6,t.h*.35,ltr?0:Math.PI,1.2);spJolt(t)},fr*300)}
    shake(.35);await wait(150)}
  await wait(180);spImpact(80);await wait(70);spPunch(cx,ym,1.06,320);uFlash(.5,130);try{sfx('cleave')}catch(e){}shake(1.1);spShards(cx,ym,30,W*.25);
  if(hit)shatterBG([[-60,ym,W+60,ym],[cx,-60,cx,H+60]],cx,ym,22,320);else dodgeAnim();
  const pp=$('#ppanel'),p0=pp?stXY(pp):{x:W/2,y:H*.85};for(let r=0;r<4;r++){const e=usv('ellipse',{cx:p0.x,cy:p0.y,rx:20,ry:6,fill:'none',stroke:'#dff0ff','stroke-width':2.4});e.animate([{rx:20,ry:6,opacity:.9},{rx:W*.3,ry:H*.05,opacity:0}],{duration:700,delay:r*120,fill:'forwards'});setTimeout(()=>e.remove(),760+r*120)}
  await wait(150);return res}
const SPX={f_ryeo:spRyeo,f_dae:spDae,f_shin:spShin,f_yeon:spYeon,sp_zone:spZone,sp_tri:spTri,sp_pierce:spPierce,sp_wave:spWave};
/* 몰아치는 격류 — 적 몸을 중심으로 곡선 베기 세 줄기가 나선으로 돌아 들어가 한 점에 모였다가 터짐(빛 고리 · 원형 불꽃 · 짧은 흔들림 · ×2), 배경은 갈라지지 않음, 연속절단 중에는 그 속도에 맞춤 */
async function stormWhirl(){if(REDUCED)return;const{cx,cy,k}=ectr(),C=S.C,f=C&&C.yeonFast?Math.max(.25,Math.min(1,C.yeonFast.dt/120)):1,s=usvg();
  for(let j=0;j<3;j++){const a0=j*2*Math.PI/3+rnd()*.3,pts=[];for(let q=0;q<=28;q++){const u=q/28,r=(170*(1-u)+4)*k,a=a0+u*Math.PI*1.35;pts.push(`${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r*.85).toFixed(1)}`)}
    const d='M'+pts.join(' L'),g=usv('g',{},s);usv('path',{d,fill:'none',stroke:'#9fdcff','stroke-width':16*k,opacity:.55,filter:'url(#ugl)','stroke-linecap':'round'},g);usv('path',{d,fill:'none',stroke:'#ffffff','stroke-width':7*k,'stroke-linecap':'round'},g);
    const Ln=g.lastChild.getTotalLength();for(const q of g.children){q.style.strokeDasharray=Ln;q.style.strokeDashoffset=Ln;q.animate([{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:220*f,delay:j*55*f,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'})}
    g.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:420*f,delay:j*55*f,fill:'forwards'});setTimeout(()=>g.remove(),(460+j*55)*f)}
  try{sfx('rise')}catch(e){}await wait(330*f);
  const pt=usv('circle',{cx,cy,r:6*k,fill:'#fff',filter:'url(#ugl)'},s);await wait(80*f);pt.remove();
  for(const[w,col,R,du]of[[12,'#dff4ff',190,380],[3,'#ffffff',160,300]]){const c=usv('circle',{cx,cy,r:10,fill:'none',stroke:col,'stroke-width':w*k},s);if(w>5)c.setAttribute('filter','url(#ugl)');
    c.animate([{r:10,opacity:1},{r:R*k,opacity:0}],{duration:du,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'});setTimeout(()=>c.remove(),du+20)}
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2,d=(120+rnd()*60)*k,l=usv('line',{x1:cx,y1:cy,x2:cx+Math.cos(a)*14*k,y2:cy+Math.sin(a)*14*k,stroke:i%2?'#9fdcff':'#ffffff','stroke-width':3*k,'stroke-linecap':'round'},s);
    l.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`,opacity:0}],{duration:380,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'});setTimeout(()=>l.remove(),400)}
  uFlash(.5,120);shake(.7);try{sfx('cleave')}catch(e){}fxAt('enemy','×2','t3')}
