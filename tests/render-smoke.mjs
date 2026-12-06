import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('_site'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.frag':'text/plain'};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!path.startsWith(root+sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',types[extname(path)]??'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|glsl|compile|program/i.test(m.text()))errors.push(m.text());});
 // Use the exact installed Phaser version, not a CDN dependency in CI.
 await page.route('https://cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.min.js',route=>route.fulfill({path:'node_modules/phaser/dist/phaser.min.js',contentType:'text/javascript'}));
 await page.goto('http://127.0.0.1:'+server.address().port+'/?renderDebug=1');
 await page.locator('#start:enabled').waitFor({timeout:45000});
 await page.locator('#start').click();
 await page.waitForFunction(()=>document.querySelector('#render-debug')?.textContent.includes('GPU cinematic'),{},{timeout:30000});
 await page.waitForTimeout(1200);
 await mkdir('render-smoke',{recursive:true});
 await page.screenshot({path:'render-smoke/living.png'});
 await page.locator('#next').click();
 await page.waitForTimeout(600);
 await page.locator('#move').click();
 await page.waitForTimeout(1300);
 await page.screenshot({path:'render-smoke/bathroom.png'});
 assert.equal(await page.locator('#room-name').textContent(),(await page.locator('html').getAttribute('lang'))==='fr'?'Salle de bain':'Bathroom');
 assert.deepEqual(errors,[]);
 console.log('WebGL smoke passed: both rooms, channel transition, active GPU filter.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
