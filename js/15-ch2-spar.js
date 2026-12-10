"use strict";
/* 대련장은 삭제 (소유자 결정 2026-12-10) — 공방 건물 층 던전이 대신함 */
/* 2장 승리 — 3장은 업데이트 대기 */
function showAct2Victory(gold,lines,loot){S.screen='victory';renderTop();const r=S.run,sc=openScreen('',{dim:true});lines=lines||[];
  sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center;max-width:720px"><div class="psub">2장 · 니다벨리르</div><div class="ptitle">기록하는 공무원을 쓰러뜨렸다</div>
    <div class="lines" style="min-width:min(420px,100%)">${gold?`<div><span>실링</span><b>+${money(gold)} · 보유 ${money(r.gold)}</b></div>`:''}${lines.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}${loot?`<div><span>장비 탈취</span><b>${GEAR[loot].n}</b></div>`:''}<div><span>처치</span><b>${r.kills}</b></div><div><span>남은 체력</span><b>${r.hp} / ${r.maxHp}</b></div><div><span>레벨</span><b>${r.lvl}</b></div></div>
    <div class="hint">노트에 찍혀 있던 도장이 전부 떨어져 나갔다.</div><div class="hint">3장은 아직 준비 중입니다 (업데이트 대기).</div><button class="btn-main" id="goT">처음으로</button></div>`;
  $('#goT').onclick=()=>showTitle({menu:true});}
/* 니다벨리르 배경 (임시) — 철제 돔 */
function drawNida(g,t){const cv=g.canvas,W=cv.width,H=cv.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#14171b');gr.addColorStop(.55,'#22262b');gr.addColorStop(1,'#0c0d0f');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='#3a3f46';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.ellipse(W/2,H*1.05,W*(.25+i*.09),H*(.75+i*.04),0,Math.PI,2*Math.PI);g.stroke()}
  g.strokeStyle='#2c3036';g.lineWidth=2;for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(W/2,H*1.05-H*.95);g.lineTo(W/2+i*W*.12,H);g.stroke()}
  g.fillStyle='rgba(255,180,90,.06)';for(let i=0;i<14;i++){const x=(i*137+t*.01)%W,y=H*.7+Math.sin(t/900+i)*8;g.fillRect(x,y,3,60)}
  const v=g.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=v;g.fillRect(0,0,W,H)}

