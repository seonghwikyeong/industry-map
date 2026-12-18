/* Industry Map V6.8 | 2026-12-09 source audit for all 47 nodes */
(function(){
"use strict";
var data=null,news=null,pending=null;
var P=window.AI_EARNINGS_PERIODS||{};
var special={
  MRVL:[{date:"2026-12-01",type:"인수계약 · 미종결",title:"Marvell–Lumentum 주식교환 M&A",detail:"LITE 1주당 MRVL 4.5주. 약 $115B EV는 합병거래 내재가치이지 확정 현금 지급액이 아님. 별도 법인으로 운영, 주주/규제 승인 대기.",url:"https://investor.lumentum.com/financial-news-releases/news-details/2026/Marvell-and-Lumentum-to-Combine-Creating-a-Category-Leader-in-AI-Connectivity/default.aspx"}],
  LITE:[{date:"2026-12-01",type:"인수계약 · 미종결",title:"Marvell에 인수될 예정",detail:"공식 S-4 제출. 인수 완료 아님. Lumentum 주주에게 MRVL 주식 4.5주 교환 예정.",url:"https://investor.marvell.com/sec-filings/all-sec-filings/content/0001104659-26-133358/tm2630233-1_s4.htm"}],
  LRCX:[{date:"2026-12-01",type:"승인 · 미집행",title:"$25B 자사주 매입 승인",detail:"이사회 repurchase authorization. 실제 매입 집행액으로 계상하지 않음.",url:"https://investor.lamresearch.com/"}],
  INFN:[{date:"2025-02-28",type:"상장폐지 · Nokia 인수 완료",title:"독립 상장사 INFN은 현재 없음",detail:"Nokia 합병 종결 2025-02-28, 2025-03-03부터 Nasdaq 거래정지. 산업지도에 Nokia 소속 광통신 사업의 과거 노드로만 보존.",url:"https://www.nasdaqtrader.com/TraderNews.aspx?id=ECA2025-96"}],
  AVGO:[{date:"2026-12-09",type:"실적발표 예정",title:"FY26 Q4 실적 발표",detail:"미국시간 12월 9일 장 마감 후. 발표 전 $34.8B는 FY26 Q3에서 제시한 Q4 전망이지 실제 매출 아님.",url:"https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announce-fourth-quarter-and-fiscal-year-2026"}],
  ORCL:[{date:"2026-12-14",type:"실적발표 예정",title:"FY27 Q2 실적 발표",detail:"미국시간 12월 14일 장 마감 후 예정. 이번 데이터에 Q2 실제 결과를 넣지 않음.",url:"https://investor.oracle.com/investor-news/news-details/2026/Oracle-Sets-the-Date-for-its-Second-Quarter-Fiscal-Year-2027-Earnings-Announcement/default.aspx"}],
  MU:[{date:"2026-12-17",type:"실적발표 완료",title:"FY27 Q1 확정 실적 · FY27 Q2 가이던스",detail:"FY27 Q1 실제 연결매출 $63.613B, GAAP EPS $41.19. FY27 Q2 회사 매출 가이던스 $68.0B ±$1.5B. 이전 Q1 예상치가 아님.",url:"https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Results-for-the-First-Quarter-of-Fiscal-2027/default.aspx"}],
  TSM:[{date:"2026-12-10",type:"월매출 발표 예정",title:"2026년 11월 월매출",detail:"TSMC 공식 IR 일정상 12월 10일 대만시간 예정, 12월 9일 현재 미발표.",url:"https://investor.cld.tsmc.com/english/financial-calendar"}],
  VST:[{date:"2026-12-02",type:"신규 전력 프로젝트 JV",title:"서부 텍사스 $2.3B 전력 프로젝트",detail:"Vistra·Diamondback·Helix 관련 JV 보도. 총 프로젝트 규모가 개별 현금 집행 또는 회사 인식 매출을 뜻하지 않음.",url:"https://www.reuters.com/legal/litigation/vistra-diamondback-form-jv-build-23-billion-texas-power-project-ai-data-center-2026-12-02/"}]
};
function element(tag,cls,txt){var o=document.createElement(tag);if(cls)o.className=cls;if(txt!==undefined)o.textContent=txt;return o;}
function link(label,url){var a=element("a",null,label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;}
function ticker(panel){return panel.querySelector("h2 span")?.textContent?.trim()?.toUpperCase();}
function make(panel){
 const t=ticker(panel);if(!t||panel.querySelector(".fresh-68"))return;
 const recent=data?.companies?.[t]||null,p=P[t]||null;
 const current=news?.companies?.[t]||[];
 const last=current[0]||null;
 const section=element("section","fresh-68");
 section.append(element("div","fresh-eyebrow","2026-12-09 RESEARCH AUDIT · 공시·뉴스 구분"));
 const heading=element("h3",null,t+" · 최신 자료 확인");
 section.append(heading);
 const blocks=element("div","fresh-grid");
 const official=element("div","fresh-one");
 official.append(element("strong",null,"공식 IR · SEC 확인"));
 if(recent){
  official.append(element("p",null,recent.period+" · "+recent.release));
  official.append(element("p","fresh-teaser",recent.headline));
  if(recent.source&&/^https:\/\//.test(recent.source))official.append(link("발표 원문 ↗",recent.source));
  if(recent.period.includes("monthly"))official.append(element("small",null,"월별 잠정 매출은 분기 보고 실적과 혼합 금지"));
 }else if(p?.verified&&p.url){
  official.append(element("p",null,p.period+" · "+p.release+" (기존 공식 확인 기간)"));
  official.append(element("p","fresh-teaser","최신 상세 계량카드는 추가 검증 전. 기존 숫자와 발표 예정치 혼동 금지."));
  official.append(link("기존 공식 자료 ↗",p.url));
 }else if(t==="OPENAI"||t==="XAI"){
  official.append(element("p",null,"독립 연결 GAAP 분기 실적 N/D"));
  official.append(element("small",null,"비공개 수치를 기사에서 역산해 GAAP 실적으로 넣지 않음"));
 }else if(t==="INFN"){
  official.append(element("p",null,"Nokia에 인수되어 상장폐지"));
  official.append(element("small",null,"현재 독립 분기 EPS·시가총액 계산 금지"));
 }else{
  official.append(element("p",null,"최신 연결 실적 독립 검증 대기"));
  official.append(element("small",null,"지난 자료의 회계기준일을 유지하며 숫자는 임의 보충하지 않음"));
 }
 const headlines=element("div","fresh-one");
 headlines.append(element("strong",null,"최신 기사 · N! 알림"));
 if(last){
  const n=current.filter(x=>Date.parse(x.published_at)>=Date.now()-7*86400000).length;
  headlines.append(element("p",null,"최근 7일 "+n+"건 · 뉴스 데이터 "+news.generated_at.slice(0,10)));
  headlines.append(element("p","fresh-teaser",(last.title||"").slice(0,115)));
  if(last.url&&/^https:\/\//.test(last.url))headlines.append(link("가장 최근 기사 ↗",last.url));
 }else{headlines.append(element("p",null,"수집된 뉴스 없음 · 보도 부재 단정 금지"));}
 blocks.append(official,headlines);section.append(blocks);
 for(const act of special[t]||[]){
  const event=element("div","fresh-event");
  event.append(element("strong",null,act.type+" · "+act.date+" · "+act.title));
  event.append(element("p",null,act.detail));
  event.append(link("공식 자료·기사 ↗",act.url));
  section.append(event);
 }
 section.append(element("p","fresh-foot","상단 공식 최신카드가 있으면 하단 Common FA의 기존 스냅샷보다 우선. 계약상 약정·가이던스·M&A 계약·매출 인식액·자금이체는 서로 다른 항목."));
 const anchor=panel.querySelector(".business-overview")||panel.querySelector("h2");
 if(anchor)anchor.after(section);else panel.prepend(section);
 if(recent){
  const old=panel.querySelector(".common-block");
  if(old&&!old.querySelector(".fresh-oldnote")){
   const msg=element("p","fresh-oldnote","주의: 이 Common FA는 기존 시점 스냅샷일 수 있습니다. 상단 최신 IR 수치 및 공식 최신 실적 카드를 먼저 확인하세요.");
   const h=old.querySelector("h3");if(h)h.after(msg);else old.prepend(msg);
  }
 }
}
function render(root){if(!data||!news)return;(root||document).querySelectorAll(".company-panel").forEach(make);}
function style(){
 if(document.getElementById("fresh-68-css"))return;
 const st=element("style");st.id="fresh-68-css";st.textContent=[
 ".fresh-68{padding:13px 15px;margin:15px 0;background:#0c2232;border:1px solid #4c727d;border-radius:11px;color:#dff3ff}",
 ".fresh-68 h3{font-size:16px!important;margin:5px 0 10px!important;color:#eafaff}",
 ".fresh-eyebrow{font-size:10px;letter-spacing:1.05px;color:#80e7d0;font-weight:850}",
 ".fresh-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}",
 ".fresh-one{border:1px solid #365269;border-radius:8px;background:#112e40;padding:11px;min-width:0}",
 ".fresh-one>strong{font-size:11px;color:#f6e6ad}",
 ".fresh-one p{margin:6px 0;font-size:12px;line-height:1.5}",
 ".fresh-one .fresh-teaser{color:#e6f7ff;font-weight:600}",
 ".fresh-one small{font-size:11px;color:#a4bfd1}",
 ".fresh-68 a{display:inline-block;margin:5px 0;font-size:11px;color:#8fe9ef!important}",
 ".fresh-event{margin-top:9px;border-left:3px solid #f0bf77;background:#233343;padding:9px 12px;border-radius:6px}",
 ".fresh-event strong{display:block;font-size:12px;color:#fff2c8}",
 ".fresh-event p{font-size:11px;line-height:1.55;margin:6px 0;color:#deebf5}",
 ".fresh-foot{font-size:10px;line-height:1.65;color:#9ebdcf;margin:12px 0 0}",
 ".fresh-oldnote{font-size:11px;line-height:1.6;color:#f8d9a0;padding:8px 10px;background:#322c22;border-left:3px solid #e8b55b;border-radius:4px}",
 "@media(max-width:600px){.fresh-68{padding:11px}.fresh-grid{grid-template-columns:1fr}}"
 ].join("\n");document.head.append(st);
}
async function load(){
 if(pending)return pending;
 pending=(async function(){
   const r=await Promise.all([
    fetch("./latest-financials-20261209.json?v=20261218fix",{cache:"no-store"}),
    fetch("./news.json?v="+Math.floor(Date.now()/1800000),{cache:"no-store"})]);
   if(!r.every(x=>x.ok))throw Error("audit fetch HTTP error");
   data=await r[0].json();news=await r[1].json();
   render(document);
 })().catch(e=>{console.warn("audit unavailable",e)});
 return pending;
}
window.initIndustryFreshnessAudit=function(root){style();if(data&&news)render(root||document);else load();};
function boot(){style();load();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
