'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { ConceptUseCaseScene } from './ConceptUseCaseScene';

interface ConceptSequenceCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  forcedStage?: number;
  onFirstFrame?: () => void;
  onStageChange?: (stageIndex: number) => void;
}

function ConceptStats({
  tier,
  onFirstFrame,
}: {
  tier: Exclude<CapabilityTier, 'static'>;
  onFirstFrame?: () => void;
}) {
  const { gl } = useThree();
  const notified = useRef(false);
  const frames = useRef(0);

  useFrame(() => {
    frames.current += 1;
    if (!notified.current && gl.info.render.triangles > 80) {
      notified.current = true;
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb: false,
      };
      onFirstFrame?.();
      return;
    }
    if (frames.current % 15 === 0) {
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb: false,
      };
    }
  });

  return null;
}

export default function ConceptSequenceCanvas({
  tier,
  scrollProgressRef,
  pointerRef,
  forcedStage,
  onFirstFrame,
  onStageChange,
}: ConceptSequenceCanvasProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = document.getElementById('concept-sequence-viewport');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { threshold: 0.05 },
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
      camera={{ position: [-4.4, 2.55, 6.2], fov: 36, near: 0.2, far: 60 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: tier === 'high' ? 'high-performance' : 'default',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.58} />
      <directionalLight
        position={[7, 9, 6]}
        intensity={1.7}
        castShadow={tier === 'high'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        color={TOKENS.colors.white}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.95} color={TOKENS.colors.podLedCyan} />
      <Environment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.1} color={TOKENS.colors.white} scale={[10, 3, 1]} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.25} color={TOKENS.colors.podLedCyan} scale={[6, 2, 1]} position={[-6, 2, -4]} rotation={[0, Math.PI / 3, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <ConceptUseCaseScene
          tier={tier}
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          forcedStage={forcedStage}
          onStageChange={onStageChange}
        />
      </Suspense>

      <ConceptStats tier={tier} onFirstFrame={onFirstFrame} />
    </Canvas>
  );
}
