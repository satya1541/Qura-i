'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { TOKENS } from '@/styles/tokens';
import type { CapabilityTier } from './capability-tier';
import { ProceduralPod } from './ProceduralPod';
import { GlbPodSlot } from './GlbPodSlot';

interface PodHeroCanvasProps {
  tier: Exclude<CapabilityTier, 'static'>;
  hasCustomGlb: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  instantAssemble?: boolean;
  onFirstFrame?: () => void;
  onAssemblyStep?: (step: number) => void;
}

function RendererDiagnostics({
  tier,
  hasCustomGlb,
  onFirstFrame,
}: {
  tier: Exclude<CapabilityTier, 'static'>;
  hasCustomGlb: boolean;
  onFirstFrame?: () => void;
}) {
  const { gl } = useThree();
  const notifiedRef = useRef(false);
  const frameCountRef = useRef(0);

  useFrame(() => {
    frameCountRef.current += 1;
    if (!notifiedRef.current && gl.info.render.triangles > 100) {
      notifiedRef.current = true;
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb,
      };
      onFirstFrame?.();
      return;
    }

    if (frameCountRef.current % 15 === 0) {
      window.__QURA_3D_STATS__ = {
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
        tier,
        hasCustomGlb,
      };
    }
  });

  return null;
}

/**
 * Dynamically loaded WebGL2 R3F canvas for the Homepage 3D Pod assembly.
 * Pauses rendering automatically when off-screen or when the browser tab is hidden.
 */
export default function PodHeroCanvas({
  tier,
  hasCustomGlb,
  scrollProgressRef,
  pointerRef,
  instantAssemble = false,
  onFirstFrame,
  onAssemblyStep,
}: PodHeroCanvasProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabActive(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const container = document.getElementById('hero-3d-viewport');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsVisible(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    if (container) observer.observe(container);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer.disconnect();
    };
  }, []);

  const frameloop = isVisible && isTabActive ? 'always' : 'never';

  return (
    <Canvas
      frameloop={frameloop}
      dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
      shadows={tier === 'high'}
      camera={{ position: [-5.8, 2.55, 6.8], fov: 37, near: 0.2, far: 60 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: tier === 'high' ? 'high-performance' : 'default',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[TOKENS.colors.navy]} />
      <fog attach="fog" args={[TOKENS.colors.navy, 10, 24]} />

      <ambientLight intensity={0.45} />
      <directionalLight
        position={[7, 9, 6]}
        intensity={1.65}
        castShadow={tier === 'high'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        color={TOKENS.colors.white}
      />
      <directionalLight
        position={[-6, 4, -5]}
        intensity={0.85}
        color={TOKENS.colors.podLedCyan}
      />
      <pointLight
        position={[0, 0.4, 0]}
        intensity={1.4}
        distance={5}
        color={TOKENS.colors.white}
      />

      {/* Generated studio lightformers (no external HDR required) */}
      <Environment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={TOKENS.colors.white}
          scale={[10, 3, 1]}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color={TOKENS.colors.podLedCyan}
          scale={[6, 2, 1]}
          position={[-6, 2, -4]}
          rotation={[0, Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color={TOKENS.colors.electric}
          scale={[6, 2, 1]}
          position={[6, 2, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
      </Environment>

      <Suspense fallback={null}>
        {hasCustomGlb ? (
          <GlbPodSlot onLoaded={() => onAssemblyStep?.(4)} />
        ) : (
          <ProceduralPod
            tier={tier}
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            instantAssemble={instantAssemble}
            onAssemblyProgress={onAssemblyStep}
          />
        )}
      </Suspense>

      <RendererDiagnostics
        tier={tier}
        hasCustomGlb={hasCustomGlb}
        onFirstFrame={onFirstFrame}
      />
    </Canvas>
  );
}
