'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';

export interface PcbComponentSpec {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
}

export const PCB_COMPONENTS: PcbComponentSpec[] = [
  {
    id: 'edge-box',
    label: 'ThynxAI Edge Compute Enclosure',
    detail: 'Ventilated white and cyan edge AI module with recessed thermal cooling.',
    position: [0, 0.42, 0],
  },
  {
    id: 'soc',
    label: 'Telemetry & AI SoC Package',
    detail: 'High-speed local inference and multi-channel sensor preprocessing silicon.',
    position: [-1.45, 0.14, 0.65],
  },
  {
    id: 'pmic',
    label: 'Power Management & Regulation',
    detail: 'Isolated multi-rail DC regulation for ruggedized field continuity.',
    position: [1.5, 0.14, 0.55],
  },
  {
    id: 'rf-module',
    label: 'RF & Connectivity Transceiver',
    detail: 'Shielded wireless and Ethernet backhaul interface stage.',
    position: [1.35, 0.14, -0.78],
  },
  {
    id: 'sensor-bus',
    label: 'Industrial Sensor Interface Bus',
    detail: 'Protected analog and serial headers for medical and IoT peripherals.',
    position: [-1.5, 0.14, -0.72],
  },
];

interface LabsPcbCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  activeComponentId: string | null;
  onFirstFrame?: () => void;
}

function ProceduralPcbAssembly({
  tier,
  scrollProgressRef,
  activeComponentId,
}: {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  activeComponentId: string | null;
}) {
  const { camera } = useThree();
  const traceMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const edgeFanRef = useRef<THREE.Mesh>(null);
  const tracesMeshRef = useRef<THREE.InstancedMesh>(null);
  const pinsMeshRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    return {
      board: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyDeep,
        metalness: 0.35,
        roughness: 0.48,
      }),
      chip: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podRackMetal,
        metalness: 0.6,
        roughness: 0.35,
      }),
      goldPad: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedAmber,
        metalness: 0.85,
        roughness: 0.25,
      }),
      shellWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podShellWhite,
        metalness: 0.15,
        roughness: 0.45,
      }),
      cyanTrim: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podAccent,
        metalness: 0.25,
        roughness: 0.3,
      }),
      highlight: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedCyan,
        emissive: TOKENS.colors.podLedCyan,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Populate PCB traces & SMD header pins with instancing
  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (tracesMeshRef.current) {
      const traceCoords: Array<[number, number, number, number]> = [
        [-0.95, 0.4, 1.5, 0],
        [-1.1, -0.35, 1.4, 0],
        [0.95, 0.35, 1.4, 0],
        [1.0, -0.42, 1.5, 0],
        [-0.75, 0, 1.3, Math.PI / 2],
        [0.75, 0, 1.3, Math.PI / 2],
        [0, 0.85, 2.2, 0],
        [0, -0.85, 2.2, 0],
        [-1.85, 0.1, 1.2, Math.PI / 2],
        [1.85, 0.1, 1.2, Math.PI / 2],
        [-0.4, 0.6, 0.9, Math.PI / 4],
        [0.4, -0.6, 0.9, Math.PI / 4],
      ];
      traceCoords.forEach(([x, z, len, rot], i) => {
        dummy.position.set(x, 0.055, z);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(len, 1, 1);
        dummy.updateMatrix();
        tracesMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      tracesMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pinsMeshRef.current) {
      let idx = 0;
      for (let i = 0; i < 12; i++) {
        dummy.position.set(-1.95 + i * 0.14, 0.09, -1.12);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pinsMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let i = 0; i < 12; i++) {
        dummy.position.set(0.35 + i * 0.14, 0.09, -1.12);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pinsMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      pinsMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;

    if (traceMatRef.current) {
      traceMatRef.current.emissiveIntensity = 0.7 + Math.sin(t * 2.2) * 0.45 + scroll * 0.8;
    }
    if (edgeFanRef.current) {
      edgeFanRef.current.rotation.y -= Math.min(delta, 0.05) * 4.5;
    }

    const activeSpec = PCB_COMPONENTS.find((c) => c.id === activeComponentId);
    if (activeSpec) {
      camera.position.lerp(
        new THREE.Vector3(activeSpec.position[0] * 0.7 + 1.6, 2.0, activeSpec.position[2] * 0.7 + 2.9),
        0.08,
      );
      camera.lookAt(activeSpec.position[0], activeSpec.position[1], activeSpec.position[2]);
    } else {
      const targetZ = THREE.MathUtils.lerp(5.2, 2.75, scroll);
      const targetY = THREE.MathUtils.lerp(2.75, 1.55, scroll);
      const targetX = THREE.MathUtils.lerp(-1.2, 0.25, scroll);
      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.08);
      camera.lookAt(0.3, 0.15, 0);
    }
  });

  return (
    <group position={[0.4, -0.1, 0]}>
      {/* Main Multilayer PCB Substrate */}
      <mesh position={[0, 0, 0]} receiveShadow={tier === 'high'} material={materials.board}>
        <boxGeometry args={[4.6, 0.09, 2.9]} />
      </mesh>

      {/* Glowing Signal Traces */}
      <instancedMesh ref={tracesMeshRef} args={[undefined, undefined, 12]}>
        <boxGeometry args={[1, 0.015, 0.032]} />
        <meshStandardMaterial
          ref={traceMatRef}
          color={TOKENS.colors.electric}
          emissive={TOKENS.colors.podLedCyan}
          emissiveIntensity={1.0}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Header Pins */}
      <instancedMesh ref={pinsMeshRef} args={[undefined, undefined, 24]} material={materials.goldPad}>
        <boxGeometry args={[0.045, 0.11, 0.045]} />
      </instancedMesh>

      {/* Mounted ThynxAI White & Cyan Edge Compute Enclosure */}
      <group position={[0, 0.26, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[1.18, 0.34, 1.18]} />
        </mesh>
        <mesh position={[0, -0.14, 0]} material={materials.cyanTrim}>
          <boxGeometry args={[1.2, 0.08, 1.2]} />
        </mesh>
        <mesh position={[0, 0.215, 0]} material={materials.chip}>
          <boxGeometry args={[0.58, 0.03, 0.58]} />
        </mesh>
        <mesh ref={edgeFanRef} position={[0, 0.235, 0]} material={materials.chip}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 16]} />
        </mesh>
      </group>

      {/* Peripheral PCB IC Packages */}
      {PCB_COMPONENTS.filter((c) => c.id !== 'edge-box').map((comp) => {
        const isSelected = comp.id === activeComponentId;
        return (
          <group key={comp.id} position={comp.position}>
            <mesh
              castShadow={tier === 'high'}
              material={isSelected ? materials.highlight : materials.chip}
            >
              <boxGeometry args={[0.62, 0.14, 0.62]} />
            </mesh>
            <mesh position={[0, 0.075, 0]} material={materials.cyanTrim}>
              <boxGeometry args={[0.14, 0.015, 0.14]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PcbStats({
  tier,
  onFirstFrame,
}: {
  tier: Exclude<CapabilityTier, 'static'>;
  onFirstFrame?: () => void;
}) {
  const { gl } = useThree();
  const notified = useRef(false);

  useFrame(() => {
    if (!notified.current && gl.info.render.triangles > 50) {
      notified.current = true;
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb: false,
      };
      onFirstFrame?.();
    }
  });
  return null;
}

export default function LabsPcbCanvas({
  tier,
  scrollProgressRef,
  activeComponentId,
  onFirstFrame,
}: LabsPcbCanvasProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = document.getElementById('labs-pcb-viewport');
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { threshold: 0.05 },
    );
    if (el) obs.observe(el);

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      obs.disconnect();
    };
  }, []);

  return (
    <Canvas
      frameloop={isVisible && isTabActive ? 'always' : 'never'}
      dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
      shadows={tier === 'high'}
      camera={{ position: [-1.2, 2.75, 5.2], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 5]} intensity={1.7} color={TOKENS.colors.white} />
      <directionalLight position={[-5, 3, -4]} intensity={0.9} color={TOKENS.colors.podLedCyan} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color={TOKENS.colors.white} scale={[8, 2, 1]} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <ProceduralPcbAssembly
          tier={tier}
          scrollProgressRef={scrollProgressRef}
          activeComponentId={activeComponentId}
        />
      </Suspense>

      <PcbStats tier={tier} onFirstFrame={onFirstFrame} />
    </Canvas>
  );
}
