"use strict";
/* ===== 간격 표시 (V2.39.86.27) =====
   행동 포인트 = 공방 사이의 간격
   바닥 블록: 적마다 자기 발밑, 모든 적은 같은 거리에서 시작하고 그 거리를 최대 행동 포인트만큼 나눔
   적은 남은 간격의 맨 앞에 섬 — 간격이 좁을수록 앞으로 나와 커짐, 0이면 원래 자리(도달)
   간격 막대: 내 체력 위, 위치 = 남은 행동 포인트 ÷ 최대 행동 포인트
   적이 여럿이면 나는 한쪽 끝, 같은 위치의 적은 표식 하나에 수 */
const GAP_FAR_S=.6;
/* 원근: 멀수록 블록이 얇지만 너무 눌리지 않게 — 한 칸씩 줄 때 적이 눈에 띄게 다가옴 */
const gapEase=t=>.6*t+.4*t*t;
function gapAp(f){return f.apShow0?0:Math.max(0,f.ap||0)}
function gapRatio(f){const am=f.apMax||0;return am?clamp(gapAp(f)/am,0,1):0}
function gapFigs(){const C=S.C;if(!C)return[];const all=figFoes(),out=[];
  all.forEach((f,i)=>{if(!alive(f)||f.noAct||!(f.apMax>0))return;
    const el=f===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`);if(!el||el.hidden)return;
    const x=parseFloat(el.style.left),y=parseFloat(el.style.top),w=parseFloat(el.style.width),h=parseFloat(el.style.height);if(!(w>0&&h>0))return;
    out.push({f,el,art:el.querySelector(f===C.E?'#eart':'.uf-art'),x,y,w,h})});return out}
function gapLayer(){let s=$('#gapfloor');if(!s){const sc=$('#scene');if(!sc)return null;s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='gapfloor';s.setAttribute('aria-hidden','true');sc.insertBefore(s,sc.firstChild)}
  const o=L[S.orient];s.setAttribute('viewBox',`0 0 ${o.W} ${o.H}`);s.setAttribute('width',o.W);s.setAttribute('height',o.H);return s}
function gapRender(){const C=S.C,s=gapLayer();if(!s)return;
  if(!C||C.over||S.screen!=='combat'){s.innerHTML='';gapArtReset();return}
  let h='';
  const figs=gapFigs();gapFigs.n=figs.length;
  for(const g of figs){const{f,x,w}=g,feet=g.y+g.h,D=Math.round(g.h*.42),am=f.apMax,ap=gapAp(f),warn=ap===1&&C.phase==='player';
    const many=gapFigs.n>1,yAt=t=>feet-D+D*gapEase(t),half=t=>w*(many?.24+.2*t:.3+.32*t),cx=x+w/2;
    const quad=(a,b)=>`${cx-half(a)},${yAt(a)} ${cx+half(a)},${yAt(a)} ${cx+half(b)},${yAt(b)} ${cx-half(b)},${yAt(b)}`;
    const gp=Math.min(.012,.2/am);
    for(let j=0;j<am;j++){const a=j/am+gp,b=(j+1)/am-gp,on=j>=am-ap,red=on&&warn&&j===am-1;
      h+=`<polygon class="gb${on?' on':''}${red?' w':''}" points="${quad(a,b)}"/>`}
    h+=`<polygon class="gedge" points="${quad(.985,1)}"/>`;
    /* 지금 위치 표식 + 고른 카드를 쓴 뒤의 예상 위치(점선) */
    const mk=(n,pre)=>{const t=1-clamp(n/am,0,1),y=yAt(t),l=cx-half(t)-6,r=cx+half(t)+6,red=n<=1;
      return pre?`<line class="gpre${red?' w':''}" x1="${l}" y1="${y}" x2="${r}" y2="${y}"/><text class="gpt${red?' w':''}" x="${r+6}" y="${y+6}">${n<=0?'도달':n}</text>`
        :`<line class="gcur${red?' w':''}" x1="${l}" y1="${y}" x2="${r}" y2="${y}"/><text class="gct${red?' w':''}" x="${l-8}" y="${y+9}" text-anchor="end">${n}</text>`};
    h+=mk(ap,false);if(S.gapPre!=null&&C.phase==='player'&&!f.apShow0){const p=Math.max(0,ap-S.gapPre);if(p!==ap)h+=mk(p,true)}
    /* 적: 남은 간격의 맨 앞에 섬 */
    if(g.art){const t=1-gapRatio(f),big=C.burstF===f&&C.apBurst,sc=big?1.12:GAP_FAR_S+(1-GAP_FAR_S)*t,dy=big?0:-(D-D*gapEase(t));
      /* 다른 적이 맞을 때마다 옆 적의 그림이 새로 그려짐 — 새 그림은 움직임 없이 바로 제자리에 둠(위아래로 튀던 문제) */
      const a=g.art,fresh=!a.dataset.gap;a.dataset.gap=1;if(fresh){a.style.transition='none'}
      a.style.translate=`0 ${dy}px`;a.style.scale=String(sc);if(fresh){void a.offsetWidth;a.style.transition=''}}}
  s.innerHTML=h}
function gapArtReset(){for(const a of document.querySelectorAll('#eart,.ufoe .uf-art')){a.style.translate='';a.style.scale=''}}
/* 간격 막대 — 내 체력 패널 위 */
function gapBarHTML(){const C=S.C;if(!C||C.over)return'';const fs=foes().filter(f=>alive(f)&&!f.noAct&&f.apMax>0);if(!fs.length)return'';
  const n=fs.length;
  if(n===1){const f=fs[0],am=f.apMax,ap=gapAp(f),w=ap===1&&C.phase==='player';
    return`<div class="gapbar one" aria-label="${f.name}와의 간격 ${ap} / ${am}"><span class="gw me">나</span><div class="gtrk">${[...Array(am)].map((_,i)=>`<i class="${i<ap?'on':''}${w&&i===0?' w':''}"></i>`).join('')}<b class="gmk${ap<=1?' w':''}" style="left:calc(17px + (100% - 34px)*${ap/am})">${ap}</b></div><span class="gw foe">적</span></div>`}
  const pts=[];/* 여럿: 나는 한쪽 끝, 적들은 한 줄에서 각자 다가옴 */
  fs.forEach(f=>{const k=Math.round(gapRatio(f)*1000)/10,hit=pts.find(p=>p.k===k);if(hit)hit.fs.push(f);else pts.push({k,fs:[f]})});
  const mk=pts.map(p=>{const f=p.fs[0],ap=gapAp(f),w=p.fs.some(x=>gapAp(x)<=1);
    return`<b class="gmk${w?' w':''}" style="left:calc(17px + (100% - 34px)*${p.k/100})" title="${p.fs.map(x=>`${x.name} ${gapAp(x)} / ${x.apMax}`).join(' · ')}">${p.fs.length>1?`적<small>${p.fs.length}</small>`:ap}</b>`}).join('');
  return`<div class="gapbar many" aria-label="적과의 간격"><span class="gw me">나</span><div class="gtrk">${mk}</div><span class="gw foe">적</span></div>`}
/* 고른 카드의 예상 위치: 패의 카드를 누르고 있는 동안 */
(function(){const hand=$('#hand');if(!hand)return;
  const clear=()=>{if(S.gapPre==null)return;S.gapPre=null;try{gapRender()}catch(e){}};
  hand.addEventListener('pointerdown',e=>{const C=S.C;if(!C||C.phase!=='player'||S.busy)return;const el=e.target.closest('[data-uid]');if(!el)return;const c=C.hand.find(x=>x.uid===+el.dataset.uid);if(!c||!CARDS[c.id])return;
    const n=C.freeAP>0&&c.id!=='quick'?0:(CARDS[c.id].ap||1);S.gapPre=n;try{gapRender()}catch(e){}},true);
  addEventListener('pointerup',()=>setTimeout(clear,60));addEventListener('pointercancel',clear)})();
/* 방어 카드: 화면이 잠시 파랗게 됐다가 돌아옴 (임시) */
function blueWash(){if(REDUCED)return;const st=$('#stage');if(!st)return;const d=document.createElement('div');d.className='bluewash';st.appendChild(d);
  d.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>d.remove()}
/* ===== 적 코스트: 체력 바 안 왼쪽 (V2.39.86.27) =====
   채워진 구슬 = 남은 코스트, 어두운 구슬 = 쓴 코스트, 최대 7 이상은 숫자
   카드를 내면 쓴 만큼 구슬이 꺼지고 "−n · 카드 이름"이 바 위에 뜸 */
function costIn(f){if(!f||f.noAct||!(f.cMax>0))return'';const c=Math.max(0,f.c||0),cm=f.cMax,sp=f._spent&&Date.now()-f._spent.t<900?f._spent:null;
  if(Math.max(c,cm)>6)return`<div class="ecost num" title="코스트 ${c} / ${cm}"><b class="cp on"></b><b class="cn">${c}<small>/${cm}</small></b></div>`;
  return`<div class="ecost" title="코스트 ${c} / ${cm}">${[...Array(Math.max(c,cm))].map((_,i)=>`<b class="cp${i<c?' on':''}${sp&&i>=sp.to&&i<sp.from?' gone':''}"></b>`).join('')}</div>`}
function costBarOf(f){const C=S.C;if(!C)return null;if(f===C.E)return document.querySelector('#eplate .ebar');const i=figFoes().indexOf(f);return document.querySelector(`#foefigs .ufoe[data-foe="${i}"] .fhp`)}
function costSpendFx(f){const sp=f&&f._spent;if(!sp||sp.from===sp.to)return;const bar=costBarOf(f),st=$('#stage');if(!bar||!st)return;
  const o=st.getBoundingClientRect(),b=bar.getBoundingClientRect(),sc=S.scale||1,d=document.createElement('div');d.className='cspend';
  d.innerHTML=`<b>코스트 −${sp.from-sp.to}</b><span>${sp.n}</span>`;d.style.left=((b.left-o.left)/sc)+'px';d.style.top=((b.top-o.top)/sc-6)+'px';st.appendChild(d);
  const kill=()=>d.remove();if(REDUCED){setTimeout(kill,1400);return}
  d.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(-100%)',offset:.15},{opacity:1,transform:'translateY(-100%)',offset:.8},{opacity:0,transform:'translateY(calc(-100% - 10px))'}],{duration:1500,easing:'ease-out'}).onfinish=kill}
