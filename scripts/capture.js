const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const out = path.join(process.cwd(), 'test-results', 'screenshots');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: '/home/collins/.local/bin/chromium' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const messages = [];
  page.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) messages.push(`${msg.type()}: ${msg.text()}`); });
  page.on('pageerror', (err) => messages.push(`pageerror: ${err.message}`));
  await page.goto('http://localhost:4173', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2400);
  const scrollData = await page.evaluate(() => {
    const shell = document.querySelector('.cinematic-shell');
    const shellHeight = shell ? shell.getBoundingClientRect().height : window.innerHeight * 8;
    return { maxScroll: document.documentElement.scrollHeight - window.innerHeight, cinematicScroll: Math.max(1, shellHeight - window.innerHeight) };
  });
  const positions = [0, 0.06, 0.16, 0.31, 0.38, 0.48, 0.61, 0.74, 0.88, 0.96, 1];
  for (const pos of positions) {
    const y = pos === 1 ? scrollData.maxScroll : Math.floor(scrollData.cinematicScroll * pos);
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(out, `desktop-${String(pos).replace('.', '-')}.jpg`), type: 'jpeg', quality: 82, fullPage: false });
  }
  const metrics = await page.evaluate(() => ({
    title: document.title,
    scrollHeight: document.documentElement.scrollHeight,
    webglCanvas: Boolean(document.querySelector('canvas')),
    images: [...document.images].map((img) => ({ src: img.getAttribute('src'), complete: img.complete, width: img.naturalWidth, height: img.naturalHeight })),
  }));
  fs.writeFileSync(path.join(out, 'desktop-report.json'), JSON.stringify({ metrics, messages }, null, 2));

  const mobile = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  mobile.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) messages.push(`mobile ${msg.type()}: ${msg.text()}`); });
  await mobile.goto('http://localhost:4173', { waitUntil: 'networkidle', timeout: 60000 });
  await mobile.waitForTimeout(2400);
  const mobileScrollData = await mobile.evaluate(() => {
    const shell = document.querySelector('.cinematic-shell');
    const shellHeight = shell ? shell.getBoundingClientRect().height : window.innerHeight * 8;
    return { maxScroll: document.documentElement.scrollHeight - window.innerHeight, cinematicScroll: Math.max(1, shellHeight - window.innerHeight) };
  });
  for (const pos of [0, 0.3, 0.7, 1]) {
    const y = pos === 1 ? mobileScrollData.maxScroll : Math.floor(mobileScrollData.cinematicScroll * pos);
    await mobile.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await mobile.waitForTimeout(900);
    await mobile.screenshot({ path: path.join(out, `mobile-${String(pos).replace('.', '-')}.jpg`), type: 'jpeg', quality: 82, fullPage: false });
  }
  fs.writeFileSync(path.join(out, 'console-report.json'), JSON.stringify({ messages }, null, 2));
  await browser.close();
  console.log(JSON.stringify({ metrics, messageCount: messages.length, messages: messages.slice(0, 20) }, null, 2));
})();
