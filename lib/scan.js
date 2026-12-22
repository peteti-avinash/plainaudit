import {createRequire} from "node:module"; import {readFileSync,existsSync} from "node:fs"; import puppeteer from "puppeteer-core";
const req=createRequire(import.meta.url), AXE=readFileSync(req.resolve("axe-core/axe.min.js"),"utf8");
const LAW=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"];
const WHERE=["/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium","/usr/bin/chromium-browser","/usr/bin/microsoft-edge","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome","/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge","C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"];
export function findChrome(){const p=process.env.CHROME_PATH||WHERE.find(existsSync);if(!p||!existsSync(p))throw new Error("Chrome or Edge was not found. Install one, or set CHROME_PATH to its program file.");return p}
export const openBrowser=()=>puppeteer.launch({executablePath:findChrome(),headless:true,args:process.env.CI?["--no-sandbox"]:[]});
const trim=(s,n=300)=>s.length>n?s.slice(0,n)+"…":s;
const pick=(r)=>({id:r.id,impact:r.impact||"minor",help:r.help,description:r.description,url:r.helpUrl,
  wcag:r.tags.filter(t=>/^wcag\d{3,}$/.test(t)).map(t=>t.slice(4).replace(/^(\d)(\d)(\d+)$/,"$1.$2.$3")),
  en:r.tags.filter(t=>/^EN-9\./.test(t)).map(t=>t.slice(3)),law:r.tags.some(t=>LAW.includes(t)),
  nodes:r.nodes.map(n=>({at:n.target.flat().join(" "),html:trim(n.html),why:(n.failureSummary||"").split("\n").slice(1).map(s=>s.trim()).filter(Boolean).slice(0,3)}))});
export async function scan(browser,url,{wait=1000,timeout=45000}={}){
  const page=await browser.newPage();
  try{
    await page.setViewport({width:1280,height:900}); await page.setBypassCSP(true);
    const res=await page.goto(url,{waitUntil:"load",timeout});
    if(res&&res.status()>=400)throw new Error(`The page answered with error ${res.status()}.`);
    await page.evaluate(async()=>{for(let y=0;y<Math.min(document.body.scrollHeight,20000);y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});
    await new Promise(r=>setTimeout(r,wait));
    await page.evaluate(AXE);
    const r=await page.evaluate(t=>axe.run(document,{runOnly:{type:"tag",values:t},resultTypes:["violations","incomplete"]}),[...LAW,"best-practice"]);
    const v=r.violations.map(pick);
    return {url:page.url(),title:await page.title(),date:new Date().toISOString(),engine:`axe-core ${r.testEngine.version}`,passed:r.passes.length,fail:v.filter(x=>x.law),habit:v.filter(x=>!x.law),look:r.incomplete.map(pick).filter(x=>x.law)};
  }finally{await page.close()}
}
