#!/usr/bin/env node
import {writeFileSync,existsSync} from "node:fs"; import {pathToFileURL} from "node:url"; import {resolve} from "node:path"; import {openBrowser,scan} from "./lib/scan.js"; import {report,group} from "./lib/report.js";
const a=process.argv.slice(2),i=a.indexOf("-o"),out=i>=0?a.splice(i,2)[1]:"accessibility-report.html",json=a.includes("--json"),t=a.find(x=>!x.startsWith("-"));
if(!t||!out||a.includes("--help")){console.log("Usage: plainaudit <web address or .html file> [-o report.html] [--json]");process.exit(t?0:2)}
const url=existsSync(t)?pathToFileURL(resolve(t)).href:/^(https?|file):/.test(t)?t:"https://"+t;let b;
try{b=await openBrowser();const p=await scan(b,url);writeFileSync(out,report([p]));if(json)writeFileSync(out.replace(/\.html?$/,"")+".json",JSON.stringify(p,null,1));
  const f=group([p],"fail");console.log(f.length?`${f.length} kinds of problem to fix, ${p.look.length} for a person to look at.`:`No problems found by the automatic checks, ${p.look.length} for a person to look at.`);console.log("Report: "+resolve(out))}
catch(e){console.error("It did not work: "+e.message);process.exitCode=1}finally{await b?.close()}
