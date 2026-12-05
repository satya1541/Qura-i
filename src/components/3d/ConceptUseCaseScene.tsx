'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';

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
 * Interactive 4-stage procedural Three.js diorama depicting ThynxAI's product use cases:
 * - Stage 1 (0.00 - 0.22): Rural & Remote Smart Sub-Centres (QurA-Pod + solar + orbital satellite uplink)
 * - Stage 2 (0.22 - 0.52): Campus & Occupational Medical Stations (clinical bay + local edge compute)
 * - Stage 3 (0.52 - 0.78): Hospital & Clinic Interoperability Hub (QurA-Connect gateway + 4-node API star)
 * - Stage 4 (0.78 - 1.00): District Hub-and-Spoke Command Fleet (hub tower + 6 remote field nodes)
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
  const gridDotsRef = useRef<THREE.InstancedMesh>(null);
  const ringDeckRef = useRef<THREE.Group>(null);

  // Stage 1 & 2 container pod refs
  const podGroupRef = useRef<THREE.Group>(null);
  const solarWingLeftRef = useRef<THREE.Group>(null);
  const solarWingRightRef = useRef<THREE.Group>(null);
  const satSystemRef = useRef<THREE.Group>(null);
  const uplinkPacketsRef = useRef<THREE.InstancedMesh>(null);
  const edgeKioskRef = useRef<THREE.Group>(null);
  const vitalHaloRef = useRef<THREE.Group>(null);

  // Stage 3 QurA-Connect API constellation refs
  const connectHubRef = useRef<THREE.Group>(null);
  const connectCoreSpinRef = useRef<THREE.Group>(null);
  const connectPacketsRef = useRef<THREE.InstancedMesh>(null);

  // Stage 4 District Hub-and-Spoke command fleet refs
  const fleetGroupRef = useRef<THREE.Group>(null);
  const fleetCrownRef = useRef<THREE.Group>(null);
  const fleetPacketsRef = useRef<THREE.InstancedMesh>(null);

  const lookTargetRef = useRef(new THREE.Vector3(0, 0.3, 0));
  const scratchRef = useRef({
    dummyVec: new THREE.Vector3(),
    dummyObj: new THREE.Object3D(),
    camTargetVec: new THREE.Vector3(),
    camLookTargetVec: new THREE.Vector3(),
    camForward: new THREE.Vector3(),
    camRight: new THREE.Vector3(),
    worldUp: new THREE.Vector3(0, 1, 0),
    camPresets: [
      new THREE.Vector3(-4.2, 2.3, 6.8),
      new THREE.Vector3(3.6, 2.0, 6.0),
      new THREE.Vector3(0.4, 3.2, 6.6),
      new THREE.Vector3(-4.8, 3.8, 7.9),
    ] as const,
  });

  const materials = useMemo(() => {
    return {
      frameBlue: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podFrameBlue,
        metalness: 0.45,
        roughness: 0.35,
      }),
      shellWhite: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podShellWhite,
        metalness: 0.16,
        roughness: 0.5,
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
      solarFrame: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarFrame,
        metalness: 0.72,
        roughness: 0.28,
      }),
      solarSilicon: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podSolarSilicon,
        metalness: 0.6,
        roughness: 0.22,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: TOKENS.colors.podGlass,
        metalness: 0.1,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
      ledCyan: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedCyan,
        emissive: TOKENS.colors.podLedCyan,
        emissiveIntensity: 1.65,
        roughness: 0.2,
      }),
      connectCore: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.connectAccent,
        emissive: TOKENS.colors.connectAccent,
        emissiveIntensity: 0.85,
        metalness: 0.35,
        roughness: 0.25,
      }),
      connectWire: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podAccent,
        wireframe: true,
        emissive: TOKENS.colors.podAccent,
        emissiveIntensity: 0.45,
      }),
      conduitTube: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.electric,
        emissive: TOKENS.colors.electric,
        emissiveIntensity: 0.35,
        metalness: 0.3,
        roughness: 0.35,
        transparent: true,
        opacity: 0.72,
      }),
      amberLed: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.podLedAmber,
        emissive: TOKENS.colors.podLedAmber,
        emissiveIntensity: 1.25,
        roughness: 0.25,
      }),
      plinthDark: new THREE.MeshStandardMaterial({
        color: TOKENS.colors.navyElevated,
        metalness: 0.28,
        roughness: 0.72,
      }),
      gridDot: new THREE.MeshBasicMaterial({
        color: TOKENS.colors.podBlueprintGrid,
      }),
    };
  }, []);

  // Precomputed curves & procedural geometries cleanly disposed on unmount
  const geometries = useMemo(() => {
    // 1. Parabolic satellite dish shell
    const dishPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 8; i++) {
      const r = (i / 8) * 0.38;
      dishPts.push(new THREE.Vector2(r, r * r * 0.95));
    }
    const dish = new THREE.LatheGeometry(dishPts, tier === 'high' ? 24 : 14);

    // 2. Curved satellite telemetry uplink spline framing cleanly below top dock
    const uplinkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.95, 1.25, -0.35),
      new THREE.Vector3(0.75, 1.85, -0.15),
      new THREE.Vector3(0.25, 2.25, 0.05),
      new THREE.Vector3(-0.3, 2.45, 0.18),
    ]);
    const uplinkTube = new THREE.TubeGeometry(uplinkCurve, 28, 0.02, 8, false);

    // 3. Stage 3 QurA-Connect 4-node arched data conduits
    const connectNodes: Array<[number, number, number]> = [
      [2.45, 0.2, 1.4],
      [-2.45, 0.2, 1.4],
      [2.45, 0.2, -1.4],
      [-2.45, 0.2, -1.4],
    ];
    const connectCurves = connectNodes.map(
      ([nx, ny, nz]) =>
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.75, 0),
          new THREE.Vector3(nx * 0.5, 1.35, nz * 0.5),
          new THREE.Vector3(nx, ny, nz),
        ]),
    );
    const connectTubes = connectCurves.map((c) => new THREE.TubeGeometry(c, 24, 0.022, 8, false));

    // 4. Stage 4 District Fleet 6-spoke hex coordinates & radial curves
    const spokeNodes: Array<[number, number]> = Array.from({ length: 6 }, (_, i) => {
      const ang = (i * Math.PI * 2) / 6 + Math.PI / 6;
      return [Math.cos(ang) * 3.15, Math.sin(ang) * 3.15];
    });
    const spokeCurves = spokeNodes.map(
      ([sx, sz]) =>
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.12, 0),
          new THREE.Vector3(sx * 0.5, 0.55, sz * 0.5),
          new THREE.Vector3(sx, 0.16, sz),
        ]),
    );
    const spokeTubes = spokeCurves.map((c) => new THREE.TubeGeometry(c, 20, 0.018, 6, false));

    return {
      dish,
      uplinkCurve,
      uplinkTube,
      connectNodes,
      connectCurves,
      connectTubes,
      spokeNodes,
      spokeCurves,
      spokeTubes,
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      geometries.dish.dispose();
      geometries.uplinkTube.dispose();
      geometries.connectTubes.forEach((t) => t.dispose());
      geometries.spokeTubes.forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  // Populate base architectural plinth matrix dots
  useEffect(() => {
    if (!gridDotsRef.current) return;
    const dummy = new THREE.Object3D();
    const cols = 12;
    const rows = 10;
    let idx = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        dummy.position.set((x - (cols - 1) / 2) * 0.9, -0.78, (z - (rows - 1) / 2) * 0.8);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        gridDotsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    gridDotsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-9.0 * dt);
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
        ? [0.06, 0.34, 0.62, 0.92][Math.max(0, Math.min(3, forcedStage))]
        : scrollProgressRef.current;

    smoothedProgressRef.current = THREE.MathUtils.lerp(smoothedProgressRef.current, rawProgress, damp);
    const p = smoothedProgressRef.current;

    // Report active discrete stage to parent HUD
    const stageIdx = p < 0.2 ? 0 : p < 0.48 ? 1 : p < 0.74 ? 2 : 3;
    if (stageIdx !== lastStageRef.current) {
      lastStageRef.current = stageIdx;
      onStageChange?.(stageIdx);
    }

    // Continuous smooth blend weights across all 4 use-case stages
    const w0 = 1 - smoothstep(0.16, 0.28, p);
    const w1 = smoothstep(0.14, 0.26, p) * (1 - smoothstep(0.42, 0.56, p));
    const w2 = smoothstep(0.4, 0.52, p) * (1 - smoothstep(0.68, 0.8, p));
    const w3 = smoothstep(0.68, 0.8, p);

    const podPresence = Math.max(0.001, w0 + w1);

    // 1. Pod group & wing / telemetry choreography
    if (podGroupRef.current) {
      podGroupRef.current.visible = podPresence > 0.02;
      podGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.25, 1, podPresence));
      podGroupRef.current.position.y = THREE.MathUtils.lerp(-0.95, 0, podPresence);
    }

    if (solarWingLeftRef.current && solarWingRightRef.current) {
      // Open solar wings angled up on rural stage 01, settle flat onto canopy for campus stage 02
      const wingTilt = THREE.MathUtils.lerp(0.06, 0.34, w0);
      solarWingLeftRef.current.rotation.z = wingTilt;
      solarWingRightRef.current.rotation.z = -wingTilt;
    }

    if (satSystemRef.current) {
      satSystemRef.current.visible = w0 > 0.04;
      satSystemRef.current.scale.setScalar(Math.max(0.001, w0));
      satSystemRef.current.rotation.y = elapsed * 0.28;
    }

    if (uplinkPacketsRef.current) {
      const visible = w0 > 0.08;
      uplinkPacketsRef.current.visible = visible;
      if (visible) {
        const count = 12;
        for (let i = 0; i < count; i++) {
          const u = (elapsed * 0.35 + i / count) % 1;
          geometries.uplinkCurve.getPoint(u, dummyVec);
          dummyObj.position.copy(dummyVec);
          const s = (0.65 + Math.sin(u * Math.PI) * 0.55) * w0;
          dummyObj.scale.setScalar(s);
          dummyObj.updateMatrix();
          uplinkPacketsRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        uplinkPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (edgeKioskRef.current) {
      edgeKioskRef.current.visible = w1 > 0.04;
      edgeKioskRef.current.scale.setScalar(Math.max(0.001, w1));
      edgeKioskRef.current.position.y = THREE.MathUtils.lerp(-0.45, 0, w1);
    }

    if (vitalHaloRef.current) {
      vitalHaloRef.current.visible = w1 > 0.04;
      vitalHaloRef.current.scale.setScalar(Math.max(0.001, w1));
      vitalHaloRef.current.rotation.y = elapsed * 0.45;
      vitalHaloRef.current.position.y = 1.45 + Math.sin(elapsed * 1.4) * 0.06;
    }

    // 2. Stage 3 QurA-Connect API Hub & flowing node packets
    if (connectHubRef.current) {
      connectHubRef.current.visible = w2 > 0.02;
      connectHubRef.current.scale.setScalar(Math.max(0.001, w2));
      connectHubRef.current.position.y = THREE.MathUtils.lerp(-0.6, 0.15, w2);
    }
    if (connectCoreSpinRef.current) {
      connectCoreSpinRef.current.rotation.y = elapsed * 0.65;
      connectCoreSpinRef.current.rotation.x = Math.sin(elapsed * 0.5) * 0.18;
    }
    if (connectPacketsRef.current) {
      const visible = w2 > 0.06;
      connectPacketsRef.current.visible = visible;
      if (visible) {
        let idx = 0;
        for (let branch = 0; branch < 4; branch++) {
          for (let k = 0; k < 5; k++) {
            const rawU = (elapsed * 0.4 + k / 5 + branch * 0.17) % 1;
            const u = branch % 2 === 0 ? rawU : 1 - rawU;
            geometries.connectCurves[branch].getPoint(u, dummyVec);
            dummyObj.position.copy(dummyVec);
            dummyObj.scale.setScalar(0.85 * w2);
            dummyObj.updateMatrix();
            connectPacketsRef.current.setMatrixAt(idx++, dummyObj.matrix);
          }
        }
        connectPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 3. Stage 4 District Hub-and-Spoke Command Fleet
    if (fleetGroupRef.current) {
      fleetGroupRef.current.visible = w3 > 0.02;
      fleetGroupRef.current.scale.setScalar(Math.max(0.001, w3));
      fleetGroupRef.current.position.y = THREE.MathUtils.lerp(-0.8, 0, w3);
    }
    if (fleetCrownRef.current) {
      fleetCrownRef.current.rotation.y = -elapsed * 0.42;
    }
    if (fleetPacketsRef.current) {
      const visible = w3 > 0.06;
      fleetPacketsRef.current.visible = visible;
      if (visible) {
        let idx = 0;
        for (let spoke = 0; spoke < 6; spoke++) {
          for (let k = 0; k < 4; k++) {
            const u = (elapsed * 0.45 + k / 4 + spoke * 0.12) % 1;
            geometries.spokeCurves[spoke].getPoint(u, dummyVec);
            dummyObj.position.copy(dummyVec);
            dummyObj.scale.setScalar(0.8 * w3);
            dummyObj.updateMatrix();
            fleetPacketsRef.current.setMatrixAt(idx++, dummyObj.matrix);
          }
        }
        fleetPacketsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (ringDeckRef.current) {
      ringDeckRef.current.rotation.y = elapsed * 0.08;
    }

    // 4. Camera choreography + camera-relative desktop card offset & mobile framing + parallax
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const distScale = size.width < 640 ? 1.52 : size.width < 1024 ? 1.2 : 1.0;
    const lookY = THREE.MathUtils.lerp(
      size.width < 640 ? 0.92 : 0.45,
      size.width < 640 ? 0.82 : 0.35,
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

    // Shift look target left along camera's screen-right axis so 3D diorama frames right of left HUD card
    camForward.set(-camTargetVec.x, 0, -camTargetVec.z).normalize();
    camRight.crossVectors(camForward, worldUp).normalize();
    const screenShiftLeft = size.width >= 1024 ? 1.0 : 0;

    camTargetVec.addScaledVector(camRight, -screenShiftLeft * 0.55);
    camTargetVec.set(
      camTargetVec.x + px * 0.45,
      camTargetVec.y + py * 0.25,
      camTargetVec.z,
    );

    camera.position.lerp(camTargetVec, damp);

    camLookTargetVec
      .set(px * 0.15, lookY, 0)
      .addScaledVector(camRight, -screenShiftLeft);
    lookTargetRef.current.lerp(camLookTargetVec, damp);
    camera.lookAt(lookTargetRef.current);
  });

  return (
    <group ref={rootRef} position={[0, -0.35, 0]}>
      {/* Base grid dots and concentric elevation rings */}
      <instancedMesh ref={gridDotsRef} args={[undefined, undefined, 120]} material={materials.gridDot}>
        <boxGeometry args={[0.045, 0.014, 0.045]} />
      </instancedMesh>

      <group ref={ringDeckRef}>
        <mesh position={[0, -0.76, 0]} receiveShadow={tier === 'high'} material={materials.plinthDark}>
          <cylinderGeometry args={[3.9, 4.15, 0.1, tier === 'high' ? 48 : 28]} />
        </mesh>
        <mesh position={[0, -0.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.ledCyan}>
          <torusGeometry args={[2.35, 0.015, 8, 64]} />
        </mesh>
        <mesh position={[0, -0.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.frameBlue}>
          <torusGeometry args={[3.55, 0.018, 8, 64]} />
        </mesh>
      </group>

      {/* STAGE 1 & 2: QurA-Pod Modular Clinical Unit */}
      <group ref={podGroupRef}>
        {/* Concrete foundation pad */}
        <mesh position={[0, -0.58, 0]} receiveShadow={tier === 'high'} material={materials.graphite}>
          <boxGeometry args={[3.2, 0.22, 2.0]} />
        </mesh>
        {/* Cobalt chassis frame */}
        <mesh position={[0, 0.1, 0]} castShadow={tier === 'high'} material={materials.frameBlue}>
          <boxGeometry args={[2.8, 1.24, 1.56]} />
        </mesh>
        {/* Composite white exterior shell */}
        <mesh position={[0, 0.1, 0.02]} castShadow={tier === 'high'} material={materials.shellWhite}>
          <boxGeometry args={[2.68, 1.12, 1.54]} />
        </mesh>
        {/* Front glazed clinical bay opening */}
        <mesh position={[0, 0.08, 0.78]} material={materials.glass}>
          <boxGeometry args={[1.9, 0.92, 0.05]} />
        </mesh>
        {/* Interior illuminated clinical suite visible through glass */}
        <mesh position={[-0.45, -0.2, 0.15]} material={materials.rackMetal}>
          <boxGeometry args={[0.85, 0.32, 0.48]} />
        </mesh>
        <mesh position={[0.52, -0.1, 0.2]} material={materials.ledCyan}>
          <boxGeometry args={[0.32, 0.22, 0.06]} />
        </mesh>
        <mesh position={[0, 0.56, 0.1]} material={materials.ledCyan}>
          <boxGeometry args={[2.1, 0.03, 0.08]} />
        </mesh>

        {/* Left & right articulated solar canopy wings */}
        <group ref={solarWingLeftRef} position={[-0.7, 0.76, 0]}>
          <mesh position={[-0.4, 0.04, 0]} material={materials.solarFrame}>
            <boxGeometry args={[1.3, 0.04, 1.48]} />
          </mesh>
          <mesh position={[-0.4, 0.07, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[1.22, 0.02, 1.38]} />
          </mesh>
        </group>

        <group ref={solarWingRightRef} position={[0.7, 0.76, 0]}>
          <mesh position={[0.4, 0.04, 0]} material={materials.solarFrame}>
            <boxGeometry args={[1.3, 0.04, 1.48]} />
          </mesh>
          <mesh position={[0.4, 0.07, 0]} material={materials.solarSilicon}>
            <boxGeometry args={[1.22, 0.02, 1.38]} />
          </mesh>
        </group>
      </group>

      {/* Stage 1 orbital backhaul dish + relay ring + telemetry arc */}
      <group ref={satSystemRef}>
        <group position={[0.95, 1.05, -0.35]}>
          <mesh material={materials.rackMetal}>
            <cylinderGeometry args={[0.04, 0.05, 0.45, 12]} />
          </mesh>
          <mesh geometry={geometries.dish} position={[0, 0.24, 0]} rotation={[0.45, 0, -0.25]} material={materials.shellWhite} />
          <mesh position={[0, 0.42, 0.14]} material={materials.ledCyan}>
            <sphereGeometry args={[0.045, 12, 12]} />
          </mesh>
        </group>

        <mesh position={[-0.3, 2.45, 0.18]} rotation={[Math.PI / 2.6, 0.2, 0]} material={materials.ledCyan}>
          <torusGeometry args={[0.72, 0.02, 10, 48]} />
        </mesh>
        <mesh position={[-0.3, 2.45, 0.18]} material={materials.connectCore}>
          <octahedronGeometry args={[0.16, 0]} />
        </mesh>

        <mesh geometry={geometries.uplinkTube} material={materials.conduitTube} />
      </group>

      <instancedMesh ref={uplinkPacketsRef} args={[undefined, undefined, 12]} material={materials.ledCyan}>
        <sphereGeometry args={[0.055, 10, 10]} />
      </instancedMesh>

      {/* Stage 2 Edge compute side triage kiosk & vital-sign telemetry halo */}
      <group ref={edgeKioskRef} position={[-1.95, 0, 0.7]}>
        <mesh position={[0, -0.15, 0]} castShadow={tier === 'high'} material={materials.rackMetal}>
          <boxGeometry args={[0.45, 0.72, 0.45]} />
        </mesh>
        <mesh position={[0, 0.28, 0.05]} rotation={[-0.25, 0.3, 0]} material={materials.frameBlue}>
          <boxGeometry args={[0.42, 0.34, 0.04]} />
        </mesh>
        <mesh position={[0, 0.28, 0.08]} rotation={[-0.25, 0.3, 0]} material={materials.ledCyan}>
          <boxGeometry args={[0.34, 0.24, 0.02]} />
        </mesh>
      </group>

      <group ref={vitalHaloRef} position={[0, 1.45, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.ledCyan}>
          <torusGeometry args={[1.15, 0.02, 10, 48]} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.4, 0]} material={materials.frameBlue}>
          <torusGeometry args={[1.38, 0.015, 8, 48]} />
        </mesh>
      </group>

      {/* STAGE 3: QurA-Connect Hybrid AI Interoperability Gateway & 4 Clinical Terminal Nodes */}
      <group ref={connectHubRef}>
        <group ref={connectCoreSpinRef} position={[0, 0.75, 0]}>
          <mesh material={materials.connectCore}>
            <octahedronGeometry args={[0.48, 0]} />
          </mesh>
          <mesh material={materials.connectWire}>
            <icosahedronGeometry args={[0.72, 1]} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.2, 0]} material={materials.ledCyan}>
            <torusGeometry args={[0.92, 0.018, 8, 48]} />
          </mesh>
          <mesh rotation={[-Math.PI / 3, -0.3, 0]} material={materials.frameBlue}>
            <torusGeometry args={[1.08, 0.016, 8, 48]} />
          </mesh>
        </group>

        {/* Central API Gateway Pedestal */}
        <mesh position={[0, -0.45, 0]} material={materials.rackMetal}>
          <cylinderGeometry args={[0.62, 0.78, 0.42, 24]} />
        </mesh>

        {/* 4 Connected Hospital/Clinic Portal Pillars */}
        {geometries.connectNodes.map(([nx, ny, nz], idx) => (
          <group key={idx} position={[nx, ny - 0.55, nz]}>
            <mesh position={[0, 0.16, 0]} castShadow={tier === 'high'} material={materials.rackMetal}>
              <boxGeometry args={[0.78, 0.52, 0.56]} />
            </mesh>
            <mesh position={[0, 0.46, 0]} material={idx % 2 === 0 ? materials.ledCyan : materials.connectCore}>
              <boxGeometry args={[0.62, 0.07, 0.42]} />
            </mesh>
            <mesh position={[0, -0.14, 0]} material={materials.frameBlue}>
              <cylinderGeometry args={[0.48, 0.52, 0.08, 20]} />
            </mesh>
          </group>
        ))}

        {/* Curved data conduit tubes */}
        {geometries.connectTubes.map((geom, idx) => (
          <mesh key={idx} geometry={geom} material={materials.conduitTube} />
        ))}
      </group>

      <instancedMesh ref={connectPacketsRef} args={[undefined, undefined, 20]} material={materials.ledCyan}>
        <sphereGeometry args={[0.055, 10, 10]} />
      </instancedMesh>

      {/* STAGE 4: District Hub-and-Spoke Command Fleet & Thynx Labs Edge AIoT Nodes */}
      <group ref={fleetGroupRef}>
        {/* Central Command Tower */}
        <mesh position={[0, 0.05, 0]} castShadow={tier === 'high'} material={materials.frameBlue}>
          <cylinderGeometry args={[0.42, 0.58, 1.4, 24]} />
        </mesh>
        <mesh position={[0, 0.15, 0]} material={materials.glass}>
          <cylinderGeometry args={[0.48, 0.5, 1.1, 24]} />
        </mesh>
        <group ref={fleetCrownRef} position={[0, 1.05, 0]}>
          <mesh material={materials.ledCyan}>
            <octahedronGeometry args={[0.26, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.amberLed}>
            <torusGeometry args={[0.62, 0.02, 8, 40]} />
          </mesh>
        </group>

        {/* 6 Regional Spoke Pods & Edge AIoT Gateways */}
        {geometries.spokeNodes.map(([sx, sz], idx) => (
          <group key={idx} position={[sx, -0.45, sz]}>
            <mesh position={[0, 0.25, 0]} castShadow={tier === 'high'} material={idx % 2 === 0 ? materials.frameBlue : materials.rackMetal}>
              <boxGeometry args={[0.74, 0.46, 0.52]} />
            </mesh>
            <mesh position={[0, 0.52, 0]} material={idx % 2 === 0 ? materials.shellWhite : materials.solarSilicon}>
              <boxGeometry args={[0.68, 0.08, 0.46]} />
            </mesh>
            <mesh position={[0.22, 0.72, 0]} material={materials.ledCyan}>
              <sphereGeometry args={[0.055, 10, 10]} />
            </mesh>
          </group>
        ))}

        {/* Radial spoke telemetry conduits */}
        {geometries.spokeTubes.map((geom, idx) => (
          <mesh key={idx} geometry={geom} material={materials.conduitTube} />
        ))}
      </group>

      <instancedMesh ref={fleetPacketsRef} args={[undefined, undefined, 24]} material={materials.amberLed}>
        <sphereGeometry args={[0.05, 8, 8]} />
      </instancedMesh>
    </group>
  );
}
