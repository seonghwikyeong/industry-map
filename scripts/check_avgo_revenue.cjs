/* V7.2 regression: Broadcom FY26Q3 filing-backed revenue segmentation and repaired drilldown renderer. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{JSDOM}=require("jsdom");
async function main(){
 const dir=path.resolve(__dirname,"..");
 const content=file=>fs.readFileSync(path.join(dir,file),"utf8");
 const html=content("index.html"),detail=content("company.html");
 const segmentJs=content("segment-data.js"),productJs=content("product-taxonomy.js"),renderer=content("financial-drilldowns.js");
 const latest=JSON.parse(content("latest-financials-20261209.json"));
 const seg=JSON.parse(segmentJs.slice(segmentJs.indexOf("{"),segmentJs.lastIndexOf("}")+1));
 const p=seg.AVGO;
 assert.ok(p,"AVGO SEC segments");
 assert.equal(p.p,"FY26 Q3");
 assert.equal(p.r[0],29591);
 assert.equal(p.r[1][0][1]+p.r[1][1][1],29591);
 assert.equal(p.o[1].reduce((sum,x)=>sum+x[1],0),15955);
 assert.equal(p.subsegments.reduce((sum,x)=>sum+x[1],0),p.r[1][0][1]);
 assert.equal(p.aiBreakdown.xpuDerived+p.aiBreakdown.networkingDerived,16700);
 assert.equal(p.aiBreakdown.xpuSharePct,73);
 assert.equal(p.disaggregations[0].parts.reduce((sum,x)=>sum+x[1],0),29591);
 assert.equal(p.disaggregations[1].parts.reduce((sum,x)=>sum+x[1],0),29591);
 assert.equal(p.disaggregations[2].parts[0][1],3465);
 const rows=latest.companies.AVGO.series;
 assert.deepEqual(rows.aiSemiconductorRevenue.points.map(x=>x.value),[8400,10800,16700]);
 assert.equal(rows.productRevenue.points.at(-1).value,24279);
 assert.equal(rows.subscriptionsServicesRevenue.points.at(-1).value,5312);
 assert.equal(rows.xpuImpliedRevenue.points[0].kind,"derived");
 assert.equal(rows.aiNetworkingImpliedRevenue.points[0].kind,"derived");
 for(const key of ["semiconductorRevenue","softwareRevenue","aiSemiconductorRevenue","nonAiSemiconductorRevenue","xpuImpliedRevenue","aiNetworkingImpliedRevenue","productRevenue","subscriptionsServicesRevenue","americasRevenue","asiaPacificRevenue","emeaRevenue"]){
  assert.ok(rows[key]?.points?.length,key+" missing numeric historical chart");
 }
 assert.ok(html.includes("financial-drilldowns.js?v=72"));
 assert.ok(detail.includes("financial-drilldowns.js?v=72"));
 assert.ok(!renderer.includes("})();+fmt"),"former broken JavaScript fragment removed");
 const dom=new JSDOM(html,{url:"https://seonghwikyeong.github.io/industry-map/",runScripts:"outside-only",pretendToBeVisual:true});
 const w=dom.window;
 w.eval(segmentJs);
 w.eval(productJs);
 w.eval(renderer);
 w.document.dispatchEvent(new w.Event("DOMContentLoaded",{bubbles:true}));
 const panels=[...w.document.querySelectorAll(".company-panel")];
 assert.equal(panels.length,47,"all companies preserved");
 const get=t=>panels.find(p=>p.querySelector("h2 span")?.textContent.trim()===t);
 const avgo=get("AVGO"),msft=get("MSFT"),nvda=get("NVDA"),amd=get("AMD");
 assert.ok(avgo,"AVGO exists");
 const board=avgo.querySelector(".avgo-sales-board");
 assert.ok(board,"AVGO report board must be always visible, not hidden in accordion");
 assert.ok(board.textContent.includes("$29.591B"),"Consolidated total visibly displayed");
 for(const s of ["Semiconductor Solutions","Infrastructure Software","AI Semiconductors","Custom XPU","AI Networking","Non-AI Semiconductor","Products","Subscriptions & Services","Americas","Asia Pacific","Europe / Middle East / Africa","선불 소프트웨어 라이선스"]){
  assert.ok(board.textContent.includes(s),"Missing sales source category: "+s);
 }
 assert.ok(board.textContent.includes("Derived"),"Share-based XPU estimate labeled derived");
 assert.ok(board.textContent.includes("$20.839B")&&board.textContent.includes("$8.752B"),"exact SEC 10-Q business unit amounts shown");
 assert.ok(board.textContent.includes("$12.191B")&&board.textContent.includes("$4.509B"),"rounded management ratio dollar equivalent shown");
 assert.ok(board.textContent.includes("이중계산"),"axes explicitly non-additive");
 assert.ok(board.querySelector('[data-ts-key="aiSemiconductorRevenue"]'),"AI chart control");
 assert.ok(board.querySelector('[data-ts-key="xpuImpliedRevenue"]'),"XPU inferred chart control");
 assert.ok(board.querySelector('[data-ts-key="semiconductorRevenue"]'),"semis historical chart");
 assert.ok(board.querySelectorAll('a[href^="https://"]').length>=3,"10Q, IR, call links");
 const rev=avgo.querySelector(".common-block .metric-expand");
 assert.ok(rev,"AVGO common revenue row now creates breakdown");
 assert.ok(rev.querySelector(".drill-body").textContent.includes("Semiconductor Solutions"),"AVGO revenue drilldown populated");
 assert.ok(rev.querySelector(".drill-body").textContent.includes("Custom AI accelerator (XPU)"),"AVGO matched revenue segment product list");
 const op=avgo.querySelector(".common-block .metric-expand .drill-body");
 assert.ok(op);
 for(const [name,company] of [["MSFT",msft],["NVDA",nvda],["AMD",amd]]){
  assert.ok(company.querySelector(".metric-expand"),name+" revenue breakdown still works");
  assert.ok(company.querySelector(".drill-body").textContent.trim().length>30,name+" nonempty detail");
 }
 assert.ok(!avgo.textContent.includes("Q3 AI semi revenue")||!avgo.textContent.includes("Guidance"),"No stale AVGO Q3 guidance label");
 const clone=avgo.cloneNode(true);
 clone.querySelector(".avgo-sales-board")?.remove();
 const mount=w.document.createElement("div");mount.append(clone);w.document.body.append(mount);
 w.initFinanceDrilldowns(clone);
 assert.ok(clone.querySelector(".avgo-sales-board"),"company.html imported panel can initialize board");
 console.log("PASS AVGO V7.2: reported $29.591B segment sum; 3 revenue axes; AI $16.7B and 73%/27% shares clearly derived; 47 company drilldown renderer and click chart keys");
 w.close();
}
main().catch(err=>{console.error(err.stack||err);process.exitCode=1});