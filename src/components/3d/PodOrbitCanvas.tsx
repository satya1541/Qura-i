'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { ProceduralPod } from './ProceduralPod';
import { GlbPodSlot } from './GlbPodSlot';

interface PodOrbitCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  hasCustomGlb: boolean;
  targetPoint: [number, number, number];
  orbitExploded: boolean;
  onFirstFrame?: () => void;
}

function CameraTargetController({ targetPoint }: { targetPoint: [number, number, number] }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredTarget = useRef(new THREE.Vector3(...targetPoint));

  useEffect(() => {
    desiredTarget.current.set(...targetPoint);
  }, [targetPoint]);

  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, 0.1);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.05}
    />
  );
}

function OrbitFirstFrame({ onFirstFrame }: { onFirstFrame?: () => void }) {
  const { gl } = useThree();
  const done = useRef(false);
  useFrame(() => {
    if (!done.current && gl.info.render.triangles > 100) {
      done.current = true;
      onFirstFrame?.();
    }
  });
  return null;
}

export default function PodOrbitCanvas({
  tier,
  hasCustomGlb,
  targetPoint,
  orbitExploded,
  onFirstFrame,
}: PodOrbitCanvasProps) {
  const dummyScrollRef = useRef(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = document.getElementById('pod-orbit-viewer');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { rootMargin: '250px 0px', threshold: 0.02 },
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
      dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
      shadows={tier === 'high'}
      camera={{ position: [-5.4, 2.35, 6.8], fov: 37, near: 0.2, far: 60 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <color attach="background" args={[TOKENS.colors.navy]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[7, 9, 6]} intensity={1.65} color={TOKENS.colors.white} />
      <directionalLight position={[-6, 4, -5]} intensity={0.85} color={TOKENS.colors.podLedCyan} />
      <Environment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.1} color={TOKENS.colors.white} scale={[10, 3, 1]} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>

      <Suspense fallback={null}>
        {hasCustomGlb ? (
          <GlbPodSlot onLoaded={onFirstFrame} />
        ) : (
          <ProceduralPod
            tier={tier}
            mode="orbit"
            scrollProgressRef={dummyScrollRef}
            orbitExploded={orbitExploded}
            instantAssemble
          />
        )}
      </Suspense>

      <CameraTargetController targetPoint={targetPoint} />
      <OrbitFirstFrame onFirstFrame={onFirstFrame} />
    </Canvas>
  );
}
