const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 const page=await browser.newPage({viewport:{width:1210,height:681},deviceScaleFactor:1});
 for(const mode of ['presentation','email']){
 await page.goto(`${process.env.PORTFOLIO_PRINT_ORIGIN || 'http://127.0.0.1:8766'}/portfolio-pdf/`+(mode==='email'?'portfolio-email.html':'portfolio.html'),{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 const checks=await page.evaluate(()=>({pages:document.querySelectorAll('.page').length,missing:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),overflow:[...document.querySelectorAll('.page')].flatMap((p,i)=>[...p.querySelectorAll('p,figure,header,.skills,.background-copy')].filter(e=>e.getBoundingClientRect().bottom>p.getBoundingClientRect().bottom-30).map(e=>({page:i+1,text:e.textContent.slice(0,50)})))}));
 console.log(mode,checks);if(checks.missing.length)throw Error('Missing images');
 await page.pdf({path:`portfolio-pdf/output/Talal-Halawi-Portfolio-2026-${mode}.pdf`,preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
 if(mode==='presentation'){
 const sheets=page.locator('.page');for(let i=0;i<await sheets.count();i++)await sheets.nth(i).screenshot({path:`portfolio-pdf/review/page-${String(i+1).padStart(2,'0')}.png`});
 }
 }
}finally{await browser.close()}
