/* V7.1: prevent cross-metric valuation multiples from leaking into financial ratio, EPS and cash-flow rows. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {JSDOM}=require("jsdom");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const json=JSON.parse(fs.readFileSync(path.join(root,"common-fa-audited-20261209.json"),"utf8"));
const latest=JSON.parse(fs.readFileSync(path.join(root,"latest-financials-20261209.json"),"utf8"));
const {window}=new JSDOM(html,{url:"https://seonghwikyeong.github.io/industry-map/"});
const panels=[...window.document.querySelectorAll(".company-panel")];
assert.equal(panels.length,47,"47 industry companies");
assert.equal(Object.keys(json.companies).length,47,"47-company typed financial audit");
const expected=["Revenue","YoY growth","Gross margin","Operating margin","Net margin","EPS","CFO","Capex","FCF","Market cap","P/E","Forward P/E","P/B","EV/EBITDA"];
const keys=["revenue","yoyGrowth","grossMargin","operatingMargin","netMargin","eps","operatingCashFlow","capex","freeCashFlow","marketCap","pe","forwardPE","pb","evEbitda"];
const ratios=new Set(["pe","forwardPE","pb","evEbitda"]);
const currency=/^(?:−)?(?:\$|€|NT\$|₩)/;
const count={checked:0,nd:0,verified:0,derived:0,historical:0};
const get=(k)=>panels.find(p=>p.querySelector("h2 span")?.textContent?.trim()===k);
for(const panel of panels){
 const tk=panel.querySelector("h2 span")?.textContent.trim();
 assert.ok(tk,"ticker");
 const common=panel.querySelector(".common-block");
 assert.ok(common,"missing common metrics "+tk);
 const rows=[...common.querySelectorAll(".common-grid > .metric-row")];
 assert.equal(rows.length,14,tk+" exactly 14 common financial metrics");
 const d=json.companies[tk];
 assert.ok(d&&d.metrics,tk+" audited data");
 for(let i=0;i<expected.length;i++){
  const label=rows[i].querySelector(".mr-left > div > span")?.textContent.trim();
  const value=rows[i].querySelector(":scope > b")?.textContent.trim();
  const key=keys[i],m=d.metrics[key];
  assert.equal(label,expected[i],tk+" field order");
  assert.equal(value,m?.value||"N/D",tk+" "+key+" same as verified audit");
  if(value==="N/D"){count.nd++;continue}
  count.checked++;
  if(["yoyGrowth","grossMargin","operatingMargin","netMargin"].includes(key))
   assert.ok(/^[-+−]?\d[\d,]*(?:\.\d+)?%$/.test(value),tk+" "+key+" must be percentage; got "+value);
  if(key==="eps")assert.ok(currency.test(value)&&/\/share$/.test(value),tk+" EPS must have per-share currency "+value);
  if(["revenue","operatingCashFlow","capex","freeCashFlow","marketCap"].includes(key))
   assert.ok(currency.test(value)&&/[MBT]$/.test(value),tk+" currency must have amount unit "+value);
  if(ratios.has(key))assert.ok(/x$/.test(value),tk+" ratio must be multiple");
  if(m.status==="Historical"){count.historical++;assert.ok(rows[i].textContent.includes("2026-10-06"),"valuation snapshot clearly historic: "+tk+" "+key);}
  if(m.status==="Derived")count.derived++;
  if(m.status==="Reported"){
   count.verified++;
   assert.ok(rows[i].querySelector('a[href^="https://"]'),tk+" "+key+" needs source");
  }
  if(key==="operatingMargin"||key==="eps"||key==="operatingCashFlow"||key==="capex"){
   assert.ok(!/x$/.test(value),tk+" "+key+" incorrectly reused a P/E multiple");
  }
 }
}
const avgo=json.companies.AVGO.metrics;
assert.equal(avgo.revenue.value,"$29.591B");
assert.equal(avgo.operatingMargin.value,"53.9%");
assert.equal(avgo.eps.value,"$2.68/share");
assert.equal(avgo.operatingCashFlow.value,"$14.197B");
assert.equal(avgo.capex.value,"$532M");
assert.equal(avgo.freeCashFlow.value,"$13.665B");
assert.equal(avgo.revenue.period,"FY26 Q3");
assert.equal(json.companies.MU.metrics.revenue.period,"FY26 Q4");
assert.equal(json.companies.INTC.metrics.eps.value,"$0.60/share");
assert.equal(json.companies.GOOGL.metrics.yoyGrowth.unit,"%");
assert.ok(latest.companies.AVGO.series.capex.points[0].value===532);
assert.ok(!panels.some(p=>[...p.querySelectorAll(".common-block .metric-row")].some(row=>{
 const label=row.querySelector(".mr-left > div > span")?.textContent.trim(),value=row.querySelector("b")?.textContent.trim();
 return ["Operating margin","EPS","CFO","Capex"].includes(label)&&value?.endsWith("x");
})),"zero copied P/E multiples into nonmultiple rows");
console.log("PASS typed and source-linked Common FA for 47 companies, "+count.checked+" formatted actual/snapshot cells, "+count.nd+" N/D, "+count.verified+" reported, "+count.derived+" derived, "+count.historical+" historical market ratios");
window.close();
