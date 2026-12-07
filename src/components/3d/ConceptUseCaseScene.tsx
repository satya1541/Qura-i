'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { createConceptTextures } from './concept-textures';

interface ConceptUseCaseSceneProps {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  forcedStage?: number;
  onStageChange?: (stageIndex: number) => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Full-page 4-stage architectural Three.js product use-case showcase:
 * - Stage 1: Rural & Remote Smart Sub-Centres (detailed container pod, solar roof & orbital satellite)
 * - Stage 2: Campus & Occupational Medical Stations (sliding doors open onto exam suite, triage kiosk & honeycomb edge unit)
 * - Stage 3: Hospital & Clinic Interoperability Hub (multi-wing hospital, Hybrid AI core & specialist monitor consoles)
 * - Stage 4: District Hub-and-Spoke Command Fleet (topographic mesh terrain + central tower + heterogeneous field spokes)
 */
export function ConceptUseCaseScene({
  tier,
  scrollProgressRef,
  pointerRef,
  forcedStage,
  onStageChange,
}: ConceptUseCaseSceneProps) {
  const { camera, size } = useThree();
  const lastStageRef = useRef(-1);
  const smoothedProgressRef = useRef(0);

  const rootRef = useRef<THREE.Group>(null);
  const plinthGroupRef = useRef<THREE.Group>(null);

  // Stage 1 & 2 Refs
  const podAssemblyRef = useRef<THREE.Group>(null);
  const cornerPostsRef = useRef<THREE.InstancedMesh>(null);
  const rearRibsRef = useRef<THREE.InstancedMesh>(null);
  const solarPanelsRef = useRef<THREE.InstancedMesh>(null);
  const batteryCellsRef = useRef<THREE.InstancedMesh>(null);
  const solarWingLeftRef = useRef<THREE.Group>(null);
  const solarWingRightRef = useRef<THREE.Group>(null);
  const doorLeftRef = useRef<THREE.Group>(null);
  const doorRightRef = useRef<THREE.Group>(null);
  const hvacFanRef = useRef<THREE.Group>(null);

  const satGroupRef = useRef<THREE.Group>(null);
  const satOrbiterRef = useRef<THREE.Group>(null);
  const uplinkPacketsRef = useRef<THREE.InstancedMesh>(null);

  const campusExtrasRef = useRef<THREE.Group>(null);
  const edgeRotorRef = useRef<THREE.Group>(null);
  const kioskRingRef = useRef<THREE.Mesh>(null);

  // Stage 3 Refs
  const hospitalSaasRef = useRef<THREE.Group>(null);
  const gatewaySpinRef = useRef<THREE.Group>(null);
  const gyroOuterRef = useRef<THREE.Mesh>(null);
  const gyroInnerRef = useRef<THREE.Mesh>(null);
  const saasPacketsRef = useRef<THREE.InstancedMesh>(null);

  // Stage 4 Refs
  const fleetGroupRef = useRef<THREE.Group>(null);
  const fleetBeaconRingRef = useRef<THREE.Group>(null);
  const fleetPacketsRef = useRef<THREE.InstancedMesh>(null);

  const lookTargetRef = useRef(new THREE.Vector3(0, 0.35, 0));
  const scratchRef = useRef({
    dummyVec: new THREE.Vector3(),
    dummyObj: new THREE.Object3D(),
    camTargetVec: new THREE.Vector3(),
    camLookTargetVec: new THREE.Vector3(),
    camForward: new THREE.Vector3(),
    camRight: new THREE.Vector3(),
    worldUp: new THREE.Vector3(0, 1, 0),
    camPresets: [
      new THREE.Vector3(-4.5, 2.35, 6.9),
      new THREE.Vector3(3.2, 2.05, 6.5),
      new THREE.Vector3(0.4, 3.25, 7.6),
      new THREE.Vector3(-5.0, 4.1, 8.2),
    ] as const,
  });

  const textures = useMemo(() => createConceptTextures(), []);
  const [logoTexture, setLogoTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load('/images/logos/qura-white.webp', (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setLogoTexture(tex);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      logoTexture?.dispose();
    };
  }, [logoTexture]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const materials = useMemo(() => {
    return {
      frameBlue: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podFrameBlue,
        metalness: 0.48,
        roughness: 0.32,
      }),
      shellWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podShellWhite,
        metalness: 0.14,
        roughness: 0.46,
      }),
      graphite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.graphite,
        metalness: 0.52,
        roughness: 0.38,
      }),
      rackMetal: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podRackMetal,
        metalness: 0.68,
        roughness: 0.3,
      }),
      brushedMetal: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarFrame,
        metalness: 0.78,
        roughness: 0.25,
      }),
      solarSilicon: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarSilicon,
        metalness: 0.62,
        roughness: 0.18,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: TOKENS.colors.podGlass,
        metalness: 0.08,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
      bedLinen: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podBedLinen,
        metalness: 0.04,
        roughness: 0.85,
      }),
      interiorFloor: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.offwhite,
        metalness: 0.08,
        roughness: 0.6,
      }),
      ledCyan: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedCyan,
        emissive: TOKENS.colors.podLedCyan,
        emissiveIntensity: 1.7,
        roughness: 0.2,
      }),
      ledWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.white,
        emissive: TOKENS.colors.white,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
      connectCore: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.connectAccent,
        emissive: TOKENS.colors.connectAccent,
        emissiveIntensity: 0.9,
        metalness: 0.35,
        roughness: 0.22,
      }),
      connectWire: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podAccent,
        wireframe: true,
        emissive: TOKENS.colors.podAccent,
        emissiveIntensity: 0.5,
      }),
      conduitTube: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.electric,
        emissive: TOKENS.colors.electric,
        emissiveIntensity: 0.42,
        metalness: 0.32,
        roughness: 0.3,
        transparent: true,
        opacity: 0.78,
      }),
      amberLed: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedAmber,
        emissive: TOKENS.colors.podLedAmber,
        emissiveIntensity: 1.35,
        roughness: 0.22,
      }),
      plinthDeck: new THREE.MeshStandardMaterial({
        map: textures.plinthGrid,
        metalness: 0.3,
        roughness: 0.68,
      }),
      ecgScreen: new THREE.MeshBasicMaterial({
        map: textures.ecgMonitor,
      }),
      dashScreen: new THREE.MeshBasicMaterial({
        map: textures.dashboardMap,
      }),
      terrainWire: new THREE.MeshBasicMaterial({
        color: TOKENS.colors.podBlueprintGrid,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      }),
      terrainSolid: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyDeep,
        metalness: 0.25,
        roughness: 0.85,
      }),
    };
  }, [textures]);

  const geometries = useMemo(() => {
    // 1. Parabolic satellite dish
    const dishPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 8; i++) {
      const r = (i / 8) * 0.36;
      dishPts.push(new THREE.Vector2(r, r * r * 0.95));
    }
    const dish = new THREE.LatheGeometry(dishPts, tier === 'high' ? 24 : 14);

    // 2. Uplink optical arc from pod roof dish -> orbital satellite
    const uplinkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.18, 1.48, -0.52),
      new THREE.Vector3(0.95, 2.02, -0.25),
      new THREE.Vector3(0.45, 2.35, -0.05),
      new THREE.Vector3(-0.15, 2.52, 0.12),
    ]);
    const uplinkTube = new THREE.TubeGeometry(uplinkCurve, 28, 0.018, 8, false);

    // 3. Stage 3 Hospital SaaS 4 arched fiber lanes
    const saasCurves = [
      // Hospital main -> Gateway
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.45, 0.45, -0.45),
        new THREE.Vector3(-1.25, 1.38, -0.18),
        new THREE.Vector3(0, 0.85, 0),
      ]),
      // Hospital lab annex -> Gateway
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.15, 0.22, 1.35),
        new THREE.Vector3(-1.05, 1.05, 0.72),
        new THREE.Vector3(0, 0.85, 0),
      ]),
      // Gateway -> Specialist Console 1
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.85, 0),
        new THREE.Vector3(1.25, 1.32, -0.35),
        new THREE.Vector3(2.45, 0.28, -0.82),
      ]),
      // Gateway -> Specialist Console 2
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.85, 0),
        new THREE.Vector3(1.2, 1.15, 0.58),
        new THREE.Vector3(2.35, 0.28, 1.25),
      ]),
    ];
    const saasTubes = saasCurves.map((c) => new THREE.TubeGeometry(c, 26, 0.02, 8, false));

    // 4. Stage 4 Topographic Terrain Mesh (hills rising subtly around central valley plateau)
    const terrain = new THREE.PlaneGeometry(11.6, 9.2, tier === 'high' ? 34 : 20, tier === 'high' ? 28 : 16);
    terrain.rotateX(-Math.PI / 2);
    const pos = terrain.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const r = Math.hypot(vx, vz);
      const valleyFlatten = smoothstep(1.3, 3.6, r);
      const ridge =
        (Math.sin(vx * 0.72) * Math.cos(vz * 0.85) * 0.42 +
          Math.sin(vx * 1.35 + vz * 0.9) * 0.16) *
        valleyFlatten;
      pos.setY(i, ridge - 0.76);
    }
    terrain.computeVertexNormals();

    // 5. Stage 4 6-spoke regional deployment sites perched at terrain heights
    const spokePositions: Array<[number, number, number]> = Array.from({ length: 6 }, (_, i) => {
      const ang = (i * Math.PI * 2) / 6 + Math.PI / 8;
      const rad = i % 2 === 0 ? 3.25 : 2.85;
      const sx = Math.cos(ang) * rad;
      const sz = Math.sin(ang) * rad;
      const valleyFlatten = smoothstep(1.3, 3.6, Math.hypot(sx, sz));
      const sy =
        (Math.sin(sx * 0.72) * Math.cos(sz * 0.85) * 0.42 +
          Math.sin(sx * 1.35 + sz * 0.9) * 0.16) *
          valleyFlatten -
        0.72;
      return [sx, sy, sz];
    });
    const spokeCurves = spokePositions.map(
      ([sx, sy, sz]) =>
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.35, 0),
          new THREE.Vector3(sx * 0.5, Math.max(0.85, sy + 1.1), sz * 0.5),
          new THREE.Vector3(sx, sy + 0.38, sz),
        ]),
    );
    const spokeTubes = spokeCurves.map((c) => new THREE.TubeGeometry(c, 22, 0.017, 6, false));

    return {
      dish,
      uplinkCurve,
      uplinkTube,
      saasCurves,
      saasTubes,
      terrain,
      spokePositions,
      spokeCurves,
      spokeTubes,
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      geometries.dish.dispose();
      geometries.uplinkTube.dispose();
      geometries.saasTubes.forEach((t) => t.dispose());
      geometries.terrain.dispose();
      geometries.spokeTubes.forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  // Populate instanced architectural container details
  const L = 3.6;
  const W = 1.9;
  const H = 1.56;
  const halfL = L / 2;
  const halfW = W / 2;
  const halfH = H / 2;

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (cornerPostsRef.current) {
      const corners: Array<[number, number]> = [
        [-halfL + 0.06, -halfW + 0.06],
        [halfL - 0.06, -halfW + 0.06],
        [-halfL + 0.06, halfW - 0.06],
        [halfL - 0.06, halfW - 0.06],
      ];
      corners.forEach(([x, z], idx) => {
        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cornerPostsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      cornerPostsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rearRibsRef.current) {
      const ribCount = 18;
      const step = (L - 0.28) / ribCount;
      for (let i = 0; i < ribCount; i++) {
        dummy.position.set(-halfL + 0.14 + i * step + step / 2, 0, -halfW + 0.03);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rearRibsRef.current.setMatrixAt(i, dummy.matrix);
      }
      rearRibsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (solarPanelsRef.current) {
      const count = 6;
      const spacing = (L - 0.5) / count;
      for (let i = 0; i < count; i++) {
        dummy.position.set(-halfL + 0.25 + i * spacing + spacing / 2, halfH + 0.18, -0.02);
        dummy.rotation.set(0.2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        solarPanelsRef.current.setMatrixAt(i, dummy.matrix);
      }
      solarPanelsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (batteryCellsRef.current) {
      for (let i = 0; i < 5; i++) {
        dummy.position.set(-halfL + 0.16, -0.44 + i * 0.21, 0.26);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        batteryCellsRef.current.setMatrixAt(i, dummy.matrix);
      }
      batteryCellsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [L, halfL, halfW, halfH]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scrollDt = Math.min(delta, 0.12);
    const elapsed = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-10.0 * scrollDt);
    const {
      dummyVec,
      dummyObj,
      camTargetVec,
      camLookTargetVec,
      camForward,
      camRight,
      worldUp,
      camPresets,
    } = scratchRef.current;

    const rawProgress =
      typeof forcedStage === 'number'
        ? [0.05, 0.36, 0.62, 0.9][Math.max(0, Math.min(3, forcedStage))]
        : scrollProgressRef.current;

    smoothedProgressRef.current = THREE.MathUtils.lerp(smoothedProgressRef.current, rawProgress, damp);
    const p = smoothedProgressRef.current;

    const stageIdx = p < 0.23 ? 0 : p < 0.49 ? 1 : p < 0.74 ? 2 : 3;
    if (stageIdx !== lastStageRef.current) {
      lastStageRef.current = stageIdx;
      onStageChange?.(stageIdx);
    }

    // Continuous overlap curves
    const w0 = 1 - smoothstep(0.18, 0.3, p);
    const w1 = smoothstep(0.16, 0.28, p) * (1 - smoothstep(0.44, 0.56, p));
    const w2 = smoothstep(0.42, 0.54, p) * (1 - smoothstep(0.69, 0.81, p));
    const w3 = smoothstep(0.69, 0.81, p);

    const podPresence = Math.max(0, Math.min(1, w0 + w1));

    // 1. Container pod + animated glazed doors & solar extensions
    if (podAssemblyRef.current) {
      podAssemblyRef.current.visible = podPresence > 0.02;
      podAssemblyRef.current.scale.setScalar(THREE.MathUtils.lerp(0.2, 1, podPresence));
      podAssemblyRef.current.position.y = THREE.MathUtils.lerp(-0.95, 0.08, podPresence);
    }

    if (doorLeftRef.current && doorRightRef.current) {
      // Doors slide open cleanly in Stage 2 (Campus) revealing interior clinic equipment!
      const doorOpen = w1 * 0.44;
      doorLeftRef.current.position.x = -0.27 - doorOpen;
      doorRightRef.current.position.x = 0.27 + doorOpen;
    }

    if (solarWingLeftRef.current && solarWingRightRef.current) {
      const wingDeploy = w0;
      solarWingLeftRef.current.scale.setScalar(Math.max(0.001, wingDeploy));
      solarWingRightRef.current.scale.setScalar(Math.max(0.001, wingDeploy));
      solarWingLeftRef.current.rotation.z = 0.26 * wingDeploy;
      solarWingRightRef.current.rotation.z = -0.26 * wingDeploy;
    }

    if (hvacFanRef.current) {
      hvacFanRef.current.rotation.x += dt * 4.5;
    }

    // Stage 1 Orbital Satellite & Telemetry Arc
    if (satGroupRef.current) {
      satGroupRef.current.visible = w0 > 0.04;
      satGroupRef.current.scale.setScalar(Math.max(0.001, w0));
    }
    if (satOrbiterRef.current) {
      satOrbiterRef.current.rotation.y = elapsed * 0.45;
      satOrbiterRef.current.position.y = 2.52 + Math.sin(elapsed * 1.4) * 0.05;
    }
    if (uplinkPacketsRef.current) {
      const vis = w0 > 0.06;
      uplinkPacketsRef.current.visible = vis;
      if (vis) {
        const count = 14;
        for (let i = 0; i < count; i++) {
          const u = (elapsed * 0.36 + i / count) % 1;
          geometries.uplinkCurve.getPoint(u, dummyVec);
          dummyObj.position.copy(dummyVec);
          dummyObj.scale.setScalar((0.55 + Math.sin(u * Math.PI) * 0.55) * w0);
          dummyObj.updateMatrix();
          uplinkPacketsRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        uplinkPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Stage 2 Campus Kiosk + Edge Honeycomb Compute Unit + Scanning Pulse
    if (campusExtrasRef.current) {
      campusExtrasRef.current.visible = w1 > 0.04;
      campusExtrasRef.current.scale.setScalar(Math.max(0.001, w1));
    }
    if (edgeRotorRef.current) {
      edgeRotorRef.current.rotation.y -= dt * 5.2;
    }
    if (kioskRingRef.current) {
      const pulse = 1 + (Math.sin(elapsed * 2.2) * 0.08 + 0.08);
      kioskRingRef.current.scale.set(pulse, pulse, 1);
    }

    // Stage 3 Hospital & Clinic Interoperability Hub
    if (hospitalSaasRef.current) {
      hospitalSaasRef.current.visible = w2 > 0.03;
      hospitalSaasRef.current.scale.setScalar(Math.max(0.001, w2));
      hospitalSaasRef.current.position.y = THREE.MathUtils.lerp(-0.6, 0, w2);
    }
    if (gatewaySpinRef.current) {
      gatewaySpinRef.current.rotation.y = elapsed * 0.55;
    }
    if (gyroOuterRef.current && gyroInnerRef.current) {
      gyroOuterRef.current.rotation.z = elapsed * 0.7;
      gyroOuterRef.current.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.4) * 0.25;
      gyroInnerRef.current.rotation.y = -elapsed * 0.85;
    }
    if (saasPacketsRef.current) {
      const vis = w2 > 0.06;
      saasPacketsRef.current.visible = vis;
      if (vis) {
        let idx = 0;
        for (let c = 0; c < 4; c++) {
          for (let k = 0; k < 5; k++) {
            const u = (elapsed * 0.38 + k / 5 + c * 0.14) % 1;
            geometries.saasCurves[c].getPoint(u, dummyVec);
            dummyObj.position.copy(dummyVec);
            dummyObj.scale.setScalar(0.85 * w2);
            dummyObj.updateMatrix();
            saasPacketsRef.current.setMatrixAt(idx++, dummyObj.matrix);
          }
        }
        saasPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Stage 4 District Hub-and-Spoke Command Fleet
    if (fleetGroupRef.current) {
      fleetGroupRef.current.visible = w3 > 0.03;
      fleetGroupRef.current.scale.setScalar(Math.max(0.001, w3));
      fleetGroupRef.current.position.y = THREE.MathUtils.lerp(-0.75, 0, w3);
    }
    if (fleetBeaconRingRef.current) {
      fleetBeaconRingRef.current.rotation.y = -elapsed * 0.48;
    }
    if (fleetPacketsRef.current) {
      const vis = w3 > 0.06;
      fleetPacketsRef.current.visible = vis;
      if (vis) {
        let idx = 0;
        for (let spoke = 0; spoke < 6; spoke++) {
          for (let k = 0; k < 4; k++) {
            const u = (elapsed * 0.42 + k / 4 + spoke * 0.11) % 1;
            geometries.spokeCurves[spoke].getPoint(u, dummyVec);
            dummyObj.position.copy(dummyVec);
            dummyObj.scale.setScalar(0.82 * w3);
            dummyObj.updateMatrix();
            fleetPacketsRef.current.setMatrixAt(idx++, dummyObj.matrix);
          }
        }
        fleetPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (plinthGroupRef.current) {
      plinthGroupRef.current.rotation.y = elapsed * 0.04;
    }

    // Camera-relative framing placing 3D diorama cleanly right of desktop card & centered on mobile
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const distScale = size.width < 640 ? 1.54 : size.width < 1024 ? 1.22 : 1.0;
    const lookY = THREE.MathUtils.lerp(
      size.width < 640 ? 0.95 : 0.48,
      size.width < 640 ? 0.85 : 0.35,
      w3,
    );

    const wNorm = Math.max(0.0001, w0 + w1 + w2 + w3);
    camTargetVec
      .set(0, 0, 0)
      .addScaledVector(camPresets[0], w0 / wNorm)
      .addScaledVector(camPresets[1], w1 / wNorm)
      .addScaledVector(camPresets[2], w2 / wNorm)
      .addScaledVector(camPresets[3], w3 / wNorm)
      .multiplyScalar(distScale);

    camForward.set(-camTargetVec.x, 0, -camTargetVec.z).normalize();
    camRight.crossVectors(camForward, worldUp).normalize();
    const screenShiftLeft = size.width >= 1024 ? 1.15 : 0;

    camTargetVec.addScaledVector(camRight, -screenShiftLeft * 0.5);
    camTargetVec.set(camTargetVec.x + px * 0.42, camTargetVec.y + py * 0.24, camTargetVec.z);
    camera.position.lerp(camTargetVec, damp);

    camLookTargetVec.set(px * 0.12, lookY, 0).addScaledVector(camRight, -screenShiftLeft);
    lookTargetRef.current.lerp(camLookTargetVec, damp);
    camera.lookAt(lookTargetRef.current);
  });

  return (
    <group ref={rootRef} position={[0, -0.35, 0]}>
      {/* Ground Radial Plinth */}
      <group ref={plinthGroupRef}>
        <mesh position={[0, -0.74, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={tier === 'high'} material={materials.plinthDeck}>
          <circleGeometry args={[4.4, 48]} />
        </mesh>
        <mesh position={[0, -0.73, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.ledCyan}>
          <torusGeometry args={[2.9, 0.014, 8, 64]} />
        </mesh>
        <mesh position={[0, -0.73, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.frameBlue}>
          <torusGeometry args={[4.38, 0.022, 8, 64]} />
        </mesh>
      </group>

      {/* ==================== STAGE 1 & 2: DETAILED QURA-POD INFRASTRUCTURE ==================== */}
      <group ref={podAssemblyRef}>
        {/* Chamfered Site Plinth & Access Entry Step */}
        <mesh position={[0, -halfH - 0.04, 0]} receiveShadow={tier === 'high'} material={materials.graphite}>
          <boxGeometry args={[L + 0.55, 0.16, W + 0.55]} />
        </mesh>
        <mesh position={[0, -halfH - 0.02, halfW + 0.22]} material={materials.brushedMetal}>
          <boxGeometry args={[1.35, 0.12, 0.36]} />
        </mesh>

        {/* Cobalt Container Frame & Floor Deck */}
        <mesh position={[0, -halfH + 0.04, 0]} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.09, W]} />
        </mesh>
        <mesh position={[0, -halfH + 0.09, 0]} receiveShadow={tier === 'high'} material={materials.interiorFloor}>
          <boxGeometry args={[L - 0.14, 0.02, W - 0.14]} />
        </mesh>

        <instancedMesh ref={cornerPostsRef} args={[undefined, undefined, 4]} castShadow={tier === 'high'} material={materials.frameBlue}>
          <boxGeometry args={[0.1, H, 0.1]} />
        </instancedMesh>

        {/* Top ISO Perimeter Beams & Roof Deck */}
        <mesh position={[0, halfH - 0.05, halfW - 0.04]} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.1, 0.08]} />
        </mesh>
        <mesh position={[0, halfH - 0.05, -halfW + 0.04]} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.1, 0.08]} />
        </mesh>
        <mesh position={[-halfL + 0.04, halfH - 0.05, 0]} material={materials.frameBlue}>
          <boxGeometry args={[0.08, 0.1, W]} />
        </mesh>
        <mesh position={[halfL - 0.04, halfH - 0.05, 0]} material={materials.frameBlue}>
          <boxGeometry args={[0.08, 0.1, W]} />
        </mesh>
        <mesh position={[0, halfH - 0.01, 0]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[L - 0.08, 0.07, W - 0.08]} />
        </mesh>

        {/* Rear Corrugated Wall & Side Solid Wall */}
        <mesh position={[0, 0, -halfW + 0.05]} material={materials.shellWhite}>
          <boxGeometry args={[L - 0.12, H - 0.16, 0.05]} />
        </mesh>
        <instancedMesh ref={rearRibsRef} args={[undefined, undefined, 18]} material={materials.shellWhite}>
          <boxGeometry args={[0.09, H - 0.2, 0.04]} />
        </instancedMesh>
        <mesh position={[halfL - 0.05, 0, 0]} material={materials.shellWhite}>
          <boxGeometry args={[0.05, H - 0.16, W - 0.14]} />
        </mesh>
        <mesh position={[-halfL + 0.05, 0, -0.35]} material={materials.shellWhite}>
          <boxGeometry args={[0.05, H - 0.16, 0.9]} />
        </mesh>

        {/* Front Facade Side Panels, Window Framing, Branding & Sliding Doors */}
        <mesh position={[-1.42, 0, halfW - 0.04]} material={materials.shellWhite}>
          <boxGeometry args={[0.68, H - 0.16, 0.05]} />
        </mesh>
        <mesh position={[1.42, 0, halfW - 0.04]} material={materials.shellWhite}>
          <boxGeometry args={[0.68, H - 0.16, 0.05]} />
        </mesh>
        <mesh position={[-0.82, -0.38, halfW - 0.04]} material={materials.shellWhite}>
          <boxGeometry args={[0.56, 0.62, 0.05]} />
        </mesh>
        <mesh position={[0.82, -0.38, halfW - 0.04]} material={materials.shellWhite}>
          <boxGeometry args={[0.56, 0.62, 0.05]} />
        </mesh>
        {/* Observation Side Windows */}
        <mesh position={[-0.82, 0.22, halfW - 0.04]} material={materials.glass}>
          <boxGeometry args={[0.52, 0.68, 0.025]} />
        </mesh>
        <mesh position={[0.82, 0.22, halfW - 0.04]} material={materials.glass}>
          <boxGeometry args={[0.52, 0.68, 0.025]} />
        </mesh>

        {/* Glazed Sliding Center Entry Doors */}
        <group ref={doorLeftRef} position={[-0.27, -0.05, halfW - 0.03]}>
          <mesh material={materials.glass}>
            <boxGeometry args={[0.52, 1.32, 0.025]} />
          </mesh>
          <mesh position={[-0.25, 0, 0]} material={materials.graphite}>
            <boxGeometry args={[0.035, 1.34, 0.04]} />
          </mesh>
          <mesh position={[0.2, 0, 0.025]} material={materials.brushedMetal}>
            <boxGeometry args={[0.025, 0.22, 0.025]} />
          </mesh>
        </group>

        <group ref={doorRightRef} position={[0.27, -0.05, halfW - 0.03]}>
          <mesh material={materials.glass}>
            <boxGeometry args={[0.52, 1.32, 0.025]} />
          </mesh>
          <mesh position={[0.25, 0, 0]} material={materials.graphite}>
            <boxGeometry args={[0.035, 1.34, 0.04]} />
          </mesh>
          <mesh position={[-0.2, 0, 0.025]} material={materials.brushedMetal}>
            <boxGeometry args={[0.025, 0.22, 0.025]} />
          </mesh>
        </group>

        {/* Backlit QurA-I Fascia Signage Plate & Entry Accent LEDs */}
        <mesh position={[0, halfH - 0.16, halfW + 0.01]} material={materials.graphite}>
          <boxGeometry args={[1.18, 0.22, 0.03]} />
        </mesh>
        {logoTexture && (
          <mesh position={[0, halfH - 0.16, halfW + 0.03]}>
            <planeGeometry args={[1.02, 0.17]} />
            <meshBasicMaterial map={logoTexture} transparent />
          </mesh>
        )}
        <mesh position={[-1.16, 0.22, halfW + 0.01]} material={materials.ledCyan}>
          <boxGeometry args={[0.035, 0.28, 0.02]} />
        </mesh>
        <mesh position={[1.16, 0.22, halfW + 0.01]} material={materials.ledCyan}>
          <boxGeometry args={[0.035, 0.28, 0.02]} />
        </mesh>

        {/* Detailed Illuminated Clinical Interior (Exam Bed, Lamp, Diagnostics Bench, ECG Monitor) */}
        <group>
          {/* Ceiling LED strips */}
          <mesh position={[-0.65, halfH - 0.09, 0]} material={materials.ledWhite}>
            <boxGeometry args={[0.06, 0.02, 1.1]} />
          </mesh>
          <mesh position={[0.65, halfH - 0.09, 0]} material={materials.ledWhite}>
            <boxGeometry args={[0.06, 0.02, 1.1]} />
          </mesh>
          {/* Exam Bed Frame + Mattress + Articulated Surgical Lamp */}
          <mesh position={[-0.22, -0.45, -0.25]} material={materials.rackMetal}>
            <boxGeometry args={[1.05, 0.26, 0.52]} />
          </mesh>
          <mesh position={[-0.22, -0.28, -0.25]} material={materials.bedLinen}>
            <boxGeometry args={[1.02, 0.09, 0.48]} />
          </mesh>
          <mesh position={[-0.58, -0.21, -0.25]} material={materials.shellWhite}>
            <boxGeometry args={[0.2, 0.05, 0.36]} />
          </mesh>
          <mesh position={[-0.5, 0.22, -0.48]} material={materials.brushedMetal}>
            <cylinderGeometry args={[0.02, 0.02, 0.65, 8]} />
          </mesh>
          <mesh position={[-0.3, 0.48, -0.35]} rotation={[0.4, 0, -0.2]} material={materials.ledWhite}>
            <cylinderGeometry args={[0.1, 0.14, 0.05, 16]} />
          </mesh>
          {/* Multiparameter Clinical Monitor & ECG Texture Screen */}
          <mesh position={[0.58, -0.38, -0.18]} material={materials.shellWhite}>
            <boxGeometry args={[0.28, 0.58, 0.26]} />
          </mesh>
          <mesh position={[0.58, 0.06, -0.18]} material={materials.rackMetal}>
            <boxGeometry args={[0.38, 0.26, 0.04]} />
          </mesh>
          <mesh position={[0.58, 0.06, -0.155]} material={materials.ecgScreen}>
            <planeGeometry args={[0.34, 0.21]} />
          </mesh>
          {/* Diagnostics Bench + Analyzer Box */}
          <mesh position={[1.22, -0.35, -0.28]} material={materials.shellWhite}>
            <boxGeometry args={[0.8, 0.56, 0.46]} />
          </mesh>
          <mesh position={[1.18, 0.04, -0.28]} material={materials.rackMetal}>
            <boxGeometry args={[0.28, 0.24, 0.24]} />
          </mesh>
          <mesh position={[1.18, 0.06, -0.155]} material={materials.dashScreen}>
            <planeGeometry args={[0.22, 0.13]} />
          </mesh>
        </group>

        {/* Left Glass UPS & Battery Telemetry Bay */}
        <mesh position={[-halfL + 0.14, 0, 0.26]} material={materials.rackMetal}>
          <boxGeometry args={[0.22, H - 0.24, 0.88]} />
        </mesh>
        <instancedMesh ref={batteryCellsRef} args={[undefined, undefined, 5]} material={materials.graphite}>
          <boxGeometry args={[0.16, 0.13, 0.56]} />
        </instancedMesh>
        <mesh position={[-halfL + 0.02, 0.18, 0.42]} material={materials.amberLed}>
          <boxGeometry args={[0.03, 0.24, 0.16]} />
        </mesh>
        <mesh position={[-halfL - 0.01, 0.02, 0.26]} material={materials.glass}>
          <boxGeometry args={[0.03, H - 0.28, 0.9]} />
        </mesh>

        {/* Right HVAC Condenser & Rotating Fan */}
        <mesh position={[halfL + 0.14, -0.28, 0.1]} material={materials.shellWhite}>
          <boxGeometry args={[0.24, 0.56, 0.68]} />
        </mesh>
        <group ref={hvacFanRef} position={[halfL + 0.265, -0.28, 0.18]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rackMetal}>
            <cylinderGeometry args={[0.18, 0.18, 0.03, 18]} />
          </mesh>
          <mesh material={materials.brushedMetal}>
            <boxGeometry args={[0.03, 0.28, 0.03]} />
          </mesh>
          <mesh material={materials.brushedMetal}>
            <boxGeometry args={[0.03, 0.03, 0.28]} />
          </mesh>
        </group>

        {/* Rooftop 6-Panel Photovoltaic Rack + Deployable Wings */}
        <mesh position={[0, halfH + 0.08, 0]} material={materials.brushedMetal}>
          <boxGeometry args={[L - 0.42, 0.04, 1.05]} />
        </mesh>
        <instancedMesh ref={solarPanelsRef} args={[undefined, undefined, 6]} castShadow={tier === 'high'} material={materials.solarSilicon}>
          <boxGeometry args={[0.46, 0.035, 1.1]} />
        </instancedMesh>

        <group ref={solarWingLeftRef} position={[-1.05, halfH + 0.18, 0]}>
          <mesh position={[-0.45, 0, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[0.92, 0.03, 1.05]} />
          </mesh>
          <mesh position={[-0.45, 0.025, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[0.85, 0.02, 0.96]} />
          </mesh>
        </group>
        <group ref={solarWingRightRef} position={[1.05, halfH + 0.18, 0]}>
          <mesh position={[0.45, 0, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[0.92, 0.03, 1.05]} />
          </mesh>
          <mesh position={[0.45, 0.025, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[0.85, 0.02, 0.96]} />
          </mesh>
        </group>
      </group>

      {/* Stage 1 Dish + Orbital Relay Satellite + Optical Arc */}
      <group ref={satGroupRef}>
        <group position={[1.18, 1.06, -0.52]}>
          <mesh material={materials.brushedMetal}>
            <cylinderGeometry args={[0.03, 0.04, 0.36, 10]} />
          </mesh>
          <mesh geometry={geometries.dish} position={[0, 0.22, 0]} rotation={[0.7, 0.2, -0.25]} material={materials.shellWhite} />
          <mesh position={[0.05, 0.36, 0.1]} material={materials.ledCyan}>
            <sphereGeometry args={[0.04, 10, 10]} />
          </mesh>
        </group>

        <group ref={satOrbiterRef} position={[-0.15, 2.52, 0.12]}>
          <mesh material={materials.connectCore}>
            <octahedronGeometry args={[0.16, 0]} />
          </mesh>
          <mesh position={[-0.42, 0, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[0.52, 0.02, 0.24]} />
          </mesh>
          <mesh position={[0.42, 0, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[0.52, 0.02, 0.24]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.2, 0]} material={materials.ledCyan}>
            <torusGeometry args={[0.72, 0.016, 8, 48]} />
          </mesh>
        </group>

        <mesh geometry={geometries.uplinkTube} material={materials.conduitTube} />
      </group>

      <instancedMesh ref={uplinkPacketsRef} args={[undefined, undefined, 14]} material={materials.ledCyan}>
        <sphereGeometry args={[0.048, 10, 10]} />
      </instancedMesh>

      {/* Stage 2 Campus Foreground Arrivals Kiosk + Honeycomb Edge AI Gateway */}
      <group ref={campusExtrasRef}>
        {/* Triage Check-In Kiosk */}
        <group position={[-1.35, -0.15, 1.52]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, -0.35, 0]} material={materials.rackMetal}>
            <boxGeometry args={[0.42, 0.56, 0.32]} />
          </mesh>
          <mesh position={[0, 0.08, 0.04]} rotation={[-0.32, 0, 0]} material={materials.frameBlue}>
            <boxGeometry args={[0.46, 0.36, 0.04]} />
          </mesh>
          <mesh position={[0, 0.08, 0.065]} rotation={[-0.32, 0, 0]} material={materials.ecgScreen}>
            <planeGeometry args={[0.4, 0.29]} />
          </mesh>
          <mesh ref={kioskRingRef} position={[0, -0.56, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.ledCyan}>
            <torusGeometry args={[0.48, 0.015, 8, 36]} />
          </mesh>
        </group>

        {/* Anodized Honeycomb Edge AI Gateway Unit resting on Forecourt Plinth */}
        <group position={[1.45, -0.25, 1.48]} rotation={[0, -0.25, 0]}>
          <mesh position={[0, -0.32, 0]} material={materials.graphite}>
            <boxGeometry args={[0.72, 0.36, 0.72]} />
          </mesh>
          {/* Cyan lower anodized collar + white chassis housing */}
          <mesh position={[0, -0.06, 0]} material={materials.ledCyan}>
            <boxGeometry args={[0.56, 0.09, 0.56]} />
          </mesh>
          <mesh position={[0, 0.06, 0]} material={materials.shellWhite}>
            <boxGeometry args={[0.54, 0.16, 0.54]} />
          </mesh>
          {/* Recessed dark bezel + spinning blower impeller */}
          <mesh position={[0, 0.15, 0]} material={materials.rackMetal}>
            <boxGeometry args={[0.26, 0.025, 0.24]} />
          </mesh>
          <group ref={edgeRotorRef} position={[0, 0.165, 0]}>
            <mesh material={materials.brushedMetal}>
              <cylinderGeometry args={[0.07, 0.07, 0.016, 16]} />
            </mesh>
            <mesh material={materials.brushedMetal}>
              <boxGeometry args={[0.2, 0.008, 0.035]} />
            </mesh>
            <mesh material={materials.brushedMetal}>
              <boxGeometry args={[0.035, 0.008, 0.2]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ==================== STAGE 3: HOSPITAL & QURA-CONNECT INTEROPERABILITY HUB ==================== */}
      <group ref={hospitalSaasRef}>
        {/* Architectural Multi-Wing Hospital Campus (Left) */}
        <group position={[-2.35, -0.62, -0.35]}>
          <mesh position={[0, 0.55, 0]} castShadow={tier === 'high'} material={materials.shellWhite}>
            <boxGeometry args={[1.38, 1.25, 1.1]} />
          </mesh>
          <mesh position={[0.15, 1.28, -0.08]} material={materials.shellWhite}>
            <boxGeometry args={[0.88, 0.35, 0.76]} />
          </mesh>
          {/* Illuminated architectural ribbon windows */}
          <mesh position={[0, 0.28, 0.56]} material={materials.glass}>
            <boxGeometry args={[1.22, 0.16, 0.02]} />
          </mesh>
          <mesh position={[0, 0.62, 0.56]} material={materials.glass}>
            <boxGeometry args={[1.22, 0.16, 0.02]} />
          </mesh>
          <mesh position={[0, 0.94, 0.56]} material={materials.glass}>
            <boxGeometry args={[1.22, 0.16, 0.02]} />
          </mesh>
          <mesh position={[0.15, 1.54, -0.08]} material={materials.frameBlue}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
          </mesh>
          {/* Lab & Diagnostics Wing (Front-Left) */}
          <mesh position={[0.25, 0.24, 1.45]} castShadow={tier === 'high'} material={materials.shellWhite}>
            <boxGeometry args={[1.05, 0.62, 0.72]} />
          </mesh>
          <mesh position={[0.25, 0.32, 1.82]} material={materials.ledCyan}>
            <boxGeometry args={[0.88, 0.14, 0.02]} />
          </mesh>
        </group>

        {/* Central QurA-Connect Hybrid AI Gateway Sculpture */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, -0.45, 0]} material={materials.rackMetal}>
            <cylinderGeometry args={[0.58, 0.76, 0.45, 28]} />
          </mesh>
          <mesh position={[0, -0.18, 0]} material={materials.ledCyan}>
            <torusGeometry args={[0.62, 0.02, 10, 48]} />
          </mesh>
          <group ref={gatewaySpinRef} position={[0, 0.85, 0]}>
            <mesh material={materials.connectCore}>
              <octahedronGeometry args={[0.46, 0]} />
            </mesh>
            <mesh material={materials.connectWire}>
              <icosahedronGeometry args={[0.74, 1]} />
            </mesh>
          </group>
          <mesh ref={gyroOuterRef} position={[0, 0.85, 0]} material={materials.ledCyan}>
            <torusGeometry args={[0.96, 0.018, 10, 56]} />
          </mesh>
          <mesh ref={gyroInnerRef} position={[0, 0.85, 0]} material={materials.frameBlue}>
            <torusGeometry args={[1.14, 0.016, 10, 56]} />
          </mesh>
        </group>

        {/* Connected Specialist Teleconsultation Monitor Desks (Right) */}
        {[
          { pos: [2.45, -0.42, -0.82] as [number, number, number], rotY: -0.42, screenMat: materials.dashScreen },
          { pos: [2.35, -0.42, 1.25] as [number, number, number], rotY: -0.68, screenMat: materials.ecgScreen },
        ].map((desk, i) => (
          <group key={i} position={desk.pos} rotation={[0, desk.rotY, 0]}>
            <mesh position={[0, -0.12, 0]} material={materials.rackMetal}>
              <boxGeometry args={[0.96, 0.34, 0.62]} />
            </mesh>
            <mesh position={[0, 0.22, -0.18]} material={materials.brushedMetal}>
              <cylinderGeometry args={[0.035, 0.045, 0.44, 12]} />
            </mesh>
            <mesh position={[0, 0.46, -0.12]} material={materials.rackMetal}>
              <boxGeometry args={[0.92, 0.48, 0.045]} />
            </mesh>
            <mesh position={[0, 0.46, -0.092]} material={desk.screenMat}>
              <planeGeometry args={[0.84, 0.41]} />
            </mesh>
          </group>
        ))}

        {geometries.saasTubes.map((geom, idx) => (
          <mesh key={idx} geometry={geom} material={materials.conduitTube} />
        ))}
      </group>

      <instancedMesh ref={saasPacketsRef} args={[undefined, undefined, 20]} material={materials.ledCyan}>
        <sphereGeometry args={[0.052, 10, 10]} />
      </instancedMesh>

      {/* ==================== STAGE 4: DISTRICT HUB-AND-SPOKE COMMAND FLEET ==================== */}
      <group ref={fleetGroupRef}>
        {/* Undulating Digital Topographic Terrain Surface */}
        <mesh geometry={geometries.terrain} receiveShadow={tier === 'high'} material={materials.terrainSolid} />
        <mesh geometry={geometries.terrain} position={[0, 0.015, 0]} material={materials.terrainWire} />

        {/* Central District Command Atrium Tower */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, -0.35, 0]} material={materials.rackMetal}>
            <cylinderGeometry args={[0.68, 0.86, 0.72, 28]} />
          </mesh>
          <mesh position={[0, 0.32, 0]} material={materials.frameBlue}>
            <cylinderGeometry args={[0.42, 0.56, 0.85, 24]} />
          </mesh>
          <mesh position={[0, 0.36, 0]} material={materials.glass}>
            <cylinderGeometry args={[0.48, 0.52, 0.65, 24]} />
          </mesh>
          <group ref={fleetBeaconRingRef} position={[0, 1.05, 0]}>
            <mesh material={materials.ledCyan}>
              <octahedronGeometry args={[0.24, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.amberLed}>
              <torusGeometry args={[0.58, 0.02, 10, 48]} />
            </mesh>
          </group>
        </group>

        {/* 6 Regional Heterogeneous Field Spoke Stations perched across the Terrain */}
        {geometries.spokePositions.map(([sx, sy, sz], idx) => (
          <group key={idx} position={[sx, sy, sz]} rotation={[0, Math.atan2(-sx, -sz), 0]}>
            {/* Plinth Pad */}
            <mesh position={[0, 0, 0]} material={materials.graphite}>
              <boxGeometry args={[0.88, 0.08, 0.68]} />
            </mesh>
            {idx % 2 === 0 ? (
              /* Miniature QurA-Pod Smart Sub-Centre Node */
              <>
                <mesh position={[0, 0.24, 0]} castShadow={tier === 'high'} material={materials.frameBlue}>
                  <boxGeometry args={[0.74, 0.42, 0.5]} />
                </mesh>
                <mesh position={[0, 0.24, 0.01]} material={materials.shellWhite}>
                  <boxGeometry args={[0.68, 0.36, 0.49]} />
                </mesh>
                <mesh position={[0, 0.2, 0.26]} material={materials.ledCyan}>
                  <planeGeometry args={[0.38, 0.24]} />
                </mesh>
                <mesh position={[0, 0.5, 0]} rotation={[0.18, 0, 0]} material={materials.solarSilicon}>
                  <boxGeometry args={[0.66, 0.03, 0.42]} />
                </mesh>
              </>
            ) : (
              /* Industrial Thynx Labs Edge AIoT Field Gateway Tower */
              <>
                <mesh position={[0, 0.22, 0]} castShadow={tier === 'high'} material={materials.rackMetal}>
                  <boxGeometry args={[0.42, 0.36, 0.42]} />
                </mesh>
                <mesh position={[0, 0.42, 0]} material={materials.shellWhite}>
                  <boxGeometry args={[0.38, 0.09, 0.38]} />
                </mesh>
                <mesh position={[0, 0.62, 0]} material={materials.brushedMetal}>
                  <cylinderGeometry args={[0.025, 0.035, 0.42, 8]} />
                </mesh>
                <mesh position={[0, 0.85, 0]} material={materials.amberLed}>
                  <sphereGeometry args={[0.055, 10, 10]} />
                </mesh>
              </>
            )}
          </group>
        ))}

        {geometries.spokeTubes.map((geom, idx) => (
          <mesh key={idx} geometry={geom} material={materials.conduitTube} />
        ))}
      </group>

      <instancedMesh ref={fleetPacketsRef} args={[undefined, undefined, 24]} material={materials.amberLed}>
        <sphereGeometry args={[0.052, 8, 8]} />
      </instancedMesh>
    </group>
  );
}
