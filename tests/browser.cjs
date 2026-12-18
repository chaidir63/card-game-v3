// Offline DOM and interaction checks only. This runner never captures images.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {chromium} = require('/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core');
const root=path.resolve(__dirname,'..');
(async()=>{
  const profile=path.join(root,'.verification','browser-profile');
  fs.mkdirSync(profile,{recursive:true});
  const policyPath='/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
  const policyHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(policyPath)).digest('hex');
  const browser=await chromium.launchPersistentContext(profile,{
    executablePath:'/opt/meta-chromium/chrome',headless:true,viewport:{width:1440,height:900},
    args:['--hatch-webgl-allowed-domains-file='+policyPath,'--hatch-webgl-allowed-domains-sha256='+policyHash,'--no-sandbox','--disable-background-networking','--disable-component-update','--no-first-run'],
  });
  try {
    await browser.route(/^https?:/,route=>route.abort());
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.join(root,'game/.verify.html')).href);
    await page.waitForSelector('#browser-verification',{state:'attached',timeout:20000});
    const results=JSON.parse(await page.locator('#browser-verification').textContent());
    for(const r of results)console.log((r.ok?'PASS ':'FAIL ')+r.name+(r.ok?'':' '+r.detail));
    assert.ok(results.every(r=>r.ok),'Browser probe failed');
    for(const screen of ['table','title','reward','win','loss']) {
      await page.goto(pathToFileURL(path.join(root,'game/index.html')).href+'?screen='+screen+'&seed=route-check');
      const status=await page.evaluate(()=>({screen:gameState.screen,modal:!!document.querySelector('.modal'),error:document.getElementById('app').textContent.includes('undefined')}));
      assert.equal(status.screen,screen);assert.equal(status.modal,false);assert.equal(status.error,false);
      console.log('PASS direct route '+screen);
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
