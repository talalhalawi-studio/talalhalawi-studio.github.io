import {chromium} from '/tmp/portfolio-browser/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[];
for(const route of ['/','/project/the-pale','/project/hidden-infrastructure','/project/buddha-animation','/project/synthbody-exe','/lab']){
 const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();const cdp=await context.newCDPSession(page);
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:500000,uploadThroughput:125000});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await cdp.send('Performance.enable');
 let bytes=0,flight=0,maxFlight=0;const media=new Set(),pending=new Set();
 cdp.on('Network.requestWillBeSent',e=>{if(/\.(mp4|webm)(\?|$)/.test(e.request.url)){media.add(e.request.url.split('/media/')[1]);pending.add(e.requestId);maxFlight=Math.max(maxFlight,++flight)}});
 cdp.on('Network.dataReceived',e=>{if(pending.has(e.requestId))bytes+=e.encodedDataLength});
 for(const name of ['Network.loadingFinished','Network.loadingFailed'])cdp.on(name,e=>{if(pending.delete(e.requestId))flight--});
 await page.addInitScript(()=>{window.auditLong=[];new PerformanceObserver(l=>window.auditLong.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:true})});
 await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'domcontentloaded'});await page.waitForTimeout(5000);
 const snapshot=()=>page.evaluate(()=>{const vs=[...document.querySelectorAll('video')];return {videos:vs.length,sourced:vs.filter(v=>v.getAttribute('src')).length,playing:vs.filter(v=>!v.paused).length,hiddenPlaying:vs.filter(v=>!v.paused&&(v.closest('[aria-hidden="true"], [data-copy="true"]')||getComputedStyle(v.closest('figure')||v).opacity==='0')).length,heap:performance.memory?.usedJSHeapSize}});
 const initial={...await snapshot(),mediaRequests:media.size,bytes};
 const checkpoints=[];
 for(const selector of route.includes('synthbody')?['.synthbody-camera','.pale-still-sequence']:route.includes('the-pale')?['.pale-title-loop','.pale-sequences']:route.includes('buddha')?['.pale-title-loop','.vessel-transformation']:route==='/lab'?['.pale-still-sequence']:route.includes('hidden')?['.hi-layer-journey']:['.project-covers']){
 const el=page.locator(selector).first();if(!await el.count())continue;await el.scrollIntoViewIfNeeded();await page.waitForTimeout(2000);checkpoints.push({selector,...await snapshot()});}
 const metrics=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 results.push({route,initial,checkpoints,totalVideoBytes:bytes,mediaRequests:media.size,media:[...media],maxConcurrentVideoRequests:maxFlight,longTasks:await page.evaluate(()=>({count:auditLong.length,total:auditLong.reduce((a,b)=>a+b,0),max:Math.max(0,...auditLong)})),metrics:{TaskDuration:metrics.TaskDuration,ScriptDuration:metrics.ScriptDuration,LayoutDuration:metrics.LayoutDuration,JSHeapUsedSize:metrics.JSHeapUsedSize}});console.log(route,JSON.stringify(results.at(-1)));await context.close();
}
await browser.close();fs.writeFileSync(`performance-audit/${process.argv[2]||'before'}.json`,JSON.stringify(results,null,2));
