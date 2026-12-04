import { chromium } from '/tmp/portfolio-browser/node_modules/playwright-core/index.mjs'
import { pathToFileURL } from 'node:url'
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
try {
 const page=await browser.newPage({viewport:{width:794,height:1123},deviceScaleFactor:1})
 await page.goto(pathToFileURL(`${process.cwd()}/cv/cv.html`).href)
 await page.evaluate(()=>document.fonts.ready)
 await page.emulateMedia({media:'print'})
 console.log(await page.evaluate(()=>({height:document.querySelector('.sheet').getBoundingClientRect().height,contentBottom:document.querySelector('.availability').getBoundingClientRect().bottom,footerTop:document.querySelector('footer').getBoundingClientRect().top,fonts:document.fonts.check('10px "IBM Plex Mono"')})))
 await page.pdf({path:'cv/Talal-Halawi-CV-2027.pdf',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
 await page.screenshot({path:'cv/preview.png',fullPage:true})
} finally {await browser.close()}
