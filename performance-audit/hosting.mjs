import fs from 'node:fs'
const rows=[]
for(let i=0;i<3;i++){
 const start=performance.now();const response=await fetch('https://talalhalawistudio.com/media/buddha/stillness-hq.mp4',{headers:{Range:'bytes=0-1023'}});const headersMs=performance.now()-start;const bytes=(await response.arrayBuffer()).byteLength;
 rows.push({attempt:i+1,status:response.status,headersMs,bytes,headers:Object.fromEntries(['cache-control','etag','last-modified','accept-ranges','content-range','content-type','server','x-cache','x-timer'].map(k=>[k,response.headers.get(k)]))})
}
fs.writeFileSync('performance-audit/hosting.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2))
