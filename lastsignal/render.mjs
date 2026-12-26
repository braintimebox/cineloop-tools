import {chromium} from 'playwright';
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import {performance} from 'node:perf_hooks';
const type={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.gltf':'model/gltf+json','.png':'image/png','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{const filename=path.join(process.cwd(),decodeURIComponent(req.url.split('?')[0]));if(!filename.startsWith(process.cwd())){res.writeHead(403);res.end();return}fs.readFile(filename,(err,b)=>{if(err){res.writeHead(404);res.end();return}res.setHeader('content-type',type[path.extname(filename)]||'application/octet-stream');res.end(b)})}).listen(8173,'127.0.0.1');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const preview=process.argv[2]==='preview';const width=preview?960:1920,height=preview?540:1080;const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
page.on('pageerror',e=>console.error('PAGE ERROR',e));page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
await page.goto('http://127.0.0.1:8173/index.html');await page.waitForFunction(()=>window.ready,{},{timeout:120000});
fs.mkdirSync('frames',{recursive:true});const list=preview?[12,26,45,82,108,140,158,164,203,224,234,240,252,272,310,350]:Array.from({length:Number(process.argv[4]||360)-Number(process.argv[3]||0)},(_,i)=>i+Number(process.argv[3]||0));
const start=performance.now();
for(const f of list){await page.evaluate(f=>window.renderFrame(f),f);await page.screenshot({path:'frames/frame_'+String(f).padStart(4,'0')+'.png',timeout:120000});if(f%30===0)console.log('FRAME',f)}
const seconds=(performance.now()-start)/1000;console.log('RENDER_SECONDS',seconds);fs.writeFileSync('timing.json',JSON.stringify({seconds,frames:list.length,width,height,first:list[0],last:list.at(-1)}));
await browser.close();server.close();
