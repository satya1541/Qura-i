'use client';

import { useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { POD_CONFIG } from '@content/pod.config';

interface GlbPodSlotProps {
  onLoaded?: () => void;
}

/**
 * Optional drop-in GLB model loader (Spec § Asset approach #2).
 * Only rendered when public/models/pod.glb exists on disk.
 */
export function GlbPodSlot({ onLoaded }: GlbPodSlotProps) {
  const gltf = useGLTF(POD_CONFIG.glbSlotPath);

  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  return <primitive object={gltf.scene} />;
}
