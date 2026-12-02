import {chromium,webkit} from '/tmp/portfolio-browser/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
const results=[]
for(const engine of ['chrome','webkit']) {
 let browser
 try {browser=await (engine==='chrome'?chromium:webkit).launch({executablePath:engine==='chrome'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'/tmp/portfolio-browser/browsers/webkit-2388/Playwright.app/Contents/MacOS/Playwright'})}catch(e){results.push({engine,error:e.message.slice(0,500)});continue}
 for(const width of [1440,1024,390]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message))
  for(const route of ['/project/synthbody-exe','/project/buddha-animation','/lab','/project/hidden-infrastructure']){
   await page.goto('http://127.0.0.1:5173'+route);await page.waitForTimeout(500)
   const sel=route.includes('hidden')?'.hi-layer-journey':'.pale-still-sequence';const root=page.locator(sel).first();await root.scrollIntoViewIfNeeded();await page.waitForTimeout(1200)
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,playing:[...document.querySelectorAll('video')].filter(v=>!v.paused).map(v=>({src:v.currentSrc.split('/').pop(),opacity:v.closest('figure')?.style.opacity,copy:v.closest('[data-copy]')?.dataset.copy})),sourced:[...document.querySelectorAll('video')].filter(v=>v.getAttribute('src')).length}))
   results.push({engine,width,route,...state,errors:[...errors]})
  }
  await page.close()
 }
 await browser.close()
}
fs.writeFileSync('performance-audit/verification.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2))
