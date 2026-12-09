const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const executablePath = '/home/collins/.local/bin/chromium';
const outDir = path.join(__dirname, '..', 'test-results', 'videos');
fs.mkdirSync(outDir, { recursive: true });

async function record({ name, width, height, duration }) {
  const dir = path.join(outDir, `${name}-raw`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-gl=angle', '--enable-webgl'] });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    recordVideo: { dir, size: { width, height } },
  });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  await page.waitForTimeout(1800);
  const max = await page.evaluate(() => {
    const shell = document.querySelector('.cinematic-shell');
    return Math.max(1, (shell ? shell.getBoundingClientRect().height : window.innerHeight * 8) - window.innerHeight);
  });
  const steps = Math.floor(duration * 20);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.floor(max * eased));
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(700);
  const video = page.video();
  await context.close();
  await browser.close();
  const file = await video.path();
  const target = path.join(outDir, `${name}.webm`);
  fs.copyFileSync(file, target);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(target);
}

(async () => {
  const mode = process.argv[2] || 'all';
  if (mode === 'desktop' || mode === 'all') await record({ name: 'mizizi-scroll-desktop', width: 1440, height: 900, duration: 34 });
  if (mode === 'vertical' || mode === 'all') await record({ name: 'mizizi-portrait-source', width: 450, height: 800, duration: 36 });
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
