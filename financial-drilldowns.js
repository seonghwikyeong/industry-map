/* V7.2 clean financial drilldown renderer. Protects source period, nonadditive axes,
 * product-level N/D, and official vs derived numeric amounts. */
(function(){
"use strict";
const D=Object.assign({"MSFT":{"p":"FY27 Q1","url":"https://www.microsoft.com/en-us/Investor/earnings/FY-2027-Q1/press-release-webcast","r":[92279,[["Agents and Infra",76795],["Devices and Consumer",15484]]],"o":[45915,[["Agents and Infra",40558],["Devices and Consumer",5357]]],"note":"FY27 사업부 개편 기준. Azure는 Agents and Infra에 포함되므로 중복 합산하지 않습니다."},"AMZN":{"p":"2026 Q3","url":"https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Third-Quarter-Results/","r":[201944,[["North America",112852],["International",43108],["AWS",45984]]],"o":[28076,[["North America",8723],["International",1580],["AWS",17773]]],"note":"금액 단위 USD million. 연결 실적과 합계가 일치합니다."},"GOOGL":{"p":"2026 Q3","url":"https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm","r":[127577,[["Google Services",96302],["Google Cloud",30709],["Other Bets",372],["Hedging adjustment",194]]],"o":[40576,[["Google Services",39157],["Google Cloud",11121],["Other Bets",-2047],["Alphabet-level activities",-7655]]],"note":"Google Services에는 Search·YouTube·구독 포함. 연결 영업이익에 본사 활동 비용 반영."},"META":{"p":"2026 Q3","url":"https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/","r":[64601,[["Family of Apps",64158],["Reality Labs",443]]],"o":[12988,[["Family of Apps",17117],["Reality Labs",-4129]]],"note":"FoA에는 광고 매출 $63,061M 포함. Q3 법적 합의 비용 $9.89B가 영업비용에 반영됨."},"AMD":{"p":"2026 Q3","url":"https://newsroom.amd.com/news/amd-reports-third-quarter-2026-earnings/","r":[13377,[["Data Center",8546],["Client",2949],["Gaming",773],["Embedded",1109]]],"o":[2832,[["Data Center",2882],["Client and Gaming",573],["Embedded",453],["All other",-1076]]],"note":"Client+Gaming은 하나의 보고 부문. Embedded 매출 $1,109M은 공시 매출 총계에서 나머지 부문을 차감해 산출한 Derived 값입니다."},"INTC":{"p":"2026 Q3","url":"https://www.intc.com/news-events/press-releases/detail/1786/intel-reports-third-quarter-2026-financial-results","r":[16513,[["CCPG",8097],["DCAI",7318],["Intel Foundry",6697],["All Other",692],["Intersegment eliminations",-6291]],true],"o":[2522,[["CCPG",2285],["DCAI",3039],["Intel Foundry",-1853],["All Other",179],["Corporate unallocated",-1058],["Intersegment eliminations",-70]]],"note":"Intel Foundry는 내부거래를 포함합니다. 부문 매출을 연결매출로 나눈 비중은 이중계산이므로 표시하지 않습니다."}},window.AI_SEGMENTS_EXTRA||{});
const PRODUCT=window.AI_PRODUCT_TAXONOMY||{};
const fmt=n=>new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(n);
const fmtExact=n=>new Intl.NumberFormat("en-US",{maximumFractionDigits:3}).format(n);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function itemUnit(ds){
 const u=ds?.unit||"USD million";
 const pre=u.startsWith("KRW")?"₩":u.startsWith("TWD")?"NT$":u.startsWith("EUR")?"€":"$";
 const scale=u.includes("billion")?"B":"M";
 return {prefix:pre,suffix:scale};
}
function money(n,ds,compact){
 const unit=itemUnit(ds),sign=n<0?"−":"";
 if(compact&&unit.suffix==="M"){
  const x=Math.abs(n);
  return sign+unit.prefix+(x>=1000?fmtExact(x/1000)+"B":fmtExact(x)+"M");
 }
 return sign+unit.prefix+fmt(Math.abs(n))+unit.suffix;
}
function productTree(ticker,group){
 const entry=PRODUCT[ticker],match=entry?.groups?.find(g=>g[0]===group);
 if(!match)return "";
 return '<div class="product-tree"><div class="product-tree-title">제품별 매출 미공시(N/D) · 사업부 포함 제품</div>'+
 match[1].map(([name,description])=>
  '<div class="product-item"><div class="product-head"><b>'+esc(name)+'</b><span class="product-unknown">개별매출 N/D</span></div><p>'+esc(description)+'</p></div>'
 ).join("")+(entry.source?'<a class="drill-source" href="'+esc(entry.source)+'" target="_blank" rel="noopener noreferrer">포트폴리오·10-Q ↗</a>':'')+
 '</div>';
}
function productAll(ticker){
 const entry=PRODUCT[ticker];
 if(!entry)return "";
 return entry.groups.map(g=>'<div class="product-group"><h4>'+esc(g[0])+'</h4>'+productTree(ticker,g[0])+'</div>').join("")+
 '<p class="drill-note">공시 수치가 없는 개별 제품 매출은 N/D입니다.</p>';
}
function metricKeyFor(ticker,name,kind){
 if(ticker==="AVGO"){
  if(kind==="revenue"){
   const x={"Semiconductor Solutions":"semiconductorRevenue","Infrastructure Software":"softwareRevenue",
    "AI semiconductors · management rounded":"aiSemiconductorRevenue",
    "Non-AI semiconductors · difference (Derived)":"nonAiSemiconductorRevenue",
    "Products":"productRevenue","Subscriptions and services":"subscriptionsServicesRevenue",
    "Upfront software license revenue in Products":"upfrontSoftwareLicenseRevenue",
    "Americas":"americasRevenue","Asia Pacific":"asiaPacificRevenue","EMEA":"emeaRevenue"};
   return x[name]||"";
  }
  const o={"Semiconductor Solutions":"semiconductorOperatingIncome",
    "Infrastructure Software":"softwareOperatingIncome",
    "Corporate unallocated expenses":"corporateUnallocatedOperatingExpenses"};
  return o[name]||"";
 }
 return "";
}
function metricValue(name,value,ds,ticker,kind,tag){
 const key=metricKeyFor(ticker,name,kind);
 const attr=key?' data-ts-key="'+esc(key)+'"':"";
 return '<div class="drill-entry"><div class="drill-head"><span>'+esc(name)+'</span>'+
 '<strong'+attr+'>'+money(value,ds,true)+'</strong>'+ (tag?'<em>'+esc(tag)+'</em>':'')+'</div></div>';
}
function segmentBreak(ds,kind,ticker){
 if(!ds)return '<p class="drill-note">공시 기반 사업부 금액 확인 전 N/D</p>'+productAll(ticker);
 const data=ds[kind==="revenue"?"r":"o"];
 if(!data){
  const pct=kind==="revenue"&&ds.pct?'<div class="drill-period">'+esc(ds.pctLabel||"매출 구성")+'</div>'+
    ds.pct.map(([label,v])=>'<div class="drill-entry"><div class="drill-head"><span>'+esc(label)+'</span><strong>'+esc(v)+'%</strong></div></div>').join(""):"";
  return pct+productAll(ticker)+'<p class="drill-note">별도 사업부 금액 미공시(N/D)</p>';
 }
 const [total,parts,noShare]=data;
 const unit=itemUnit(ds);
 let out='<div class="drill-period">'+esc(ds.p)+' · '+esc(ds.unit||"USD million")+' · '+(kind==="revenue"?"공식 보고부문 매출":"보고부문 영업이익·조정")+'</div>';
 for(const [name,value] of parts){
  const pct=kind==="revenue"&&!noShare&&total>0&&value>=0?value/total*100:null;
  const key=metricKeyFor(ticker,name,kind);
  const attr=key?' data-ts-key="'+esc(key)+'"':"";
  const r=ds.r?.[1]?.find(x=>x[0]===name)?.[1];
  const margin=kind==="operating"&&Number.isFinite(r)&&r>0?'<div class="drill-math">사업부 영업이익률 '+(value/r*100).toFixed(1)+'% (Derived)</div>':"";
  out+='<div class="drill-entry"><div class="drill-head"><span>'+esc(name)+'</span><strong'+attr+'>'+money(value,ds,true)+'</strong>'+
   (pct!==null?'<em>'+pct.toFixed(1)+'%</em>':"")+'</div>'+
   (pct!==null?'<div class="drill-bar"><span style="width:'+Math.min(100,pct).toFixed(1)+'%"></span></div>':"")+
   margin+(kind==="revenue"?productTree(ticker,name):"")+'</div>';
 }
 const sum=parts.reduce((s,x)=>s+x[1],0);
 out+='<div class="drill-total"><span>보고부문 합계</span><strong>'+money(total,ds,true)+'</strong></div>';
 if(Math.abs(total-sum)>0.5)out+='<div class="drill-warning">연결조정/반올림 잔차 '+money(total-sum,ds,true)+'</div>';
 if(kind==="revenue"){
  if(ticker==="AVGO"){
   out+='<h4 class="drill-period">Semiconductor Solutions 하위 · 중복 합산 금지</h4>';
   for(const [name,n] of ds.subsegments||[])out+=metricValue(name,n,ds,ticker,"revenue",name.includes("Derived")?"Derived":"IR rounded");
   out+='<p class="drill-note">XPU와 네트워킹은 어닝콜의 비중 73%·27%에서 계산한 값이며 독립 공식 달러 매출은 아닙니다.</p>';
   const ai=ds.aiBreakdown;
   if(ai){
    out+=metricValue("Custom XPU · AI의 73% (Derived)",ai.xpuDerived,ds,ticker,"revenue","Derived");
    out+=metricValue("AI networking · AI의 27% (Derived)",ai.networkingDerived,ds,ticker,"revenue","Derived");
   }
  }
  if(ticker==="NVDA"&&ds.subsegments?.length){
   out+='<h4 class="drill-period">Data Center 하위 공시 수치</h4>';
   for(const [name,n] of ds.subsegments)out+=metricValue(name,n,ds,ticker,"revenue","포함");
  }
  if(ticker==="NVDA"&&ds.otherR?.[1]?.length){
   out+='<h4 class="drill-period">별도 분류 축 · 위 매출과 중복</h4>';
   for(const [name,n] of ds.otherR[1])out+=metricValue(name,n,ds,ticker,"revenue","별도 기준");
  }
  for(const axis of ds.disaggregations||[]){
   out+='<details class="drill-alt-axis"><summary>'+esc(axis.title)+' · 독립 분류축</summary>';
   for(const [name,n] of axis.parts)out+=metricValue(name,n,ds,ticker,"revenue","포함/별도 분류");
   out+='<p class="drill-note">'+esc(axis.note||"")+'</p></details>';
  }
 }
 out+='<p class="drill-note">'+esc(ds.note||"")+'</p>'+
 (ds.url?'<a class="drill-source" target="_blank" rel="noopener noreferrer" href="'+esc(ds.url)+'">SEC / 공식 IR 원문 ↗</a>':"");
 return out;
}
function kindOf(label){
 const s=String(label||"").trim().toLowerCase();
 if(/^(revenue|매출|연결 매출|매출\(usd\)|매출 \(usd\)|매출 \(gaap\))$/.test(s))return "revenue";
 if(/^(operating income|영업이익|gaap 영업이익|영업이익 \(gaap\))$/.test(s)||/segment operating|adjusted ebitda|사업부 영업이익/.test(s))return "operating";
 if(s.includes("operating margin")||s.includes("영업이익률"))return "opmargin";
 if(s.includes("gross margin")||s.includes("매출총이익률"))return "grossmargin";
 if(s.includes("net margin")||s.includes("순이익률"))return "netmargin";
 return null;
}
function marginBreak(ds,kind){
 if(!ds)return '<p class="drill-note">마진 하위 공시 N/D</p>';
 const explicit=kind==="grossmargin"?ds.gm:ds.om;
 if(Array.isArray(explicit)){
  return explicit.map(([name,value])=>'<div class="drill-entry"><div class="drill-head"><span>'+esc(name)+'</span><strong>'+esc(value)+'%</strong></div></div>').join("")+
   '<p class="drill-note">사업부에서 별도로 공시한 비율이며 반올림 포함.</p>';
 }
 if(kind==="opmargin"&&ds.o&&ds.r&& !/EBITDA/i.test(ds.oLabel||"")){
  return ds.o[1].map(([name,value])=>{
   const rev=ds.r[1].find(x=>x[0]===name)?.[1];
   return rev>0?'<div class="drill-entry"><div class="drill-head"><span>'+esc(name)+'</span><strong>'+(value/rev*100).toFixed(1)+'%</strong></div></div>':"";
  }).join("")+'<p class="drill-note">사업부별 영업이익÷사업부 매출 (Derived) · 회사 별도 발표 마진 아님.</p>';
 }
 return '<p class="drill-note">공시상 사업부별 마진 수치 N/D · 연결 마진을 임의 배분하지 않음.</p>';
}
function normalizePeriod(t){
 const s=String(t||"").toUpperCase();
 const m=s.match(/\b(FY)?\s*(?:20)?(2[4-9])\s*Q([1-4])\b/);
 return m?(m[1]?"FY":"CY")+m[2]+"Q"+m[3]:"";
}
function drill(ds,kind,period,ticker){
 if(!ds)return '<p class="drill-note">사업부별 공식 금액 N/D</p>'+(kind==="revenue"?productAll(ticker):"");
 const a=normalizePeriod(ds.p),b=normalizePeriod(period);
 const notice=a&&b&&a!==b?'<div class="drill-warning">클릭한 지표 '+esc(period)+'와 아래 부문 구성 '+esc(ds.p)+'의 분기가 다릅니다. 서로 합산·비교 금지.</div>':"";
 if(kind==="revenue"||kind==="operating")return notice+segmentBreak(ds,kind,ticker);
 if(kind==="grossmargin"||kind==="opmargin")return notice+marginBreak(ds,kind);
 return notice+'<p class="drill-note">순이익률을 부문별로 임의 배분하지 않습니다.</p>';
}
function source(label,url){
 if(!/^https:\/\//.test(url||""))return "";
 return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
}
function moneyLine(label,n,ds,key,note,tag){
 return '<div class="avgo-sales-row"><span>'+esc(label)+'</span><b'+(key?' data-ts-key="'+esc(key)+'"':"")+'>'+money(n,ds,true)+'</b>'+
  (tag?'<em>'+esc(tag)+'</em>':"")+(note?'<small>'+esc(note)+'</small>':"")+'</div>';
}
function avgoBoard(ds){
 const el=document.createElement("section");el.className="card avgo-sales-board";
 el.innerHTML='<div class="avgo-sales-head"><div><div class="avgo-sales-eyebrow">SEC 10-Q · EARNINGS CALL · FY26 Q3</div>'+
  '<h3>Broadcom 매출 분류 · 연결 '+money(ds.r[0],ds,true)+'</h3>'+
  '<p>2026-08-02 종료 분기 · 공식 사업부 숫자와 어닝콜 비중 환산치 구분</p></div></div>'+
  '<div class="avgo-sales-grid"><div class="avgo-sales-group"><h4>① 보고부문 매출 · 연결액 100%</h4>'+
  moneyLine("Semiconductor Solutions",20839,ds,"semiconductorRevenue","연결 매출의 "+(20839/29591*100).toFixed(1)+"%","Reported")+
  '<div class="avgo-sales-child">'+moneyLine("└ AI Semiconductors",16700,ds,"aiSemiconductorRevenue","Semiconductor 하위 · CEO 발표 반올림","Reported · Rounded")+
  '<div class="avgo-sales-child">'+moneyLine("└ Custom XPU (AI의 73%)",12191,ds,"xpuImpliedRevenue","어닝콜 비중 × $16.7B (독립 확정 매출 아님)","Derived")+
  moneyLine("└ AI Networking (AI의 27%)",4509,ds,"aiNetworkingImpliedRevenue","73%의 잔여 비중 × $16.7B","Derived")+'</div>'+
  moneyLine("└ Non-AI Semiconductor",4139,ds,"nonAiSemiconductorRevenue","$20.839B − $16.7B, 반올림 차이 있음","Derived")+
  '</div>'+
  moneyLine("Infrastructure Software",8752,ds,"softwareRevenue","연결 매출의 "+(8752/29591*100).toFixed(1)+"% · VMware VCF 중심","Reported")+
  '<div class="avgo-sales-tie">사업부 연결 합계 '+money(20839+8752,ds,true)+' = 연결 매출 '+money(ds.r[0],ds,true)+'</div></div>'+
  '<div class="avgo-sales-group"><h4>② 회계상 매출 유형 · 별도 분류축</h4>'+
  moneyLine("Products",24279,ds,"productRevenue","반도체+선불 소프트웨어 라이선스 포함","SEC 10-Q")+
  moneyLine("Subscriptions & Services",5312,ds,"subscriptionsServicesRevenue","별도 회계상 유형","SEC 10-Q")+
  '<div class="avgo-sales-child">'+moneyLine("└ Products 포함 선불 소프트웨어 라이선스",3465,ds,"upfrontSoftwareLicenseRevenue","Products 안에 포함 · 추가로 더하면 이중계산","Included")+'</div>'+
  '<div class="avgo-sales-tie">회계 수익유형 합계 '+money(24279+5312,ds,true)+' · 위 사업부 매출에 추가하지 않음</div>'+
  '<h4>③ 지역별 연결매출 · 별도 분류축</h4>'+
  moneyLine("Americas",5513,ds,"americasRevenue","","SEC")+
  moneyLine("Asia Pacific",20944,ds,"asiaPacificRevenue","","SEC")+
  moneyLine("Europe / Middle East / Africa",3134,ds,"emeaRevenue","","SEC")+
  '<div class="avgo-sales-tie">지역 합계 '+money(5513+20944+3134,ds,true)+' · 지역 축의 숫자는 사업부 매출에 더하지 않음</div></div></div>'+
  '<details class="avgo-sales-extra"><summary>④ 사업부 영업이익 · GAAP 조정</summary><div class="avgo-sales-grid">'+
  moneyLine("Semiconductor Solutions",12770,ds,"semiconductorOperatingIncome","12,770/20,839 = "+(12770/20839*100).toFixed(1)+"% (Derived)","Reported")+
  moneyLine("Infrastructure Software",7325,ds,"softwareOperatingIncome","7,325/8,752 = "+(7325/8752*100).toFixed(1)+"% (Derived)","Reported")+
  moneyLine("Corporate unallocated expenses",-4140,ds,"corporateUnallocatedOperatingExpenses","미배분 비용 차감","Reported")+
  '<div class="avgo-sales-tie">12,770 + 7,325 − 4,140 = 연결 GAAP 영업이익 '+money(15955,ds,true)+'</div></div></details>'+
  '<details class="avgo-sales-extra"><summary>대표 제품군 확인 · 개별 제품 매출 N/D</summary>'+
  productAll("AVGO")+'</details>'+
  '<p class="avgo-sales-warning"><b>중복 합산 주의:</b> ①의 AI 매출 $16.7B는 Semiconductor $20.839B에 포함. ② Products에는 반도체뿐 아니라 소프트웨어 선불 라이선스도 포함. ③은 지역 기준의 동일 매출. XPU/Networking 달러 금액은 어닝콜 비중을 적용한 계산치로서 별도 보고매출이 아닙니다.</p>'+
  '<div class="avgo-sales-links">'+source("SEC 10-Q 사업부·회계유형·지역별",ds.url)+
  source("공식 Q3 실적 발표",ds.earningsUrl)+source("CEO/CFO 어닝콜",ds.callUrl)+'</div>';
 return el;
}
function style(){
 if(document.getElementById("finance-breakdown-v72"))return;
 const node=document.createElement("style");node.id="finance-breakdown-v72";
 node.textContent=[
  ".avgo-sales-board{margin:13px 0!important;border:1px solid #3a758a!important;padding:14px!important;background:linear-gradient(110deg,#0c2937,#0b1c30)!important;color:#e0f6ff}",
  ".avgo-sales-head h3{font-size:17px;margin:6px 0!important;color:#f1feff}",
  ".avgo-sales-head p{font-size:11px;color:#accdd9;margin:3px 0 11px}",
  ".avgo-sales-eyebrow{font-size:10px;letter-spacing:.7px;color:#7cddca;font-weight:850}",
  ".avgo-sales-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}",
  ".avgo-sales-group{background:#0d2737;border:1px solid #315269;border-radius:9px;padding:12px;min-width:0}",
  ".avgo-sales-group h4{font-size:12px;color:#d9eef7;margin:2px 0 9px}",
  ".avgo-sales-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:7px;align-items:center;padding:7px 2px;border-bottom:1px solid #29485a;font-size:11px}",
  ".avgo-sales-row span{color:#d4eaf3}.avgo-sales-row b{font-size:12px;color:#a9f7e5;font-variant-numeric:tabular-nums}",
  ".avgo-sales-row em{font-style:normal;color:#a5b8d1;font-size:9px;border:1px solid #3c5e70;border-radius:5px;padding:1px 5px}",
  ".avgo-sales-row small{grid-column:1/-1;color:#96b1c7;font-size:10px;line-height:1.5}",
  ".avgo-sales-child{padding-left:13px;border-left:2px solid #28657a;margin:4px 0 4px 8px}",
  ".avgo-sales-tie{font-size:10px;line-height:1.7;color:#b3dfda;margin-top:10px}",
  ".avgo-sales-extra{margin-top:10px;border:1px solid #34576b;border-radius:8px;padding:10px}",
  ".avgo-sales-extra summary{font-size:12px;font-weight:750;cursor:pointer;color:#b7e4f9}",
  ".avgo-sales-extra .avgo-sales-grid{margin-top:8px}",
  ".avgo-sales-warning{font-size:10px;line-height:1.8;background:#172b3d;padding:9px 11px;border-left:3px solid #ecc482;color:#d9e4ef;margin:12px 0}",
  ".avgo-sales-links{display:flex;gap:8px 16px;flex-wrap:wrap}.avgo-sales-links a{font-size:10px!important;color:#91e7f2!important}",
  ".drill-alt-axis{margin:10px 0;background:#112a39;padding:8px;border-radius:7px}.drill-alt-axis summary{cursor:pointer;color:#aeddee;font-size:11px}",
  "@media(max-width:760px){.avgo-sales-grid{grid-template-columns:1fr}.avgo-sales-board{padding:9px!important}}"
 ].join("\\n");document.head.append(node);
}
function apply(root){
 style();let count=0;
 const scope=root||document;
 const panels=[...(scope.matches?.(".company-panel")?[scope]:[]),...scope.querySelectorAll(".company-panel")];
 for(const panel of panels){
  const ticker=panel.querySelector("h2 span")?.textContent?.trim().toUpperCase();
  if(!ticker)continue;
  const ds=D[ticker];
  if(ticker==="AVGO"&&ds&&!panel.querySelector(".avgo-sales-board")){
   const anchor=panel.querySelector(".business-overview")||panel.querySelector("h2");
   const board=avgoBoard(ds);if(anchor)anchor.after(board);else panel.prepend(board);count++;
  }
  for(const card of panel.querySelectorAll(".latest-earnings,.common-block")){
   for(const row of [...card.querySelectorAll(".metric-row")]){
    if(row.closest("details.metric-expand"))continue;
    const label=row.querySelector(".mr-left>div>span")?.textContent||"";
    const kind=kindOf(label);if(!kind)continue;
    const period=row.querySelector(".mr-left small")?.textContent||"";
    const details=document.createElement("details");details.className="metric-expand";
    const summary=document.createElement("summary");
    summary.setAttribute("aria-label",label+" 부문별 세부 내역 보기");
    row.before(details);details.append(summary);summary.append(row);
    const caret=document.createElement("span");caret.className="drill-caret";caret.textContent="부문별 상세 보기 ▾";
    summary.append(caret);
    const body=document.createElement("div");body.className="drill-body";body.innerHTML=drill(ds,kind,period,ticker);
    details.append(body);count++;
   }
  }
 }
 return count;
}
window.initFinanceDrilldowns=apply;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>apply(document));else apply(document);
})();