import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3011';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(process.cwd(), 'test-results', 'm2');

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
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const badResponses: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('response', (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
    });

    await page.goto(`${BASE_URL}/qura/pod`, { waitUntil: 'networkidle' });
    await page.waitForFunction(
      () => document.querySelector('#pod-sequence-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await page.waitForTimeout(800);

    // Capture Stage 1 & scroll forward/backward to verify stage scrub
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-1440-stage1.png') });

    await page.evaluate(() => {
      const section = document.querySelector('#pod-sequence-viewport')?.parentElement;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      window.scrollTo(0, top + scrollable * 0.42);
    });
    await page.waitForTimeout(1400);
    const stageMid = await page.locator('#pod-sequence-viewport').getAttribute('data-active-stage');
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-1440-exploded.png') });

    // Scroll back up to top to verify reverse scrub
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(700);
    const stageBack = await page.locator('#pod-sequence-viewport').getAttribute('data-active-stage');

    // Verify Orbit viewer hotspots + disabled brochure + specs table
    const orbitViewer = page.locator('#pod-orbit-viewer');
    await orbitViewer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);

    const hotspotButtons = page.locator('[data-hotspot-id]');
    const hotspotCount = await hotspotButtons.count();
    await hotspotButtons.nth(2).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const selectedAfterKey = await hotspotButtons.nth(2).getAttribute('aria-pressed');
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-1440-orbit.png') });

    await page.locator('#pod-hardware').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-1440-hardware.png') });

    await page.locator('#pod-workflow').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-1440-workflow.png') });

    await page.locator('#deployment-enquiry').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOT_DIR, 'pod-footer-curtain.png') });

    const brochureDisabled = await page.locator('[data-testid="brochure-download-btn"]').isDisabled();
    const specsText = await page.locator('[data-testid="pod-specs-table"]').innerText();
    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    const stats = await page.evaluate(
      () => (window as unknown as { __QURA_3D_STATS__?: unknown }).__QURA_3D_STATS__,
    );

    await context.close();

    // Mobile 390x844 check
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto(`${BASE_URL}/qura/pod`, { waitUntil: 'networkidle' });
    await mobilePage.waitForTimeout(1500);
    const overflowMobile = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'pod-390-hero.png') });
    await mobileCtx.close();

    // Static tier check -> 0 canvas elements & 4 stage posters rendered
    const staticCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const staticPage = await staticCtx.newPage();
    staticPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`static:${msg.text()}`);
    });
    staticPage.on('pageerror', (err) => pageErrors.push(`static:${String(err)}`));
    await staticPage.goto(`${BASE_URL}/qura/pod?tier=static`, { waitUntil: 'networkidle' });
    await staticPage.waitForFunction(
      () => document.querySelectorAll('[data-stage-id]').length === 4,
      { timeout: 10000 },
    );
    const staticCanvasCount = await staticPage.locator('canvas').count();
    const staticStageCount = await staticPage.locator('[data-stage-id]').count();
    await staticCtx.close();

    console.log(
      JSON.stringify(
        {
          stageMid,
          stageBack,
          hotspotCount,
          selectedAfterKey,
          brochureDisabled,
          hasOwnerPlaceholderInSpecs: specsText.includes('[OWNER TO SUPPLY]'),
          overflowDesktop,
          overflowMobile,
          staticCanvasCount,
          staticStageCount,
          stats,
          consoleErrors,
          pageErrors,
          badResponses,
        },
        null,
        2,
      ),
    );

    if (consoleErrors.length || pageErrors.length || badResponses.length) {
      throw new Error('Runtime errors detected on /qura/pod');
    }
    if (hotspotCount < 3 || selectedAfterKey !== 'true') {
      throw new Error('Orbit viewer hotspots check failed');
    }
    if (!brochureDisabled || !specsText.includes('[OWNER TO SUPPLY]')) {
      throw new Error('Specs table or disabled brochure check failed');
    }
    if (overflowDesktop || overflowMobile || staticCanvasCount !== 0 || staticStageCount !== 4) {
      throw new Error('Responsive or Static tier check failed');
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
