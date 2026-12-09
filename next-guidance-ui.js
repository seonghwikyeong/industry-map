/* AI Industry Map V6.9 | issuer-forward guidance separated from actual earnings.
 * Source: next-guidance-20261209.json. No analyst consensus or inferred quarter figures.
 */
(function(){
"use strict";
var DATA=null,REQUEST=null;
var TICKERS={"ANT":"ANTH"};
function create(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e;}
function safeUrl(v){try{var u=new URL(v);return u.protocol==="https:"?u.href:null;}catch(e){return null;}}
function itemLine(m,variant){
 var line=create("div","ng69-metric "+(variant||""));
 var label=create("span","ng69-metric-label",m.label);
 var value=create("strong","ng69-metric-value",m.value);
 var extra=create("small","ng69-metric-basis",m.basis||"회사 발표");
 if(m.qualifier==="derived_from_company_segments")extra.textContent="공시 부문합계 계산값 · 연결 가이던스로 직접 공시된 값 아님";
 line.append(label,value,extra);return line;
}
function appendSource(root,data){
 var url=safeUrl(data.source);
 if(url){var a=create("a","ng69-source","회사 발표 원문 ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";root.append(a);}
}
function infoFor(k){return DATA?.companies?.[k]||null;}
function createPanel(p){
 var tick=p.querySelector("h2 span")?.textContent.trim().toUpperCase();
 if(!tick||p.querySelector(".ng69-panel"))return;
 var data=infoFor(tick);if(!data)return;
 var section=create("section","ng69-panel");
 section.dataset.nextGuidanceTicker=tick;
 section.append(create("div","ng69-eyebrow","NEXT EARNINGS · 회사 공식 가이던스 (실적 아님)"));
 var head=create("div","ng69-heading");
 head.append(create("h3",null,(data.next_period==="N/D"||data.next_period==="N/A"?"다음 발표 분기 N/D":data.next_period)+" · 향후 실적 전망"));
 var tag=create("span","ng69-label",data.status==="official_quarter"?"분기 가이던스":data.status==="official_annual_only"?"연간 전망만":data.status==="not_applicable"?"해당 없음":"분기 N/D");
 head.append(tag);section.append(head);
 var info=create("p","ng69-context","직전 확인 실적: "+(data.latest_actual_period||"N/D")+" · 회사 가이던스 발표: "+(data.guidance_issued||"N/D"));
 section.append(info);
 if(data.release_date){
  section.append(create("p","ng69-release","다음 실적발표 예정: "+data.release_date+" (미국 현지 발표일 기준, 실제 공시 여부 별도 확인)"));
 }
 if(data.quarterly?.length){
  var quarter=create("div","ng69-grid");
  var primary=data.status==="official_annual_only"?data.quarterly.slice(0,2):data.quarterly.slice(0,4);
  for(var m of primary)quarter.append(itemLine(m));
  section.append(quarter);
  if(data.quarterly.length>primary.length){
   var more=create("details","ng69-expand");
   more.append(create("summary",null,"분기 가이던스 모든 항목 보기 ("+data.quarterly.length+"건)"));
   var moreRows=create("div","ng69-grid");
   data.quarterly.slice(primary.length).forEach(x=>moreRows.append(itemLine(x)));
   more.append(moreRows);section.append(more);
  }
 }else{
  section.append(create("p","ng69-none","다음 분기 매출·EPS 공식 가이던스: N/D · 추정치로 대체하지 않음"));
 }
 if(data.annual?.length){
  var details=create("details","ng69-expand ng69-annual");
  details.open=data.status==="official_annual_only";
  details.append(create("summary",null,"연간 가이던스 / 연말 전망 (분기 실적과 별도)"));
  var annualGrid=create("div","ng69-grid");
  data.annual.forEach(m=>annualGrid.append(itemLine(m,"ng69-annual-item")));
  details.append(annualGrid);section.append(details);
 }
 if(data.note)section.append(create("p","ng69-note",data.note));
 appendSource(section,data);
 var anchor=p.querySelector("h2");
 if(anchor)anchor.after(section);else p.prepend(section);
}
function cardInfo(c){
 var f=c.getAttribute("for");
 if(!f)return null;
 var num=f.replace("company-","");
 var panel=document.querySelector(".company-panel.cp-"+num);
 var k=panel?.querySelector("h2 span")?.textContent.trim().toUpperCase()||c.querySelector(".ticker")?.textContent.trim().toUpperCase();
 return k?{key:TICKERS[k]||k,data:infoFor(TICKERS[k]||k)}:null;
}
function mapCards(){
 document.querySelectorAll('label.node[for^="company-"]').forEach(function(c){
  if(c.querySelector(".ng69-card"))return;
  var found=cardInfo(c),data=found?.data;if(!data)return;
  var primary=data.quarterly?.[0]||data.annual?.[0];
  var footer=create("div","ng69-card");
  var pLabel=data.status==="official_quarter"?"NEXT "+data.next_period:data.status==="official_annual_only"?"FY GUIDANCE":data.status==="not_applicable"?"NO LISTING":"NEXT "+(data.next_period||"N/D");
  footer.append(create("span",null,pLabel));
  footer.append(create("b",null,primary?primary.value:"N/D"));
  if(primary?.qualifier==="derived_from_company_segments")footer.title="부문 매출 가이던스 합산값 · 직접 공시한 연결 가이던스 아님";
  if(data.status==="not_verified"||data.status==="not_applicable")footer.classList.add("ng69-unavailable");
  c.append(footer);
 });
}
function render(root){
 if(!DATA)return;
 (root||document).querySelectorAll(".company-panel").forEach(createPanel);
 if(!root||root===document)mapCards();
}
function style(){
 if(document.getElementById("ng69-style"))return;
 var st=create("style");st.id="ng69-style";
 st.textContent=[
  ".ng69-panel{margin:12px 0 14px;padding:15px;border:1px solid #39737d;border-radius:12px;background:linear-gradient(120deg,#0c2c3a,#0d1d31);color:#edf8ff}",
  ".ng69-eyebrow{color:#71e3d3;font-size:10px;font-weight:850;letter-spacing:.8px}",
  ".ng69-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0 8px}",
  ".ng69-heading h3{color:#e8faff!important;margin:0!important;font-size:17px!important}",
  ".ng69-label{padding:4px 8px;border-radius:6px;border:1px solid #6c849c;color:#ccebf9;font-size:10px;font-weight:800}",
  ".ng69-context,.ng69-release,.ng69-note{font-size:11px;line-height:1.6;color:#acc8d7;margin:6px 0 8px}",
  ".ng69-release{color:#f9df99}",
  ".ng69-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:9px 0}",
  ".ng69-metric{min-width:0;padding:10px;border:1px solid #345a6c;border-radius:8px;background:#123449;display:flex;flex-direction:column;gap:5px}",
  ".ng69-metric-label{font-size:11px;color:#bdd7e5;font-weight:650}",
  ".ng69-metric-value{font-size:18px;color:#e3fff6;font-weight:850;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}",
  ".ng69-metric-basis{font-size:10px;color:#a5c0cc;line-height:1.4}",
  ".ng69-expand{margin-top:8px;border-top:1px solid #345568;padding-top:8px}",
  ".ng69-expand summary{color:#b5eafb;font-size:11px;font-weight:750;cursor:pointer;padding:4px}",
  ".ng69-annual-item{background:#152d40;border-color:#435367}",
  ".ng69-none{color:#d3dfe8;padding:8px 0;font-size:12px}",
  ".ng69-source{font-size:11px;color:#83e5e9!important;text-decoration:underline}",
  "label.node .ng69-card{margin-top:5px;padding:5px 7px;border-radius:6px;background:#153341;border:1px solid #276773;display:flex;justify-content:space-between;gap:5px;align-items:center;pointer-events:none}",
  "label.node .ng69-card span{font-size:9px;color:#9fe4d7;font-weight:800}",
  "label.node .ng69-card b{font-size:11px;color:#f0fbff;font-weight:850;font-variant-numeric:tabular-nums}",
  "label.node .ng69-card.ng69-unavailable{border-color:#4b5871;background:#192838}",
  "label.node .ng69-card.ng69-unavailable span,label.node .ng69-card.ng69-unavailable b{color:#a5b6cb}",
  ".source-panel .ng69-panel{padding:18px}.source-panel .ng69-metric-value{font-size:20px}",
  "@media(max-width:650px){.ng69-grid{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}.ng69-panel{padding:11px}}"
 ].join("\n");
 document.head.append(st);
}
async function load(){
 if(REQUEST)return REQUEST;
 REQUEST=(async()=>{
  var res=await fetch("./next-guidance-20261209.json?v=20261209-2",{cache:"no-store"});
  if(!res.ok)throw Error("guidance HTTP "+res.status);
  var obj=await res.json();
  if(Object.keys(obj.companies||{}).length!==47)throw Error("guidance coverage mismatch");
  DATA=obj;render(document);
 })().catch(e=>{console.warn("next earnings guidance load error",e);});
 return REQUEST;
}
window.initNextQuarterGuidance=function(root){style();if(DATA)render(root||document);else load();};
function boot(){style();load();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();