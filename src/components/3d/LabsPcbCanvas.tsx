'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { PCB_COMPONENTS, type PcbComponentSpec } from './pcb-components';
import { createPcbTextures } from './pcb-textures';

export type { PcbComponentSpec };

interface LabsPcbCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onFirstFrame?: () => void;
}

/**
 * Builds the extruded white perforated faceplate matching labs-edge-pcb.jpg:
 * chamfered outer perimeter, diagonal structural ribs around the fan bezel,
 * and bold, deep hexagonal honeycomb apertures with minimal bevel fill.
 */
function createPerforatedTopPlateGeometry(): THREE.ExtrudeGeometry {
  const half = 0.675;
  const r = 0.055;
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  // Center rectangular blower bezel pocket
  const cutout = new THREE.Path();
  const bx = 0.295;
  const bzTop = 0.26;
  const bzBot = -0.21;
  cutout.moveTo(-bx, bzBot);
  cutout.lineTo(bx, bzBot);
  cutout.lineTo(bx, bzTop);
  cutout.lineTo(-bx, bzTop);
  cutout.closePath();
  shape.holes.push(cutout);

  const pushHexHole = (cx: number, cy: number, radius: number) => {
    const hex = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      const hx = cx + Math.cos(a) * radius;
      const hy = cy + Math.sin(a) * radius;
      if (i === 0) hex.moveTo(hx, hy);
      else hex.lineTo(hx, hy);
    }
    hex.closePath();
    shape.holes.push(hex);
  };

  // Bold, clearly visible honeycomb lattice framing upper triangle and left/right trapezoidal vents
  const spacingX = 0.088;
  const spacingY = 0.076;
  const holeR = 0.032;
  let row = 0;
  for (let y = -0.56; y <= 0.56; y += spacingY) {
    const xOffset = row % 2 === 0 ? 0 : spacingX * 0.5;
    row += 1;
    for (let x = -0.58 + xOffset; x <= 0.58; x += spacingX) {
      if (Math.abs(x) > 0.57 || y > 0.56 || y < -0.56) continue;
      // Keep blower bezel zone solid/clear
      if (x > -0.34 && x < 0.34 && y > -0.25 && y < 0.31) continue;
      // Solid lower apron toward front lip matching labs-edge-pcb.jpg
      if (y < -0.29 && Math.abs(x) < 0.36) continue;

      // Diagonal white structural ribs framing top triangle & left/right vents cleanly
      const topLeftRib = Math.abs(y - (0.28 + (-x - 0.3) * 0.92));
      const topRightRib = Math.abs(y - (0.28 + (x - 0.3) * 0.92));
      if (y > 0.22 && (topLeftRib < 0.052 || topRightRib < 0.052)) continue;

      const botLeftRib = Math.abs(y - (-0.21 - (-x - 0.3) * 0.85));
      const botRightRib = Math.abs(y - (-0.21 - (x - 0.3) * 0.85));
      if (y < 0.25 && (botLeftRib < 0.05 || botRightRib < 0.05)) continue;

      pushHexHole(x, y, holeR);
    }
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.0025,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geom.rotateX(-Math.PI / 2);
  return geom;
}

function EdgeCubeModule({ tier }: { tier: Exclude<CapabilityTier, 'static'> }) {
  const rotorRef = useRef<THREE.Group>(null);
  const topPlateGeom = useMemo(() => createPerforatedTopPlateGeometry(), []);
  const sidePoresRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(
    () => ({
      shellWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podShellWhite,
        metalness: 0.08,
        roughness: 0.44,
      }),
      cyanCollar: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podAccent,
        metalness: 0.28,
        roughness: 0.3,
      }),
      matteInterior: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyDeep,
        metalness: 0.05,
        roughness: 0.98,
        envMapIntensity: 0,
      }),
      fanHousing: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.graphite,
        metalness: 0.35,
        roughness: 0.48,
      }),
      rotorMetallic: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.graphiteBorder,
        metalness: 0.55,
        roughness: 0.34,
      }),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      topPlateGeom.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [topPlateGeom, materials]);

  // Populate cyan collar right, left, and front honeycomb vents cleanly
  useEffect(() => {
    if (!sidePoresRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let side = 0; side < 2; side++) {
      const xPos = side === 0 ? 0.691 : -0.691;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 11; c++) {
          const zOffset = -0.51 + c * 0.1 + (r % 2 === 0 ? 0 : 0.045);
          const yOffset = -0.175 + r * 0.046;
          dummy.position.set(xPos, yOffset, zOffset);
          dummy.rotation.set(0, 0, Math.PI / 2);
          dummy.updateMatrix();
          sidePoresRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
    }
    // Front face honeycomb apertures (visible head-on in front-facing orientation)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 11; c++) {
        const xOffset = -0.51 + c * 0.1 + (r % 2 === 0 ? 0 : 0.045);
        const yOffset = -0.175 + r * 0.046;
        dummy.position.set(xOffset, yOffset, 0.691);
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        sidePoresRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    sidePoresRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_state, delta) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y -= Math.min(delta, 0.05) * 4.8;
    }
  });

  const bladeAngles = useMemo(() => Array.from({ length: 7 }, (_, i) => (i * Math.PI * 2) / 7), []);

  return (
    <group position={[0, 0.32, 0]}>
      {/* Smooth beveled upper white chassis with zero horizontal seam */}
      <RoundedBox
        args={[1.36, 0.25, 1.36]}
        radius={0.045}
        smoothness={2}
        position={[0, 0.03, 0]}
        castShadow={tier === 'high'}
        material={materials.shellWhite}
      />

      {/* Deep non-reflective cavity floor directly underneath honeycomb grille */}
      <mesh position={[0, 0.156, 0]} material={materials.matteInterior}>
        <boxGeometry args={[1.18, 0.016, 1.18]} />
      </mesh>

      {/* Bold hexagonal perforated top plate */}
      <mesh
        geometry={topPlateGeom}
        position={[0, 0.164, 0]}
        castShadow={tier === 'high'}
        receiveShadow={tier === 'high'}
        material={materials.shellWhite}
      />

      {/* Signature anodized cyan/teal lower collar */}
      <RoundedBox
        args={[1.38, 0.17, 1.38]}
        radius={0.04}
        smoothness={2}
        position={[0, -0.155, 0]}
        castShadow={tier === 'high'}
        material={materials.cyanCollar}
      />

      {/* Side & front cyan vent honeycomb apertures */}
      <instancedMesh ref={sidePoresRef} args={[undefined, undefined, 99]} material={materials.matteInterior}>
        <cylinderGeometry args={[0.02, 0.02, 0.012, 6]} />
      </instancedMesh>

      {/* Recessed center dark anodized fan bezel + radial 7-blade impeller */}
      <group position={[0, 0.175, -0.02]}>
        <RoundedBox
          args={[0.59, 0.034, 0.47]}
          radius={0.012}
          smoothness={2}
          material={materials.fanHousing}
        />
        <mesh position={[0, 0.008, 0]} material={materials.matteInterior}>
          <cylinderGeometry args={[0.195, 0.195, 0.036, 28]} />
        </mesh>
        <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.fanHousing}>
          <torusGeometry args={[0.195, 0.014, 10, 28]} />
        </mesh>

        {/* Illuminated brushed charcoal rotor hub & pitched radial blades */}
        <group ref={rotorRef} position={[0, 0.02, 0]}>
          <mesh material={materials.rotorMetallic}>
            <cylinderGeometry args={[0.115, 0.118, 0.022, 24]} />
          </mesh>
          {bladeAngles.map((angle, i) => (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0.145, -0.002, 0]} rotation={[0.45, 0, 0.08]} material={materials.rotorMetallic}>
                <boxGeometry args={[0.09, 0.009, 0.042]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

function ProceduralPcbAssembly({
  tier,
  scrollProgressRef,
  pointerRef,
}: {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();
  const easelRef = useRef<THREE.Group>(null);
  const pinsMeshRef = useRef<THREE.InstancedMesh>(null);
  const smdCapsRef = useRef<THREE.InstancedMesh>(null);
  const inductorsRef = useRef<THREE.InstancedMesh>(null);

  const pcbMaps = useMemo(() => createPcbTextures(), []);

  const materials = useMemo(() => {
    return {
      boardEdge: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyDeep,
        metalness: 0.35,
        roughness: 0.5,
      }),
      boardTop: new THREE.MeshStandardMaterial({
        map: pcbMaps.map,
        roughnessMap: pcbMaps.roughnessMap,
        metalness: 0.28,
        roughness: 0.52,
      }),
      chip: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podRackMetal,
        metalness: 0.5,
        roughness: 0.38,
      }),
      rfMetal: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarFrame,
        metalness: 0.78,
        roughness: 0.28,
      }),
      smdBody: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.graphite,
        metalness: 0.3,
        roughness: 0.45,
      }),
      goldPad: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedAmber,
        metalness: 0.85,
        roughness: 0.24,
      }),
      cyanTrim: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podAccent,
        metalness: 0.3,
        roughness: 0.3,
      }),
      highlight: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedCyan,
        emissive: TOKENS.colors.podLedCyan,
        emissiveIntensity: 1.85,
        roughness: 0.25,
      }),
    };
  }, [pcbMaps]);

  useEffect(() => {
    return () => {
      pcbMaps.map.dispose();
      pcbMaps.roughnessMap.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [pcbMaps, materials]);

  // Populate dense gold pins, SMD capacitors, & ferrite power inductors
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (pinsMeshRef.current) {
      let idx = 0;
      for (let i = 0; i < 16; i++) {
        dummy.position.set(-2.0 + i * 0.11, 0.09, -1.26);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pinsMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let i = 0; i < 10; i++) {
        dummy.position.set(1.25 + i * 0.09, 0.058, 1.24);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1.15, 0.22, 2.5);
        dummy.updateMatrix();
        pinsMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      pinsMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (inductorsRef.current) {
      const inductorCoords: Array<[number, number]> = [
        [1.15, 0.85],
        [1.42, 0.85],
        [1.69, 0.85],
        [-1.08, 0.88],
        [-1.34, 0.88],
        [1.06, -0.98],
      ];
      inductorCoords.forEach(([x, z], i) => {
        dummy.position.set(x, 0.095, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inductorsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      inductorsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (smdCapsRef.current) {
      let idx = 0;
      for (let i = 0; i < 48; i++) {
        const angle = i * 0.56;
        const rx = Math.cos(angle) * (0.94 + (i % 5) * 0.22);
        const rz = Math.sin(angle) * (0.88 + (i % 4) * 0.12);
        dummy.position.set(rx, 0.072, rz);
        dummy.rotation.set(0, i % 2 === 0 ? 0 : Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        smdCapsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      smdCapsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame(() => {
    const scroll = scrollProgressRef.current;
    const pointer = pointerRef.current;

    if (easelRef.current) {
      // Gentle pointer parallax keeping the PCB & Edge Compute unit squarely front-facing
      const targetRotX = 0.88 - pointer.y * 0.07;
      const targetRotY = pointer.x * 0.08;
      easelRef.current.rotation.x = THREE.MathUtils.lerp(easelRef.current.rotation.x, targetRotX, 0.08);
      easelRef.current.rotation.y = THREE.MathUtils.lerp(easelRef.current.rotation.y, targetRotY, 0.08);
    }

    const targetZ = THREE.MathUtils.lerp(3.45, 2.55, scroll);
    const targetY = THREE.MathUtils.lerp(0.12, 0.08, scroll);
    camera.position.lerp(new THREE.Vector3(0, targetY, targetZ), 0.08);
    camera.lookAt(0, 0.05, 0);
  });

  return (
    <group ref={easelRef} position={[0, -0.03, 0]} rotation={[0.88, 0, 0]}>
      {/* Main Multilayer PCB Substrate */}
      <mesh position={[0, 0, 0]} receiveShadow={tier === 'high'} material={materials.boardEdge}>
        <boxGeometry args={[4.8, 0.1, 3.05]} />
      </mesh>
      {/* Detailed etched copper-mask laminate plane */}
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={tier === 'high'} material={materials.boardTop}>
        <planeGeometry args={[4.8, 3.05]} />
      </mesh>

      {/* Gold annular mounting holes */}
      {(
        [
          [-0.95, 0.72],
          [0.95, 0.72],
          [-2.18, -1.28],
          [2.18, 1.28],
        ] as Array<[number, number]>
      ).map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.056, z]} rotation={[-Math.PI / 2, 0, 0]} material={materials.goldPad}>
          <ringGeometry args={[0.042, 0.072, 20]} />
        </mesh>
      ))}

      {/* Header Pins & Gold Edge Fingers */}
      <instancedMesh ref={pinsMeshRef} args={[undefined, undefined, 26]} material={materials.goldPad}>
        <boxGeometry args={[0.042, 0.095, 0.042]} />
      </instancedMesh>

      {/* Molded Ferrite Power Inductors */}
      <instancedMesh ref={inductorsRef} args={[undefined, undefined, 6]} castShadow={tier === 'high'} material={materials.chip}>
        <boxGeometry args={[0.19, 0.09, 0.19]} />
      </instancedMesh>

      {/* Surface-Mount Ceramic Capacitors & Resistors */}
      <instancedMesh ref={smdCapsRef} args={[undefined, undefined, 48]} material={materials.smdBody}>
        <boxGeometry args={[0.068, 0.036, 0.036]} />
      </instancedMesh>

      {/* Mounted ThynxAI Honeycomb White & Cyan Edge Compute Enclosure */}
      <EdgeCubeModule tier={tier} />

      {/* Peripheral PCB IC Packages & Shielded Cans */}
      {PCB_COMPONENTS.filter((c) => c.id !== 'edge-box').map((comp) => {
        const isRfShield = comp.id === 'rf-module';
        return (
          <group key={comp.id} position={comp.position}>
            <RoundedBox
              args={[0.58, 0.12, 0.58]}
              radius={0.015}
              smoothness={2}
              castShadow={tier === 'high'}
              material={isRfShield ? materials.rfMetal : materials.chip}
            />
            <mesh position={[-0.2, 0.063, 0.2]} material={materials.cyanTrim}>
              <cylinderGeometry args={[0.025, 0.025, 0.01, 12]} />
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
    if (!notified.current && gl.info.render.triangles > 100) {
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
  pointerRef,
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
      camera={{ position: [0, 0.12, 3.45], fov: 35, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[TOKENS.colors.navyDeep]} />
      <fog attach="fog" args={[TOKENS.colors.navyDeep, 4.6, 9.2]} />

      <ambientLight intensity={0.48} />
      <directionalLight position={[-2.6, 4.2, 5.4]} intensity={2.05} color={TOKENS.colors.white} castShadow={tier === 'high'} />
      <directionalLight position={[4.5, 1.8, 2.2]} intensity={1.15} color={TOKENS.colors.podLedCyan} />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color={TOKENS.colors.white} scale={[8, 2.5, 1]} position={[0, 4, 4]} rotation={[Math.PI / 4, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color={TOKENS.colors.podLedCyan} scale={[5, 2, 1]} position={[4, 1, 2]} rotation={[0, -Math.PI / 3, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <ProceduralPcbAssembly
          tier={tier}
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
        />
      </Suspense>

      <PcbStats tier={tier} onFirstFrame={onFirstFrame} />
    </Canvas>
  );
}
