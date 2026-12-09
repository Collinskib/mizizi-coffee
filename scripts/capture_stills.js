const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const imageDir = path.join(process.cwd(), 'public', 'images');
  fs.mkdirSync(imageDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: '/home/collins/.local/bin/chromium' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4173', { waitUntil: 'networkidle', timeout: 60000 });
  await page.addStyleTag({ content: `
    .site-nav, .scene-copy, .cinema-ui, .loading-veil, .skip-link { display: none !important; }
    body::before { display: none !important; }
  ` });
  await page.waitForTimeout(2200);
  const scrollData = await page.evaluate(() => {
    const shell = document.querySelector('.cinematic-shell');
    const shellHeight = shell ? shell.getBoundingClientRect().height : window.innerHeight * 8;
    return Math.max(1, shellHeight - window.innerHeight);
  });
  const stills = [
    ['runtime-origin.jpg', 0.055],
    ['runtime-harvest.jpg', 0.17],
    ['runtime-transformation.jpg', 0.37],
    ['runtime-roast.jpg', 0.48],
    ['runtime-grind.jpg', 0.61],
    ['runtime-espresso.jpg', 0.76],
    ['runtime-product.jpg', 0.955],
  ];
  for (const [name, progress] of stills) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.floor(scrollData * progress));
    await page.waitForTimeout(1450);
    await page.screenshot({ path: path.join(imageDir, name), type: 'jpeg', quality: 90, fullPage: false });
  }

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.waitForTimeout(500);
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.floor(scrollData * 0.955));
  await page.waitForTimeout(1450);
  await page.screenshot({ path: path.join(imageDir, 'og-image.jpg'), type: 'jpeg', quality: 88, fullPage: false });
  await browser.close();
  console.log(`Captured ${stills.length + 1} runtime stills`);
})();
