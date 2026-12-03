/* Optional integration test against an isolated SQLite test server.
 * BROWSER_TOOLS_DIR=/path TEST_BASE_URL=http://localhost:3001
 * TEST_ADMIN_USERNAME=... TEST_ADMIN_PASSWORD_FILE=/private/test-password node tests/sqlite.browser.cjs
 */
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {createRequire}=require('node:module');
const tools=createRequire(path.join(process.env.BROWSER_TOOLS_DIR,'package.json'));
const {chromium:playwright}=tools('playwright-core');const pkg=tools('@sparticuz/chromium');const chromium=pkg.default||pkg;
const base=process.env.TEST_BASE_URL||'http://localhost:3001';
(async()=>{
 const browser=await playwright.launch({args:chromium.args.filter(a=>a!=='--disable-web-security'&&a!=='--disable-site-isolation-trials'),executablePath:await chromium.executablePath(),headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1500,height:1100}});
  const login=await context.request.post(`${base}/api/storage/login`,{headers:{'X-WXM-Request':'1'},data:{username:process.env.TEST_ADMIN_USERNAME,password:fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8')}});
  assert.equal(login.status(),200);
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',route=>route.abort());
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('localStorage is disabled in this test');}});Object.defineProperty(window,'sessionStorage',{get(){throw new Error('sessionStorage is disabled in this test');}});});
  await page.goto(`${base}/wxm`);
  await page.getByText('Veritabanı Yönetimi',{exact:true}).click();
  await page.getByText('Gerçek bağlantı durumu',{exact:true}).waitFor();
  assert.ok((await page.locator('main').innerText()).includes('SQLite'));
  await page.getByText('Performans & Core Web Vitals',{exact:true}).click();
  await page.getByRole('button',{name:'Ölçümü Başlat',exact:true}).click();
  await page.waitForFunction(()=>document.body.textContent.includes('Gözlenen viewport:'));
  await page.waitForTimeout(2000);
  await page.getByRole('button',{name:'Bitir',exact:true}).click();
  await page.waitForTimeout(1000);
  const before=await (await context.request.get(`${base}/api/storage/bootstrap`)).json();
  const saved=JSON.parse(before.rows.find(r=>r.key==='wxm_performance_history_v1').value);
  assert.ok(saved.length>0,'audit history is stored on server');
  const second=await browser.newContext();
  await second.request.post(`${base}/api/storage/login`,{headers:{'X-WXM-Request':'1'},data:{username:process.env.TEST_ADMIN_USERNAME,password:fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8')}});
  const shared=await (await second.request.get(`${base}/api/storage/bootstrap`)).json();
  assert.equal(JSON.parse(shared.rows.find(r=>r.key==='wxm_performance_history_v1').value)[0].id,saved[0].id,'another browser sees SQLite state');
  await page.locator('button[title="Admin profilini görüntüle"]').click();
  await page.getByRole('dialog',{name:'Admin profili'}).waitFor();
  const profileText=await page.getByRole('dialog').innerText();assert.ok(profileText.includes(process.env.TEST_ADMIN_USERNAME));assert.ok(profileText.includes('admin'));
  await page.getByLabel('Mevcut Şifre').fill('wrong-password-123');
  await page.getByLabel('Yeni Şifre (en az 12 karakter)').fill('integration-changed-password-1');
  await page.getByLabel('Yeni Şifreyi Yeniden Gir').fill('integration-changed-password-1');
  page.on('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Şifreyi Güncelle'}).click();
  await page.getByRole('alert').waitFor();assert.match(await page.getByRole('alert').innerText(),/Mevcut parola hatalı/);
  await page.getByLabel('Mevcut Şifre').fill(fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8'));
  await page.getByLabel('Yeni Şifre (en az 12 karakter)').fill('integration-changed-password-1');
  await page.getByLabel('Yeni Şifreyi Yeniden Gir').fill('integration-changed-password-1');
  await page.getByRole('button',{name:'Şifreyi Güncelle'}).click();
  await page.getByText('Parolanız güncellendi.',{exact:false}).waitFor();
  await page.getByLabel('Mevcut Şifre').fill('integration-changed-password-1');
  await page.getByLabel('Yeni Şifre (en az 12 karakter)').fill(fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8'));
  await page.getByLabel('Yeni Şifreyi Yeniden Gir').fill(fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8'));
  await page.getByRole('button',{name:'Şifreyi Güncelle'}).click();
  await page.getByText('Parolanız güncellendi.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Paneli kapat'}).click();
  await page.reload();await page.getByText('Performans & Core Web Vitals',{exact:true}).click();
  assert.ok((await page.locator('table tbody tr').count())>=1,'history survives page reload without browser storage');
  const guest=await browser.newContext();const guestPage=await guest.newPage();
  await guestPage.route('https://**',route=>route.abort());
  await guestPage.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}}));
  await guestPage.goto(base);await guestPage.locator('h1').waitFor();
  assert.deepEqual(errors,[]);
  console.log('SQLite browser integration passed: browser storage disabled, admin session, live database health, measured history, independent browser persistence, reload and public rendering.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
