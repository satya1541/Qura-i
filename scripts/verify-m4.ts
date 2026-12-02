import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3012';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(process.cwd(), 'test-results', 'm4');

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  // Clean storage before test run so assertions inspect clean deterministic outputs
  const storageDir = path.join(process.cwd(), 'storage');
  if (fs.existsSync(storageDir)) {
    fs.rmSync(storageDir, { recursive: true, force: true });
  }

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
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let page = await context.newPage();

  try {
    const attachListeners = (targetPage: typeof page) => {
      targetPage.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      });
      targetPage.on('pageerror', (e) => {
        pageErrors.push(String(e));
      });
    };
    attachListeners(page);

    // 1. Test QurA-Pod failure validation + valid submission
    await page.goto(`${BASE_URL}/qura/pod`, { waitUntil: 'load' });
    await page.locator('[data-testid="qura-pod-submit-btn"]').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(500); // Ensure >400ms min human fill window
    await page.locator('[data-testid="qura-pod-submit-btn"]').scrollIntoViewIfNeeded();
    await page.locator('[data-testid="qura-pod-submit-btn"]').click();
    await page.waitForTimeout(200);
    const podValidationText = await page.locator('#deployment-enquiry').innerText();
    if (
      !podValidationText.includes('Full name is required') ||
      !podValidationText.includes('Privacy consent is mandatory')
    ) {
      throw new Error('Expected QurA-Pod validation messages when submitting empty form.');
    }

    await page.fill('#qura-pod-name', 'Dr. Asha Rao');
    await page.fill('#qura-pod-org', 'District Health Mission');
    await page.fill('#qura-pod-email', 'asha.rao@example.org');
    await page.fill('#qura-pod-phone', '+919800011223');
    await page.fill('#pod-region', 'Odisha');
    await page.fill('#pod-notes', 'Two 20-ft pods for block primary health centres.');
    await page.locator('#deployment-enquiry input[type="checkbox"]').check();
    await page.screenshot({ path: path.join(SHOT_DIR, 'qura-pod-form.png') });
    await page.locator('[data-testid="qura-pod-submit-btn"]').click();
    await page.locator('[data-testid="qura-pod-enquiry-id"]').waitFor({ timeout: 10000 });
    const podId = (await page.locator('[data-testid="qura-pod-enquiry-id"]').innerText()).trim();
    if (!podId.startsWith('THX-POD-')) {
      throw new Error(`Unexpected QurA-Pod enquiry ID: ${podId}`);
    }
    const podEvents = await page.evaluate(
      () => (window as unknown as { __THYNX_EVENTS__?: unknown[] }).__THYNX_EVENTS__ ?? [],
    );

    // 2. Test QurA-I Parent submission (fresh tab after closing WebGL-heavy /qura/pod tab)
    await page.close();
    page = await context.newPage();
    attachListeners(page);
    await page.goto(`${BASE_URL}/qura`, { waitUntil: 'load' });
    await page.locator('#qura-name').scrollIntoViewIfNeeded();
    await page.locator('#qura-name').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(500);
    await page.fill('#qura-name', 'Rohan Kulkarni');
    await page.fill('#qura-org', 'State Medical Corp');
    await page.fill('#qura-email', 'rohan@example.org');
    await page.fill('#qura-phone', '+919811122334');
    await page.fill('#qura-region', 'Maharashtra');
    await page.fill('#qura-notes', 'Evaluating rural hub and spoke deployment.');
    await page.locator('#qura-enquiry input[type="checkbox"]').check();
    await page.locator('[data-testid="qura-submit-btn"]').click();
    await page.locator('[data-testid="qura-enquiry-id"]').waitFor({ timeout: 10000 });
    const quraId = (await page.locator('[data-testid="qura-enquiry-id"]').innerText()).trim();
    if (!quraId.startsWith('THX-QURA-')) {
      throw new Error(`Unexpected QurA-I enquiry ID: ${quraId}`);
    }

    // 3. Test QurA-Connect submission
    await page.goto(`${BASE_URL}/qura/connect`, { waitUntil: 'load' });
    await page.locator('#qura-connect-name').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(500);
    await page.fill('#qura-connect-name', 'Meera Nair');
    await page.fill('#qura-connect-org', 'MetroCare Hospitals');
    await page.fill('#qura-connect-email', 'meera.nair@example.org');
    await page.fill('#qura-connect-phone', '+919822233445');
    await page.fill('#conn-stack', 'In-house HIS + Diagnostic LIMS');
    await page.fill('#conn-sites', '14 clinics');
    await page.fill('#conn-notes', 'Need HL7/API telemetry sync across outpatient desks.');
    await page.locator('#connect-enquiry input[type="checkbox"]').check();
    await page.locator('[data-testid="qura-connect-submit-btn"]').click();
    await page.locator('[data-testid="qura-connect-enquiry-id"]').waitFor({ timeout: 10000 });
    const connId = (await page.locator('[data-testid="qura-connect-enquiry-id"]').innerText()).trim();
    if (!connId.startsWith('THX-CONN-')) {
      throw new Error(`Unexpected QurA-Connect enquiry ID: ${connId}`);
    }

    // 4. Test 7-step Thynx Labs form on /labs (including .zip rejection + valid PDF upload + consent gate)
    await page.close();
    page = await context.newPage();
    attachListeners(page);
    await page.goto(`${BASE_URL}/labs`, { waitUntil: 'load' });
    await page.locator('#labs-fullName').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(500);
    await page.locator('#labs-fullName').scrollIntoViewIfNeeded();
    // Attempt advancing Step 1 while blank
    await page.locator('[data-testid="labs-next-btn"]').click();
    await page.waitForTimeout(150);
    const step1ErrText = await page.locator('#enquiry').innerText();
    if (!step1ErrText.includes('Full name is required')) {
      throw new Error('Expected Step 1 validation error on /labs form.');
    }

    await page.fill('#labs-fullName', 'Vikram Sen');
    await page.fill('#labs-org', 'Indus Robotics Pvt Ltd');
    await page.fill('#labs-email', 'vikram@example.com');
    await page.fill('#labs-phone', '+919833344556');
    await page.fill('#labs-country', 'India');
    await page.fill('#labs-designation', 'VP Engineering');
    await page.screenshot({ path: path.join(SHOT_DIR, 'labs-step1-desktop.png') });
    await page.locator('[data-testid="labs-next-btn"]').click();

    // Step 2
    await page.fill('#labs-title', 'Low-power BLE + LoRaWAN sensor node');
    await page.fill('#labs-desc', '4-layer rigid PCB with ESP32-S3, cellular fallback, and IP65 enclosure.');
    await page.fill('#labs-tech', '3.3V LiFePO4 battery rail, -10C to +55C operating range');
    await page.fill('#labs-outcome', '10 engineering EVT prototypes + KiCad Gerbers');
    await page.locator('[data-testid="labs-next-btn"]').click();

    // Step 3 & Step 4
    await page.locator('#labs-stage').waitFor();
    await page.locator('[data-testid="labs-next-btn"]').click();
    await page.locator('#labs-budget').waitFor();
    await page.locator('[data-testid="labs-next-btn"]').click();

    // Step 5: test .zip rejection then valid PDF upload
    await page.locator('#labs-upload').waitFor({ state: 'attached' });
    await page.setInputFiles('#labs-upload', {
      name: 'blocked.zip',
      mimeType: 'application/zip',
      buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]),
    });
    await page.locator('[data-testid="labs-file-error"]').waitFor({ timeout: 5000 });
    await page.screenshot({ path: path.join(SHOT_DIR, 'labs-step5-zip-rejected.png') });

    await page.setInputFiles('#labs-upload', {
      name: 'spec-brief.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n'),
    });
    await page.locator('[data-testid="labs-next-btn"]').click();

    // Step 6: verify consent gate then submit
    await page.locator('[data-testid="labs-submit-btn"]').click();
    await page.waitForTimeout(150);
    const step6ErrText = await page.locator('#enquiry').innerText();
    if (!step6ErrText.includes('Privacy consent is mandatory')) {
      throw new Error('Expected Step 6 privacy consent validation error.');
    }
    await page.locator('#enquiry input[type="checkbox"]').check();
    await page.locator('[data-testid="labs-submit-btn"]').click();
    await page.locator('[data-testid="labs-enquiry-id"]').waitFor({ timeout: 10000 });
    const labsId = (await page.locator('[data-testid="labs-enquiry-id"]').innerText()).trim();
    if (!labsId.startsWith('THX-LABS-')) {
      throw new Error(`Unexpected Thynx Labs enquiry ID: ${labsId}`);
    }
    await page.screenshot({ path: path.join(SHOT_DIR, 'labs-confirmation-desktop.png') });

    // 5. Test /contact query param preselection + responsive mobile overflow check
    await page.close();
    page = await context.newPage();
    attachListeners(page);
    await page.goto(`${BASE_URL}/contact?product=labs&service=pcb-design-electronics-engineering`, {
      waitUntil: 'load',
    });
    await page.locator('[data-track-tab="labs"]').waitFor({ state: 'visible', timeout: 15000 });
    const selectedTab = await page.locator('[data-track-tab="labs"]').getAttribute('aria-selected');
    if (selectedTab !== 'true') {
      throw new Error(`Expected Labs tab selected, got aria-selected=${selectedTab}`);
    }
    await page.fill('#labs-fullName', 'Ananya Roy');
    await page.fill('#labs-org', 'MedDevices India');
    await page.fill('#labs-email', 'ananya@example.com');
    await page.fill('#labs-phone', '+919844455667');
    await page.fill('#labs-country', 'India');
    await page.fill('#labs-designation', 'Hardware Lead');
    await page.locator('[data-testid="labs-next-btn"]').click();
    await page.locator('#labs-service').waitFor();
    const selectedService = await page.locator('#labs-service').inputValue();
    if (selectedService !== 'PCB Design and Electronics Engineering') {
      throw new Error(
        `Unexpected /contact service preselection: expected "PCB Design and Electronics Engineering", got "${selectedService}"`,
      );
    }
    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await page.screenshot({ path: path.join(SHOT_DIR, 'contact-desktop.png') });

    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`mobile:${m.text()}`);
    });
    await mobilePage.goto(`${BASE_URL}/contact?product=qura-pod`, { waitUntil: 'load' });
    await mobilePage.locator('[data-testid="qura-pod-submit-btn"]').waitFor({ state: 'visible', timeout: 15000 });
    const overflowMobile = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'contact-mobile.png') });
    await mobileCtx.close();

    if (overflowDesktop || overflowMobile) {
      throw new Error(
        `Horizontal overflow detected (desktop=${overflowDesktop}, mobile=${overflowMobile})`,
      );
    }

    // 6. Direct API security checks (honeypot 400, server ZIP 400, burst 429)
    const honeypotResp = await page.request.post(`${BASE_URL}/api/v1/enquiries/qura`, {
      data: {
        track: 'qura',
        fullName: 'Bot User',
        organization: 'Spam Org',
        email: 'bot@example.com',
        phone: '+919000000000',
        interestTrack: 'QurA-Pod Deployments',
        facilityType: 'Public Health Department',
        region: 'Delhi',
        notes: 'Automated spam test payload.',
        privacyConsent: true,
        honeypot: 'http://spam.invalid',
      },
    });
    if (honeypotResp.status() !== 400) {
      throw new Error(`Expected 400 for honeypot trigger, got ${honeypotResp.status()}`);
    }

    const zipBoundary = new FormData();
    zipBoundary.append(
      'payload',
      JSON.stringify({
        track: 'labs',
        fullName: 'ZipTester',
        organization: 'Test Org',
        email: 'zip@example.com',
        phone: '+919900001122',
        country: 'India',
        designation: 'Engineer',
        projectTitle: 'Zip Test Project',
        serviceCategory: 'IoT & AIoT Product Development',
        projectDescription: 'Testing server upload rejection for zip archive files.',
        technicalRequirements: 'Server rejects zip',
        expectedOutcome: '400 HTTP error',
        projectStage: 'Idea / Concept',
        budgetRange: 'Consultation required',
        timeline: '1–3 months',
        ndaRequired: 'No',
        preferredCommunication: 'Email',
        privacyConsent: true,
        honeypot: '',
      }),
    );
    zipBoundary.append(
      'files',
      new Blob([new Uint8Array([0x50, 0x4b, 0x03, 0x04])], { type: 'application/zip' }),
      'archive.zip',
    );
    const zipApiRes = await fetch(`${BASE_URL}/api/v1/enquiries/labs`, {
      method: 'POST',
      body: zipBoundary,
    });
    if (zipApiRes.status !== 400) {
      throw new Error(`Expected 400 for direct server .zip upload, got ${zipApiRes.status}`);
    }

    let rateLimitedStatus = 0;
    for (let i = 0; i < 15; i += 1) {
      const burst = await page.request.post(`${BASE_URL}/api/v1/enquiries/qura`, {
        headers: { 'x-forwarded-for': '198.51.100.77' },
        data: {},
      });
      if (burst.status() === 429) {
        rateLimitedStatus = 429;
        break;
      }
    }
    if (rateLimitedStatus !== 429) {
      throw new Error('Expected 429 rate-limit response on rapid burst requests.');
    }

    // 7. Verify stored records, private uploads, email logs, and CSV export
    const leadsFile = path.join(storageDir, 'leads.json');
    const uploadsDir = path.join(storageDir, 'uploads');
    const emailLog = path.join(storageDir, 'email-log.jsonl');
    if (!fs.existsSync(leadsFile) || !fs.existsSync(uploadsDir) || !fs.existsSync(emailLog)) {
      throw new Error('Expected storage/leads.json, storage/uploads, and storage/email-log.jsonl to exist.');
    }
    const storedLeads = JSON.parse(fs.readFileSync(leadsFile, 'utf8')) as Array<{ enquiryId: string }>;
    const storedIds = storedLeads.map((l) => l.enquiryId);
    for (const id of [podId, quraId, connId, labsId]) {
      if (!storedIds.includes(id)) {
        throw new Error(`Missing stored lead record for ${id}`);
      }
    }
    const uploadedFiles = fs.readdirSync(uploadsDir);
    if (uploadedFiles.length === 0) {
      throw new Error('Expected stored PDF upload inside private storage/uploads/ directory.');
    }

    execSync('npm run export:leads', { stdio: 'inherit' });
    const csvPath = path.join(storageDir, 'leads-export.csv');
    const csvText = fs.readFileSync(csvPath, 'utf8');
    for (const id of [podId, quraId, connId, labsId]) {
      if (!csvText.includes(id)) {
        throw new Error(`CSV export missing enquiry ID ${id}`);
      }
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Runtime errors during M4 E2E: console=${JSON.stringify(consoleErrors)}, page=${JSON.stringify(pageErrors)}`,
      );
    }

    console.log(
      JSON.stringify(
        {
          podId,
          quraId,
          connId,
          labsId,
          podEventsCount: podEvents.length,
          uploadedFiles,
          leadsStored: storedLeads.length,
          honeypotStatus: honeypotResp.status(),
          zipApiStatus: zipApiRes.status,
          rateLimitedStatus,
          overflowDesktop,
          overflowMobile,
          consoleErrors,
          pageErrors,
        },
        null,
        2,
      ),
    );
  } catch (err) {
    await page.screenshot({ path: path.join(SHOT_DIR, 'failure.png') }).catch(() => {});
    const diag = await page
      .evaluate(() => ({
        title: document.title,
        quraNameCount: document.querySelectorAll('#qura-name').length,
        bodySnippet: document.body?.innerText.slice(-500) ?? '',
      }))
      .catch(() => null);
    console.error('Failure diagnostics:', {
      url: page.url(),
      diag,
      consoleErrors,
      pageErrors,
    });
    throw err;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
