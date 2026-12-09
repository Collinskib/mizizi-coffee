const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'images');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/collins/.local/bin/chromium',
    args: ['--use-gl=angle', '--enable-webgl'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  await page.waitForTimeout(2600);
  await page.addStyleTag({ content: `
    .scene-copy,.cinema-ui,.loading-veil,.site-nav,.cinematic-vignette{display:none!important;opacity:0!important;visibility:hidden!important}
    .cinematic-canvas{filter:none!important}
  `});

  const cinematicScroll = await page.evaluate(() => { const shell = document.querySelector('.cinematic-shell'); return Math.max(1, (shell ? shell.getBoundingClientRect().height : window.innerHeight * 8) - window.innerHeight); });
  const scrollToProgress = async (progress) => {
    await page.evaluate(({ p, max }) => window.scrollTo({ top: p * max, behavior: 'instant' }), { p: progress, max: cinematicScroll });
    await page.waitForTimeout(950);
  };
  const clipCanvas = async () => await page.locator('.cinematic-canvas').boundingBox();
  const save = async (file, progress, crop) => {
    await scrollToProgress(progress);
    const box = { x: 0, y: 0, width: 1440, height: 900 };
    let clip = box;
    if (crop === 'portrait') {
      const width = 720;
      clip = { x: 360, y: 0, width, height: 900 };
    }
    if (crop === 'wide') {
      clip = { x: 0, y: 45, width: 1440, height: 810 };
    }
    await page.screenshot({ path: path.join(outDir, file), clip, type: 'jpeg', quality: 90 });
    console.log('saved', file);
  };

  await save('story-plant.jpg', 0.08, 'portrait');
  await save('gallery-cherry.jpg', 0.31, 'portrait');
  await save('gallery-roast.jpg', 0.48, 'portrait');
  await save('gallery-pour.jpg', 0.61, 'portrait');
  await save('gallery-espresso.jpg', 0.73, 'portrait');
  await save('gallery-product.jpg', 0.89, 'portrait');
  await save('og-image.jpg', 0.9, 'wide');
  console.log('cinematic scroll', cinematicScroll);
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
