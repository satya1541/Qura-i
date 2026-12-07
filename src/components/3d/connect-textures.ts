import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';

export interface ConnectTextureSet {
  floor: THREE.CanvasTexture;
  providerScreen: THREE.CanvasTexture;
  gatewayScreen: THREE.CanvasTexture;
  consoleScreen: THREE.CanvasTexture;
  plates: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Builds procedural high-contrast 2D screen, blueprint plinth, and module badge textures
 * using project design tokens exclusively (zero hard-coded hex values).
 */
export function createConnectTextures(): ConnectTextureSet {
  // 1. Dark architectural floor mat with subtle precision grid
  const [floorCanvas, fCtx] = makeCanvas(1024, 512);
  const fGrad = fCtx.createRadialGradient(512, 256, 40, 512, 256, 560);
  fGrad.addColorStop(0, TOKENS.colors.navyElevated);
  fGrad.addColorStop(0.6, TOKENS.colors.navy);
  fGrad.addColorStop(1, TOKENS.colors.navyDeep);
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 1024, 512);

  fCtx.strokeStyle = TOKENS.colors.podBlueprintGrid;
  fCtx.globalAlpha = 0.24;
  fCtx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    fCtx.beginPath();
    fCtx.moveTo(x, 0);
    fCtx.lineTo(x, 512);
    fCtx.stroke();
  }
  for (let y = 0; y <= 512; y += 32) {
    fCtx.beginPath();
    fCtx.moveTo(0, y);
    fCtx.lineTo(1024, y);
    fCtx.stroke();
  }
  // Subtle central bus rail guide
  fCtx.globalAlpha = 0.55;
  fCtx.strokeStyle = TOKENS.colors.connectAccent;
  fCtx.lineWidth = 2;
  fCtx.beginPath();
  fCtx.moveTo(64, 256);
  fCtx.lineTo(960, 256);
  fCtx.stroke();
  fCtx.globalAlpha = 1;
  const floor = toTexture(floorCanvas);

  // 2. Stage 01: Provider Systems intake adapter screen
  const [provCanvas, pCtx] = makeCanvas(512, 320);
  pCtx.fillStyle = TOKENS.colors.navyDeep;
  pCtx.fillRect(0, 0, 512, 320);
  pCtx.fillStyle = TOKENS.colors.navyElevated;
  drawRoundedRect(pCtx, 18, 18, 476, 284, 16);
  pCtx.fill();
  pCtx.strokeStyle = TOKENS.colors.podLedCyan;
  pCtx.lineWidth = 2;
  pCtx.stroke();

  pCtx.fillStyle = TOKENS.colors.podLedCyan;
  pCtx.font = '600 18px ui-monospace, SFMono-Regular, monospace';
  pCtx.fillText('01 // PROVIDER INGRESS', 38, 56);
  pCtx.fillStyle = TOKENS.colors.mutedDark;
  pCtx.font = '500 15px system-ui, sans-serif';
  pCtx.fillText('Host Clinic & Bedside Adapter Bus', 38, 84);

  const streams = [
    ['INTAKE ADAPTER A', 'ACTIVE', 0.85],
    ['BEDSIDE VITALS BUS', 'STREAMING', 0.72],
    ['LEGACY PORTAL SYNC', 'NON-INVASIVE', 0.94],
  ] as const;
  streams.forEach(([label, status, fill], i) => {
    const y = 114 + i * 56;
    pCtx.fillStyle = TOKENS.colors.navy;
    drawRoundedRect(pCtx, 38, y, 436, 42, 8);
    pCtx.fill();
    pCtx.fillStyle = TOKENS.colors.white;
    pCtx.font = '600 14px ui-monospace, monospace';
    pCtx.fillText(label, 52, y + 26);
    pCtx.fillStyle = TOKENS.colors.podLedCyan;
    pCtx.font = '600 13px ui-monospace, monospace';
    pCtx.fillText(status, 336, y + 26);
    pCtx.fillStyle = TOKENS.colors.podLedCyan;
    pCtx.fillRect(210, y + 18, Math.round(105 * fill), 6);
  });
  const providerScreen = toTexture(provCanvas);

  // 3. Stage 02: API Gateway security & validation panel
  const [gwCanvas, gCtx] = makeCanvas(512, 320);
  gCtx.fillStyle = TOKENS.colors.navyDeep;
  gCtx.fillRect(0, 0, 512, 320);
  gCtx.fillStyle = TOKENS.colors.navyElevated;
  drawRoundedRect(gCtx, 18, 18, 476, 284, 16);
  gCtx.fill();
  gCtx.strokeStyle = TOKENS.colors.connectAccent;
  gCtx.lineWidth = 2;
  gCtx.stroke();

  gCtx.fillStyle = TOKENS.colors.podGlass;
  gCtx.font = '600 18px ui-monospace, monospace';
  gCtx.fillText('02 // API GATEWAY & AUTH', 38, 56);

  const checks = [
    'Schema Validation .......... VERIFIED',
    'Consent Policy Guard ....... ENFORCED',
    'Data Minimization .......... APPLIED',
    'Rate-Limited Ingestion ..... PROTECTED',
  ];
  checks.forEach((line, idx) => {
    const y = 104 + idx * 46;
    gCtx.fillStyle = TOKENS.colors.navy;
    drawRoundedRect(gCtx, 38, y, 436, 34, 8);
    gCtx.fill();
    gCtx.fillStyle = TOKENS.colors.connectAccent;
    gCtx.fillRect(38, y, 6, 34);
    gCtx.fillStyle = TOKENS.colors.offwhite;
    gCtx.font = '500 15px ui-monospace, monospace';
    gCtx.fillText(line, 56, y + 22);
  });
  const gatewayScreen = toTexture(gwCanvas);

  // 4. Stage 04: Clinician & Network Console dual monitor screen
  const [conCanvas, cCtx] = makeCanvas(768, 440);
  cCtx.fillStyle = TOKENS.colors.navyDeep;
  cCtx.fillRect(0, 0, 768, 440);

  // Subtle top title bar
  cCtx.fillStyle = TOKENS.colors.navyElevated;
  cCtx.fillRect(0, 0, 768, 54);
  cCtx.fillStyle = TOKENS.colors.podLedCyan;
  cCtx.beginPath();
  cCtx.arc(32, 27, 6, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.fillStyle = TOKENS.colors.white;
  cCtx.font = '600 18px system-ui, sans-serif';
  cCtx.fillText('QurA-Connect · Clinician & Network Console', 50, 33);
  cCtx.fillStyle = TOKENS.colors.connectAccent;
  drawRoundedRect(cCtx, 610, 12, 134, 30, 6);
  cCtx.fill();
  cCtx.fillStyle = TOKENS.colors.white;
  cCtx.font = '600 13px ui-monospace, monospace';
  cCtx.fillText('CONSULT LIVE', 628, 32);

  // Left panel: Live ECG + multi-vital trace grid
  cCtx.fillStyle = TOKENS.colors.navy;
  drawRoundedRect(cCtx, 22, 74, 446, 228, 12);
  cCtx.fill();
  cCtx.strokeStyle = TOKENS.colors.graphiteBorder;
  cCtx.lineWidth = 1.5;
  cCtx.stroke();

  cCtx.strokeStyle = TOKENS.colors.navyElevated;
  cCtx.lineWidth = 1;
  for (let gx = 40; gx < 454; gx += 28) {
    cCtx.beginPath();
    cCtx.moveTo(gx, 92);
    cCtx.lineTo(gx, 286);
    cCtx.stroke();
  }
  for (let gy = 96; gy < 290; gy += 28) {
    cCtx.beginPath();
    cCtx.moveTo(36, gy);
    cCtx.lineTo(454, gy);
    cCtx.stroke();
  }

  // Crisp ECG waveform trace
  cCtx.strokeStyle = TOKENS.colors.podLedCyan;
  cCtx.lineWidth = 3;
  cCtx.beginPath();
  for (let px = 38; px <= 450; px += 4) {
    const cycle = (px - 38) % 92;
    let dy = 0;
    if (cycle > 18 && cycle < 26) dy = -8;
    else if (cycle >= 28 && cycle < 33) dy = 10;
    else if (cycle >= 33 && cycle < 39) dy = -48;
    else if (cycle >= 39 && cycle < 45) dy = 20;
    else if (cycle >= 54 && cycle < 68) dy = -12 * Math.sin(((cycle - 54) / 14) * Math.PI);
    const py = 188 + dy;
    if (px === 38) cCtx.moveTo(px, py);
    else cCtx.lineTo(px, py);
  }
  cCtx.stroke();

  // Second lower Pleth trace
  cCtx.strokeStyle = TOKENS.colors.connectAccent;
  cCtx.lineWidth = 2.5;
  cCtx.beginPath();
  for (let px = 38; px <= 450; px += 4) {
    const py = 258 - Math.pow(Math.max(0, Math.sin(((px - 38) / 46) * Math.PI)), 2) * 22;
    if (px === 38) cCtx.moveTo(px, py);
    else cCtx.lineTo(px, py);
  }
  cCtx.stroke();

  // Right column: AI Summary & Triage cards
  cCtx.fillStyle = TOKENS.colors.navy;
  drawRoundedRect(cCtx, 488, 74, 258, 160, 12);
  cCtx.fill();
  cCtx.strokeStyle = TOKENS.colors.connectAccent;
  cCtx.lineWidth = 1.5;
  cCtx.stroke();
  cCtx.fillStyle = TOKENS.colors.podGlass;
  cCtx.font = '600 15px ui-monospace, monospace';
  cCtx.fillText('HYBRID AI SUMMARY', 508, 106);
  cCtx.fillStyle = TOKENS.colors.offwhite;
  cCtx.font = '500 14px system-ui, sans-serif';
  cCtx.fillText('Multi-vital trend stable', 508, 138);
  cCtx.fillStyle = TOKENS.colors.mutedDark;
  cCtx.fillText('Edge buffer synced', 508, 164);
  cCtx.fillText('Specialist handover ready', 508, 190);
  cCtx.fillStyle = TOKENS.colors.podLedCyan;
  cCtx.fillRect(508, 208, 214, 6);

  cCtx.fillStyle = TOKENS.colors.navy;
  drawRoundedRect(cCtx, 488, 250, 258, 52, 10);
  cCtx.fill();
  cCtx.fillStyle = TOKENS.colors.white;
  cCtx.font = '600 16px ui-monospace, monospace';
  cCtx.fillText('FLEET STATUS · ONLINE', 508, 282);

  // Bottom bar strip
  cCtx.fillStyle = TOKENS.colors.navyElevated;
  drawRoundedRect(cCtx, 22, 322, 724, 92, 12);
  cCtx.fill();
  const tiles = [
    ['HR STREAM', 'ACTIVE'],
    ['SPO2 TELEMETRY', '98% SYNC'],
    ['TRIAGE ENGINE', 'HYBRID AI'],
    ['CONSULT OUTPUT', 'EXPORTED'],
  ];
  tiles.forEach(([k, v], i) => {
    const tx = 44 + i * 176;
    cCtx.fillStyle = TOKENS.colors.mutedDark;
    cCtx.font = '500 12px ui-monospace, monospace';
    cCtx.fillText(k, tx, 354);
    cCtx.fillStyle = TOKENS.colors.white;
    cCtx.font = '600 18px system-ui, sans-serif';
    cCtx.fillText(v, tx, 388);
  });
  const consoleScreen = toTexture(conCanvas);

  // 5. Etched Base Plinth Plates (01..04)
  const plateDefs: Array<[string, string, string]> = [
    ['01 // INGRESS', 'PROVIDER SYSTEMS', TOKENS.colors.podLedCyan],
    ['02 // GATEWAY', 'API GATEWAY', TOKENS.colors.connectAccent],
    ['03 // HYBRID AI', 'EDGE + CLOUD CORE', TOKENS.colors.podGlass],
    ['04 // CONSOLE', 'CLINICIAN WORKSPACE', TOKENS.colors.podLedCyan],
  ];
  const plates = plateDefs.map(([tag, title, accent]) => {
    const [pc, pctx] = makeCanvas(512, 128);
    pctx.fillStyle = TOKENS.colors.navyDeep;
    pctx.fillRect(0, 0, 512, 128);
    pctx.strokeStyle = accent;
    pctx.lineWidth = 3;
    pctx.strokeRect(4, 4, 504, 120);
    pctx.fillStyle = accent;
    pctx.font = '700 22px ui-monospace, monospace';
    pctx.fillText(tag, 24, 48);
    pctx.fillStyle = TOKENS.colors.white;
    pctx.font = '600 28px system-ui, sans-serif';
    pctx.fillText(title, 24, 96);
    return toTexture(pc);
  });

  const dispose = () => {
    floor.dispose();
    providerScreen.dispose();
    gatewayScreen.dispose();
    consoleScreen.dispose();
    plates.forEach((p) => p.dispose());
  };

  return {
    floor,
    providerScreen,
    gatewayScreen,
    consoleScreen,
    plates,
    dispose,
  };
}
