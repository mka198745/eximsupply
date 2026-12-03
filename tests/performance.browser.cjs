/* Optional browser integration check.
 * Uses playwright-core and @sparticuz/chromium from BROWSER_TOOLS_DIR, or the
 * local installation. Does not send requests to external services.
 * BROWSER_TOOLS_DIR=/path/to/tools node tests/performance.browser.cjs
 */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const fs = require('node:fs');
const tools = process.env.BROWSER_TOOLS_DIR
  ? createRequire(path.join(process.env.BROWSER_TOOLS_DIR, 'package.json')) : require;
const { chromium: playwright } = tools('playwright-core');
const chromiumPackage = tools('@sparticuz/chromium');
const chromium = chromiumPackage.default || chromiumPackage;
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';

(async () => {
  const browser = await playwright.launch({
    args: chromium.args.filter(arg => arg !== '--disable-web-security' && arg !== '--disable-site-isolation-trials'),
    executablePath: process.env.BROWSER_EXECUTABLE || await chromium.executablePath(), headless: true
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1500, height: 1100 } });
    await page.route('https://**', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const login=await page.request.post(`${base}/api/storage/login`,{headers:{'X-WXM-Request':'1'},data:{username:process.env.TEST_ADMIN_USERNAME,password:fs.readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE,'utf8')}});
    assert.equal(login.status(),200);
    const initial=await (await page.request.get(`${base}/api/storage/bootstrap`)).json();
    const row=initial.rows.find(r=>r.key==='wxm_performance_history_v1');
    await page.request.patch(`${base}/api/storage/state`,{headers:{'X-WXM-Request':'1'},data:{changes:[{key:row.key,value:'[]',revision:row.revision}]}});
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Browser storage disabled');}}));
    await page.goto(`${base}/wxm`);
    await page.getByText('Performans & Core Web Vitals', { exact: true }).click();
    await page.getByText('Henüz ölçüm yapılmadı.', { exact: true }).waitFor();
    await page.getByLabel('Ölçülecek sayfa').fill('https://external.example/');
    await page.getByRole('button', { name: 'Ölçümü Başlat', exact: true }).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await page.locator('iframe').count(), 0);
    await page.getByLabel('Ölçülecek sayfa').fill('/');
    await page.getByRole('button', { name: 'Ölçümü Başlat', exact: true }).click();
    await page.waitForFunction(() => document.body.textContent.includes('Gözlenen viewport:'));
    await page.waitForTimeout(3500);
    const frame = page.frameLocator('iframe[title="Performans test sayfası"]');
    await frame.locator('h1').click();
    const submitted = await frame.locator('form').first().evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    assert.equal(submitted, false, 'test forms must be blocked before React submit handlers run');
    await page.waitForTimeout(2000);
    const desktopSave=page.waitForResponse(r=>r.url().endsWith('/api/storage/state')&&r.request().method()==='PATCH'&&r.request().postData()?.includes('wxm_performance_history_v1'));
    await page.getByRole('button', { name: 'Bitir', exact: true }).click();
    assert.equal((await desktopSave).status(),200);
    const desktop = await page.evaluate(async () => JSON.parse((await (await fetch('/api/storage/bootstrap')).json()).rows.find(r=>r.key==='wxm_performance_history_v1')?.value || '[]')[0]);
    assert.equal(desktop.sample.viewport.width, 1440);
    assert.ok(desktop.sample.metrics.FCP > 0);
    assert.ok(desktop.sample.metrics.TTFB >= 0);
    assert.ok(desktop.sample.metrics.INP > 0, 'real frame interaction must produce INP');
    const script = desktop.sample.resources.find(r => r.kind === 'script' && r.encoded > 100_000);
    assert.ok(script, 'actual JS resource bytes must be present');
    if (fs.existsSync(path.join('dist', script.name))) assert.equal(script.encoded, fs.statSync(path.join('dist', script.name)).size);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'JSON İndir' }).click();
    assert.ok((await download).suggestedFilename().endsWith('.json'));
    await page.getByLabel('Test görünümü').selectOption('mobile');
    const mobileSave=page.waitForResponse(r=>r.url().endsWith('/api/storage/state')&&r.request().method()==='PATCH'&&r.request().postData()?.includes('wxm_performance_history_v1'),{timeout:35000});
    await page.getByRole('button', { name: 'Ölçümü Başlat', exact: true }).click();
    // This run deliberately has no frame interaction and ends automatically.
    assert.equal((await mobileSave).status(),200);
    const mobile = await page.evaluate(async () => JSON.parse((await (await fetch('/api/storage/bootstrap')).json()).rows.find(r=>r.key==='wxm_performance_history_v1')?.value || '[]')[0]);
    assert.equal(mobile.sample.viewport.width, 390);
    assert.equal(mobile.sample.metrics.INP, undefined, 'no interaction must not fabricate INP');
    await page.getByText('Panel Kontrolü', { exact: true }).click();
    assert.equal(await page.locator('iframe[title="Performans test sayfası"]').count(), 0);
    await page.getByText('Performans & Core Web Vitals', { exact: true }).click();
    assert.equal(await page.locator('table tbody tr').count(), 2, 'recorded history survives panel navigation');
    const cleared=page.waitForResponse(r=>r.url().endsWith('/api/storage/state')&&r.request().method()==='PATCH'&&r.request().postData()?.includes('wxm_performance_history_v1'));
    await page.getByRole('button', { name: 'Geçmişi Temizle' }).click();
    assert.equal((await cleared).status(),200);
    assert.deepEqual(errors, []);
    console.log('Browser integration passed: desktop/mobile, real timing/bytes/INP, missing INP, form guard, automatic stop, export, history and cleanup.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
