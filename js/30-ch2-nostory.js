"use strict";
/* ================= 2장 스토리 끄기 (소유자 결정 12월 10일) =================
   2장 스토리는 처음부터 다시 쓴다. 그때까지 스토리 장면은 건너뛰고 지도 · 전투 · 상점만 남긴다.
   끄는 것: 1장 끝 사히테 장면, 낙하 · 철제 돔 · d99 · 방향 고르기, 첫 상점 장면(멜헬름), 사건(글 사건 · 첫 사건 · 비), 곡해파 노점 · 첫 만남, 견해 묻기
   코드는 지우지 않음 — A2_STORY를 true로 바꾸면 예전처럼 돌아옴 */
const A2_STORY=false;
{const _sf=showFall;showFall=function(){if(A2_STORY)return _sf();a2Quick()}}
function a2Quick(){const r=S.run;r.flags=r.flags||{};r.flags.landed=true;r.flags.sA2=1;r.act=2;r.floor=0;r.next=null;r.flags.actF=r.flags.actF||{};r.at=null;save();startDir(pick(DIR_ORDER))}
{const _av=askView;askView=function(E){if(A2_STORY)return _av(E);if(E)E.asked=true}}
