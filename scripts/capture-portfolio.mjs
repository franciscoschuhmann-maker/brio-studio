import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = process.env.PORTFOLIO_BASE_URL ?? 'http://127.0.0.1:4322';
const ids = ['barberia', 'cafeteria', 'escritor', 'empresa'];
const output = resolve('public/portfolio');

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

for (const id of ids) {
  await page.goto(`${base}/demos/${id}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: resolve(output, `${id}.png`), type: 'png' });
}

await browser.close();
