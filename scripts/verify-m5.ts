import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3015';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(process.cwd(), 'test-results', 'm5');

const ALL_ROUTES = [
  '/',
  '/qura',
  '/qura/pod',
  '/qura/connect',
  '/labs',
  '/labs/iot-aiot-product-development',
  '/technology',
  '/about',
  '/team',
  '/recognition',
  '/insights',
  '/insights/concept-to-production-pcb',
  '/contact',
  '/privacy',
  '/terms',
];

async function main() {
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

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const badResponses: string[] = [];
  const axeSummary: Array<{
    route: string;
    criticalSerious: number;
    moderateMinor: number;
    details: Array<{ id: string; impact: string | null | undefined; nodes: number }>;
  }> = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => {
      pageErrors.push(String(e));
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/api/v1/enquiries/')) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Audit sitemap.xml & robots.txt & security headers
    const homeHeadersResp = await page.request.get(`${BASE_URL}/`);
    if (homeHeadersResp.status() !== 200) {
      throw new Error(`GET / returned ${homeHeadersResp.status()}`);
    }
    const headers = homeHeadersResp.headers();
    if (
      headers['x-content-type-options'] !== 'nosniff' ||
      headers['x-frame-options'] !== 'SAMEORIGIN' ||
      !headers['referrer-policy']
    ) {
      throw new Error(`Missing baseline security headers: ${JSON.stringify(headers)}`);
    }

    const sitemapResp = await page.request.get(`${BASE_URL}/sitemap.xml`);
    if (sitemapResp.status() !== 200) {
      throw new Error(`GET /sitemap.xml returned ${sitemapResp.status()}`);
    }
    const sitemapText = await sitemapResp.text();
    for (const expected of ['/qura', '/qura/pod', '/qura/connect', '/labs', '/labs/iot-aiot-product-development']) {
      if (!sitemapText.includes(expected)) {
        throw new Error(`sitemap.xml missing route ${expected}`);
      }
    }

    const robotsResp = await page.request.get(`${BASE_URL}/robots.txt`);
    if (robotsResp.status() !== 200) {
      throw new Error(`GET /robots.txt returned ${robotsResp.status()}`);
    }
    const robotsText = await robotsResp.text();
    if (!robotsText.includes('Disallow: /api/') || !robotsText.includes('sitemap.xml')) {
      throw new Error(`robots.txt missing expected directives: ${robotsText}`);
    }

    // 2. Test cookie banner lifecycle & capture screenshot before axe sweep
    fs.mkdirSync(SHOT_DIR, { recursive: true });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'load' });
    await page.locator('[data-testid="cookie-consent-banner"]').waitFor({ state: 'visible' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'cookie-banner.png') });
    await page.locator('[data-testid="cookie-decline-btn"]').click();
    const declinedVal = await page.evaluate(() => window.localStorage.getItem('thynx-cookie-consent'));
    if (declinedVal !== 'declined') {
      throw new Error(`Expected thynx-cookie-consent=declined, got ${declinedVal}`);
    }
    await page.reload({ waitUntil: 'load' });
    const bannerAfterReload = await page.locator('[data-testid="cookie-consent-banner"]').count();
    if (bannerAfterReload !== 0) {
      throw new Error('Cookie consent banner reappeared after declining.');
    }

    // Test reopening via footer trigger & accepting
    await page.locator('[data-testid="cookie-preferences-trigger"]').scrollIntoViewIfNeeded();
    await page.locator('[data-testid="cookie-preferences-trigger"]').click();
    await page.locator('[data-testid="cookie-consent-banner"]').waitFor({ state: 'visible' });
    await page.locator('[data-testid="cookie-accept-btn"]').click();
    const acceptedVal = await page.evaluate(() => window.localStorage.getItem('thynx-cookie-consent'));
    if (acceptedVal !== 'accepted') {
      throw new Error(`Expected thynx-cookie-consent=accepted, got ${acceptedVal}`);
    }

    // 3. Audit every route with Axe (WCAG 2.2 AA), SEO canonical + OG + JSON-LD + overflow
    for (const route of ALL_ROUTES) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
      await page.waitForTimeout(300);

      const seoMeta = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
        ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? null,
        ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null,
        jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((el) =>
          el.textContent ?? '',
        ),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      }));

      if (!seoMeta.canonical || !seoMeta.ogTitle || !seoMeta.ogImage) {
        throw new Error(`Missing canonical or OG tags on ${route}: ${JSON.stringify(seoMeta)}`);
      }
      if (seoMeta.overflow) {
        throw new Error(`Desktop horizontal overflow detected on ${route}`);
      }

      if (route === '/' && !seoMeta.jsonLd.some((s) => s.includes('"@type":"Organization"'))) {
        throw new Error('Expected Organization JSON-LD on /');
      }
      if (
        (route === '/qura' || route === '/qura/pod' || route === '/qura/connect') &&
        !seoMeta.jsonLd.some((s) => s.includes('"@type":"Product"'))
      ) {
        throw new Error(`Expected Product JSON-LD on ${route}`);
      }

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const criticalSerious = axe.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      const moderateMinor = axe.violations.filter(
        (v) => v.impact !== 'critical' && v.impact !== 'serious',
      );

      axeSummary.push({
        route,
        criticalSerious: criticalSerious.length,
        moderateMinor: moderateMinor.length,
        details: axe.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.length,
          sampleHtml: v.nodes.slice(0, 2).map((n) => ({
            html: n.html,
            msg: n.failureSummary,
          })),
        })),
      });
    }

    const failingRoutes = axeSummary.filter((r) => r.criticalSerious > 0);
    if (failingRoutes.length > 0) {
      throw new Error(
        `Critical/Serious WCAG violations detected:\n${JSON.stringify(failingRoutes, null, 2)}`,
      );
    }

    // 4. Verify keyboard Tab skips to main link + 3D region/text alternatives on /qura/pod
    await page.goto(`${BASE_URL}/`, { waitUntil: 'load' });
    await page.keyboard.press('Tab');
    const activeHref = await page.evaluate(
      () => (document.activeElement as HTMLAnchorElement | null)?.getAttribute('href') ?? null,
    );
    if (activeHref !== '#main-content') {
      throw new Error(`Expected first Tab focus to land on skip link (#main-content), got ${activeHref}`);
    }

    await page.goto(`${BASE_URL}/qura/pod`, { waitUntil: 'load' });
    const a11yPod = await page.evaluate(() => ({
      imgAlts: Array.from(document.querySelectorAll('img')).every((img) => img.hasAttribute('alt')),
      hasOrbitButtons: document.querySelectorAll('[data-hotspot-id]').length === 5,
    }));
    if (!a11yPod.imgAlts || !a11yPod.hasOrbitButtons) {
      throw new Error(`3D Pod accessibility / image alt check failed: ${JSON.stringify(a11yPod)}`);
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0 || badResponses.length > 0) {
      throw new Error(
        `Runtime errors during M5 audit: console=${JSON.stringify(consoleErrors)}, page=${JSON.stringify(pageErrors)}, bad=${JSON.stringify(badResponses)}`,
      );
    }

    console.log(
      JSON.stringify(
        {
          routesAudited: ALL_ROUTES.length,
          securityHeadersOk: true,
          sitemapOk: true,
          robotsOk: true,
          cookieBannerFlowOk: true,
          totalCriticalSerious: axeSummary.reduce((acc, r) => acc + r.criticalSerious, 0),
          totalModerateMinor: axeSummary.reduce((acc, r) => acc + r.moderateMinor, 0),
          axeSummary,
          consoleErrors,
          pageErrors,
          badResponses,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
