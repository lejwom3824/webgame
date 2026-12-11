"use strict";
/* ================= 키워드 아이콘 (V2.37.80.22) =================
   문서 키워드 목록만 · 24×24 · 선은 currentColor, 키워드마다 색
   체력 밑 키워드 칸 = 아이콘 + 숫자, 이름과 세부는 누르면 뜨는 설명창
   카드 글 = 키워드 앞에 작은 아이콘, 단어는 그대로
   표식 = 단계만큼 검이 늘어남(Ⅰ 한 자루 → Ⅴ 다섯 자루), Ⅴ는 빨강 */
const KW_SVG={
 block:'<path d="M12 2.5l8 3V11c0 5-3.4 8.6-8 10.5C7.4 19.6 4 16 4 11V5.5z"/><path d="M12 6v12"/>',
 str:'<path d="M2.5 13C4 9.5 7 7 10 7.5c2.5.4 3.8 2 4.2 3.5l.3-2.5C13 8 12.5 5.5 13.5 4c1-1.5 4.5-2 6.3-.4 1.4 1.2 1.2 3.4.2 4.6l.8 7.3c.2 3-1.8 5.5-5.3 5.5H2.5"/><path d="M15.6 5.6h3M8.8 15q3.2 2 6.8.6M6 5.6 4.8 3.8M9.4 4.6V2.4"/>',
 weak:'<path d="M2.5 15.5c3.5 0 6.5 1.6 10.1.1L13 9.2c-1-.4-1.2-2.4-.4-3.2.8-1 3.2-1 4 .2.6.8.4 2-.2 2.8l.4 7.4c0 2-1.4 3.2-3.3 3.2H2.5"/><path d="M4.8 19.6q2.6 3.4 5.4 0"/><path d="M7.8 7.6c.8 1.1 1.3 1.7 1.3 2.3a1.3 1.3 0 0 1-2.6 0c0-.6.5-1.2 1.3-2.3z"/>',
 frail:'<path d="M12 22v-3M8 19h8M10 19v-6.5l2-1.5 2 1.5V19"/><path d="M10.4 9 12 2.5 13.6 9l-1.6-1z"/>',
 vuln:'<path d="M12 20.5S3.5 15.4 3.5 9.3A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.3c0 6.1-8.5 11.2-8.5 11.2z"/><path d="M12 7l-1.4 4 2.6 2-1.8 3.6"/>',
 exhaust:'<path d="M5 11.5V4.5C5 3.7 5.7 3 6.5 3h8c.8 0 1.5.7 1.5 1.5v7"/><path class="f" d="M5.2 13.2h2.2v2.2H5.2zM9.6 13.6h2v2h-2zM13.8 13.2h2.2v2.2h-2.2zM7.4 17.2h1.8V19H7.4zM12 17.6h1.7v1.7H12zM16.4 16.8h1.5v1.5h-1.5zM9.8 20.4h1.4v1.4H9.8z"/>',
 persist:'<path d="M12 12c-2-2.6-3.6-4-5.4-4a4 4 0 0 0 0 8c1.8 0 3.4-1.4 5.4-4zm0 0c2 2.6 3.6 4 5.4 4a4 4 0 0 0 0-8c-1.8 0-3.4 1.4-5.4 4z"/>',
 seal:'<rect x="5" y="3" width="11" height="15" rx="1.6"/><path d="M15.5 13.5l1.3 1.6 2-.4.4 2 1.8 1-1 1.8.6 1.9-2 .5-.9 1.8-1.8-.9-1.8.9-.9-1.8-2-.5.6-1.9-1-1.8 1.8-1 .4-2 2 .4z"/>',
 brand:'<path d="M3.5 20.5 11.2 12.8"/><path d="M15 4.5l4.5 4.5-4.5 4.5L10.5 9z"/><path d="M13.4 9h3.2M15 7.4v3.2"/>',
 play:'<path d="M5 4.5h14V11c0 5-3.2 9-7 9s-7-4-7-9z"/><path d="M7.8 10.2q1.6-2.2 3.2 0M13 10.2q1.6-2.2 3.2 0M8.6 13.8q3.4 3.6 6.8 0"/>',
 weight:'<circle class="f" cx="5" cy="12" r="2.3"/><path d="M7.3 12h4.2M11.5 12l5-5.2M11.5 12h5M11.5 12l5 5.2"/><circle cx="18.6" cy="5.4" r="1.9"/><circle cx="18.8" cy="12" r="1.9"/><circle cx="18.6" cy="18.6" r="1.9"/>',
 trueDmg:'<path d="M12 4.5l5 7.5-5 7.5-5-7.5z"/><path class="f" d="M12 8.4l2.6 3.6L12 15.6 9.4 12z"/><path d="M12 1.5v1.6M12 20.9v1.6M2.5 12h2M19.5 12h2"/>',
 pierce:'<path d="M10 3.5l6 2.2V10c0 3.6-2.4 6.4-6 7.8C6.4 16.4 4 13.6 4 10V5.7z" stroke-dasharray="2.4 2"/><path d="M2 11h19.5M18.5 8l3 3-3 3"/>',
 bound:'<ellipse cx="9" cy="8.5" rx="6.2" ry="4.4"/><ellipse cx="9" cy="8.5" rx="3" ry="1.9"/><ellipse cx="15.2" cy="15" rx="1.6" ry="2.4" transform="rotate(-40 15.2 15)"/><ellipse cx="18.3" cy="18.4" rx="1.6" ry="2.4" transform="rotate(-40 18.3 18.4)"/><path d="M19 21.5h3"/>',
 discard:'<rect x="3.5" y="3" width="10" height="14" rx="1.6" transform="rotate(-12 8.5 10)"/><path d="M14.5 13.5q5 0 5.5 6"/><path d="M17.6 17.6l2.4 2.4 2.2-2.6"/>',
 unique:'<rect x="6" y="3" width="12" height="18" rx="1.8"/><path class="f" d="M12 8.2l2.8 3.8-2.8 3.8-2.8-3.8z"/>',
 member:'<path d="M12 2.5c-3.6 0-6 3.2-6 7.5 0 2.3.9 4 2.2 5.1-3 1.1-4.7 3.3-4.7 6.4h17c0-3.1-1.7-5.3-4.7-6.4 1.3-1.1 2.2-2.8 2.2-5.1 0-4.3-2.4-7.5-6-7.5z"/><path class="f" d="M9.5 10.6a2.5 2.8 0 0 1 5 0v1.6a2.5 2.2 0 0 1-5 0z"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10.5" rx="1.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v3"/>',
 shock:'<path class="f" d="M13.5 2 5 13.2h6L9.5 22 19 10.2h-6z"/>',
 numb:'<path d="M13 2.5 7.5 12.5H12L10.5 21.5 17 10.5h-4.6z"/><path d="M3 8.5l2.6 1.4M3 12.5l2.6-1.4M21 11.5l-2.6 1.4M21 15.5l-2.6-1.4"/>',
 burn:'<path d="M12 2c1.4 4 6 6.4 6 12a6 6 0 0 1-12 0c0-3.6 2.6-5.3 3-8.6 1.4 1.5 2 2.6 2.4 3.6.7-2 1.2-4.2.6-7z"/><path d="M12 20a2.6 2.6 0 0 1-2.6-2.6c0-1.8 2-2.8 2.6-4.8.9 2 2.6 2.9 2.6 4.8A2.6 2.6 0 0 1 12 20z"/>',
 steam:'<path d="M3.5 21h17M7 18v3M17 18v3M5 18h14"/><path d="M8 15c-1.6-1.6 1.6-3.2 0-4.8S9.6 7 8 5.4M12 15c-1.6-1.6 1.6-3.2 0-4.8s1.6-3.2 0-4.8M16 15c-1.6-1.6 1.6-3.2 0-4.8s1.6-3.2 0-4.8"/>',
 convert:'<path d="M4 17c-1.5-1.6 1.5-3.2 0-4.8s1.5-3.2 0-4.8M7.5 17c-1.5-1.6 1.5-3.2 0-4.8s1.5-3.2 0-4.8"/><path d="M9.8 12h3.8M12 10l2 2-2 2"/><path d="M18.2 6c.9 2.4 3.4 3.8 3.4 7a3.4 3.4 0 0 1-6.8 0c0-2 1.4-3 1.7-4.9.8.8 1.1 1.4 1.3 2 .4-1.1.6-2.4.4-4.1z"/>',
 heat:'<path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0z"/><path d="M12 15.5 16.6 9.2"/><circle class="f" cx="12" cy="15.5" r="1.4"/><path d="M6.6 14.5h1.6M12 6.8v1.6M8.3 8.8l1.1 1.1M15.7 8.8l-1.1 1.1M17.4 14.5h-1.6M4 20.5h16"/>',
 art:'<path d="M20 3 10.6 12.4"/><path d="M9 11.2l3.6 3.6"/><path d="M10.4 13.8c-2.4-.8-5 .8-5.2 3.6-.1 1.4-1.1 2.4-2.2 3.1 3.5.6 7.6-.6 8.3-3.9z"/>',
 workPrep:'<path d="M5 4h14v11H5zM12 2v2M8.5 15 6 22M15.5 15 18 22M12 15v5"/>',
 work:'<path d="M3 5h18v14H3z"/><path d="M6 8h12v8H6z"/><path d="M6 16l4-4.6 3 3 2-2 3 3.6"/><circle class="f" cx="14.8" cy="10" r="1.1"/>',
 cool:'<path d="M12 2.5c4 5.6 6 8.6 6 12a6 6 0 0 1-12 0c0-3.4 2-6.4 6-12z"/><path d="M12 11.5v6M9.4 13l5.2 3M14.6 13l-5.2 3"/>',
 freeze:'<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="M9.6 3.8 12 6l2.4-2.2M9.6 20.2 12 18l2.4 2.2M3.6 10.4l3.1-1 .6-3.2M20.4 13.6l-3.1 1-.6 3.2M20.4 10.4l-3.1-1-.6-3.2M3.6 13.6l3.1 1 .6 3.2"/>',
 fracture:'<circle cx="4.6" cy="9.4" r="2.2"/><circle cx="4.6" cy="14.6" r="2.2"/><circle cx="19.4" cy="9.4" r="2.2"/><circle cx="19.4" cy="14.6" r="2.2"/><path d="M6.6 10.4h4l1 1.6-1 1.6h-4M17.4 10.4h-3.9l1 1.6-1 1.6h3.9"/>',
 crack:'<path d="M4 4h16v16H4z"/><path d="M12.5 4 10.5 9l4 3-3.2 4 1.7 4M14.5 12l5.5-1.4M10.5 9 4 8"/>',
 expose:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle class="f" cx="12" cy="12" r="1.6"/>',
};
const KW_NAME={block:'방어도',str:'힘',weak:'약화',frail:'허약',vuln:'취약',exhaust:'소멸',persist:'지속',seal:'봉인',brand:'낙인',play:'유희',weight:'가중치',trueDmg:'트루 데미지',pierce:'방어도 무시',bound:'귀속',discard:'버림',unique:'유일',member:'단원',lock:'잠금',shock:'전격',numb:'마비',burn:'소각',steam:'증기',convert:'증기 변환',heat:'열기',art:'예술적 감각',workPrep:'작품 준비',work:'작품-완성',cool:'냉매',freeze:'냉동',fracture:'골절',crack:'깨짐',mark:'표식',expose:'약점 노출'};
const KW_COL={block:'#9fb8d2',str:'#f0a35e',weak:'#a993d8',frail:'#a993d8',vuln:'#e2736b',exhaust:'#b3aca0',persist:'#e6c36a',seal:'#a993d8',brand:'#e2605a',play:'#e6c36a',weight:'#e8dcc4',trueDmg:'#f4f1ea',pierce:'#9fb8d2',bound:'#d9d4c8',discard:'#b3aca0',unique:'#e6c36a',member:'#d9d4c8',lock:'#d9d4c8',shock:'#a9cdff',numb:'#a9cdff',burn:'#ff9a4d',steam:'#c9d3da',convert:'#ff9a4d',heat:'#ff7a45',art:'#e6c36a',workPrep:'#e6c36a',work:'#e6c36a',cool:'#8fe3ff',freeze:'#8fe3ff',fracture:'#e8dcc4',crack:'#b9d9ea',mark:'#d9d4c8',expose:'#e2736b'};
const KW_ORDER=["block", "str", "weak", "frail", "vuln", "exhaust", "persist", "seal", "brand", "play", "weight", "trueDmg", "pierce", "bound", "discard", "unique", "member", "lock", "shock", "numb", "burn", "steam", "convert", "heat", "art", "workPrep", "work", "cool", "freeze", "fracture", "crack", "mark", "expose"];
/* 새 키워드 아이콘 (V3, 보관함 UI 구상 11) — 빙결은 기존 눈꽃(freeze), 냉동(상태)은 새 그림.
   '실'은 실링·실패 같은 말에 걸려서 카드 글 아이콘에서는 뺀다 (칩에서만 씀) */
Object.assign(KW_SVG,{
 crit:'<path d="M12 2l2 6.5L20.5 7l-4 5 5.5 3-6.4.6L15 22l-3-5.4L9 22l-.6-6.4L2 15l5.5-3-4-5L10 8.5z"/>',
 shatter:'<path d="M3 21l7-7"/><path d="M8.5 9.5l6 6M10 8l5-5 6 6-5 5z"/><path d="M4 4l3 1.5M3 8.5l3-.5M8 2.5l.5 3"/>',
 forge:'<path d="M3 7h13c0 3 2 4.5 5 4.5V13h-6l-1.5 3H16v3H6v-3h2.5L7 12.5C4.5 12 3 10 3 7z"/><path d="M18 2.5l-1 2M21 4l-2 1M14.5 2l.3 2"/>',
 frozen:'<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3 12 12l8.5-4.7M12 12v9.5"/><path d="M7 11.5v4M17 11.5v4" stroke-dasharray="1.6 1.6"/>',
 thread:'<rect x="6" y="3" width="12" height="3" rx="1"/><rect x="6" y="18" width="12" height="3" rx="1"/><path d="M8 6v12M16 6v12M8 9l8 2M8 12l8 2M8 15l8 1.5M18 19.5c2 0 3.5-1 3.5-3"/>',
 weave:'<path d="M6 2.5c0 4 12 5 12 9.5s-12 5.5-12 9.5M18 2.5c0 4-12 5-12 9.5s12 5.5 12 9.5"/><path d="M12 2.5v19" stroke-dasharray="1.8 2.2"/>',
 lore:'<path d="M5 3h11l3 3v15H5z"/><path d="M16 3v3h3"/><path d="M8.5 13.5l2.5 2.5 4.5-5.5"/>',
 watch:'<circle cx="7" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M10 9.5h4M6 11V6h3.5v5M18 11V6h-3.5v5"/>',
 drain:'<path d="M6 2.5h12M6 21.5h12M7 2.5c0 5.5 10 5.5 10 9.5s-10 4-10 9.5M17 2.5c0 5.5-10 5.5-10 9.5s10 4 10 9.5"/><path class="f" d="M10 20h4l-2-2z"/>',
 master:'<rect x="3" y="7" width="18" height="14" rx="1"/><path d="M7.5 7l1-3.5 3.5 2 3.5-2 1 3.5"/><path class="f" d="M12 10.2l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z"/>',
 eat:'<path d="M3 12h18a9 8.5 0 0 1-18 0z"/><path d="M13.5 12 18.5 3"/><ellipse cx="19.3" cy="2.8" rx="1.6" ry="1" transform="rotate(-30 19.3 2.8)"/>',
 full:'<path d="M3 13h18a9 8 0 0 1-18 0z"/><path d="M5.5 13c0-3.3 3-5.5 6.5-5.5s6.5 2.2 6.5 5.5"/><path d="M9 5.5q1.2-1.7 0-3.4M15 5.5q1.2-1.7 0-3.4"/>',
 erode:'<path d="M4 21l3-9 4.5-3.5 5 2 3 6 1 4.5z"/><path d="M2 5h7M5 2.5h8M14 5.5h7" stroke-dasharray="2.2 1.8"/><path d="M9 15l2 1.5M14 14.5l1.5 2"/>',
 defer:'<circle cx="12" cy="13.5" r="8"/><path d="M12 9v4.5l3 2M9.5 2.5h5M12 2.5v3"/><path d="M19 4.5l1.5 1.5"/>',
 overload:'<path d="M12 2.5l10 18H2z"/><path class="f" d="M12.9 8 9.3 14.2h3.1l-1 4.6 3.9-6.7h-3.1z"/>'
});
{const N={crit:'치명타',shatter:'파쇄',forge:'단조',freezeKw:'빙결',frozen:'냉동',thread:'실',weave:'실 엮기',lore:'고증',watch:'관망',drain:'고갈',master:'걸작',eat:'먹기',full:'포만감',erode:'풍화',defer:'유예',overload:'과부하'},Cn={crit:'#f4d35e',shatter:'#e0a35a',forge:'#ff7a45',freezeKw:'#8fe3ff',frozen:'#cdeffd',thread:'#d9c2f0',weave:'#d9c2f0',lore:'#e8dcc4',watch:'#b3aca0',drain:'#9aa0a8',master:'#ffd76a',eat:'#e8b87a',full:'#f0a35e',erode:'#c8b89a',defer:'#b6a4e6',overload:'#ff5f57'};delete N.freezeKw;delete Cn.freezeKw;Object.assign(KW_NAME,N);Object.assign(KW_COL,Cn);KW_NAME.freeze='빙결';for(const k in N)if(!KW_ORDER.includes(k))KW_ORDER.push(k)}
const KW_KEY=Object.fromEntries(Object.entries(KW_NAME).map(([k,n])=>[n,k]));
const kwSvg=(k,body,col,cls='')=>`<svg class="kwi${cls}" viewBox="0 0 24 24" style="color:${col}" aria-hidden="true">${body}</svg>`;
function kwIcon(k){return KW_SVG[k]?kwSvg(k,KW_SVG[k],KW_COL[k]):''}
const kwEsc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
/* 키워드 칸 하나 — full은 설명창과 규칙 찾기에 쓰는 원래 글 */
function kwChip(k,num,full){return`<span class="chip kw" data-full="${kwEsc(full)}" title="${kwEsc(full)}">${kwIcon(k)}${num!=null&&num!==''?`<b>${num}</b>`:''}</span>`}
/* 표식 — 검 위치: 가운데를 기준으로 나란히, 조금씩 벌어짐 */
const KW_MARK_SW='<path d="M12 3l.9 1.7V15.5M12 3l-.9 1.7V15.5M10.3 15.5h3.4M12 15.5v4"/>';
const kwMarkPos=(i,n)=>{const k=i-(n-1)/2;return[k*4.1,k*7]};
const KW_MARK_SEEN={};
function kwMark(side,lv,full){lv=Math.max(1,Math.min(5,lv|0));const was=KW_MARK_SEEN[side]||0;KW_MARK_SEEN[side]=lv;const grow=!REDUCED&&was&&lv>was;
  let g='';for(let i=0;i<lv;i++){const[x1,r1]=kwMarkPos(i,lv),neu=grow&&i===lv-1,[x0,r0]=grow&&!neu?kwMarkPos(i,lv-1):[x1,r1];
    g+=`<g class="${grow?(neu?'kwsw new':'kwsw'):''}" style="--x0:${x0}px;--r0:${r0}deg;--x1:${x1}px;--r1:${r1}deg;transform:translateX(${x1}px) rotate(${r1}deg);transform-origin:12px 19.5px">${KW_MARK_SW}</g>`}
  return`<span class="chip kw mk${lv>=5?' mk5':''}" data-full="${kwEsc(full)}" title="${kwEsc(full)}">${kwSvg('mark',g,lv>=5?'#ff4b3e':KW_COL.mark,' mkw')}</span>`}
function kwMarkReset(){for(const k in KW_MARK_SEEN)delete KW_MARK_SEEN[k]}
/* 카드 글 — 키워드 앞에 아이콘, 단어는 그대로 */
const KW_RE=new RegExp('(^|[^가-힣])('+Object.values(KW_NAME).filter(n=>n!=='실').sort((a,b)=>b.length-a.length).map(s=>s.replace(/[-]/g,'\\-')).join('|')+')','g');
/* V3.7.20.12 (소유자 12월 11일) 카드에는 설명을 적지 않음 — 키워드만 적고, 키워드를 누르면 설명창이 뜸.
   KW_MORE: 아이콘 없는 키워드 (적힌 말 → 설명을 찾을 이름). ex: 그 카드에서만 뜻이 다른 키워드 {말: 설명} (CARDS[id].kw) */
const KW_MORE={'격노':'격노','묶음':'묶임','묶인':'묶임','묶임':'묶임'};
function kwDeco(html,ex){const more={...KW_MORE};if(ex)for(const k in ex)more[k]=k;
  const re2=new RegExp('(^|[^가-힣])('+Object.keys(more).sort((a,b)=>b.length-a.length).join('|')+')','g');
  const one=String(html).split(/(<[^>]*>)/).map(p=>p.startsWith('<')?p:p.replace(KW_RE,(m,a,n)=>`${a}<span class="kwt" data-kw="${n}">${kwIcon(KW_KEY[n])}${n}</span>`)).join('');
  let dep=0;return one.split(/(<[^>]*>)/).map(p=>{if(p.startsWith('<')){if(/^<span class="kwt"/.test(p))dep=1;else if(dep&&p==='</span>')dep=0;return p}
    return dep?p:p.replace(re2,(m,a,n)=>`${a}<span class="kwt" data-kw="${more[n]}"${ex&&ex[n]?` data-kx="${kwEsc(ex[n])}"`:''}>${n}</span>`)}).join('')}
const chipText=c=>c.dataset.full||c.textContent.trim();
/* ================= 상태 아이콘 (V2.39.83.23) — 키워드가 아닌 내 상태(특성 중첩 · 고유 패시브 · 단련 등)를 글 대신 그림 + 숫자로
   이름과 설명은 칩을 누르면 뜨는 설명창 (data-full) */
const ST_SVG={
  stopHere:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  gapSpot:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle class="f" cx="12" cy="12" r="2.6"/>',
  learned:'<path d="M12 3l7 2.6V11c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V5.6z"/><path d="M12 8v7M8.5 11.5h7"/>',
 eva:'<path d="M5 19c3-1 5-4 6-8s3-6 6-6"/><path d="M14 5h4v4"/><path d="M3 12h3M4 16h3"/>',
 fresh:'<rect x="3" y="5" width="9" height="13" rx="1.5"/><rect x="12" y="6" width="9" height="13" rx="1.5" transform="rotate(10 16.5 12.5)"/><path d="M7.5 9.5v4M5.5 11.5h4"/>',
 same:'<rect x="4" y="4" width="10" height="14" rx="1.5"/><rect x="9" y="7" width="10" height="14" rx="1.5"/><path d="M12 12h4M12 15h4"/>',
 noHurt:'<path d="M12 20.5S4 15.5 4 9.6A4 4 0 0 1 12 7.5a4 4 0 0 1 8 2.1c0 5.9-8 10.9-8 10.9z"/><path d="M9 12l2 2 4-4"/>',
 focus:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle class="f" cx="12" cy="12" r="1.4"/>',
 bash:'<path d="M10 3l6 2.2V10c0 3.6-2.4 6.4-6 7.8C6.4 16.4 4 13.6 4 10V5.2z"/><path d="M14 13h7M18 10l3 3-3 3"/>',
 leech:'<path d="M5 4h14l-2.5 7L12 14l-4.5-3z"/><path d="M12 16c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z"/>',
 parry:'<path d="M4 20 16 8M20 20 8 8"/><path d="M16 4l4 4M8 4 4 8"/>',
 purge:'<path d="M6 3v12M12 3v14M18 3v12"/><path d="M4 15h4M10 17h4M16 15h4"/>',
 heresy:'<path d="M12 3l9 16H3z"/><path d="M8 14q4-4 8 0q-4 4-8 0z"/><circle class="f" cx="12" cy="14" r="1.2"/>',
 temper:'<path d="M3.5 12h11c0 2-2 3.2-4.2 3.2V18H14v2H5v-2h3.3v-2.8C5.6 15.2 3.5 14 3.5 12z"/><path d="M14.5 12h6c-1 1.6-3 2.2-6 2.2"/><path d="M12.5 2.5l6 6"/><path d="M16.5 3.5l-3.5 3.5 3.5 3.5"/>',
 recoil:'<path d="M4 12h10"/><path d="M11 8l-4 4 4 4"/><path d="M18 5v14"/>',
 hold:'<circle cx="12" cy="5" r="2"/><path d="M12 7v13M5 13c0 4 3 7 7 7s7-3 7-7M3 13h4M17 13h4"/>',
 ash:'<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-5 .5 1.5 1 2 2 2-.5-2 0-4 1-7z"/>',
 nextE:'<path d="M12 3l7 9-7 9-7-9z"/><path d="M12 8.5v7M8.5 12h7"/>',
 nextD:'<rect x="4" y="4" width="10" height="14" rx="1.5"/><path d="M18 9v8M14.5 13h7"/>',
 fuse:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
 storm:'<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>',
 legend:'<path d="M4 19h16M5 19 4 8l5 4 3-7 3 7 5-4-1 11"/>',
 zone:'<ellipse cx="12" cy="17" rx="9" ry="3"/><ellipse cx="12" cy="17" rx="5" ry="1.6"/><path d="M12 3v14"/>',
 ilgyeok:'<path d="M3 20 20 4M14 4h6v6"/>',
 fixate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 sea:'<path d="M2 15c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 9c3-3 5 3 8 0s5 3 8 0"/>',
 trance:'<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 1 1 15 9a4.5 4.5 0 1 1-6 6A6 6 0 1 1 18 7"/>',
 noBlk:'<path d="M12 2.5l8 3V11c0 5-3.4 8.6-8 10.5C7.4 19.6 4 16 4 11V5.5z"/><path d="M4 20 20 4"/>',
 discount:'<path d="M12 3l6 7-4 11-8-6z"/><path d="M12 3 10 15"/>',
 blockDebt:'<path d="M12 2.5l8 3V11c0 5-3.4 8.6-8 10.5C7.4 19.6 4 16 4 11V5.5z"/><path d="M12 8v7M9 12l3 3 3-3"/>'};
const ST_COL={good:'#8fd0c0',bad:'#e2736b',brass:'#e6c36a',steel:'#b7c4cf'};
function stChip(k,num,full,tone='good',dim=false){return`<span class="chip kw${dim?' dim':''}" data-full="${kwEsc(full)}" title="${kwEsc(full)}">${kwSvg(k,ST_SVG[k]||'',ST_COL[tone]||tone)}${num!=null&&num!==''?`<b>${num}</b>`:''}</span>`}
STATUS_INFO.push([/^단련/,'공격 카드 데미지 +25 · 이번 전투 동안 유지 · 여러 번 쓰면 겹침'],[/^이단 표식/,'노른교가 이단으로 보는 표식'],[/^회피 \+/,'이번 턴 회피 증가'],[/^반동/,'공격받으면 그만큼 반사'],[/^버팀/,'방어도가 다음 턴에도 전부 유지'],
  [/^재의 흔적/,'다음 카드 위력 증가'],[/^다음 턴 불씨/,'다음 턴 시작 불씨 증가'],[/^다음 턴 드로우/,'다음 턴 시작 드로우 증가'],[/^파편 장식/,'다음 카드 불씨 -1'],
  ...['fresh','same','noHurt','focus','bash','leech'].map(k=>[new RegExp('^'+PTRAIT[k].n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),PTRAIT[k].t]));
