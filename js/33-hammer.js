"use strict";
/* ================= 둔기 숙련도 카드 연출 (V3.3.8.4) =================
   소유자 시안 「둔기 숙련도 모션 시안」을 그대로 옮김. 둔기는 카드 면으로 때린다:
   손에서 올라온 카드가 옆으로 누워 망치머리가 되고, 맞는 순간 찌그러졌다 튕기며 카드 면 모양 네모 충격파가 퍼짐.
   자세 4장(회전 견제 · 들어 올리기 · 던져 찍기 · 내려부수기) · 합성 4장(진회전 · 대강타 · 관성 연타 · 천근추).
   좌표는 시안의 무대(1600×900, 적 발 790 · 키 525)를 그대로 쓰고, 묶음 하나를 게임의 적 위치 · 크기에 맞춰 옮김.
   타격음 · 빗나감 소리 · 피해 숫자는 게임이 내므로 여기서는 그림만. AUTO 중에는 눕는 동작 생략, 번쩍임은 설정을 따름 */
function hx(id){
  const o=L[S.orient],k=o.eh/525,name=cardName(id),lay=SET.auto?0:100;
  const root=usv('g',{transform:`translate(${o.ex} ${o.efeet}) scale(${k}) translate(-800 -790)`}),ground=usv('g',{},root),fx=usv('g',{},root);
  const el=(t,a,p)=>usv(t,a,p||fx),an=(e,kf,op)=>e.animate(kf,Object.assign({fill:'forwards'},op));
  const px=s=>s.replace(/(-?[\d.]+)px/g,(m,v)=>(v*k).toFixed(1)+'px');
  const X={id,o,k,ground,fx,el,an,
    done(ms=1700){setTimeout(()=>root.remove(),ms)},
    /* 무대 좌표 → 시안 좌표 (여러 적을 칠 때) */
    at(t){return{x:800+(t.x-o.ex)/k,y:790+(t.y-o.efeet)/k,feet:790+(t.feet-o.efeet)/k,el:t.el}},
    dim(on,ms=160){const r=usv('rect',{x:0,y:0,width:o.W,height:o.H,fill:'#000',opacity:0});usvg().insertBefore(r,root);an(r,[{opacity:0},{opacity:on}],{duration:ms});
      r.off=(d=400)=>{an(r,[{opacity:on},{opacity:0}],{duration:d});setTimeout(()=>r.remove(),d+40)};return r},
    /* 망치머리 = 옆으로 누운 카드 */
    ham(up){const g=el('g',{}),q=el('g',{},g),c=el('g',up?{}:{transform:'rotate(90)'},q);g.q=q;
      el('rect',{x:-58,y:-80,width:116,height:160,rx:9,fill:'#e7cfa6',opacity:.35,filter:'url(#ugl)'},c);
      el('rect',{x:-52,y:-74,width:104,height:148,rx:8,fill:'#1c1916',stroke:'#c98a5a','stroke-width':4},c);
      el('rect',{x:-43,y:-58,width:86,height:72,rx:3,fill:'#2e2925'},c);el('circle',{cx:-40,cy:-62,r:13,fill:'#c98a5a'},c);
      const t=el('text',{x:0,y:44,'text-anchor':'middle','font-size':name.length>4?13:16,'font-weight':700,fill:'#ece3d4'},c);t.textContent=name;
      el('line',{x1:-38,y1:56,x2:38,y2:56,stroke:'#5a5047','stroke-width':3},c);return g},
    WU:ms=>ms+lay,
    /* 손에서 올라온 카드가 0.1초 만에 옆으로 눕고 휘두를 자리로 감 */
    windup(x,y,ms=90,sc=1.3,r=0){const h=X.ham(),kf=[{transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(${sc})`,opacity:1}];
      if(lay)kf.unshift({transform:`translate(800px,1000px) rotate(-90deg) scale(${sc*.8})`,opacity:0},{transform:`translate(800px,900px) rotate(0deg) scale(${sc*.9})`,opacity:1,offset:lay/(lay+ms)});
      else kf.unshift({transform:`translate(${x+40}px,${y+60}px) rotate(${r}deg) scale(${sc})`,opacity:0});
      an(h,kf,{duration:ms+lay,easing:'cubic-bezier(.3,.7,.3,1)'});return h},
    swing(pts,ms,sc=1.3,rot=[0,0]){const h=X.ham(),n=pts.length-1;sfx('swing',1,id);
      an(h,pts.map(([x,y],i)=>({transform:`translate(${x}px,${y}px) rotate(${rot[0]+(rot[1]-rot[0])*i/n}deg) scale(${sc})`})),{duration:ms,easing:'cubic-bezier(.55,0,.3,1)'});
      h.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:ms*2.4,fill:'forwards'});return h},
    trail(d,w,ms,col='#fffaf0',glow=true){const g=el('g',{});if(glow)el('path',{d,fill:'none',stroke:typeof glow==='string'?glow:'#e7cfa6','stroke-width':w*(typeof glow==='string'?3.6:2.8),opacity:typeof glow==='string'?.8:.5,filter:'url(#ugl)','stroke-linecap':'round'},g);el('path',{d,fill:'none',stroke:col,'stroke-width':w,'stroke-linecap':'round'},g);
      for(const p of g.children){const Ln=p.getTotalLength();p.style.strokeDasharray=Ln;p.style.strokeDashoffset=Ln;an(p,[{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:ms,easing:'cubic-bezier(.55,0,.25,1)'})}
      an(g,[{opacity:1},{opacity:1,offset:.55},{opacity:0}],{duration:ms*3.2});return g},
    sparks(x,y,n,r){for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=r*(.4+rnd()*.8),l=el('line',{x1:x,y1:y,x2:x+Math.cos(a)*14,y2:y+Math.sin(a)*14,stroke:rnd()<.3?'#e8b98a':'#fff7ea','stroke-width':3,'stroke-linecap':'round'});
      an(l,[{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`,opacity:0}],{duration:300+rnd()*220,easing:'cubic-bezier(.1,.8,.3,1)'})}},
    shards(x,y,n,sp,up=0){for(let i=0;i<n;i++){const a=up?-Math.PI/2+(rnd()-.5)*2.4:rnd()*Math.PI*2,d=sp*(.4+rnd()*.9),s=5+rnd()*10,p=el('path',{d:`M0 ${-s} L${s*.6} ${s*.4} L${-s*.6} ${s*.5}Z`,fill:rnd()<.3?'#8a8178':'#d9d0c3'});
      an(p,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+60}px) rotate(${(rnd()-.5)*600}deg) scale(.5)`,opacity:0}],{duration:520+rnd()*360,easing:'cubic-bezier(.15,.8,.4,1)'})}},
    dust(x,y,R=200,ms=600){for(let i=0;i<2;i++){const e=el('ellipse',{cx:x,cy:y,rx:10,ry:3,fill:'none',stroke:'#b9ab98','stroke-width':i?2:6,opacity:.8},ground);an(e,[{rx:10,ry:3,opacity:.8},{rx:R*(1+i*.4),ry:R*.16*(1+i*.4),opacity:0}],{duration:ms+i*180,easing:'cubic-bezier(.1,.7,.3,1)'})}},
    crack(x,y,n,len,par=ground,ms=220,w=3){for(let i=0;i<n;i++){let a=(i/n)*Math.PI*2+(rnd()-.5)*.5,cx=x,cy=y,d=`M${x} ${y}`;const flat=par===ground?.28:1;
        for(let s=0;s<5;s++){a+=(rnd()-.5)*.7;const Ln=len*(.12+rnd()*.14);cx+=Math.cos(a)*Ln;cy+=Math.sin(a)*Ln*flat;d+=` L${cx.toFixed(1)} ${cy.toFixed(1)}`}
        const p=el('path',{d,fill:'none',stroke:'#efe3cf','stroke-width':w,'stroke-linecap':'round'},par),Ln=p.getTotalLength();p.style.strokeDasharray=Ln;p.style.strokeDashoffset=Ln;
        an(p,[{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:ms});p.animate([{opacity:1},{opacity:0}],{duration:900,delay:ms+500,fill:'forwards'})}},
    /* 면으로 때림: 카드가 찌그러졌다 튕기고, 맞은 자리에 카드 면 모양 네모 충격파 */
    impact(h,x,y,sc=1.4,ang=0,big=1){setTimeout(()=>sfx('rumble',.6*big),70);if(h&&h.q)h.q.animate([{transform:'none'},{transform:'scale(1.22,.66)',offset:.22},{transform:'scale(.93,1.08)',offset:.6},{transform:'none'}],{duration:280});
      const W=160*sc,H=110*sc,g=el('g',{transform:`translate(${x} ${y}) rotate(${ang})`});
      const pl=el('rect',{x:-W/2,y:-H/2,width:W,height:H,rx:6,fill:'#fff3dc',opacity:.55},g);an(pl,[{opacity:.55},{opacity:0}],{duration:140});
      for(let i=0;i<2;i++){const r=el('rect',{x:-W/2,y:-H/2,width:W,height:H,rx:8,fill:'none',stroke:i?'#e7cfa6':'#fff3dc','stroke-width':i?3:8},g);r.style.transformBox='fill-box';r.style.transformOrigin='50% 50%';
        an(r,[{transform:'scale(.9)',opacity:1},{transform:`scale(${(2.6+i*.9)*big})`,opacity:0}],{duration:300+i*140,delay:i*40,easing:'cubic-bezier(.1,.8,.3,1)'})}
      setTimeout(()=>g.remove(),800)},
    /* 적이 밀리고 뜨고 눌림 — 게임의 적 그림에 직접 */
    react(kf,ms=320,e){e=e||eart();if(!e)return;e.animate(kf.map(f=>Object.assign({},f,{transform:px(f.transform),transformOrigin:'50% 100%'})),{duration:ms,easing:'cubic-bezier(.2,.9,.3,1)'})},
    shake:m=>shake(Math.min(1.6,m/12))};
  return X}
/* 합성 카드 이름 띠 — 왼쪽에서 열리고 한 줄로 접힘 (둔기 합성 카드는 그림이 없어 이름만) */
async function hxLabel(t){const b=document.createElement('div');b.className='hxbig';b.innerHTML='<b>합성</b><em></em>';b.querySelector('em').textContent=t;stage.appendChild(b);
  const full='polygon(0 0,100% 0,100% 100%,0 100%)',thin='polygon(0 48%,100% 48%,100% 52%,0 52%)';
  b.animate([{opacity:1,clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{opacity:1,clipPath:full}],{duration:130,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
  b.querySelector('em').animate([{opacity:0,transform:'translateX(-30px)'},{opacity:1,transform:'none'}],{duration:160,delay:90,fill:'both'});await wait(620);
  b.animate([{opacity:1,clipPath:full},{opacity:1,clipPath:thin},{opacity:0,clipPath:thin}],{duration:200,easing:'cubic-bezier(.7,0,1,.6)',fill:'forwards'});await wait(200);b.remove()}
/* ---- 자세 4장 ---- */
/* 회전 견제 — 가로로 크게 도는 궤적, 맞으면 옆으로 밀림 */
async function hmSpin(hit){const res=spRes('hm_spin');if(REDUCED)return res;const X=hx('hm_spin');
  const w0=X.windup(1380,760,90,1.5,-70);await wait(X.WU(90));w0.remove();
  const h=X.swing([[1380,760],[1100,620],[800,560],[420,600],[160,700]],180,1.5,[-70,-200]);X.trail('M1500 760 Q1150 520 800 540 Q450 560 120 720',16,160);await wait(90);
  if(hit){X.impact(h,800,510,1.4,-80);X.sparks(800,500,16,190);X.react([{transform:'none'},{transform:'translate(-80px,0px) rotate(-8deg)',offset:.35},{transform:'none'}])}else dodgeAnim();
  X.done();return res}
/* 들어 올리기 — 아래에서 위로 올려침, 적이 떴다 떨어지고 착지 때 먼지 */
async function hmLift(hit){const res=spRes('hm_lift');if(REDUCED)return res;const X=hx('hm_lift');
  const w0=X.windup(860,980,90,1.5,170);await wait(X.WU(90));w0.remove();
  const h=X.swing([[860,1000],[820,700],[790,380],[770,140]],160,1.5,[170,190]);X.trail('M860 980 Q820 640 770 120',18,140);await wait(85);
  if(hit){X.impact(h,800,580,1.4,0);X.sparks(800,600,14,170);X.react([{transform:'none'},{transform:'translate(0px,-80px)',offset:.3},{transform:'translate(0px,-86px)',offset:.55},{transform:'none'}],640);
    setTimeout(()=>{X.dust(800,790,190,560);try{sfxPlay('block',.35)}catch(e){}},580)}else dodgeAnim();
  X.done(2000);return res}
/* 던져 찍기 — 누운 카드가 돌며 포물선으로 날아가 꽂힌 뒤 돌아옴 */
async function hmThrow(hit){const res=spRes('hm_throw');if(REDUCED)return res;const X=hx('hm_throw'),x0=1300,y0=820,x1=800,y1=480;
  const w0=X.windup(x0,y0,80,1.5,0);await wait(X.WU(80));w0.remove();const h=X.ham();
  X.an(h,[...Array(11)].map((_,i)=>{const t=i/10,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-Math.sin(t*Math.PI)*300;return{transform:`translate(${x}px,${y}px) rotate(${-t*1080}deg) scale(${1.5-t*.7})`}}),{duration:300,easing:'linear'});
  const tr=X.el('path',{d:`M${x0} ${y0} Q${(x0+x1)/2} ${Math.min(y0,y1)-420} ${x1} ${y1}`,fill:'none',stroke:'#e7cfa6','stroke-width':3,'stroke-dasharray':'2 16',opacity:.6});X.an(tr,[{opacity:.6},{opacity:0}],{duration:700});
  await wait(300);
  if(!hit){dodgeAnim();X.an(h,[{transform:`translate(${x1}px,${y1}px) rotate(-1080deg) scale(.8)`},{transform:`translate(${x1-520}px,${y1-140}px) rotate(-1500deg) scale(.6)`,opacity:0}],{duration:320});X.done();return res}
  X.impact(h,x1,y1,1,-30,.8);X.sparks(x1,y1,18,180);X.react([{transform:'none'},{transform:'translate(-34px,0px) rotate(-5deg)',offset:.3},{transform:'none'}]);
  setTimeout(()=>X.an(h,[{transform:`translate(${x1}px,${y1}px) rotate(-1080deg) scale(.8)`},{transform:`translate(${x0}px,${y0}px) rotate(-1440deg) scale(1.5)`,opacity:.2}],{duration:340,easing:'cubic-bezier(.5,0,.8,.6)'}),240);
  setTimeout(()=>h.remove(),600);X.done();return res}
/* 내려부수기 — 수직으로 내리찍음, 바닥 균열 */
async function hmDrop(hit){const res=spRes('hm_drop');if(REDUCED)return res;const X=hx('hm_drop');
  const w=X.windup(840,140,90,1.9,-10);X.an(w,[{transform:'translate(840px,140px) rotate(-10deg) scale(1.9)'},{transform:'translate(850px,90px) rotate(-18deg) scale(1.9)'}],{duration:60,delay:X.WU(90)});await wait(X.WU(90)+60);w.remove();
  const h=X.swing([[850,90],[820,420],[800,550]],90,1.9,[-18,4]);X.trail('M850 40 L800 580',28,90);await wait(90);
  if(!hit){dodgeAnim();X.crack(920,790,4,200);X.dust(920,790);try{sfxPlay('block',.5)}catch(e){}X.done(2200);return res}
  X.impact(h,800,540,1.9,0,1.2);spImpact(90);X.react([{transform:'none'},{transform:'translate(0px,30px) scale(1.05,.9)',offset:.2},{transform:'none'}],440);
  X.shake(18);X.crack(800,790,6,320);X.dust(800,790,250);X.sparks(800,540,18,200);X.shards(800,780,12,180,1);X.done(2200);return res}
/* ---- 합성 4장 ---- */
/* 진회전 — 회오리 원호 세 바퀴, 적을 왼쪽부터 차례로 튕겨 냄, 바닥 먼지 고리 */
async function hfSpin(hit){const res=spRes('hf_spin');if(REDUCED)return res;await hxLabel(cardName('hf_spin'));const X=hx('hf_spin'),d=X.dim(.45),T=spFoes().map(X.at);
  for(let r=0;r<3;r++){const rx=420+r*170,ry=120+r*40,cy=640;X.trail(`M${800-rx} ${cy} A${rx} ${ry} 0 1 0 ${800+rx} ${cy} A${rx} ${ry} 0 1 0 ${800-rx} ${cy}`,10+r*4,380-r*60);
    X.swing([[800-rx,cy],[800,cy+ry],[800+rx,cy],[800,cy-ry],[800-rx,cy]],380-r*60,1.2+r*.15,[0,-360]);try{sfxPlay('miss',.5)}catch(e){}await wait(260-r*50)}
  for(const t of T){if(hit){X.impact(null,t.x,t.y-20,1.2,-80,.8);X.sparks(t.x,t.y-30,12,160);const sd=t.x<800?-1:1;
      X.react([{transform:'none'},{transform:`translate(${sd*90+40}px,-20px) rotate(${sd*10}deg)`,offset:.35},{transform:'none'}],480,t.el)}if(T.length>1)await wait(110)}
  if(!hit)dodgeAnim();X.shake(12);X.dust(800,790,580,900);d.off(400);X.done(2000);return res}
/* 대강타 — 누운 카드를 화면 위까지 들어 올렸다 한 번에, 적 몸을 따라 금이 거미줄처럼 퍼짐 */
async function hfBig(hit){const res=spRes('hf_big');if(REDUCED)return res;await hxLabel(cardName('hf_big'));const X=hx('hf_big'),d=X.dim(.55),h=X.ham();
  X.an(h,[{transform:'translate(800px,1000px) rotate(-90deg) scale(1.4)'},{transform:'translate(1000px,820px) rotate(0deg) scale(1.8)',offset:.35},{transform:'translate(860px,60px) rotate(-24deg) scale(2.6)'}],{duration:420,easing:'cubic-bezier(.2,.7,.3,1)'});
  await wait(520);X.an(h,[{transform:'translate(860px,60px) rotate(-24deg) scale(2.6)'},{transform:'translate(800px,530px) rotate(12deg) scale(2.3)'}],{duration:90,easing:'cubic-bezier(.7,0,1,.5)'});
  X.trail('M860 20 L800 540',36,90);await wait(90);
  if(!hit){dodgeAnim();X.crack(940,790,7,330);X.shake(14);d.off(400);h.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});X.done(2200);return res}
  X.impact(h,800,530,2.3,12,1.6);spImpact(120);X.shake(20);X.react([{transform:'none'},{transform:'translate(0px,30px) scale(1.06,.9)',offset:.2},{transform:'none'}],520);
  X.crack(800,500,9,340,X.fx,260,4);X.crack(800,790,7,380);X.shards(800,540,26,330);X.sparks(800,540,20,250);h.animate([{opacity:1},{opacity:0}],{duration:400,delay:200,fill:'forwards'});
  setTimeout(()=>d.off(500),500);X.done(2600);return res}
/* 관성 연타 — 4타가 점점 빨라짐, 마지막 타 뒤 카드 잔상 (타마다 한 번씩 불림) */
async function hfInert(hit){const res=spRes('hf_inert');if(REDUCED)return res;const i=Math.min(3,res.n);if(res.n===0)await hxLabel(cardName('hf_inert'));
  const X=hx('hf_inert'),[a,b,c,e]=[[-260,180,240,-150],[260,170,-240,-160],[-230,-120,250,200],[0,-300,0,220]][i],fx=800,fy=540;
  X.trail(`M${fx+a} ${fy+b} L${fx+c} ${fy+e}`,12+i*4,90-i*12);const hh=X.swing([[fx+a,fy+b],[fx+c,fy+e]],90-i*12,1.3,[i%2?40:-40,i%2?-60:60]);
  if(i===3)for(let q=1;q<=3;q++){const g=X.trail(`M${fx+a+q*24} ${fy+b-q*20} L${fx+c+q*24} ${fy+e-q*20}`,8,90,'#e7cfa6',false);g.style.opacity=.6-q*.15}
  await wait(70);
  if(hit){X.impact(hh,fx+(a+c)/4,fy+(b+e)/4,1.2,i%2?-50:50,.7+i*.15);X.sparks(fx+(a+c)/4,fy+(b+e)/4,8+i*3,120+i*30);
    X.react([{transform:'none'},{transform:`translate(${(i%2?-1:1)*(14+i*8)}px,0px)`,offset:.3},{transform:'none'}],200)}else dodgeAnim();
  X.done(1200);return res}
/* 천근추 — 카드가 거대해져 망치머리처럼 떨어짐, 화면 전체가 짓눌리고 바닥이 갈라진 뒤 정적, 파편이 튐 */
async function hfHeavy(hit){const res=spRes('hf_heavy');if(REDUCED)return res;await hxLabel(cardName('hf_heavy'));const X=hx('hf_heavy'),d=X.dim(.7,260);await wait(160);
  const sh=X.el('ellipse',{cx:800,cy:790,rx:20,ry:6,fill:'#000',opacity:0},X.ground);X.an(sh,[{rx:20,ry:6,opacity:0},{rx:440,ry:60,opacity:.9}],{duration:650,easing:'cubic-bezier(.5,0,.9,.6)'});
  const h=X.ham();X.an(h,[{transform:'translate(800px,1000px) rotate(-90deg) scale(1.4)'},{transform:'translate(800px,780px) rotate(0deg) scale(1.8)',offset:.3},{transform:'translate(800px,-260px) rotate(0deg) scale(5.5)'}],{duration:620,easing:'cubic-bezier(.3,.7,.3,1)'});await wait(720);
  X.an(h,[{transform:'translate(800px,-260px) rotate(0deg) scale(5.5)'},{transform:'translate(800px,560px) rotate(0deg) scale(5.5)'}],{duration:160,easing:'cubic-bezier(.8,0,1,.5)'});await wait(160);
  if(hit){X.impact(h,800,560,5.5,0,1.1);spImpact(140);X.react([{transform:'none'},{transform:'scale(1.1,.78)',offset:.2},{transform:'scale(1.04,.92)',offset:.7},{transform:'none'}],1100)}else dodgeAnim();
  const sc=$('#scene');if(sc)sc.animate([{transform:'none'},{transform:'scale(1,.94) translateY(26px)',offset:.18},{transform:'none'}],{duration:520});
  X.crack(800,790,10,640,X.ground,260,5);X.dust(800,790,540,800);
  /* 정적 뒤 파편 */
  setTimeout(()=>{try{sfxPlay('block',.6)}catch(e){}X.shards(800,440,40,420,1);X.sparks(800,480,26,300);X.shake(10);h.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});d.off(600)},980);
  X.done(3200);return res}
Object.assign(SPX,{hm_spin:hmSpin,hm_lift:hmLift,hm_throw:hmThrow,hm_drop:hmDrop,hf_spin:hfSpin,hf_big:hfBig,hf_inert:hfInert,hf_heavy:hfHeavy});

/* ================= 무기별 기본 연출 (V3.4.8.4) — 카드를 변형하지 않고 돌리는 방향만으로 검 · 창 · 둔기를 나눔 =================
   소유자가 고른 예시안 「무기 연출 예시안」을 옮김. 고유 연출(SPX)이 없는 모든 공격 카드가 여기를 지남.
   검: 옆으로 돌려 얇은 날, 자루 쪽을 축으로 호를 그리며 베고 지나감 · 칼선이 남음
   창: 같은 얇은 날이지만 긴 쪽이 적을 향함, 조준선이 먼저 가고 곧게 찌른 뒤 꽂혀서 떨림 · 한 점에서 고리
   둔기: 눕힌 면 그대로, 떨어지거나 옆에서 후려침 · 찌그러졌다 튕기고 네모 충격파
   한 타는 0.4초 안, 연타는 첫 타에만 자세를 잡음, AUTO 중에는 자세 잡는 동작 생략. 공방 카드는 궤적 색만 그 공방 색 */
const WC_THIN=.17;
const wcPose=(x,y,rz,s,o=1,thin=WC_THIN)=>({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rz.toFixed(1)}deg) scale(${(s*thin).toFixed(3)},${s})`,opacity:o});
/* 손에서 올라온 카드(앞면)가 자세를 잡음 */
async function wcDraw(X,h,pose,first){const lay=first&&!SET.auto?110:0;if(lay)setTimeout(()=>sfx('pose',.8),60);
  if(lay){X.an(h,[wcPose(800,1010,0,1.1,0,1),wcPose(800,900,0,1.2,1,1),pose],{duration:lay,easing:'cubic-bezier(.3,.7,.3,1)'});await wait(lay)}
  else{X.an(h,[Object.assign({},pose,{opacity:0}),pose],{duration:40});await wait(40)}}
async function wcSword(X,hit,n,col,gl=true){const dir=n%2?-1:1,px=800+dir*270,py=1100,cy=500,R=Math.hypot(270,py-cy),S=1.9,a0=dir*26,a1=-dir*76,aH=-dir*Math.atan2(270,py-cy)*180/Math.PI;
  const at=a=>{const r=a*Math.PI/180;return[px+R*Math.sin(r),py-R*Math.cos(r)]},pose=(a,o=1)=>{const[x,y]=at(a);return wcPose(x,y,a,S,o)};
  const h=X.ham(true);await wcDraw(X,h,pose(a0),n===0);
  sfx('swing',1,X.id);const K=[];for(let i=0;i<=10;i++)K.push(pose(a0+(a1-a0)*i/10));K.push(pose(a1,0));X.an(h,K,{duration:180,easing:'cubic-bezier(.4,0,.3,1)'});
  const[sx,sy]=at(a0),[ex,ey]=at(a1);X.trail(`M${sx.toFixed(1)} ${sy.toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 ${dir>0?0:1} ${ex.toFixed(1)} ${ey.toFixed(1)}`,10,140,col||'#fffaf0',gl);
  await wait(180*(a0-aH)/(a0-a1)*.9);
  if(hit){const r=aH*Math.PI/180,nx=Math.cos(r)*dir,ny=Math.sin(r)*dir,cut=X.el('path',{d:`M${800+nx*150} ${cy+ny*150-10} L${800-nx*150} ${cy-ny*150+10}`,fill:'none',stroke:'#b3261e','stroke-width':5,'stroke-linecap':'round',opacity:0});
    X.an(cut,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.7},{opacity:0}],{duration:800});
    X.react([{transform:'none'},{transform:`translate(${-dir*34}px,0px) rotate(${-dir*4}deg)`,offset:.3},{transform:'none'}])}
  else dodgeAnim();
  return -dir}
async function wcSpear(X,hit,n,tot,col,gl=true){const S=1.9,half=74*S,last=n>=tot-1,from=[[1010,960],[620,970],[900,980]][n%3],to=[[800,500],[770,440],[820,570]][n%3];
  const dx=to[0]-from[0],dy=to[1]-from[1],Ln=Math.hypot(dx,dy),ux=dx/Ln,uy=dy/Ln,rz=Math.atan2(dx,-dy)*180/Math.PI;
  const ctr=d=>[to[0]-ux*(half+d),to[1]-uy*(half+d)],back=ctr(Ln-half*2-40),stop=ctr(hit?-26:-150),pose=(p,o=1)=>wcPose(p[0],p[1],rz,S,o);
  const h=X.ham(true);await wcDraw(X,h,pose(back),n===0);
  /* 조준선이 먼저 감 */
  sfx('aim',.7);const aim=X.el('line',{x1:back[0]+ux*half,y1:back[1]+uy*half,x2:to[0],y2:to[1],stroke:'#fffaf0','stroke-width':2,'stroke-dasharray':'3 12',opacity:0});X.an(aim,[{opacity:0},{opacity:.8},{opacity:0}],{duration:240});
  const dot=X.el('circle',{cx:to[0],cy:to[1],r:14,fill:'none',stroke:'#fffaf0','stroke-width':2,opacity:0});X.an(dot,[{r:26,opacity:0},{r:7,opacity:1},{r:7,opacity:0}],{duration:240});
  await wait(n===0&&!SET.auto?80:40);
  const pull=[back[0]-ux*34,back[1]-uy*34];X.an(h,[pose(back),pose(pull)],{duration:40,easing:'ease-out'});await wait(40);
  sfx('swing',1,X.id);X.an(h,[pose(pull),pose(stop)],{duration:70,easing:'cubic-bezier(.7,0,1,.6)'});
  X.trail(`M${back[0]+ux*half} ${back[1]+uy*half} L${to[0]+ux*(hit?10:140)} ${to[1]+uy*(hit?10:140)}`,6,70,col||'#fffaf0',gl);await wait(70);
  if(hit){/* 꽂혀서 멈춤 — 한 점에서 고리 */
    for(let i=0;i<2;i++){const r=X.el('circle',{cx:to[0],cy:to[1],r:6,fill:'none',stroke:i?'#e7cfa6':'#fff3dc','stroke-width':i?2:6});X.an(r,[{r:6,opacity:1},{r:110+i*60,opacity:0}],{duration:320+i*140,delay:i*40,easing:'cubic-bezier(.1,.8,.3,1)'})}
    const pt=X.el('circle',{cx:to[0],cy:to[1],r:9,fill:'#b3261e',opacity:0});X.an(pt,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:700});
    X.react([{transform:'none'},{transform:`translate(${ux*14}px,-10px) scale(.97)`,offset:.25},{transform:'none'}],300);
    setTimeout(()=>sfx('quiver',last?1:.6),30);const v=[];for(let i=0;i<5;i++)v.push(pose([stop[0]+ux*(i%2?4:-4),stop[1]+uy*(i%2?4:-4)]));v.push(pose(stop));X.an(h,v,{duration:110})}
  else dodgeAnim();
  /* 뽑아서 돌아옴 — 타격은 이미 들어갔으므로 기다리지 않음 */
  setTimeout(()=>X.an(h,[pose(stop),pose(back,0)],{duration:last?200:90,easing:'cubic-bezier(.4,0,.6,1)'}),hit?(last?240:110):60);
  return ux>0?1:-1}
async function wcHam(X,hit,n,col,gl=true){col=col||'#fffaf0';
  if(n%2===0){const S=1.7,w=X.windup(840,180,70,S,-10);await wait(X.WU(70));w.remove();
    const h=X.swing([[850,130],[820,420],[800,530]],90,S,[-18,4]);X.trail('M850 80 L800 570',24,90,col,gl);await wait(90);
    if(hit){X.impact(h,800,530,S,0,1);X.sparks(800,530,12,170);X.react([{transform:'none'},{transform:'translate(0px,24px) scale(1.04,.92)',offset:.2},{transform:'none'}],400);X.dust(800,790,200)}
    else{dodgeAnim();X.dust(900,790,150)}
    return 1}
  const S=1.5,w=X.windup(1380,760,70,S,-70);await wait(X.WU(70));w.remove();
  const h=X.swing(hit?[[1380,760],[1100,620],[860,530]]:[[1380,760],[1100,620],[800,560],[420,600],[160,700]],hit?110:180,S,hit?[-70,-150]:[-70,-200]);
  X.trail(hit?'M1500 760 Q1200 540 840 520':'M1500 760 Q1150 520 800 540 Q450 560 120 720',16,hit?110:160,col,gl);await wait(100);
  if(hit){X.impact(h,830,510,S,-80);X.sparks(820,500,12,170);X.react([{transform:'none'},{transform:'translate(-70px,0px) rotate(-7deg)',offset:.35},{transform:'none'}],380)}else dodgeAnim();
  return -1}
async function wpnCut(hit){const C=S.C,id=C.fxCard,res=spRes(id);if(REDUCED)return res;
  const K=res.K||{},w=sfxWpn(id),X=hx(id),ws=CARDS[id]&&CARDS[id].ws2?K.col:null,gl=ws&&K.glow||true,{cx,cy}=ectr(),sc=S.orient==='port'?.82:1;
  res.dirx=w==='hammer'?await wcHam(X,hit,res.n,ws,gl):w==='spear'?await wcSpear(X,hit,res.n,C.fxTot||1,ws,gl):await wcSword(X,hit,res.n,ws,gl);
  /* 카드 고유의 곁들임은 그대로 */
  if(hit){if(K.glow&&ws)sparks(cx,cy,6,K.glow,1);if(K.steam)sparks(cx,cy+40*sc,5,'#e8eef2',1);if(K.frost)sparks(cx,cy,5,'#bfe9ff',1);if(K.shake)shake(1.2);if(K.ret)setTimeout(()=>castFx('def'),120)}
  X.done(1500);return res}
