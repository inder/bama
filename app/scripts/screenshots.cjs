process.env.NODE_PATH = '/opt/node22/lib/node_modules';
require('module').Module._initPaths();

const { chromium } = require('playwright');
const { mkdir } = require('fs/promises');
const { resolve } = require('path');

(async () => {
  const outDir = resolve(__dirname, '../../docs/screenshots');
  await mkdir(outDir, { recursive: true });

  const URL = process.env.URL || 'http://localhost:5173/';
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('.lede h1');
  await page.waitForTimeout(2000);

  console.log('1/8 lede');
  await page.screenshot({ path: `${outDir}/01-lede.png` });

  console.log('2/8 succession');
  await page.evaluate(() => document.querySelector('.succession')?.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/02-succession.png` });

  const quarters = [
    ['2021-Q1', '03-q1-2021.png'],
    ['2022-Q2', '04-q2-2022.png'],
    ['2023-Q1', '05-q1-2023.png'],
    ['2024-Q2', '06-q2-2024.png'],
    ['2024-Q3', '07-q3-2024.png'],
  ];
  for (let i = 0; i < quarters.length; i++) {
    const [id, file] = quarters[i];
    console.log(`${3 + i}/8 quarter ${id}`);
    await page.evaluate((id) => document.getElementById(`quarter-${id}`)?.scrollIntoView({ block: 'start' }), id);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${outDir}/${file}` });
  }

  console.log('8/8 patterns');
  await page.evaluate(() => document.querySelector('.patterns')?.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/08-patterns.png` });

  await browser.close();
  console.log('Done. Screenshots written to', outDir);
})();
