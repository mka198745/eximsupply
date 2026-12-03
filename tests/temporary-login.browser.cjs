// Run only against a preview where temporary access has explicitly been enabled.
const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const path=require('node:path');
const tools=process.env.BROWSER_TOOLS_DIR?createRequire(path.join(process.env.BROWSER_TOOLS_DIR,'package.json')):require;
const {chromium:playwright}=tools('playwright-core');
const pkg=tools('@sparticuz/chromium');const chromium=pkg.default||pkg;
const base=process.env.TEST_BASE_URL||'http://localhost:3000';
(async()=>{
 const browser=await playwright.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  await page.addInitScript(()=>{for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw Error('Browser persistence disabled');}});});
  const config=await(await page.request.get(`${base}/api/storage/temporary-access`)).json();assert.equal(config.enabled,true);assert.equal(config.password,undefined);
  assert.equal((await page.request.post(`${base}/api/storage/temporary-login`)).status(),403,'write guard required');
  await page.goto(`${base}/wxm`);
  await page.getByRole('button',{name:'Geçici Hesapla Otomatik Giriş'}).click();
  await page.getByText('Performans & Core Web Vitals',{exact:true}).waitFor();
  const state=await(await page.request.get(`${base}/api/storage/bootstrap`)).json();
  assert.equal(state.user.username,config.username);
  assert.ok((await page.context().cookies()).find(c=>c.name==='wxm_session'&&c.httpOnly));
  await page.reload();await page.getByText('Performans & Core Web Vitals',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Temporary quick login passed: opt-in metadata, CSRF guard, real SQLite session, storage disabled, reload.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
