"use strict";
/* ================= 2장 구역 패시브 (V2.45) =================
   「콘텐츠 기획서」 크리뷔스공방-구성 · 레미공방-구성: 그 구역에 들어가면 켜짐 (구역 밖에서 켜는 '경험'은 아직 정해지지 않아 넣지 않음)
   스타인러 · 아쉬부티 구역 기믹은 소유자가 정하면 붙임 · 중앙정부 구역은 미정 */
function zoneNow(){const r=S.run;if(!r||r.act!==2||!r.m2||r.m2.v!==3)return null;const M=r.m2;
  if(M.layer==='bldg')return M.B&&M.B.reg;if(M.layer==='gov'||M.layer==='deep')return'C';const n=M.nodes[M.cur];return n&&n.kind==='room'||n&&n.kind==='ws'?n.reg:null}
const ZONE_RULE={N:'구역 패시브 · 빙결 · 소각로 · 온기',W:'구역 패시브 · 영양분 스택'};
function zoneRuleLine(){const z=zoneNow();return z&&ZONE_RULE[z]&&zoneKnown(z)?ZONE_RULE[z]:''}
