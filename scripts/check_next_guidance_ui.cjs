/* V6.9 regression: next quarter guidance is forward-looking, separate from actuals. */
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const {JSDOM}=require("jsdom");
async function main(){
 const root=path.resolve(__dirname,"..");
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const page=fs.readFileSync(path.join(root,"company.html"),"utf8");
 const data=JSON.parse(fs.readFileSync(path.join(root,"next-guidance-20261209.json"),"utf8"));
 const src=fs.readFileSync(path.join(root,"next-guidance-ui.js"),"utf8");
 assert.equal(Object.keys(data.companies).length,47,"47 companies required");
 assert.ok(html.includes("next-guidance-ui.js?v=69"));
 assert.ok(page.includes("initNextQuarterGuidance(original)"));
 const quarter=Object.values(data.companies).filter(x=>x.status==="official_quarter");
 assert.ok(quarter.length>=25,"25 issuer quarterly outlooks required");
 assert.ok(Object.values(data.companies).every(x=>x.next_period&&Array.isArray(x.quarterly)&&Array.isArray(x.annual)),"guidance schema");
 const d=new JSDOM(html,{url:"https://seonghwikyeong.github.io/industry-map/",runScripts:"outside-only",pretendToBeVisual:true});
 const w=d.window;
 w.fetch=async u=>{
  assert.ok(String(u).includes("next-guidance-20261209.json"));
  return {ok:true,status:200,json:async()=>data};
 };
 w.eval(src);
 w.document.dispatchEvent(new w.Event("DOMContentLoaded",{bubbles:true}));
 await new Promise(r=>setTimeout(r,250));
 const panels=[...w.document.querySelectorAll(".company-panel")];
 assert.equal(panels.length,47,"company panel count");
 assert.equal(w.document.querySelectorAll(".ng69-panel").length,47,"all panels show next guidance block");
 const cards=[...w.document.querySelectorAll('label.node[for^="company-"]')];
 assert.ok(cards.length>=47);
 assert.equal(cards.filter(c=>c.querySelector(".ng69-card")).length,cards.length,"every map card has guidance preview");
 const get=k=>panels.find(p=>p.querySelector("h2 span")?.textContent.trim()===k)?.querySelector(".ng69-panel");
 for(const k of ["NVDA","AMD","MRVL","MSFT","AMZN","META","TSM","ASML","MU","ORCL","AVGO","LITE","CSCO","DELL","HPE"]){
  const node=get(k);assert.ok(node,k+" guidance block");
  assert.ok(node.textContent.includes(data.companies[k].next_period),k+" next period label");
  assert.ok(node.textContent.includes(data.companies[k].quarterly[0].value),k+" official forward revenue");
  assert.ok(node.querySelector("a[href^='https://']"),k+" source");
  assert.ok(node.textContent.includes("실적 아님"),k+" forward/actual distinction");
 }
 assert.ok(get("MSFT").textContent.includes("연결매출"),"Microsoft total-company revenue guidance displayed");
 assert.ok(get("CRWV").textContent.includes("연간 가이던스"),"annual guidance separate");
 assert.ok(get("GOOGL").textContent.includes("분기매출")||get("GOOGL").textContent.includes("분기 매출"),"no unsupported quarterly value");
 assert.ok(get("INFN").textContent.includes("해당 없음"),"delisted guidance exempt");
 for(const [k,v] of Object.entries(data.companies)){
  if(v.status==="not_verified"){
   const p=get(k);assert.ok(p&&p.textContent.includes("N/D"),k+" must state N/D");
  }
 }
 const clone=panels.find(p=>p.querySelector("h2 span")?.textContent.trim()==="NVDA").cloneNode(true);
 clone.querySelector(".ng69-panel")?.remove();
 const container=w.document.createElement("section");container.append(clone);w.document.body.append(container);
 w.initNextQuarterGuidance(container);
 assert.ok(clone.querySelector(".ng69-panel"),"company detail imported panel initializes");
 console.log("PASS next-quarter guidance "+quarter.length+" quarterly/"+
    Object.values(data.companies).filter(x=>x.status==="official_annual_only").length+" annual-only/"+
    cards.length+" industry cards, 47 panels; official sources and future labelling");
 w.close();
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});