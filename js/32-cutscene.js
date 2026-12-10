"use strict";
/* ================= 장면 연출 (소유자 고정 12월 11일 — 시험판 「1장 장면 연출 시험판」) =================
   큰 장면: 위아래 검은 띠 + 가운데 자막 + 금색 화자 이름, 대사 없는 컷으로 호흡 (cutScene)
   지도 위 독백: 누르지 않음, 칸에 도착하면 한 줄, 3~6초 뒤 사라짐 (mapMono)
   전투 중 한마디: 말한 쪽 근처에 2.5초, 조작을 막지 않음 (battleSay)
   건너뛰기는 가운데에서 한 번 더 묻는다. 대사는 문서(카드구상) 문장 그대로 — 고치지 않는다.
   그림은 실제 그림이 올 때까지 회색 실루엣 자리 그림. */
const SC_ART={
  sky:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fb5"/><stop offset="1" stop-color="#a9d2ee"/></linearGradient></defs><rect width="160" height="90" fill="url(#s)"/><ellipse cx="40" cy="62" rx="34" ry="7" fill="#fff" opacity=".55"/><ellipse cx="118" cy="48" rx="28" ry="5" fill="#fff" opacity=".4"/><ellipse cx="84" cy="74" rx="46" ry="8" fill="#fff" opacity=".35"/></svg>`,
  window:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0c0b0d"/><rect x="48" y="12" width="64" height="58" fill="#3a1410"/><rect x="48" y="12" width="64" height="24" fill="#7a2a16"/><path d="M76 70 L80 26 L84 70 Z" fill="#1a1210"/><path d="M70 30 Q80 8 90 30 Q84 22 80 28 Q76 22 70 30Z" fill="#e0703a"/><path d="M48 12h64v58h-64z M80 12v58 M48 41h64" fill="none" stroke="#050506" stroke-width="2.4"/><rect x="0" y="70" width="160" height="20" fill="#08080a"/></svg>`,
  door:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0a0c"/><rect x="52" y="8" width="56" height="82" fill="#3b1712"/><rect x="52" y="8" width="56" height="30" fill="#6a2516"/><ellipse cx="80" cy="34" rx="7" ry="8" fill="#2a2d35"/><path d="M66 90 Q66 44 80 44 Q94 44 94 90Z" fill="#3a3e48"/><path d="M71 30 Q80 20 89 30 L89 38 Q80 34 71 38Z" fill="#4a4f5a"/><rect x="46" y="4" width="6" height="86" fill="#050506"/><rect x="108" y="4" width="6" height="86" fill="#050506"/></svg>`,
  fallen:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0a0c"/><rect x="96" y="0" width="46" height="70" fill="#4a1a12"/><rect x="0" y="70" width="160" height="20" fill="#111115"/><rect x="30" y="0" width="4" height="70" fill="#18181e"/><ellipse cx="46" cy="44" rx="7" ry="8" fill="#2c3039"/><path d="M36 72 Q36 52 46 52 Q54 52 58 66 L96 66 L98 72Z" fill="#3a3e48"/><path d="M58 72 L100 72 L100 76 L58 76Z" fill="#2c3039"/><ellipse cx="118" cy="20" rx="7" ry="8" fill="#1a1b20"/><path d="M109 76 L110 30 Q118 26 126 30 L127 76Z" fill="#22242b"/><path d="M127 34 L136 58 L132 60 L127 50Z" fill="#3a1512"/><path d="M110 76 L108 86 M118 76 L118 87 M126 76 L128 86" stroke="#22242b" stroke-width="3"/></svg>`,
  tower:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0b0e"/><rect x="0" y="66" width="160" height="24" fill="#131318"/><g fill="#15151b"><rect x="10" y="0" width="10" height="66"/><rect x="140" y="0" width="10" height="66"/></g><g fill="#2c3039"><ellipse cx="46" cy="40" rx="5" ry="6"/><path d="M36 70 Q38 46 46 46 Q54 46 56 70Z"/><ellipse cx="114" cy="40" rx="5" ry="6"/><path d="M104 70 Q106 46 114 46 Q122 46 124 70Z"/></g><ellipse cx="80" cy="34" rx="6" ry="7" fill="#3a3e48"/><path d="M68 72 Q70 42 80 42 Q90 42 92 72Z" fill="#4a4f5a"/><rect x="93" y="30" width="2.4" height="42" fill="#6b7280"/><rect x="89" y="26" width="10" height="7" fill="#6b7280"/></svg>`,
  pushed:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="pit2" cx=".35" cy=".75" r=".8"><stop offset="0" stop-color="#020203"/><stop offset="1" stop-color="#17171d"/></radialGradient></defs><rect width="160" height="90" fill="url(#pit2)"/><g stroke="#26262e" stroke-width=".5"><path d="M54 68 L0 20 M54 68 L60 0 M54 68 L130 0 M54 68 L160 50 M54 68 L0 86"/></g><path d="M46 56 L34 6 L41 4 L56 52Z" fill="#3a3e48"/><path d="M68 54 L122 8 L128 14 L78 62Z" fill="#3a3e48"/><path d="M48 58 Q62 44 80 30 L94 40 Q82 56 68 70Z" fill="#2c3039"/><path d="M84 30 L100 12 L106 17 L94 38Z" fill="#22252c"/><ellipse cx="52" cy="68" rx="12" ry="10" fill="#4a4f5a"/></svg>`,
  watch:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#060608"/><rect width="160" height="34" fill="#2a1512"/><ellipse cx="66" cy="18" rx="7" ry="8" fill="#3a3e48"/><path d="M54 34 Q56 24 66 24 Q76 24 78 34Z" fill="#4a4f5a"/><path d="M20 26 Q80 38 140 36 L140 41 Q80 43 20 31Z" fill="#15151b"/><g stroke="#15151b" stroke-width="3"><path d="M36 31 L18 90 M66 37 L60 90 M98 40 L104 90 M128 40 L140 90"/></g></svg>`,
  corridor:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121218"/><stop offset="1" stop-color="#060608"/></linearGradient></defs><rect width="160" height="90" fill="url(#cr)"/><path d="M0 90 L62 40 L98 40 L160 90Z" fill="#101015"/><path d="M62 40 L62 0 M98 40 L98 0" stroke="#1c1c22" stroke-width="1"/></svg>`,
  butcher:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0c0807"/><rect x="0" y="70" width="160" height="20" fill="#120c0b"/><g fill="#3a1512"><ellipse cx="44" cy="58" rx="30" ry="16"/><ellipse cx="30" cy="44" rx="16" ry="12"/><ellipse cx="62" cy="40" rx="14" ry="11"/><ellipse cx="50" cy="28" rx="9" ry="8"/><ellipse cx="20" cy="62" rx="12" ry="9"/></g><g fill="#5a1d17" opacity=".7"><ellipse cx="36" cy="50" rx="6" ry="4"/><ellipse cx="58" cy="44" rx="5" ry="3"/></g><ellipse cx="112" cy="30" rx="7" ry="8" fill="#22242b"/><path d="M100 76 Q100 38 112 38 Q124 38 124 76Z" fill="#2a2c33"/><path d="M100 46 L80 36 L78 40 L98 50Z" fill="#6b7280"/></svg>`,
  council:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0a0a0c"/><ellipse cx="80" cy="74" rx="62" ry="10" fill="#17171c"/><g fill="#24262d"><ellipse cx="30" cy="48" rx="5" ry="6"/><path d="M22 74 Q24 54 30 54 Q36 54 38 74Z"/><ellipse cx="130" cy="48" rx="5" ry="6"/><path d="M122 74 Q124 54 130 54 Q136 54 138 74Z"/><ellipse cx="54" cy="44" rx="5" ry="6"/><path d="M46 72 Q48 50 54 50 Q60 50 62 72Z"/><ellipse cx="106" cy="44" rx="5" ry="6"/><path d="M98 72 Q100 50 106 50 Q112 50 114 72Z"/></g><ellipse cx="80" cy="34" rx="6" ry="7" fill="#d8d1c5" opacity=".85"/><path d="M68 70 Q70 42 80 42 Q90 42 92 70Z" fill="#cfc8bb" opacity=".85"/><path d="M72 52 L88 52 L88 55 L72 55Z" fill="#c8a25a"/></svg>`,
  towerdoor:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0b0e"/><rect x="58" y="10" width="44" height="70" fill="#1a1512"/><path d="M58 10 Q80 -6 102 10Z" fill="#2a1d14"/><rect x="0" y="80" width="160" height="10" fill="#131318"/><rect x="40" y="0" width="12" height="80" fill="#15151b"/><rect x="108" y="0" width="12" height="80" fill="#15151b"/><ellipse cx="80" cy="56" rx="4" ry="4.6" fill="#3a3e48"/><path d="M74 80 Q75 60 80 60 Q85 60 86 80Z" fill="#4a4f5a"/></svg>`
};
const SC_CUT={
  open:{lb:true,steps:[{art:'sky'},{art:'window'},{art:'window',snd:'knock'},
    {art:'door',who:'성직자',text:'"전달드릴게 있어서 왔습니다 계세요오오???"'},
    {art:'door',who:'성직자',text:'"안타까운 소식이지만 이번 전투로 에인헤랴르이신 부모님이 돌아가셧네요오..."'},
    {art:'door',who:'성직자',text:'"그동안 수고많으셧기에 기도를..."'},
    {art:'door',who:'성직자',text:'"이번이 마지막 번제비입니다아~"'},
    {art:'door',who:'성직자',text:'"...그런데.. 저 칼은.."'},
    {art:'door',who:'성직자',text:'"그 검. 이단이네요?"',dim:true,snd:'low'},
    {art:'door',who:'성직자',text:'"하아.. 어쩜 이리 대단한 두분 사이에서.. 이단이"',dim:true},
    {art:'door',who:'성직자',text:'"뭐 어찌됐든, 이단은 처형입니다"',dim:true,punch:true,snd:'low'}]},
  win:{lb:true,steps:[{art:'fallen'},
    {art:'fallen',who:'성직자',text:'"저를 살려놔도.."'},
    {art:'fallen',who:'성직자',text:'"이미 낙인이 찍히셧답니다..?"'},
    {art:'fallen',who:'성직자',text:'"큰일나신거에요 당신..."'},/* 세 번 나눠 한 줄씩 (소유자 12월 11일) */
    {art:'fallen',dim:true,snd:'low'}]},
  fall:{lb:true,steps:[{art:'tower'},{art:'pushed',snd:'low'},{art:'watch'}]},
  /* 아래는 예시안 v5 (소유자 확인 12월 11일) — 전투 앞 컷은 칸을 눌렀을 때, 전투 화면보다 먼저 */
  cultist:{lb:true,steps:[{art:'corridor',st:'cultist',sil:true,mono:'"형제라고 부를 때는 언제고, 이렇게 적대하나?"'}]},
  knight1:{lb:true,steps:[{art:'corridor',st:'inquisitor',sil:true,snd:'step',mono:'평소라면 그냥 가만히 있을 저 은빛기사가 나를 향해 다가온다'},
    {art:'corridor',st:'inquisitor',snd:'step',mono:"아까 그 사람이 말한 '낙인'이 그런 것인가 보다."}]},
  knight2:{lb:true,steps:[{art:'corridor',st:'inquisitor',sil:true,snd:'step',mono:'또 다른 기사, 똑같은 모습.'},
    {art:'corridor',st:'inquisitor',mono:'지켜졌을 때의 모습은 어땠을까.'}]},
  council:{lb:true,steps:[{art:'council',snd:'crowd'},
    {art:'council',who:'???',text:'"이대로는 안 됩니다. 이단이 교단 안으로 들어왔다니까요?"'},
    {art:'council',who:'???',text:'"빌헬름 씨 진정하세요. 아직까지 피해자는 없으니 섣불리 판단하는 건..."'},
    {art:'council',st:'bishop',sil:true,dim:true,who:'사히테',text:'"처형, 처형해야 합니다. 지금 에인헤랴르 두 명이 당했어요."'},
    {art:'council',who:'???',text:'"사히테-! 조금만 진정하고-"'},
    {art:'council',st:'bishop',sil:true,dim:true,who:'사히테',text:'"진정? 지금 회복 불가능한 귀중한 전력 두 개체가 파괴에 가까워졌는데 진정?"'},
    {art:'council',who:'???',text:'"자네가 이렇게까지 감정적인 건 처음 보는 듯하군. 유독 에인헤랴르를 아끼는 건 잘 알지만-"'},
    {art:'council',dim:true,who:'교황 레겔',text:'"정숙"',punch:true}]},
  judge:{lb:true,steps:[{art:'corridor',st:'nordJudge',sil:true,snd:'step',mono:'기...사?'},
    {art:'corridor',st:'nordJudge',mono:'이런 건 본 적 없는데.'}]},
  flash:{lb:true,steps:[{art:'corridor',st:'nordJudge',mono:'그때 그 기괴한 생명체를 도축하던 사람이구나.'},
    {art:'butcher',dim:true,snd:'flesh'},
    {art:'butcher',dim:true,who:'노르드교 이행자',text:'"이번 식량 생성, 완료"',snd:'flesh'},
    {art:'butcher',dim:true,who:'???',text:'"수고가 많아, 아 이런 말 굳이 하지 말라고 게스트가 했는데, 뭐 어쨌든 받아 간다"'},
    {art:'butcher',st:'nordJudge',stpos:'r',dim:true,snd:'low'}]},
  sortie:{lb:true,steps:[{art:'towerdoor'},
    {art:'council',dim:true,who:'???',text:'"이젠 정말로..."'},
    {art:'council',dim:true,who:'빌헬름',text:'"누군가가 나서야겠군"'},
    {art:'council',st:'bishop',sil:true,dim:true,who:'사히테',text:'"제가 하죠, 망치의 해금을 요청합니다"'},
    {art:'council',dim:true,who:'레겔',text:'"안 돼, 그러면 죽여 버릴 거잖니"'},
    {art:'council',dim:true,who:'레겔',text:'"망치는 써도 돼, 하지만 해금은 안 된단다"'},
    {art:'council',st:'bishop',sil:true,dim:true,who:'사히테',text:'"...네"'},
    {art:'corridor',st:'bishop',snd:'step'}]}
};
const SC_MONO=['보육원을 나온순간부터 사라진 꿈','꿈은 2년전과 달라진게 없다','주교님은 그 하늘이 저 세계수 꼭대기에 있다고 했었지'];
const SC_MONO_ROWS=[2,3,4];/* 2~4막 (예시안 v5) */
let cutCtx=null;
function cutBeep(kind){if(typeof SET!=='undefined'&&SET.sound===false)return;
  try{cutCtx=cutCtx||new(window.AudioContext||window.webkitAudioContext)();if(cutCtx.state==='suspended')cutCtx.resume();const v=typeof SET!=='undefined'&&SET.vol!=null?Math.max(0,Math.min(1,+SET.vol)):1;
    const hit=(t,f)=>{const o=cutCtx.createOscillator(),g=cutCtx.createGain();o.type=kind==='knock'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f/2,t+.18);g.gain.setValueAtTime(.22*v+.0001,t);g.gain.exponentialRampToValueAtTime(.001,t+(kind==='knock'?.16:.6));o.connect(g);g.connect(cutCtx.destination);o.start(t);o.stop(t+.65)};
    const n=cutCtx.currentTime;
    const noise=(at,len,vol,fq)=>{const b=cutCtx.createBuffer(1,Math.floor(cutCtx.sampleRate*len),cutCtx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=cutCtx.createBufferSource(),f=cutCtx.createBiquadFilter(),g=cutCtx.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq;g.gain.value=vol*v;s.connect(f);f.connect(g);g.connect(cutCtx.destination);s.start(at)};
    if(kind==='knock'){hit(n,150);hit(n+.22,150)}
    else if(kind==='step'){for(let i=0;i<3;i++){hit(n+i*.55,90);noise(n+i*.55,.12,.25,900)}}/* 무거운 금속 발소리 */
    else if(kind==='flesh'){noise(n,.25,.4,500);noise(n+.35,.4,.35,300);noise(n+.9,.2,.4,600)}/* 피육음 · 뜯어지는 소리 */
    else if(kind==='crowd'){for(let i=0;i<8;i++)noise(n+Math.random()*.9,.3,.06,700)}/* 웅성거림 */
    else hit(n,66)}catch(e){}}
function cutScene(key,done){const sc=SC_CUT[key];let L=$('#cutlayer');if(L)L.remove();if(!sc){if(done)done();return}
  L=document.createElement('div');L.id='cutlayer';L.className='cut'+(sc.lb?' lb':'');
  L.innerHTML='<div class="cut-art"></div><div class="cut-st"></div><div class="cut-shade"></div><div class="cut-mono"></div><div class="cut-bar t"></div><div class="cut-bar b"></div><div class="cut-sub" hidden><div class="cut-who"></div><div class="cut-line"></div></div><div class="cut-tools"><button class="btn-ghost" data-k="log">기록</button><button class="btn-ghost" data-k="skip">건너뛰기</button></div>';
  stage.appendChild(L);requestAnimationFrame(()=>L.classList.add('on'));
  const art=L.querySelector('.cut-art'),stE=L.querySelector('.cut-st'),mono=L.querySelector('.cut-mono'),sub=L.querySelector('.cut-sub'),who=L.querySelector('.cut-who'),line=L.querySelector('.cut-line'),hist=[];
  let i=-1,timer=null,full='',shown=0,ended=false,paused=false;
  const end=()=>{if(ended)return;ended=true;clearInterval(timer);L.classList.remove('on');setTimeout(()=>{L.remove();if(done)done()},380)};
  const show=()=>{const st=sc.steps[i];shown=performance.now();if(art.dataset.a!==st.art){art.innerHTML=SC_ART[st.art]||'';art.dataset.a=st.art}art.classList.toggle('dim',!!st.dim);
    {const src=st.st&&typeof ENEMY_IMG!=='undefined'?ENEMY_IMG[st.st]:'';const key=src?src+(st.sil?'s':'')+(st.stpos||''):'';
      if(stE.dataset.k!==key){stE.dataset.k=key;stE.innerHTML=src?`<img class="${st.sil?'sil':''} ${st.stpos||''}" src="${src}" alt="">`:''}}
    mono.classList.remove('on');if(st.mono){mono.textContent=st.mono;hist.push(['',st.mono]);requestAnimationFrame(()=>mono.classList.add('on'))}clearInterval(timer);timer=null;line.className='cut-line';
    if(st.text){sub.hidden=false;who.textContent=st.who||'';who.hidden=!st.who;hist.push([st.who||'',st.text]);full=st.text;
      if(st.punch){line.textContent=full;const wide=line.offsetWidth*1.2>L.clientWidth*.8;void line.offsetWidth;line.classList.add(wide?'shake':'punch')}
      line.textContent='';let n=0;const per=Math.max(1,Math.ceil(full.length/46));/* 26ms × 46 ≈ 1.2초 안에 다 찍힘 */
      timer=setInterval(()=>{if(paused)return;n+=per;line.textContent=full.slice(0,n);if(n>=full.length){clearInterval(timer);timer=null}},26)}
    else sub.hidden=true;
    if(st.snd)cutBeep(st.snd)};
  const next=()=>{if(ended||paused)return;if(timer){clearInterval(timer);timer=null;line.textContent=full;return}
    if(i>=0&&!sc.steps[i].text&&!sc.steps[i].mono&&performance.now()-shown<600)return;/* 대사 없는 컷은 최소 0.6초 */
    if(i<sc.steps.length-1){i++;show()}else end()};
  const over=(html,bind)=>{paused=true;const o=document.createElement('div');o.className='cut-over';o.innerHTML=html;o.addEventListener('click',e=>e.stopPropagation());L.appendChild(o);const close=()=>{o.remove();paused=false};bind(o,close)};
  L.addEventListener('click',next);
  L.querySelector('[data-k="skip"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over('<div class="panel cut-ask"><div class="ptitle">진짜로 건너뜁니까?</div><div class="cut-askb"><button class="btn-main" data-y="1">예</button><button class="btn-ghost" data-y="0">아니오</button></div></div>',(o,close)=>{o.querySelector('[data-y="1"]').onclick=()=>{close();end()};o.querySelector('[data-y="0"]').onclick=close})});
  L.querySelector('[data-k="log"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over(`<div class="panel cut-logbox"><div class="ptitle">기록</div><div class="cut-loglist">${hist.map(h=>`<p>${h[0]?`<b>${h[0]}</b>`:''}${h[1]}</p>`).join('')||'<p>아직 지나간 대사가 없다.</p>'}</div><button class="btn-ghost" data-c="1">닫기</button></div>`,(o,close)=>{o.querySelector('[data-c]').onclick=close})});
  next()}
/* 지도 위 독백 — 누르지 않는다. 지도를 떠나면 사라진다 */
function mapMono(text){let m=$('#cutmono');if(m)m.remove();if(!text)return;m=document.createElement('div');m.id='cutmono';m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));
  /* 예시안 v5: 다음 칸을 누를 때(지도를 떠날 때)까지 남는다 */
  const iv=setInterval(()=>{if(!m.isConnected)return clearInterval(iv);if(S.screen!=='map'){clearInterval(iv);m.classList.remove('on');setTimeout(()=>m.remove(),500)}},200)}
/* 전투 중 한마디 — side 'me' = 내 체력 칸 위, 그 밖 = 적 머리 위. 2.5초 뒤 사라지고 조작을 막지 않는다 */
function battleSay(text,side){const m=document.createElement('div');m.className='cutsay '+(side==='me'?'me':'foe');m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),300)},2500)}
/* 전투 로그 띠 — 위 가운데 모서리 깎인 반투명 판, 3초. 조작을 막지 않는다 */
function logStrip(text){const m=document.createElement('div');m.className='cutstrip';m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},3000)}
/* 전투 외침 — 위 가운데 큰 글씨 + 흔들림 + 낮은 소리, 2.5초 */
function bigSay(text){const m=document.createElement('div');m.className='cutbig';m.textContent=text;stage.appendChild(m);cutBeep('low');requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},2500)}
/* ---- 1장 연결 ---- */
const cutCh1=r=>!!(r&&(!r.act||r.act===1)&&r.mode==='human'&&!r.tut&&!r.train&&!r.tutB&&r.map);
{const _sm=showMap;showMap=function(){const r=S.run;
  /* 오프닝이 끝나면 지도를 거치지 않고 바로 1막 전투(성직자) */
  if(cutCh1(r)&&r.map.row===0&&!(r.flags=r.flags||{}).cutOpen){r.flags.cutOpen=1;save();return cutScene('open',()=>{_sm();const M=r.map;if(S.screen==='map'&&M.row===0&&M.opts&&M.opts[0]==='battle')enterNode(0)})}
  _sm();
  if(cutCh1(r)&&S.screen==='map'){r.flags=r.flags||{};const k=SC_MONO_ROWS.indexOf(r.map.row),seen=r.flags.cutMono||0;if(k>=0&&seen<=k){r.flags.cutMono=k+1;save();mapMono(SC_MONO[k])}}}}
/* 첫 성직자 제압 뒤 장면은 js/06-combat-end.js 가 부른다 (r.flags.curseSeen) */

/* 전투 앞 컷 — 칸을 눌러 전투가 정해진 뒤, 전투 화면보다 먼저 (한 번씩) */
function cutBefore(r){const at=r.at;if(!cutCh1(r)||!at||at.kind!=='combat'||!at.enemy)return null;const f=r.flags=r.flags||{},k=at.enemy.key;
  if(k==='cultist'&&!f.cutCult){f.cutCult=1;return'cultist'}
  if(k==='inquisitor'){const n=f.cutKn||0;if(n<2){f.cutKn=n+1;return n?'knight2':'knight1'}}
  if(k==='nordJudge'&&!f.cutJudge){f.cutJudge=1;return'judge'}
  if(k==='bishop'&&!f.cutSortie){f.cutSortie=1;return'sortie'}
  return null}
{const _ra=resumeAt;resumeAt=function(){const r=S.run,k=r&&cutBefore(r);if(k){save();return cutScene(k,()=>_ra())}return _ra()}}
/* 이긴 뒤 보상 전 컷 — 두 번째 은빛기사 → 성역구 회의, 노르드교 이행자 → 회상. js/06-combat-end.js 가 부름 */
function cutAfterWin(r,top){if(!cutCh1(r)||!top)return null;const f=r.flags=r.flags||{};
  if(top.key==='inquisitor'&&(f.cutKn||0)>=2&&!f.cutCouncil){f.cutCouncil=1;return'council'}
  if(top.key==='nordJudge'&&!f.cutFlash){f.cutFlash=1;return'flash'}
  return null}
/* 처단에 맞았을 때 지문 (한 번) — js/06-combat-enemy.js 가 부름 */
function cutPurge(){const r=S.run;if(!cutCh1(r)||r.flags.cutPurge)return;r.flags.cutPurge=1;logStrip('몸에 새겨진 표식은 쉽사리 사라지지 않았다')}
/* 사히테가 부른 은빛기사 체력이 절반 이하가 될 때 (한 번) — js/03-enemies.js addKnight 가 부름 */
function cutKnightHurt(){const r=S.run;if(!cutCh1(r)||r.flags.cutShout)return;r.flags.cutShout=1;bigSay('"다치지 말랬잖아!"')}
