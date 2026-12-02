import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3012';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(process.cwd(), 'test-results', 'm3');

const M3_ROUTES = [
  '/qura',
  '/qura/connect',
  '/labs',
  '/labs/iot-aiot-product-development',
  '/technology',
  '/about',
  '/recognition',
  '/insights',
  '/contact',
  '/privacy',
  '/terms',
];

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const browser = await chromium.launch({
    ...(fs.existsSync(CHROME_PATH) ? { executablePath: CHROME_PATH } : {}),
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktop.newPage();
    const consoleErrors: string[] = [];
    const badResponses: string[] = [];

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('response', (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
    });

    for (const route of M3_ROUTES) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      if (route === '/labs') {
        await page.waitForFunction(
          () => document.querySelector('#labs-pcb-viewport')?.getAttribute('data-canvas-ready') === 'true',
          { timeout: 20000 },
        );
        await page.waitForTimeout(600);
      }

      const check = await page.evaluate((currentRoute) => {
        const text = document.body.innerText;
        const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        const canvasCount = document.querySelectorAll('canvas').length;
        return {
          route: currentRoute,
          overflow,
          canvasCount,
          hasSri: /\bSRI\b/.test(text),
          hasHipaaCert: /HIPAA\s+Certified/i.test(text),
          hasFixtureLeak: text.includes('FIXTURE-HIDDEN-1') || text.includes('FIXTURE-EXPIRED-2'),
        };
      }, route);

      if (check.overflow) throw new Error(`Desktop horizontal scroll on ${route}`);
      if (check.hasSri || check.hasHipaaCert) throw new Error(`Compliance violation on ${route}`);
      if (route === '/qura/connect' && check.canvasCount !== 0) {
        throw new Error('/qura/connect must have 0 3D canvas elements');
      }
      if (route === '/recognition' && check.hasFixtureLeak) {
        throw new Error('/recognition leaked hidden/expired fixture items');
      }

      if (route === '/qura/connect') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'connect-1440.png') });
      }
      if (route === '/labs') {
        const serviceLinks = await page.locator('#labs-services a').count();
        const promoCount = await page.locator('[data-testid="labs-promo-slot"]').count();
        if (serviceLinks !== 12 || promoCount !== 1) {
          throw new Error(`/labs missing services (${serviceLinks}) or promo (${promoCount})`);
        }
        await page.screenshot({ path: path.join(SHOT_DIR, 'labs-1440.png') });
      }
      if (route === '/qura') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'qura-1440.png') });
      }
      if (route === '/technology') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'tech-1440.png') });
      }
      if (route === '/about') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'about-1440.png') });
      }
    }
    await desktop.close();

    // Mobile 390x844 checks across key M3 pages
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobile.newPage();
    for (const route of ['/qura', '/qura/connect', '/labs', '/recognition']) {
      await mobilePage.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await mobilePage.waitForTimeout(400);
      const overflow = await mobilePage.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      if (overflow) throw new Error(`Mobile horizontal scroll on ${route}`);
    }
    await mobilePage.goto(`${BASE_URL}/labs`, { waitUntil: 'networkidle' });
    await mobilePage.waitForTimeout(800);
    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'labs-390.png') });
    await mobile.close();

    if (consoleErrors.length || badResponses.length) {
      throw new Error(`Console/HTTP errors: ${JSON.stringify({ consoleErrors, badResponses })}`);
    }

    console.log(JSON.stringify({ verifiedRoutes: M3_ROUTES.length, consoleErrors, badResponses }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
