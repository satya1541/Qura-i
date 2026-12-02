'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { POD_CONFIG } from '@content/pod.config';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';

export type PodSceneMode = 'hero' | 'sequence' | 'orbit';

interface ProceduralPodProps {
  tier: Exclude<CapabilityTier, 'static'>;
  mode?: PodSceneMode;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  instantAssemble?: boolean;
  /** Deterministic stage 0..3 for poster screenshots */
  forcedStage?: number;
  /** Explode override for orbit inspection */
  orbitExploded?: boolean;
  onAssemblyProgress?: (progress: number) => void;
  onSequenceStageChange?: (stageIndex: number) => void;
}

function easeOutCubic(x: number): number {
  const clamped = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - clamped, 3);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Shared procedural 3D QurA-Pod model and material set used by Home Hero,
 * QurA-Pod 4-stage scroll sequence, and QurA-Pod orbit viewer (Spec § Asset approach #4).
 */
export function ProceduralPod({
  tier,
  mode = 'hero',
  scrollProgressRef,
  pointerRef,
  instantAssemble = false,
  forcedStage,
  orbitExploded = false,
  onAssemblyProgress,
  onSequenceStageChange,
}: ProceduralPodProps) {
  const { length: L, width: W, height: H } = POD_CONFIG.dimensionsMeters;
  const halfL = L / 2;
  const halfW = W / 2;
  const halfH = H / 2;

  const rootRef = useRef<THREE.Group>(null);
  const chassisRef = useRef<THREE.Group>(null);
  const shellRef = useRef<THREE.Group>(null);
  const frontFacadeRef = useRef<THREE.Group>(null);
  const roofDeckRef = useRef<THREE.Group>(null);
  const roofSolarRef = useRef<THREE.Group>(null);
  const satDishRef = useRef<THREE.Group>(null);
  const powerBayRef = useRef<THREE.Group>(null);
  const hvacRef = useRef<THREE.Group>(null);
  const interiorRef = useRef<THREE.Group>(null);

  const cornerPostsRef = useRef<THREE.InstancedMesh>(null);
  const rearRibsRef = useRef<THREE.InstancedMesh>(null);
  const solarCellsRef = useRef<THREE.InstancedMesh>(null);
  const batteryCellsRef = useRef<THREE.InstancedMesh>(null);
  const ceilingLightsRef = useRef<THREE.InstancedMesh>(null);
  const floorDotsRef = useRef<THREE.InstancedMesh>(null);

  const assembleClockRef = useRef(instantAssemble || mode !== 'hero' ? 1.0 : 0);
  const lastStageReported = useRef(-1);
  const lastSeqReported = useRef(-1);

  const { size, camera } = useThree();
  const desktopOffsetX = mode === 'hero' && size.width >= 1024 ? 2.15 : 0;

  useEffect(() => {
    if (mode === 'hero') {
      if (size.width < 640) {
        camera.position.set(-5.4, 2.65, 10.2);
      } else if (size.width < 1024) {
        camera.position.set(-5.0, 2.4, 8.8);
      } else {
        camera.position.set(-4.6, 2.35, 8.1);
      }
      camera.lookAt(size.width >= 1024 ? 0.55 : 0, -0.1, 0);
      camera.updateProjectionMatrix();
    }
  }, [size.width, camera, mode]);

  const [logoTexture, setLogoTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      '/images/logos/qura-white.png',
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setLogoTexture(tex);
      },
      undefined,
      () => {
        // Silent fallback to dark header band
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      logoTexture?.dispose();
    };
  }, [logoTexture]);

  const materials = useMemo(() => {
    return {
      frameBlue: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podFrameBlue,
        metalness: 0.45,
        roughness: 0.35,
      }),
      shellWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podShellWhite,
        metalness: 0.15,
        roughness: 0.55,
      }),
      graphite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.graphite,
        metalness: 0.5,
        roughness: 0.4,
      }),
      rackMetal: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podRackMetal,
        metalness: 0.65,
        roughness: 0.32,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: TOKENS.colors.podGlass,
        metalness: 0.1,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
      solarFrame: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarFrame,
        metalness: 0.72,
        roughness: 0.28,
      }),
      solarSilicon: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarSilicon,
        metalness: 0.58,
        roughness: 0.2,
      }),
      ledCyan: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedCyan,
        emissive: TOKENS.colors.podLedCyan,
        emissiveIntensity: 1.8,
        roughness: 0.2,
      }),
      ledWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.white,
        emissive: TOKENS.colors.white,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
      bedLinen: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podBedLinen,
        metalness: 0.05,
        roughness: 0.85,
      }),
      floorDark: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyDeep,
        metalness: 0.2,
        roughness: 0.85,
      }),
      interiorFloor: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.offwhite,
        metalness: 0.08,
        roughness: 0.65,
      }),
      electricAccent: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.electric,
        emissive: TOKENS.colors.electric,
        emissiveIntensity: 0.5,
        roughness: 0.35,
      }),
      blueprintDot: new THREE.MeshBasicMaterial({
        color: TOKENS.colors.podBlueprintGrid,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (cornerPostsRef.current) {
      const positions: Array<[number, number]> = [
        [-halfL + 0.06, -halfW + 0.06],
        [halfL - 0.06, -halfW + 0.06],
        [-halfL + 0.06, halfW - 0.06],
        [halfL - 0.06, halfW - 0.06],
      ];
      positions.forEach(([x, z], idx) => {
        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cornerPostsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      cornerPostsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rearRibsRef.current) {
      const ribCount = 26;
      const step = (L - 0.35) / ribCount;
      for (let i = 0; i < ribCount; i++) {
        dummy.position.set(-halfL + 0.175 + i * step + step / 2, 0, -halfW + 0.03);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rearRibsRef.current.setMatrixAt(i, dummy.matrix);
      }
      rearRibsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (solarCellsRef.current) {
      const panelCount = 6;
      const spacing = (L - 0.7) / panelCount;
      for (let i = 0; i < panelCount; i++) {
        dummy.position.set(-halfL + 0.35 + i * spacing + spacing / 2, halfH + 0.25, -0.04);
        dummy.rotation.set(0.18, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        solarCellsRef.current.setMatrixAt(i, dummy.matrix);
      }
      solarCellsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (batteryCellsRef.current) {
      const rackCount = 5;
      for (let i = 0; i < rackCount; i++) {
        dummy.position.set(-halfL + 0.24, -0.58 + i * 0.26, 0.22);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        batteryCellsRef.current.setMatrixAt(i, dummy.matrix);
      }
      batteryCellsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ceilingLightsRef.current) {
      const lightCount = 4;
      const span = (L - 1.2) / (lightCount - 1);
      for (let i = 0; i < lightCount; i++) {
        dummy.position.set(-halfL + 0.6 + i * span, halfH - 0.14, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ceilingLightsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ceilingLightsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (floorDotsRef.current) {
      const cols = 12;
      const rows = 8;
      let idx = 0;
      for (let gx = 0; gx < cols; gx++) {
        for (let gz = 0; gz < rows; gz++) {
          dummy.position.set((gx - (cols - 1) / 2) * 0.85, -halfH - 0.12, (gz - (rows - 1) / 2) * 0.72);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          floorDotsRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      floorDotsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [L, halfL, halfW, halfH]);

  const dishGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 8; i++) {
      const r = (i / 8) * 0.42;
      const y = r * r * 0.95;
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, tier === 'high' ? 24 : 14);
  }, [tier]);

  useEffect(() => {
    return () => {
      dishGeometry.dispose();
    };
  }, [dishGeometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (mode === 'hero') {
      if (!instantAssemble && assembleClockRef.current < 1.0) {
        assembleClockRef.current = Math.min(1.0, assembleClockRef.current + dt);
      }

      const t = assembleClockRef.current;
      const scroll = scrollProgressRef.current;
      const scrollExpand = scroll * 0.3;

      const pChassis = easeOutCubic(t / 0.45);
      const pShell = easeOutCubic((t - 0.1) / 0.52);
      const pInterior = easeOutCubic((t - 0.16) / 0.54);
      const pSides = easeOutCubic((t - 0.25) / 0.54);
      const pRoof = easeOutCubic((t - 0.35) / 0.65);

      const activeStep = t < 0.2 ? 0 : t < 0.45 ? 1 : t < 0.68 ? 2 : t < 0.85 ? 3 : 4;
      if (activeStep !== lastStageReported.current) {
        lastStageReported.current = activeStep;
        onAssemblyProgress?.(activeStep);
      }

      if (chassisRef.current) {
        chassisRef.current.position.y = THREE.MathUtils.lerp(-0.8, 0, pChassis) - scrollExpand * 0.32;
      }
      if (shellRef.current) {
        shellRef.current.position.y = THREE.MathUtils.lerp(0.75, 0, pShell);
      }
      if (frontFacadeRef.current) {
        frontFacadeRef.current.position.set(0, 0, 0);
      }
      if (roofDeckRef.current) {
        roofDeckRef.current.position.set(0, 0, 0);
      }
      if (interiorRef.current) {
        interiorRef.current.position.y = THREE.MathUtils.lerp(0.5, 0, pInterior);
      }
      if (powerBayRef.current) {
        powerBayRef.current.position.x = THREE.MathUtils.lerp(-1.2, 0, pSides) - scrollExpand * 1.1;
      }
      if (hvacRef.current) {
        hvacRef.current.position.x = THREE.MathUtils.lerp(1.15, 0, pSides) + scrollExpand * 1.0;
      }
      if (roofSolarRef.current) {
        roofSolarRef.current.position.y = THREE.MathUtils.lerp(1.25, 0, pRoof) + scrollExpand * 1.3;
      }
      if (satDishRef.current) {
        satDishRef.current.position.y = THREE.MathUtils.lerp(1.55, 0, pRoof) + scrollExpand * 1.55;
        satDishRef.current.position.x = scrollExpand * 0.6;
      }

      if (rootRef.current) {
        const idleDrift = instantAssemble ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.03;
        const px = pointerRef?.current.x ?? 0;
        const py = pointerRef?.current.y ?? 0;
        const targetRotY = -0.22 + px * 0.14 + scroll * 0.45 + idleDrift;
        const targetRotX = 0.04 + py * 0.05 + scroll * 0.16;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.08);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.08);
        rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, desktopOffsetX, 0.12);
        rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, -0.22 - scroll * 0.25, 0.08);
      }
      return;
    }

    if (mode === 'sequence') {
      const stageProgress =
        typeof forcedStage === 'number'
          ? [0.08, 0.4, 0.68, 0.92][Math.max(0, Math.min(3, forcedStage))]
          : scrollProgressRef.current;

      const stageIdx =
        stageProgress < 0.25 ? 0 : stageProgress < 0.56 ? 1 : stageProgress < 0.8 ? 2 : 3;
      if (stageIdx !== lastSeqReported.current) {
        lastSeqReported.current = stageIdx;
        onSequenceStageChange?.(stageIdx);
      }

      // Exploded curve peaks in stage 2 (0.25 -> 0.56)
      const explodeIn = smoothstep(0.18, 0.36, stageProgress);
      const explodeOut = 1 - smoothstep(0.55, 0.72, stageProgress);
      const explodeFactor = explodeIn * explodeOut;

      // Interior lift peaks in stage 3 (0.56 -> 0.80)
      const interiorIn = smoothstep(0.52, 0.65, stageProgress);
      const interiorOut = 1 - smoothstep(0.76, 0.88, stageProgress);
      const interiorPeek = interiorIn * interiorOut;

      if (chassisRef.current) {
        chassisRef.current.position.y = -explodeFactor * 0.42;
      }
      if (frontFacadeRef.current) {
        frontFacadeRef.current.position.z = explodeFactor * 1.15;
        frontFacadeRef.current.position.y = interiorPeek * 2.75;
      }
      if (roofDeckRef.current) {
        roofDeckRef.current.position.y = explodeFactor * 0.65 + interiorPeek * 1.85;
      }
      if (roofSolarRef.current) {
        roofSolarRef.current.position.y = explodeFactor * 1.35 + interiorPeek * 2.15;
      }
      if (satDishRef.current) {
        satDishRef.current.position.y = explodeFactor * 1.55 + interiorPeek * 2.15;
        satDishRef.current.position.x = explodeFactor * 0.65;
      }
      if (powerBayRef.current) {
        powerBayRef.current.position.x = -explodeFactor * 1.25;
      }
      if (hvacRef.current) {
        hvacRef.current.position.x = explodeFactor * 1.15;
      }

      // 4-stage camera trajectory
      const camX = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(-4.8, 0.0, smoothstep(0.2, 0.65, stageProgress)),
        4.8,
        smoothstep(0.72, 0.96, stageProgress),
      );
      const camY = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(2.2, 3.3, explodeFactor),
        1.15,
        interiorPeek,
      );
      const camZ = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(8.0, 9.2, explodeFactor),
        4.4,
        interiorPeek,
      );
      const lookY = THREE.MathUtils.lerp(-0.1, -0.25, interiorPeek);

      if (typeof forcedStage === 'number') {
        camera.position.set(camX, camY, camZ);
        camera.lookAt(0, lookY, 0);
      } else {
        camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.12);
        camera.lookAt(0, lookY, 0);
      }
      return;
    }

    // Orbit viewer mode: optional explode toggle
    const targetExplode = orbitExploded ? 1 : 0;
    if (roofDeckRef.current) {
      roofDeckRef.current.position.y = THREE.MathUtils.lerp(roofDeckRef.current.position.y, targetExplode * 0.55, 0.1);
    }
    if (roofSolarRef.current) {
      roofSolarRef.current.position.y = THREE.MathUtils.lerp(roofSolarRef.current.position.y, targetExplode * 1.2, 0.1);
    }
    if (satDishRef.current) {
      satDishRef.current.position.y = THREE.MathUtils.lerp(satDishRef.current.position.y, targetExplode * 1.4, 0.1);
    }
    if (powerBayRef.current) {
      powerBayRef.current.position.x = THREE.MathUtils.lerp(powerBayRef.current.position.x, -targetExplode * 1.0, 0.1);
    }
    if (hvacRef.current) {
      hvacRef.current.position.x = THREE.MathUtils.lerp(hvacRef.current.position.x, targetExplode * 0.9, 0.1);
    }
    if (frontFacadeRef.current) {
      frontFacadeRef.current.position.z = THREE.MathUtils.lerp(frontFacadeRef.current.position.z, targetExplode * 0.85, 0.1);
    }
  });

  return (
    <group ref={rootRef} rotation={mode === 'hero' ? [0.04, -0.22, 0] : [0, 0, 0]} position={[desktopOffsetX, mode === 'hero' ? -0.22 : 0, 0]}>
      {/* Blueprint Grid Floor */}
      <group>
        <mesh position={[0, -halfH - 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={tier === 'high'} material={materials.floorDark}>
          <planeGeometry args={[14, 10]} />
        </mesh>
        <gridHelper
          args={[12, 24, TOKENS.colors.podLedCyan, TOKENS.colors.podBlueprintGrid]}
          position={[0, -halfH - 0.125, 0]}
        />
        <instancedMesh ref={floorDotsRef} args={[undefined, undefined, 96]} material={materials.blueprintDot}>
          <boxGeometry args={[0.035, 0.01, 0.035]} />
        </instancedMesh>
      </group>

      {/* Module 1: Structural Container Chassis & Entry Plinth */}
      <group ref={chassisRef}>
        <mesh position={[0, -halfH + 0.05, 0]} receiveShadow={tier === 'high'} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.14, W]} />
        </mesh>
        <mesh position={[0, -halfH + 0.125, 0]} receiveShadow={tier === 'high'} material={materials.interiorFloor}>
          <boxGeometry args={[L - 0.22, 0.02, W - 0.22]} />
        </mesh>
        <mesh position={[0, -halfH - 0.04, halfW + 0.26]} material={materials.graphite}>
          <boxGeometry args={[1.95, 0.14, 0.5]} />
        </mesh>
      </group>

      {/* Module 2: Modular Insulated Container Shell & Glazed Entrance */}
      <group ref={shellRef}>
        <instancedMesh ref={cornerPostsRef} args={[undefined, undefined, 4]} castShadow={tier === 'high'} material={materials.frameBlue}>
          <boxGeometry args={[0.12, H, 0.12]} />
        </instancedMesh>

        {/* Top perimeter steel rails */}
        <mesh position={[0, halfH - 0.06, halfW - 0.05]} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.14, 0.1]} />
        </mesh>
        <mesh position={[0, halfH - 0.06, -halfW + 0.05]} material={materials.frameBlue}>
          <boxGeometry args={[L, 0.14, 0.1]} />
        </mesh>
        <mesh position={[-halfL + 0.05, halfH - 0.06, 0]} material={materials.frameBlue}>
          <boxGeometry args={[0.1, 0.14, W]} />
        </mesh>
        <mesh position={[halfL - 0.05, halfH - 0.06, 0]} material={materials.frameBlue}>
          <boxGeometry args={[0.1, 0.14, W]} />
        </mesh>

        {/* Roof deck */}
        <group ref={roofDeckRef}>
          <mesh position={[0, halfH - 0.02, 0]} castShadow={tier === 'high'} material={materials.shellWhite}>
            <boxGeometry args={[L - 0.08, 0.08, W - 0.08]} />
          </mesh>
        </group>

        {/* Rear insulated wall + corrugated ribs */}
        <mesh position={[0, 0, -halfW + 0.06]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[L - 0.14, H - 0.2, 0.06]} />
        </mesh>
        <instancedMesh ref={rearRibsRef} args={[undefined, undefined, 26]} material={materials.shellWhite}>
          <boxGeometry args={[0.11, H - 0.24, 0.04]} />
        </instancedMesh>

        {/* Left end back panel & Right end wall */}
        <mesh position={[-halfL + 0.06, 0, -0.62]} material={materials.shellWhite}>
          <boxGeometry args={[0.06, H - 0.2, 1.04]} />
        </mesh>
        <mesh position={[halfL - 0.06, 0, 0]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[0.06, H - 0.2, W - 0.16]} />
        </mesh>

        {/* Removable Front Facade & Glazed Sliding Entrance */}
        <group ref={frontFacadeRef}>
          <mesh position={[-2.42, 0, halfW - 0.05]} material={materials.shellWhite}>
            <boxGeometry args={[1.0, H - 0.2, 0.06]} />
          </mesh>
          <mesh position={[2.42, 0, halfW - 0.05]} material={materials.shellWhite}>
            <boxGeometry args={[1.0, H - 0.2, 0.06]} />
          </mesh>
          <mesh position={[-1.38, -0.78, halfW - 0.05]} material={materials.shellWhite}>
            <boxGeometry args={[1.06, 0.84, 0.06]} />
          </mesh>
          <mesh position={[1.38, -0.78, halfW - 0.05]} material={materials.shellWhite}>
            <boxGeometry args={[1.06, 0.84, 0.06]} />
          </mesh>
          <mesh position={[-1.38, 0.24, halfW - 0.05]} material={materials.glass}>
            <boxGeometry args={[1.0, 1.12, 0.03]} />
          </mesh>
          <mesh position={[1.38, 0.24, halfW - 0.05]} material={materials.glass}>
            <boxGeometry args={[1.0, 1.12, 0.03]} />
          </mesh>
          <mesh position={[0, -0.1, halfW - 0.05]} material={materials.glass}>
            <boxGeometry args={[1.55, 2.04, 0.03]} />
          </mesh>
          <mesh position={[-0.78, -0.1, halfW - 0.04]} material={materials.graphite}>
            <boxGeometry args={[0.05, 2.08, 0.06]} />
          </mesh>
          <mesh position={[0.78, -0.1, halfW - 0.04]} material={materials.graphite}>
            <boxGeometry args={[0.05, 2.08, 0.06]} />
          </mesh>
          <mesh position={[-1.98, 0.35, halfW + 0.01]} material={materials.ledCyan}>
            <boxGeometry args={[0.05, 0.32, 0.04]} />
          </mesh>
          <mesh position={[1.98, 0.35, halfW + 0.01]} material={materials.ledCyan}>
            <boxGeometry args={[0.05, 0.32, 0.04]} />
          </mesh>
          <mesh position={[0, halfH - 0.25, halfW + 0.01]} material={materials.graphite}>
            <boxGeometry args={[1.82, 0.34, 0.04]} />
          </mesh>
          {logoTexture && (
            <mesh position={[0, halfH - 0.25, halfW + 0.035]}>
              <planeGeometry args={[1.56, 0.26]} />
              <meshBasicMaterial map={logoTexture} transparent />
            </mesh>
          )}
        </group>
      </group>

      {/* Module 3: Interior Consultation, Edge Node & Diagnostics Lab */}
      <group ref={interiorRef}>
        <instancedMesh ref={ceilingLightsRef} args={[undefined, undefined, 4]} material={materials.ledWhite}>
          <boxGeometry args={[0.08, 0.025, 1.55]} />
        </instancedMesh>
        <mesh position={[0.92, -0.05, 0]} material={materials.glass}>
          <boxGeometry args={[0.03, 2.1, W - 0.38]} />
        </mesh>
        <mesh position={[-1.78, -0.58, -0.25]} material={materials.shellWhite}>
          <boxGeometry args={[1.1, 0.06, 0.62]} />
        </mesh>
        <mesh position={[-1.78, -0.28, -0.4]} material={materials.rackMetal}>
          <boxGeometry args={[0.56, 0.34, 0.04]} />
        </mesh>
        <mesh position={[-1.78, -0.28, -0.375]} material={materials.electricAccent}>
          <planeGeometry args={[0.5, 0.28]} />
        </mesh>
        <mesh position={[-0.18, -0.78, -0.45]} material={materials.rackMetal}>
          <boxGeometry args={[1.55, 0.38, 0.72]} />
        </mesh>
        <mesh position={[-0.18, -0.53, -0.45]} material={materials.bedLinen}>
          <boxGeometry args={[1.5, 0.14, 0.68]} />
        </mesh>
        <mesh position={[0.54, -0.62, -0.08]} material={materials.shellWhite}>
          <boxGeometry args={[0.38, 0.92, 0.34]} />
        </mesh>
        <mesh position={[0.54, 0.05, -0.08]} material={materials.rackMetal}>
          <boxGeometry args={[0.34, 0.26, 0.05]} />
        </mesh>
        <mesh position={[0.54, 0.05, -0.05]} material={materials.ledCyan}>
          <planeGeometry args={[0.29, 0.2]} />
        </mesh>
        <mesh position={[0.54, -0.08, 0.16]} material={materials.shellWhite}>
          <boxGeometry args={[0.16, 0.12, 0.16]} />
        </mesh>
        <mesh position={[0.54, -0.14, 0.16]} material={materials.ledCyan}>
          <boxGeometry args={[0.165, 0.03, 0.165]} />
        </mesh>
        <mesh position={[1.95, -0.62, -0.45]} material={materials.shellWhite}>
          <boxGeometry args={[1.55, 0.84, 0.62]} />
        </mesh>
        <mesh position={[1.65, -0.05, -0.45]} material={materials.rackMetal}>
          <boxGeometry args={[0.38, 0.32, 0.32]} />
        </mesh>
        <mesh position={[2.22, -0.08, -0.45]} material={materials.shellWhite}>
          <boxGeometry args={[0.42, 0.28, 0.34]} />
        </mesh>
        <mesh position={[2.22, -0.08, -0.275]} material={materials.electricAccent}>
          <planeGeometry args={[0.24, 0.16]} />
        </mesh>
      </group>

      {/* Module 4: Left-End Glass Power & UPS Telemetry Cabinet */}
      <group ref={powerBayRef}>
        <mesh position={[-halfL + 0.16, 0, 0.42]} material={materials.rackMetal}>
          <boxGeometry args={[0.26, H - 0.35, 1.18]} />
        </mesh>
        <instancedMesh ref={batteryCellsRef} args={[undefined, undefined, 5]} material={materials.graphite}>
          <boxGeometry args={[0.22, 0.18, 0.72]} />
        </instancedMesh>
        <mesh position={[-halfL + 0.04, 0.28, 0.64]} material={materials.ledCyan}>
          <boxGeometry args={[0.06, 0.4, 0.3]} />
        </mesh>
        <mesh position={[-halfL - 0.01, 0.04, 0.42]} material={materials.glass}>
          <boxGeometry args={[0.04, 1.82, 1.18]} />
        </mesh>
      </group>

      {/* Module 5: Right-End HVAC Condenser Unit */}
      <group ref={hvacRef}>
        <mesh position={[halfL + 0.18, -0.42, 0.32]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[0.32, 0.76, 0.92]} />
        </mesh>
        <mesh position={[halfL + 0.345, -0.42, 0.45]} rotation={[0, 0, Math.PI / 2]} material={materials.rackMetal}>
          <cylinderGeometry args={[0.26, 0.26, 0.04, tier === 'high' ? 18 : 12]} />
        </mesh>
      </group>

      {/* Module 6: Rooftop Solar Power Array */}
      <group ref={roofSolarRef}>
        <mesh position={[0, halfH + 0.1, 0]} material={materials.solarFrame}>
          <boxGeometry args={[L - 0.65, 0.05, 1.45]} />
        </mesh>
        <instancedMesh ref={solarCellsRef} args={[undefined, undefined, 6]} castShadow={tier === 'high'} material={materials.solarSilicon}>
          <boxGeometry args={[0.78, 0.04, 1.52]} />
        </instancedMesh>
      </group>

      {/* Module 7: Satellite & Connectivity Backhaul Dish */}
      <group ref={satDishRef}>
        <mesh position={[halfL - 0.56, halfH + 0.28, -0.62]} material={materials.solarFrame}>
          <cylinderGeometry args={[0.045, 0.055, 0.54, 10]} />
        </mesh>
        <mesh
          geometry={dishGeometry}
          position={[halfL - 0.56, halfH + 0.58, -0.58]}
          rotation={[0.88, 0.32, -0.18]}
          material={materials.shellWhite}
        />
        <mesh position={[halfL - 0.42, halfH + 0.72, -0.42]} material={materials.ledCyan}>
          <sphereGeometry args={[0.045, 10, 10]} />
        </mesh>
        <mesh position={[halfL - 0.85, halfH + 0.44, -0.74]} material={materials.solarFrame}>
          <cylinderGeometry args={[0.015, 0.02, 0.78, 8]} />
        </mesh>
      </group>
    </group>
  );
}
