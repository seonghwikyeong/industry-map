/* V7.0 Earnings expectations: analyst consensus FIRST, guidance side by side.
   Dated consensus is NOT live; non-matching fiscal periods/currencies/bases => no gap. */
(function(){
"use strict";
var CONS=null,GUIDE=null,loading=null,seen={};
function E(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e;}
function safe(u){try{var x=new URL(u);return x.protocol==="https:"?x.href:null;}catch{return null;}}
function ticker(p){return p.querySelector("h2 span")?.textContent?.trim()?.toUpperCase();}
function guidanceQuarter(k){return GUIDE?.companies?.[k]||null;}
function consensusQuarter(k){return CONS?.companies?.[k]||null;}
function revenueGuide(g){
 if(!g||g.status!=="official_quarter")return null;
 return (g.quarterly||[]).find(m=>/^(연결매출|연결매출\(부문 합산\)|연결매출\(부문합산\)|매출)$/.test(m.label)||/총매출/.test(m.label))||null;
}
function epsGuide(g){
 if(!g||g.status!=="official_quarter")return null;
 return (g.quarterly||[]).find(m=>/Non-GAAP EPS/i.test(m.label))||(g.quarterly||[]).find(m=>/GAAP EPS|Adjusted EPS|희석 EPS/i.test(m.label))||null;
}
function revenueMid(m){
 if(!m)return null;
 const s=m.value.replaceAll(",","");
 if(/%\s*YoY|성장률/.test(s)||/성장률/.test(m.label))return null;
 const nums=(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number).filter(Number.isFinite);
 if(!nums.length)return null;
 if(/±|\+\//.test(s))return nums[0];
 if(/–|~|\sto\s/.test(s)&&nums.length>=2)return (nums[0]+nums[1])/2;
 return nums[0];
}
function guideUnit(str){
 if(/NT\$|TWD/i.test(str))return "TWD billion";
 if(/€|EUR/i.test(str))return "EUR billion";
 if(/\$|USD/i.test(str))return "USD billion";
 return null;
}
function gap(c,g){
 const m=c?.metrics?.revenue;
 const o=revenueGuide(g);
 if(!m||!o||c.period!==g.next_period)return null;
 if(m.unit!==guideUnit(o.value))return null;
 const center=revenueMid(o);
 if(!Number.isFinite(center)||!Number.isFinite(m.value)||m.value===0)return null;
 const diff=center-m.value;
 const pct=100*diff/m.value;
 return {d:diff,p:pct,center,unit:m.unit};
}
function plus(v,digits){return (v>0?"+":"")+v.toFixed(digits);}
function money(v,u){return (u==="TWD billion"?"NT$":u==="EUR billion"?"€":"$")+Math.abs(v).toFixed(2)+"B";}
function row(name,cons,guide,delta){
 const r=E("div","c70-row");
 r.append(E("div","c70-name",name));
 const c=E("div","c70-cons");
 c.append(E("small",null,"애널리스트 컨센서스"));
 c.append(E("strong",null,cons||"N/D"));
 const g=E("div","c70-guide");
 g.append(E("small",null,"회사 가이던스"));
 g.append(E("strong",null,guide||"N/D"));
 const d=E("div","c70-gap");
 d.append(E("small",null,"가이던스 중앙값 − 컨센"));
 d.append(E("strong",null,delta||"N/D"));
 r.append(c,g,d);
 return r;
}
function build(p){
 var k=ticker(p);if(!k||p.querySelector(".c70-panel"))return;
 const c=consensusQuarter(k),g=guidanceQuarter(k);
 if(!c||!g)return;
 const panel=E("section","c70-panel");
 panel.dataset.consensusTicker=k;
 panel.append(E("div","c70-kicker","CONSENSUS FIRST · 다음 발표 분기 실적 기대치"));
 const heading=E("div","c70-head");
 heading.append(E("h3",null,k+" · "+(g.next_period||"N/D")+" 예상치 비교"));
 const state=E("span","c70-status",c.status==="consensus_verified"?"컨센서스 확인":"컨센서스 N/D");
 heading.append(state);panel.append(heading);
 const primary=c.metrics.revenue, eps=c.metrics.eps;
 const rg=revenueGuide(g), eg=epsGuide(g);
 const comp=gap(c,g);
 const pct=comp?plus(comp.p,2)+"%p*":"N/D";
 const revenueRow=row("매출",primary?.display||"N/D",rg?.value||"N/D",comp?plus(comp.p,2)+"%":"N/D");
 revenueRow.classList.add("c70-primary-row");panel.append(revenueRow);
 panel.append(row("EPS (Street · 조정 추정 기준)",eps?.display||"N/D",eg?.value||"N/D","N/D"));
 if(comp){
  panel.append(E("p","c70-formula","매출 비교: 가이던스 중앙값 "+money(comp.center,comp.unit)+" vs 컨센서스 "+primary.display+" = "+plus(comp.d,2)+"B ("+plus(comp.p,2)+"%). 이 수치는 어닝 서프라이즈가 아닌 두 예상치의 차이."));
 }else{
  panel.append(E("p","c70-formula","매출 차이: N/D · 동일 분기·통화·연결매출 기준으로 검증된 두 예상치가 모두 있을 때만 계산. 가이던스 미공시·연간 전망·통화 불일치 시 강제 계산하지 않음."));
 }
 const meta=E("div","c70-meta");
 meta.append(E("span",null,"컨센서스 기준일 "+(c.asof||"N/D")));
 if(primary?.analysts)meta.append(E("span",null,"매출 "+primary.analysts+"명"));
 if(eps?.analysts)meta.append(E("span",null,"EPS "+eps.analysts+"명"));
 if(g.guidance_issued)meta.append(E("span",null,"회사 전망 발표 "+g.guidance_issued));
 panel.append(meta);
 const sourceBox=E("div","c70-links");
 if(safe(c.source_url)){const a=E("a",null,"컨센서스 출처: "+(c.source_name||"시장 전망")+" ↗");a.href=c.source_url;a.target="_blank";a.rel="noopener noreferrer";sourceBox.append(a);}
 if(safe(g.source)){const a=E("a",null,"회사 IR/SEC 가이던스 원문 ↗");a.href=g.source;a.target="_blank";a.rel="noopener noreferrer";sourceBox.append(a);}
 panel.append(sourceBox);
 panel.append(E("p","c70-caveat","컨센서스는 "+(CONS.asof_kst||"2026-12-09")+" 조회 스냅샷이며 실시간 Bloomberg 수치가 아님. EPS 컨센서스는 기관별 조정/Street 기준이 다를 수 있어 회사 EPS와의 차이는 기준 일치 확인 전 N/D. 회사가 제시하지 않은 매출 가이던스는 N/D로 표시. "+(c.note||"")));
 const before=p.querySelector(".ng69-panel");
 if(before)before.before(panel);
 else {const h=p.querySelector("h2");if(h)h.after(panel);else p.prepend(panel);}
}
function updateCard(card){
 const f=card.getAttribute("for");if(!f)return;
 const id=f.replace("company-","");
 const p=document.querySelector(".company-panel.cp-"+id);
 const k=p&&ticker(p);
 const c=consensusQuarter(k);const g=guidanceQuarter(k);
 if(!c||!g)return;
 const existing=card.querySelector(".ng69-card");
 if(!existing||existing.dataset.consensusVersion==="70")return;
 existing.dataset.consensusVersion="70";
 existing.replaceChildren();
 existing.classList.add("c70-card");
 const period=E("span","c70-period",g.next_period==="N/D"?"다음분기 N/D":g.next_period);
 const v=E("div","c70-card-values");
 const cs=E("span",null,"CONS "+(c.metrics.revenue?.display||"N/D"));
 const gs=E("small",null,"GUIDE "+(revenueGuide(g)?.value||"N/D"));
 v.append(cs,gs);
 existing.append(period,v);
}
function render(root){
 if(!CONS||!GUIDE)return;
 (root||document).querySelectorAll(".company-panel").forEach(build);
 document.querySelectorAll('label.node[for^="company-"]').forEach(updateCard);
}
function css(){
 if(document.getElementById("consensus70-style"))return;
 const st=E("style");st.id="consensus70-style";
 st.textContent=[
 ".c70-panel{background:linear-gradient(115deg,#0c3040,#102439);border:1px solid #4d8b98;border-radius:12px;padding:15px;margin:12px 0 13px;color:#e7f9ff}",
 ".c70-kicker{font-size:10px;letter-spacing:.9px;color:#83e3d6;font-weight:850}",
 ".c70-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 11px;flex-wrap:wrap}",
 ".c70-head h3{font-size:17px!important;margin:0!important;color:#e5fcff!important}",
 ".c70-status{font-size:10px;color:#b7d4de;border:1px solid #52717e;padding:4px 7px;border-radius:5px}",
 ".c70-row{display:grid;grid-template-columns:minmax(115px,.9fr) repeat(2,minmax(135px,1.2fr)) minmax(105px,1fr);border:1px solid #35596c;border-radius:8px;background:#102c3e;gap:8px;padding:11px;margin:8px 0;align-items:center}",
 ".c70-primary-row{background:#123949;border-color:#497985}",
 ".c70-name{font-size:11px;font-weight:800;color:#cde8f4}",
 ".c70-cons,.c70-guide,.c70-gap{min-width:0;display:flex;flex-direction:column;gap:5px}",
 ".c70-row small{font-size:10px;line-height:1.5;color:#9fbdcc}",
 ".c70-row strong{font-size:17px;font-weight:850;color:#e9fbff;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}",
 ".c70-cons strong{color:#8df2db;font-size:20px}",
 ".c70-gap strong{font-size:15px}",
 ".c70-formula,.c70-caveat{font-size:10px;color:#a9c8d4;line-height:1.7;margin:8px 0}",
 ".c70-meta{display:flex;flex-wrap:wrap;gap:5px 12px;padding-top:5px;color:#c9d6df;font-size:10px}",
 ".c70-links{display:flex;flex-wrap:wrap;gap:6px 13px;margin-top:8px}",
 ".c70-links a{color:#87e7e9!important;font-size:11px!important;text-decoration:underline}",
 ".c70-card{display:flex!important;flex-direction:column;align-items:stretch!important;gap:3px!important;text-align:left}",
 ".c70-card .c70-period{font-size:9px;color:#9bd5e6!important}",
 ".c70-card .c70-card-values{display:flex;gap:3px;flex-direction:column}",
 ".c70-card .c70-card-values span{font-size:11px!important;font-weight:850!important;color:#a0f4d7!important}",
 ".c70-card .c70-card-values small{font-size:10px;color:#b6ccda}",
 ".source-panel .c70-panel{padding:18px}",
 "@media(max-width:760px){.c70-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.c70-name{grid-column:1/-1}.c70-row strong{font-size:15px}.c70-cons strong{font-size:18px}.c70-panel{padding:10px}}"
 ].join("\n");document.head.append(st);
}
async function load(){
 if(loading)return loading;
 loading=(async()=>{
  const [cr,gr]=await Promise.all([
    fetch("./next-consensus-20261209.json?v=70",{cache:"no-store"}),
    fetch("./next-guidance-20261209.json?v=70",{cache:"no-store"})
  ]);
  if(!cr.ok||!gr.ok)throw Error("source fetch error");
  CONS=await cr.json();GUIDE=await gr.json();
  if(Object.keys(CONS.companies||{}).length!==47||Object.keys(GUIDE.companies||{}).length!==47)throw Error("coverage");
  render(document);
 })().catch(e=>{console.warn("consensus-first comparison unavailable",e)});
 return loading;
}
window.initConsensusComparison=function(root){css();if(CONS&&GUIDE)render(root||document);else load();};
function boot(){css();load();document.addEventListener("change",()=>{if(CONS&&GUIDE)render(document);});const m=new MutationObserver(records=>{if(!CONS||!GUIDE)return;var redraw=false;for(const r of records){for(const n of r.addedNodes){if(n.nodeType===1&&(n.classList?.contains("ng69-card")||n.classList?.contains("company-panel")))redraw=true;}}if(redraw)render(document);});m.observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();