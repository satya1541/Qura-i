'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { createConnectTextures, type ConnectTextureSet } from './connect-textures';

export const TOPOLOGY_NODE_X = [-4.2, -1.4, 1.4, 4.2] as const;

interface ConnectTopologyCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  selectedIndex: number | null;
  focusTrigger: number;
  onSelectNode: (index: number | null) => void;
  onFirstFrame?: () => void;
}

interface StageBaseProps {
  x: number;
  index: number;
  selected: boolean;
  hovered: boolean;
  accentColor: string;
  plateTex: THREE.CanvasTexture;
  onHoverChange: (index: number | null) => void;
  onSelect: (index: number) => void;
  children: React.ReactNode;
}

function StageModuleBase({
  x,
  index,
  selected,
  hovered,
  accentColor,
  plateTex,
  onHoverChange,
  onSelect,
  children,
}: StageBaseProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    if (groupRef.current) {
      const targetY = selected ? 0.08 : hovered ? 0.04 : 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 1 - Math.exp(-dt * 10));
    }
    if (ringMatRef.current) {
      const targetEmissive = selected ? 1.85 : hovered ? 1.15 : 0.4;
      ringMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        ringMatRef.current.emissiveIntensity,
        targetEmissive,
        1 - Math.exp(-dt * 10),
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[x, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange(index);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverChange(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
    >
      {/* Chamfered base plinth */}
      <RoundedBox args={[1.95, 0.18, 2.05]} radius={0.05} smoothness={4} position={[0, 0.09, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={TOKENS.colors.navyElevated} metalness={0.55} roughness={0.35} />
      </RoundedBox>

      {/* Recessed top deck */}
      <RoundedBox args={[1.76, 0.04, 1.86]} radius={0.03} smoothness={3} position={[0, 0.19, 0]} receiveShadow>
        <meshStandardMaterial color={TOKENS.colors.navyDeep} metalness={0.3} roughness={0.65} />
      </RoundedBox>

      {/* Illuminated perimeter ring trim */}
      <mesh position={[0, 0.185, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.87, 36]} />
        <meshStandardMaterial
          ref={ringMatRef}
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.45}
          toneMapped={false}
        />
      </mesh>

      {/* Front angled architectural plate (stage ID & short role) */}
      <mesh position={[0, 0.105, 1.032]} rotation={[-0.18, 0, 0]}>
        <planeGeometry args={[1.28, 0.32]} />
        <meshStandardMaterial map={plateTex} roughness={0.42} metalness={0.18} />
      </mesh>

      {/* Side conduit socket collars bridging main forward bus */}
      <mesh position={[-1.0, 0.28, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.12, 16]} />
        <meshStandardMaterial color={TOKENS.colors.podSolarFrame} metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[1.0, 0.28, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.12, 16]} />
        <meshStandardMaterial color={TOKENS.colors.podSolarFrame} metalness={0.82} roughness={0.25} />
      </mesh>

      {children}
    </group>
  );
}

/**
 * Node 01: Existing hospital/clinic adapter chassis, active intake ports, and non-invasive ingress screen.
 */
function ProviderSystemsModule({
  textures,
  selected,
}: {
  textures: ConnectTextureSet;
  selected: boolean;
}) {
  const pulseLedsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    pulseLedsRef.current.forEach((mat, i) => {
      if (!mat) return;
      const wave = 0.55 + 0.45 * Math.sin(t * 3.4 - i * 0.9);
      mat.emissiveIntensity = (selected ? 2.1 : 1.1) * wave;
    });
  });

  return (
    <group position={[0, 0.21, 0]}>
      {/* Main brushed host adapter cabinet */}
      <RoundedBox args={[1.38, 0.72, 1.06]} radius={0.05} smoothness={4} position={[0, 0.38, -0.14]} castShadow>
        <meshStandardMaterial color={TOKENS.colors.graphite} metalness={0.65} roughness={0.34} />
      </RoundedBox>

      {/* Dual modular adapter bay shelves */}
      {[0.24, 0.52].map((yPos, bayIdx) => (
        <group key={yPos} position={[0, yPos, 0.4]}>
          <RoundedBox args={[1.18, 0.18, 0.12]} radius={0.025} smoothness={3} castShadow>
            <meshStandardMaterial color={TOKENS.colors.podRackMetal} metalness={0.72} roughness={0.28} />
          </RoundedBox>
          {[-0.42, -0.18, 0.06, 0.3].map((lx, ledIdx) => (
            <mesh key={lx} position={[lx, 0, 0.065]}>
              <boxGeometry args={[0.14, 0.045, 0.015]} />
              <meshStandardMaterial
                ref={(el) => {
                  pulseLedsRef.current[bayIdx * 4 + ledIdx] = el;
                }}
                color={TOKENS.colors.podLedCyan}
                emissive={TOKENS.colors.podLedCyan}
                emissiveIntensity={1.2}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Angled upper diagnostic / ingress status display */}
      <group position={[0, 0.96, -0.08]} rotation={[-0.26, 0, 0]}>
        <RoundedBox args={[1.28, 0.78, 0.06]} radius={0.03} smoothness={3} castShadow>
          <meshStandardMaterial color={TOKENS.colors.navyDeep} metalness={0.45} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[1.16, 0.68]} />
          <meshBasicMaterial map={textures.providerScreen} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Node 02: Authenticated REST & telemetry ingestion gate with translucent glass blades & rotating auth crystal.
 */
function ApiGatewayModule({
  textures,
  selected,
}: {
  textures: ConnectTextureSet;
  selected: boolean;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (selected ? 1.4 : 0.75);
      coreRef.current.rotation.x = Math.sin(t * 1.1) * 0.2;
      coreRef.current.position.y = 0.88 + Math.sin(t * 2.0) * 0.05;
    }
    if (scanRingRef.current) {
      scanRingRef.current.position.y = 0.66 + Math.sin(t * 2.4) * 0.34;
    }
  });

  return (
    <group position={[0, 0.21, 0]}>
      {/* Twin titanium gateway pillars */}
      {[-0.56, 0.56].map((px) => (
        <RoundedBox key={px} args={[0.16, 1.38, 0.66]} radius={0.035} smoothness={3} position={[px, 0.69, -0.05]} castShadow>
          <meshStandardMaterial color={TOKENS.colors.podSolarFrame} metalness={0.8} roughness={0.22} />
        </RoundedBox>
      ))}

      {/* Upper crown lintel tying gateway frame */}
      <RoundedBox args={[1.38, 0.14, 0.72]} radius={0.035} smoothness={3} position={[0, 1.4, -0.05]} castShadow>
        <meshStandardMaterial color={TOKENS.colors.navyElevated} metalness={0.65} roughness={0.28} />
      </RoundedBox>

      {/* Translucent frosted indigo inspection panes (schema & consent gates) */}
      {[-0.24, 0.24].map((pz) => (
        <RoundedBox key={pz} args={[0.92, 1.12, 0.035]} radius={0.02} smoothness={2} position={[0, 0.72, pz]}>
          <meshPhysicalMaterial
            color={TOKENS.colors.connectAccent}
            transparent
            opacity={selected ? 0.34 : 0.22}
            roughness={0.14}
            metalness={0.22}
          />
        </RoundedBox>
      ))}

      {/* Rotating auth & cryptographic verification crystal */}
      <mesh ref={coreRef} position={[0, 0.88, -0.02]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color={TOKENS.colors.connectAccent}
          emissive={TOKENS.colors.connectAccent}
          emissiveIntensity={selected ? 1.8 : 1.0}
          metalness={0.4}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>

      {/* Moving vertical inspection scan ring */}
      <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.66, -0.02]}>
        <torusGeometry args={[0.38, 0.016, 12, 36]} />
        <meshStandardMaterial
          color={TOKENS.colors.podGlass}
          emissive={TOKENS.colors.podLedCyan}
          emissiveIntensity={selected ? 1.9 : 0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Angled lower gateway rule telemetry console */}
      <group position={[0, 0.24, 0.62]} rotation={[-0.68, 0, 0]}>
        <RoundedBox args={[1.18, 0.62, 0.05]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color={TOKENS.colors.navyDeep} metalness={0.5} roughness={0.32} />
        </RoundedBox>
        <mesh position={[0, 0, 0.029]}>
          <planeGeometry args={[1.08, 0.54]} />
          <meshBasicMaterial map={textures.gatewayScreen} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Node 03: Split Hybrid AI Engine (grounded local Edge chassis synchronized upward to floating Cloud neural rings).
 */
function HybridAiModule({ selected }: { selected: boolean }) {
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const tensorRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z += dt * (selected ? 0.9 : 0.45);
      ringOuterRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.8) * 0.14;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.y -= dt * (selected ? 1.25 : 0.6);
      ringInnerRef.current.rotation.z = Math.cos(t * 0.9) * 0.22;
    }
    if (tensorRef.current) {
      tensorRef.current.position.y = 1.12 + Math.sin(t * 1.8) * 0.045;
      tensorRef.current.rotation.y += dt * 0.35;
    }
  });

  return (
    <group position={[0, 0.21, 0]}>
      {/* Lower tier: Local White/Cyan Edge Buffer & Inference Deck */}
      <RoundedBox args={[1.26, 0.38, 1.18]} radius={0.05} smoothness={4} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial color={TOKENS.colors.podShellWhite} metalness={0.22} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[1.06, 0.08, 0.96]} radius={0.02} smoothness={2} position={[0, 0.41, 0]}>
        <meshStandardMaterial
          color={TOKENS.colors.electric}
          emissive={TOKENS.colors.podLedCyan}
          emissiveIntensity={selected ? 0.95 : 0.45}
          metalness={0.35}
          roughness={0.35}
        />
      </RoundedBox>

      {/* Four glowing vertical sync pillars linking Local Edge -> Cloud Engine */}
      {[
        [-0.36, -0.32],
        [0.36, -0.32],
        [-0.36, 0.32],
        [0.36, 0.32],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.72, sz]}>
          <cylinderGeometry args={[0.022, 0.022, 0.62, 12]} />
          <meshStandardMaterial
            color={TOKENS.colors.podLedCyan}
            emissive={TOKENS.colors.connectAccent}
            emissiveIntensity={selected ? 1.6 : 0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Upper tier: Floating Cloud Neural Decision Core + Dual Orbital Tensor Rings */}
      <group ref={tensorRef} position={[0, 1.12, 0]}>
        {[0, 0.16, -0.16].map((layerY, idx) => (
          <RoundedBox
            key={layerY}
            args={[0.56 - idx * 0.06, 0.07, 0.56 - idx * 0.06]}
            radius={0.02}
            smoothness={2}
            position={[0, layerY, 0]}
          >
            <meshPhysicalMaterial
              color={idx === 0 ? TOKENS.colors.connectAccent : TOKENS.colors.podLedCyan}
              emissive={idx === 0 ? TOKENS.colors.connectAccent : TOKENS.colors.podAccent}
              emissiveIntensity={selected ? 1.2 : 0.55}
              metalness={0.2}
              roughness={0.18}
              transparent
              opacity={0.88}
            />
          </RoundedBox>
        ))}

        <mesh ref={ringOuterRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.58, 0.02, 14, 48]} />
          <meshStandardMaterial
            color={TOKENS.colors.podGlass}
            emissive={TOKENS.colors.podLedCyan}
            emissiveIntensity={selected ? 1.5 : 0.7}
            toneMapped={false}
          />
        </mesh>

        <mesh ref={ringInnerRef} rotation={[0.45, 0, 0]}>
          <torusGeometry args={[0.44, 0.016, 12, 42]} />
          <meshStandardMaterial
            color={TOKENS.colors.connectAccent}
            emissive={TOKENS.colors.connectAccent}
            emissiveIntensity={selected ? 1.8 : 0.85}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Node 04: Ergonomic clinical workstation display rendering live ECG/SpO2 console telemetry.
 */
function ClinicianConsoleModule({
  textures,
  selected,
}: {
  textures: ConnectTextureSet;
  selected: boolean;
}) {
  const sweepRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!sweepRef.current) return;
    const progress = (clock.getElapsedTime() * 0.32) % 1;
    // Sweep across the left ECG waveform viewport panel
    sweepRef.current.position.x = -0.69 + progress * 0.82;
  });

  return (
    <group position={[0, 0.21, 0]}>
      {/* Weighted aluminum monitor foot & cantilevered riser */}
      <RoundedBox args={[0.78, 0.06, 0.54]} radius={0.02} smoothness={2} position={[0, 0.03, -0.05]} castShadow>
        <meshStandardMaterial color={TOKENS.colors.podSolarFrame} metalness={0.82} roughness={0.24} />
      </RoundedBox>
      <RoundedBox args={[0.14, 0.72, 0.12]} radius={0.02} smoothness={2} position={[0, 0.4, -0.22]} rotation={[0.16, 0, 0]} castShadow>
        <meshStandardMaterial color={TOKENS.colors.podSolarFrame} metalness={0.82} roughness={0.26} />
      </RoundedBox>

      {/* Frameless clinical ultrawide display bezel */}
      <group position={[0, 0.92, -0.05]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[1.64, 0.98, 0.065]} radius={0.035} smoothness={4} castShadow>
          <meshStandardMaterial color={TOKENS.colors.navyDeep} metalness={0.55} roughness={0.26} />
        </RoundedBox>

        {/* Live high-DPI procedural Clinician Console UI screen */}
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[1.54, 0.88]} />
          <meshBasicMaterial map={textures.consoleScreen} />
        </mesh>

        {/* Animated subtle telemetry waveform sweep beam */}
        <mesh ref={sweepRef} position={[-0.28, 0.06, 0.038]}>
          <planeGeometry args={[0.022, 0.39]} />
          <meshBasicMaterial
            color={TOKENS.colors.podLedCyan}
            transparent
            opacity={selected ? 0.68 : 0.35}
          />
        </mesh>

        {/* Subtle glowing indicator strip under lower bezel */}
        <mesh position={[0, -0.46, 0.036]}>
          <boxGeometry args={[0.38, 0.018, 0.01]} />
          <meshStandardMaterial
            color={TOKENS.colors.podLedCyan}
            emissive={TOKENS.colors.podLedCyan}
            emissiveIntensity={selected ? 2.0 : 1.0}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Physical fiber conduits + animated continuous data & return-sync packets bridging all 4 nodes.
 */
function FiberPipelineAndPackets({ selectedIndex }: { selectedIndex: number | null }) {
  const { forwardCurve, returnCurve, forwardTube, returnTube } = useMemo(() => {
    const fwdPts = [
      new THREE.Vector3(-4.2, 0.28, 0.12),
      new THREE.Vector3(-3.0, 0.28, 0.22),
      new THREE.Vector3(-1.4, 0.28, 0.12),
      new THREE.Vector3(0.0, 0.28, 0.22),
      new THREE.Vector3(1.4, 0.28, 0.12),
      new THREE.Vector3(2.8, 0.28, 0.22),
      new THREE.Vector3(4.2, 0.28, 0.12),
    ];
    const retPts = [
      new THREE.Vector3(4.2, 0.22, -0.58),
      new THREE.Vector3(2.8, 0.22, -0.74),
      new THREE.Vector3(1.4, 0.22, -0.58),
      new THREE.Vector3(-1.4, 0.22, -0.58),
      new THREE.Vector3(-4.2, 0.22, -0.58),
    ];
    const fCurve = new THREE.CatmullRomCurve3(fwdPts);
    const rCurve = new THREE.CatmullRomCurve3(retPts);
    return {
      forwardCurve: fCurve,
      returnCurve: rCurve,
      forwardTube: new THREE.TubeGeometry(fCurve, 96, 0.026, 10, false),
      returnTube: new THREE.TubeGeometry(rCurve, 72, 0.018, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      forwardTube.dispose();
      returnTube.dispose();
    };
  }, [forwardTube, returnTube]);

  const fwdMeshes = useRef<Array<THREE.Mesh | null>>([]);
  const fwdMats = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const retMeshes = useRef<Array<THREE.Mesh | null>>([]);

  const colorIngress = useMemo(() => new THREE.Color(TOKENS.colors.podLedCyan), []);
  const colorValidated = useMemo(() => new THREE.Color(TOKENS.colors.connectAccent), []);
  const colorSynthesized = useMemo(() => new THREE.Color(TOKENS.colors.white), []);
  const scratchPt = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const packetCount = 16;

    for (let i = 0; i < packetCount; i++) {
      const mesh = fwdMeshes.current[i];
      const mat = fwdMats.current[i];
      if (!mesh || !mat) continue;

      const u = (i / packetCount + elapsed * 0.16) % 1;
      forwardCurve.getPointAt(u, scratchPt);
      mesh.position.copy(scratchPt);

      // Highlight packets passing near the selected architectural node
      const activeX = selectedIndex !== null ? TOPOLOGY_NODE_X[selectedIndex] : null;
      const nearSelected = activeX !== null && Math.abs(scratchPt.x - activeX) < 1.35;
      const scale = nearSelected ? 1.35 : 0.95;
      mesh.scale.setScalar(scale);

      if (u < 0.34) {
        mat.color.copy(colorIngress);
        mat.emissive.copy(colorIngress);
      } else if (u < 0.67) {
        mat.color.copy(colorValidated);
        mat.emissive.copy(colorValidated);
      } else {
        mat.color.copy(colorSynthesized);
        mat.emissive.copy(colorIngress);
      }
      mat.emissiveIntensity = nearSelected ? 2.4 : 1.45;
    }

    const retCount = 6;
    for (let j = 0; j < retCount; j++) {
      const rMesh = retMeshes.current[j];
      if (!rMesh) continue;
      const u = (j / retCount + elapsed * 0.11) % 1;
      returnCurve.getPointAt(u, scratchPt);
      rMesh.position.copy(scratchPt);
    }
  });

  return (
    <group>
      <mesh geometry={forwardTube}>
        <meshStandardMaterial
          color={TOKENS.colors.connectAccent}
          emissive={TOKENS.colors.connectAccent}
          emissiveIntensity={0.35}
          metalness={0.45}
          roughness={0.3}
        />
      </mesh>
      <mesh geometry={returnTube}>
        <meshStandardMaterial
          color={TOKENS.colors.podBlueprintGrid}
          emissive={TOKENS.colors.podLedCyan}
          emissiveIntensity={0.22}
          transparent
          opacity={0.7}
        />
      </mesh>

      {Array.from({ length: 16 }).map((_, i) => (
        <mesh
          key={`fwd-${i}`}
          ref={(el) => {
            fwdMeshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial
            ref={(el) => {
              fwdMats.current[i] = el;
            }}
            color={TOKENS.colors.podLedCyan}
            emissive={TOKENS.colors.podLedCyan}
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
      ))}

      {Array.from({ length: 6 }).map((_, i) => (
        <mesh
          key={`ret-${i}`}
          ref={(el) => {
            retMeshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.038, 10, 10]} />
          <meshStandardMaterial
            color={TOKENS.colors.podLedAmber}
            emissive={TOKENS.colors.podLedAmber}
            emissiveIntensity={1.3}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CameraController({
  selectedIndex,
  focusTrigger,
}: {
  selectedIndex: number | null;
  focusTrigger: number;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const flyingRef = useRef(true);
  const snappedInitRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(0, 3.05, 9.4));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.55, 0));

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const compact = aspect < 1.15;

    if (selectedIndex === null) {
      const tanHalfH = Math.tan(THREE.MathUtils.degToRad(38 / 2)) * aspect;
      const distZ = Math.max(9.4, 5.75 / Math.max(0.28, tanHalfH));
      const distY = distZ * 0.34;
      desiredPos.current.set(0, distY, distZ);
      desiredTarget.current.set(0, 0.55, 0);
    } else {
      const nodeX = TOPOLOGY_NODE_X[selectedIndex] ?? 0;
      const offsetX = selectedIndex === 0 ? 0.55 : selectedIndex === 3 ? -0.55 : 0.35;
      desiredPos.current.set(nodeX + offsetX, compact ? 2.4 : 1.95, compact ? 6.4 : 4.75);
      desiredTarget.current.set(nodeX, 0.65, 0);
    }

    if (!snappedInitRef.current && focusTrigger === 0 && selectedIndex === null) {
      snappedInitRef.current = true;
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      flyingRef.current = false;
      return;
    }

    flyingRef.current = true;
  }, [selectedIndex, focusTrigger, size.width, size.height, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    if (flyingRef.current) {
      const step = 1 - Math.exp(-dt * 5.2);
      camera.position.lerp(desiredPos.current, step);
      ctrl.target.lerp(desiredTarget.current, step);
      if (
        camera.position.distanceTo(desiredPos.current) < 0.03 &&
        ctrl.target.distanceTo(desiredTarget.current) < 0.03
      ) {
        flyingRef.current = false;
      }
    }
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.32}
      maxPolarAngle={Math.PI / 2 - 0.08}
      onStart={() => {
        flyingRef.current = false;
      }}
    />
  );
}

function TopologyScene({
  tier,
  selectedIndex,
  focusTrigger,
  onSelectNode,
  onFirstFrame,
}: ConnectTopologyCanvasProps) {
  const textures = useMemo(() => createConnectTextures(), []);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      textures.dispose();
      document.body.style.cursor = 'auto';
    };
  }, [textures]);

  const { gl } = useThree();
  const reportedRef = useRef(false);
  useFrame(() => {
    if (!reportedRef.current && gl.info.render.triangles > 80) {
      reportedRef.current = true;
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb: false,
      };
      onFirstFrame?.();
    }
  });

  return (
    <>
      <color attach="background" args={[TOKENS.colors.navyDeep]} />
      <fog attach="fog" args={[TOKENS.colors.navyDeep, 14, 28]} />

      <ambientLight intensity={0.45} />
      <directionalLight
        position={[6, 9, 6]}
        intensity={1.55}
        color={TOKENS.colors.white}
        castShadow={tier === 'high'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-6, 5, -4]} intensity={0.8} color={TOKENS.colors.podLedCyan} />
      <pointLight position={[0, 3.2, 2.5]} intensity={1.1} color={TOKENS.colors.connectAccent} />

      <Environment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={TOKENS.colors.white}
          scale={[12, 3, 1]}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color={TOKENS.colors.connectAccent}
          scale={[6, 2, 1]}
          position={[-5, 2, 4]}
          rotation={[0, Math.PI / 4, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color={TOKENS.colors.podLedCyan}
          scale={[6, 2, 1]}
          position={[5, 2, 4]}
          rotation={[0, -Math.PI / 4, 0]}
        />
      </Environment>

      {/* Architectural stage floor */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial map={textures.floor} roughness={0.62} metalness={0.25} />
      </mesh>

      {/* Click empty floor backdrop to zoom back out to full pipeline Overview */}
      <mesh
        position={[0, -0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onSelectNode(null);
        }}
        visible={false}
      >
        <planeGeometry args={[24, 14]} />
        <meshBasicMaterial />
      </mesh>

      {/* 4 Interactive Engineered Integration Stages */}
      <StageModuleBase
        x={TOPOLOGY_NODE_X[0]}
        index={0}
        selected={selectedIndex === 0}
        hovered={hoveredIndex === 0}
        accentColor={TOKENS.colors.podLedCyan}
        plateTex={textures.plates[0]}
        onHoverChange={setHoveredIndex}
        onSelect={onSelectNode}
      >
        <ProviderSystemsModule textures={textures} selected={selectedIndex === 0} />
      </StageModuleBase>

      <StageModuleBase
        x={TOPOLOGY_NODE_X[1]}
        index={1}
        selected={selectedIndex === 1}
        hovered={hoveredIndex === 1}
        accentColor={TOKENS.colors.connectAccent}
        plateTex={textures.plates[1]}
        onHoverChange={setHoveredIndex}
        onSelect={onSelectNode}
      >
        <ApiGatewayModule textures={textures} selected={selectedIndex === 1} />
      </StageModuleBase>

      <StageModuleBase
        x={TOPOLOGY_NODE_X[2]}
        index={2}
        selected={selectedIndex === 2}
        hovered={hoveredIndex === 2}
        accentColor={TOKENS.colors.podGlass}
        plateTex={textures.plates[2]}
        onHoverChange={setHoveredIndex}
        onSelect={onSelectNode}
      >
        <HybridAiModule selected={selectedIndex === 2} />
      </StageModuleBase>

      <StageModuleBase
        x={TOPOLOGY_NODE_X[3]}
        index={3}
        selected={selectedIndex === 3}
        hovered={hoveredIndex === 3}
        accentColor={TOKENS.colors.podLedCyan}
        plateTex={textures.plates[3]}
        onHoverChange={setHoveredIndex}
        onSelect={onSelectNode}
      >
        <ClinicianConsoleModule textures={textures} selected={selectedIndex === 3} />
      </StageModuleBase>

      <FiberPipelineAndPackets selectedIndex={selectedIndex} />
      <CameraController selectedIndex={selectedIndex} focusTrigger={focusTrigger} />
    </>
  );
}

export default function ConnectTopologyCanvas(props: ConnectTopologyCanvasProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = document.getElementById('connect-topology-viewport');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { rootMargin: '240px 0px', threshold: 0.02 },
    );
    if (el) observer.observe(el);

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      observer.disconnect();
    };
  }, []);

  return (
    <Canvas
      frameloop={isVisible && isTabActive ? 'always' : 'never'}
      dpr={props.tier === 'high' ? [1, 1.75] : [1, 1.25]}
      shadows={props.tier === 'high'}
      camera={{ position: [0, 3.05, 9.4], fov: 38, near: 0.2, far: 60 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <TopologyScene {...props} />
      </Suspense>
    </Canvas>
  );
}
