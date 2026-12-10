"use strict";
/* ================= 2장 깡스탯 장비 (V3.0, 소유자 지시 12월 10일) =================
   특수 효과 없이 능력치만 올려 주는 장비. 공방마다 머리 · 몸통 · 다리 · 발 하나씩, 그 공방 상점에서만 판다.
   가격 (소유자): 희귀 3~6단화 · 영웅 6~10단화 (1단화 = 1000실링). 2장 상점은 기본가의 50%로 팔아서 기본가는 2배로 적음.
   능력치가 클수록 같은 등급 안에서 비쌈. 수치는 가안 */
{const DH=1000,P=n=>n*DH*2;/* 진열 가격 n단화 */
const SG=(n,s,ws,g,dan,fx)=>{const N={atk:'공격레벨',def:'방어레벨',acc:'명중',eva:'회피',hp:'최대 체력'};
  return{...GR(n,s,g,P(dan),Object.keys(fx).map(k=>`${N[k]} +${fx[k]}`).join(' · '),fx),ws2:ws,nw:1,plain:1}};
Object.assign(GEAR,{
  /* 스타인러 — 대장간 작업복: 방어 · 체력 */
  sg_st_apron:SG('가죽 앞치마','body','stein','rare',4,{def:2,hp:30}),
  sg_st_helm:SG('리벳 박은 투구','head','stein','hero',8,{def:3,hp:50}),
  sg_st_boot:SG('쇠징 박힌 작업화','foot','stein','rare',3,{hp:40}),
  sg_st_shin:SG('강철 정강이받이','leg','stein','hero',7,{def:4}),
  /* 크리뷔스 — 방한복: 방어 · 회피 */
  sg_kv_cap:SG('누빈 방한모','head','kriv','rare',4,{eva:4,hp:20}),
  sg_kv_coat:SG('두꺼운 냉동고 외투','body','kriv','hero',9,{def:3,eva:5}),
  sg_kv_pants:SG('털 댄 바지','leg','kriv','rare',3,{def:2}),
  sg_kv_boot:SG('미끄럼 막이 장화','foot','kriv','hero',7,{eva:8}),
  /* 아쉬부티 — 맞춤옷: 명중 · 회피 */
  sg_as_hat:SG('깃 장식 모자','head','ash','rare',3,{acc:5}),
  sg_as_vest:SG('수놓은 조끼','body','ash','rare',5,{acc:4,eva:4}),
  sg_as_pants:SG('재단사의 바지','leg','ash','hero',8,{eva:6,acc:4}),
  sg_as_shoe:SG('은사 장식 구두','foot','ash','hero',7,{acc:8}),
  /* 레미 — 주방 작업복: 체력 */
  sg_rm_hood:SG('위생 두건','head','remi','rare',4,{hp:40}),
  sg_rm_apron:SG('고무 앞치마','body','remi','hero',9,{hp:100}),
  sg_rm_pants:SG('방수 작업바지','leg','remi','rare',4,{hp:30,def:1}),
  sg_rm_boot:SG('미끄럼 방지 고무장화','foot','remi','hero',7,{hp:60,eva:3}),
  /* 크리밀라 — 실험복: 공격 · 명중 */
  sg_km_goggle:SG('차광 고글','head','krim','hero',9,{acc:6,atk:2}),
  sg_km_coat:SG('절연 실험복','body','krim','rare',4,{def:1,hp:30}),
  sg_km_gaiter:SG('내열 각반','leg','krim','rare',5,{atk:1,acc:2}),
  sg_km_shoe:SG('고무창 작업화','foot','krim','hero',10,{atk:3}),
});
}/* GEAR_KEYS(1장 상점·보상)에는 안 넣음 — 장별 분리 */
