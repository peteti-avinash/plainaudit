import {pathToFileURL,fileURLToPath} from "node:url"; import {writeFileSync,mkdtempSync} from "node:fs"; import {tmpdir} from "node:os"; import {join} from "node:path"; import {openBrowser,scan} from "../lib/scan.js"; import {report,esc} from "../lib/report.js";
let bad=0;const ok=(c,m)=>{console.log(c?"ok  ":"BAD ",m);c||bad++},f=x=>new URL(x,import.meta.url).href,b=await openBrowser(),d=mkdtempSync(join(tmpdir(),"pa-"));
const x=await scan(b,f("bad.html")),ids=x.fail.map(r=>r.id);
for(const id of["image-alt","color-contrast","label","select-name","button-name","link-name","html-has-lang","meta-viewport"])ok(ids.includes(id),"finds "+id);
ok(x.look.length>0,"passes doubtful cases to a person");ok(x.fail.every(r=>r.wcag.length),"every problem names a WCAG rule");
const g=await scan(b,f("good.html"));ok(g.fail.length===0,"a clean page has no problems");ok(/does not mean/.test(report([g])),"a clean page still shows the limits");
for(const[k,p]of[["bad",x],["good",g]]){const o=join(d,k+".html");writeFileSync(o,report([p]));const r=await scan(b,pathToFileURL(o).href);ok(r.fail.length===0,`our own ${k} report passes our check ${r.fail.map(q=>q.id+" "+q.nodes[0].at)}`)}
const e=structuredClone(x);e.title='<script>alert(1)</script>';ok(!report([e]).includes("<script>"),"page text cannot run in the report");
const q=await b.newPage();for(const w of[1280,360]){await q.setViewport({width:w,height:800});await q.goto(pathToFileURL(join(d,"bad.html")).href);ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`fits at ${w}`)}
let err="";try{await scan(b,"http://127.0.0.1:9/")}catch(z){err=z.message}ok(err,"a dead address gives an error");
await b.close();console.log(bad?bad+" PROBLEMS":"ALL PASSED");process.exit(bad?1:0);
