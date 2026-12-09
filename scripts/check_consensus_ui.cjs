/* V7.0 regression: consensus-first, side-by-side guidance, matched-period arithmetic. */
const fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
const {JSDOM}=require("jsdom");
async function main(){
 const root=path.resolve(__dirname,"..");
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const company=fs.readFileSync(path.join(root,"company.html"),"utf8");
 const g=JSON.parse(fs.readFileSync(path.join(root,"next-guidance-20261209.json"),"utf8"));
 const c=JSON.parse(fs.readFileSync(path.join(root,"next-consensus-20261209.json"),"utf8"));
 const base=fs.readFileSync(path.join(root,"next-guidance-ui.js"),"utf8");
 const overlay=fs.readFileSync(path.join(root,"consensus-comparison-ui.js"),"utf8");
 assert.equal(Object.keys(g.companies).length,47);
 assert.equal(Object.keys(c.companies).length,47);
 assert.ok(html.includes("consensus-comparison-ui.js?v=70"));
 assert.ok(company.includes("initConsensusComparison(original)"));
 const mapped=Object.values(c.companies).filter(x=>x.status==="consensus_verified");
 assert.ok(mapped.length>=26,"source-backed quarterly consensus coverage");
 assert.ok(mapped.every(x=>x.source_url?.startsWith("https://")&&x.asof),"sources with dates");
 const dom=new JSDOM(html,{url:"https://seonghwikyeong.github.io/industry-map/",runScripts:"outside-only",pretendToBeVisual:true});
 const w=dom.window;
 w.fetch=async url=>({ok:true,status:200,json:async()=>String(url).includes("next-consensus-20261209.json")?c:g});
 w.eval(base);
 w.eval(overlay);
 w.document.dispatchEvent(new w.Event("DOMContentLoaded",{bubbles:true}));
 await new Promise(r=>setTimeout(r,420));
 const panels=[...w.document.querySelectorAll(".company-panel")];
 assert.equal(panels.length,47);
 assert.equal(w.document.querySelectorAll(".c70-panel").length,47,"all company panels have side-by-side consensus");
 const cards=[...w.document.querySelectorAll('label.node[for^="company-"]')];
 assert.ok(cards.length>=47);
 assert.equal(cards.filter(card=>card.querySelector(".ng69-card.c70-card")).length,cards.length,"all map boxes emphasize consensus first");
 const get=t=>panels.find(p=>p.querySelector("h2 span")?.textContent.trim()===t).querySelector(".c70-panel");
 for(const k of ["NVDA","MSFT","AMZN","META","AVGO","MU","AMD","ORCL","TSM","HPE"]){
  const p=get(k);
  assert.ok(p);
  assert.ok(p.textContent.includes(c.companies[k].metrics.revenue.display),"consensus displayed "+k);
  assert.ok(p.textContent.includes("컨센서스 기준일 "+c.companies[k].asof),"source asof "+k);
  assert.ok(p.querySelector("a[href^='https://']"),"provenance "+k);
 }
 assert.ok(get("NVDA").textContent.includes("-0.61%"),"NVDA guidance 130 vs cons 130.8");
 assert.ok(get("AMZN").textContent.includes("-0.61%"),"AMZN guidance 243.5 vs cons 245.0");
 assert.ok(get("MSFT").textContent.includes("-0.16%"),"MSFT guidance 96.55 vs cons 96.7");
 assert.ok(get("TSM").textContent.includes("통화 불일치"),"TSMC currency comparison disabled");
 assert.ok(get("GOOGL").textContent.includes("N/D"),"consensus missing explicitly");
 assert.ok(get("CRWV").textContent.includes("N/D"),"no quarterly guidance when FY only");
 assert.ok(get("MU").textContent.includes("$38.19"),"EPS consensus with source");
 assert.ok(get("MU").textContent.includes("EPS 컨센서스는 기관별"),"EPS gap not invented");
 const srcPanel=panels[0].cloneNode(true);srcPanel.querySelector(".c70-panel")?.remove();
 const div=w.document.createElement("div");div.append(srcPanel);w.document.body.append(div);
 w.initConsensusComparison(div);
 assert.ok(srcPanel.querySelector(".c70-panel"),"company imported panel");
 console.log("PASS V7.0: "+mapped.length+" source-backed quarterly estimates, 47 panels, "+cards.length+" cards, revenue guidance midpoint gaps, EPS basis/currency safeguards");
 w.close();
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});