import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';

export interface ConceptTextures {
  ecgMonitor: THREE.CanvasTexture;
  dashboardMap: THREE.CanvasTexture;
  plinthGrid: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates crisp procedural CanvasTextures for 3D clinical screens, monitoring dashboards,
 * and architectural plinth markings without introducing external texture fetches or raw hex strings.
 */
export function createConceptTextures(): ConceptTextures {
  // 1. Live ECG & Multi-Vital Kiosk Monitor Screen (512x256)
  const ecgCanvas = document.createElement('canvas');
  ecgCanvas.width = 512;
  ecgCanvas.height = 256;
  const ectx = ecgCanvas.getContext('2d');
  if (ectx) {
    ectx.fillStyle = TOKENS.colors.navyDeep;
    ectx.fillRect(0, 0, 512, 256);

    // Subtle grid
    ectx.strokeStyle = TOKENS.colors.navyElevated;
    ectx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ectx.beginPath();
      ectx.moveTo(x, 0);
      ectx.lineTo(x, 256);
      ectx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ectx.beginPath();
      ectx.moveTo(0, y);
      ectx.lineTo(512, y);
      ectx.stroke();
    }

    // Header bar
    ectx.fillStyle = TOKENS.colors.navy;
    ectx.fillRect(0, 0, 512, 34);
    ectx.fillStyle = TOKENS.colors.podLedCyan;
    ectx.font = '600 13px sans-serif';
    ectx.fillText('QURA-I TELEMETRY // NODE-04', 16, 22);

    // ECG P-QRS-T Waveform Trace
    ectx.strokeStyle = TOKENS.colors.podLedCyan;
    ectx.lineWidth = 3;
    ectx.beginPath();
    const baseY = 104;
    for (let x = 16; x < 340; x += 2) {
      const cycle = (x - 16) % 72;
      let dy = 0;
      if (cycle >= 12 && cycle < 20) dy = -6 * Math.sin(((cycle - 12) / 8) * Math.PI);
      else if (cycle >= 28 && cycle < 32) dy = 9;
      else if (cycle >= 32 && cycle < 38) dy = -48 * Math.sin(((cycle - 32) / 6) * Math.PI);
      else if (cycle >= 38 && cycle < 43) dy = 16;
      else if (cycle >= 50 && cycle < 62) dy = -12 * Math.sin(((cycle - 50) / 12) * Math.PI);
      if (x === 16) ectx.moveTo(x, baseY + dy);
      else ectx.lineTo(x, baseY + dy);
    }
    ectx.stroke();

    // Pleth / SpO2 trace
    ectx.strokeStyle = TOKENS.colors.electric;
    ectx.lineWidth = 2.5;
    ectx.beginPath();
    for (let x = 16; x < 340; x += 3) {
      const wave = -Math.pow(Math.sin((x - 16) * 0.085), 2) * 26;
      if (x === 16) ectx.moveTo(x, 195 + wave);
      else ectx.lineTo(x, 195 + wave);
    }
    ectx.stroke();

    // Right metric tiles
    ectx.fillStyle = TOKENS.colors.navyElevated;
    ectx.fillRect(362, 48, 134, 86);
    ectx.fillRect(362, 148, 134, 86);

    ectx.fillStyle = TOKENS.colors.mutedDark;
    ectx.font = '500 12px sans-serif';
    ectx.fillText('HEART RATE', 376, 70);
    ectx.fillText('SPO2 LEVEL', 376, 170);

    ectx.fillStyle = TOKENS.colors.white;
    ectx.font = '700 32px sans-serif';
    ectx.fillText('72', 376, 114);
    ectx.fillStyle = TOKENS.colors.podLedCyan;
    ectx.fillText('99%', 376, 214);
  }
  const ecgMonitor = new THREE.CanvasTexture(ecgCanvas);
  ecgMonitor.colorSpace = THREE.SRGBColorSpace;
  ecgMonitor.anisotropy = 4;

  // 2. Hospital Command & Analytics Console Texture (512x256)
  const dashCanvas = document.createElement('canvas');
  dashCanvas.width = 512;
  dashCanvas.height = 256;
  const dctx = dashCanvas.getContext('2d');
  if (dctx) {
    dctx.fillStyle = TOKENS.colors.navyDeep;
    dctx.fillRect(0, 0, 512, 256);

    dctx.fillStyle = TOKENS.colors.navyElevated;
    dctx.fillRect(18, 18, 224, 220);
    dctx.fillRect(256, 18, 238, 102);
    dctx.fillRect(256, 134, 238, 104);

    // Mini status bars on left pane
    const bars = [0.76, 0.92, 0.58, 0.88, 0.68];
    bars.forEach((ratio, idx) => {
      const y = 52 + idx * 34;
      dctx.fillStyle = TOKENS.colors.podRackMetal;
      dctx.fillRect(34, y, 188, 12);
      dctx.fillStyle = idx % 2 === 0 ? TOKENS.colors.podLedCyan : TOKENS.colors.connectAccent;
      dctx.fillRect(34, y, Math.round(188 * ratio), 12);
    });

    // Trend chart line
    dctx.strokeStyle = TOKENS.colors.podLedAmber;
    dctx.lineWidth = 3;
    dctx.beginPath();
    [270, 315, 360, 405, 450, 482].forEach((x, i) => {
      const y = [92, 74, 84, 52, 60, 42][i];
      if (i === 0) dctx.moveTo(x, y);
      else dctx.lineTo(x, y);
    });
    dctx.stroke();

    // Active nodes indicator dots
    for (let k = 0; k < 4; k++) {
      dctx.fillStyle = k === 3 ? TOKENS.colors.podLedAmber : TOKENS.colors.podLedCyan;
      dctx.beginPath();
      dctx.arc(286 + k * 54, 186, 12, 0, Math.PI * 2);
      dctx.fill();
    }
  }
  const dashboardMap = new THREE.CanvasTexture(dashCanvas);
  dashboardMap.colorSpace = THREE.SRGBColorSpace;
  dashboardMap.anisotropy = 4;

  // 3. Radial Telemetry Deck Texture (512x512)
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gctx = gridCanvas.getContext('2d');
  if (gctx) {
    gctx.fillStyle = TOKENS.colors.navyDeep;
    gctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;
    gctx.strokeStyle = TOKENS.colors.podBlueprintGrid;
    gctx.lineWidth = 1.5;
    for (let r = 48; r <= 240; r += 48) {
      gctx.beginPath();
      gctx.arc(cx, cy, r, 0, Math.PI * 2);
      gctx.stroke();
    }
    for (let a = 0; a < 12; a++) {
      const rad = (a * Math.PI) / 6;
      gctx.beginPath();
      gctx.moveTo(cx, cy);
      gctx.lineTo(cx + Math.cos(rad) * 248, cy + Math.sin(rad) * 248);
      gctx.stroke();
    }
  }
  const plinthGrid = new THREE.CanvasTexture(gridCanvas);
  plinthGrid.colorSpace = THREE.SRGBColorSpace;
  plinthGrid.anisotropy = 4;

  return {
    ecgMonitor,
    dashboardMap,
    plinthGrid,
    dispose: () => {
      ecgMonitor.dispose();
      dashboardMap.dispose();
      plinthGrid.dispose();
    },
  };
}
