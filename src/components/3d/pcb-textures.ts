import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';

/**
 * Generates paired albedo, metallic/roughness, and subtle copper trace maps
 * for the Thynx Labs multilayer cobalt PCB using TOKENS exclusively (no inline hex).
 */
export function createPcbTextures() {
  const width = 1024;
  const height = 640;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  // Matte-satin deep cobalt solder mask base
  const grad = aCtx.createRadialGradient(width * 0.56, height * 0.48, 40, width * 0.5, height * 0.5, width * 0.65);
  grad.addColorStop(0, TOKENS.colors.podSolarSilicon);
  grad.addColorStop(0.55, TOKENS.colors.navy);
  grad.addColorStop(1, TOKENS.colors.navyDeep);
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, width, height);

  // Roughness base (satin solder mask = ~0.58)
  rCtx.fillStyle = 'rgb(148, 148, 148)';
  rCtx.fillRect(0, 0, width, height);

  // Subtle internal ground-plane crosshatch grid
  aCtx.strokeStyle = TOKENS.colors.navyElevated;
  aCtx.lineWidth = 1;
  aCtx.globalAlpha = 0.55;
  for (let x = 24; x < width; x += 28) {
    aCtx.beginPath();
    aCtx.moveTo(x, 12);
    aCtx.lineTo(x, height - 12);
    aCtx.stroke();
  }
  for (let y = 24; y < height; y += 28) {
    aCtx.beginPath();
    aCtx.moveTo(12, y);
    aCtx.lineTo(width - 12, y);
    aCtx.stroke();
  }

  // Center BGA radial copper differential trace buses
  const cx = width * 0.5;
  const cy = height * 0.5;
  aCtx.globalAlpha = 0.9;
  rCtx.fillStyle = 'rgb(52, 52, 52)'; // shiny metallic traces

  const drawTrace = (pts: Array<[number, number]>, strokeColor: string, lw = 2) => {
    aCtx.strokeStyle = strokeColor;
    aCtx.lineWidth = lw;
    aCtx.lineCap = 'round';
    aCtx.lineJoin = 'round';
    aCtx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? aCtx.moveTo(x, y) : aCtx.lineTo(x, y)));
    aCtx.stroke();

    rCtx.strokeStyle = 'rgb(58, 58, 58)';
    rCtx.lineWidth = lw + 1;
    rCtx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? rCtx.moveTo(x, y) : rCtx.lineTo(x, y)));
    rCtx.stroke();

    const [ex, ey] = pts[pts.length - 1];
    aCtx.fillStyle = TOKENS.colors.podLedAmber;
    aCtx.beginPath();
    aCtx.arc(ex, ey, lw + 1.6, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.fillStyle = TOKENS.colors.navyDeep;
    aCtx.beginPath();
    aCtx.arc(ex, ey, Math.max(1, lw * 0.55), 0, Math.PI * 2);
    aCtx.fill();
  };

  // Multi-lane horizontal + 45-degree chamfered signal bundles around central module
  for (let lane = -5; lane <= 5; lane++) {
    const offset = lane * 11;
    const busColor = lane % 2 === 0 ? TOKENS.colors.podBlueprintGrid : TOKENS.colors.electric;
    // Left buses
    drawTrace(
      [
        [cx - 110, cy + offset],
        [cx - 210 - Math.abs(lane) * 9, cy + offset],
        [cx - 255 - Math.abs(lane) * 11, cy + offset + (lane >= 0 ? 45 : -45)],
        [cx - 380, cy + offset + (lane >= 0 ? 45 : -45)],
      ],
      busColor,
      1.8,
    );
    // Right buses
    drawTrace(
      [
        [cx + 110, cy + offset],
        [cx + 215 + Math.abs(lane) * 9, cy + offset],
        [cx + 265 + Math.abs(lane) * 11, cy + offset + (lane >= 0 ? 52 : -52)],
        [cx + 410, cy + offset + (lane >= 0 ? 52 : -52)],
      ],
      busColor,
      1.8,
    );
  }

  // Vertical differential buses + illuminated telemetry lines
  for (let lane = -4; lane <= 4; lane++) {
    const ox = lane * 14;
    const isCyan = lane === -2 || lane === 0 || lane === 2;
    const col = isCyan ? TOKENS.colors.podLedCyan : TOKENS.colors.electric;
    drawTrace(
      [
        [cx + ox, cy - 100],
        [cx + ox, cy - 190 - Math.abs(lane) * 8],
        [cx + ox + (lane >= 0 ? 38 : -38), cy - 230 - Math.abs(lane) * 8],
        [cx + ox + (lane >= 0 ? 38 : -38), cy - 280],
      ],
      col,
      isCyan ? 2.4 : 1.6,
    );
    drawTrace(
      [
        [cx + ox, cy + 100],
        [cx + ox, cy + 185 + Math.abs(lane) * 8],
        [cx + ox + (lane >= 0 ? 42 : -42), cy + 235 + Math.abs(lane) * 8],
        [cx + ox + (lane >= 0 ? 42 : -42), cy + 285],
      ],
      col,
      isCyan ? 2.4 : 1.6,
    );
  }

  // Silkscreen border & component reference lines
  aCtx.globalAlpha = 0.35;
  aCtx.strokeStyle = TOKENS.colors.podShellWhite;
  aCtx.lineWidth = 1.5;
  aCtx.strokeRect(18, 18, width - 36, height - 36);

  // Subtle silkscreen corner fiducials
  aCtx.globalAlpha = 0.65;
  aCtx.font = '600 13px monospace';
  aCtx.fillStyle = TOKENS.colors.mutedDark;
  aCtx.fillText('THYNX LABS // REV 4.2 EDGE-CORE', 36, 42);
  aCtx.fillText('J1-SENSOR-BUS', 52, height - 30);
  aCtx.fillText('PWR-RAIL-DC', width - 155, height - 30);
  aCtx.fillText('RF-BACKHAUL', width - 155, 42);

  aCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { map, roughnessMap };
}
