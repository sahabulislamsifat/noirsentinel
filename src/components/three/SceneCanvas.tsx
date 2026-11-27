'use client';

import type { MutableRefObject } from 'react';
import { Suspense, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { NoirSentinelModel } from './NoirSentinelModel';
import { SceneLighting } from './SceneLighting';
import type { NormalizedBoundsInfo, ScrollChoreographyState } from '@/types/showcase';

interface SceneCanvasProps {
  scrollStateRef: MutableRefObject<ScrollChoreographyState>;
  wireframeOverride: boolean;
  rimLightingEnabled: boolean;
  resetSignal: number;
  onModelReady: (bounds: NormalizedBoundsInfo) => void;
}

export function SceneCanvas({
  scrollStateRef,
  wireframeOverride,
  rimLightingEnabled,
  resetSignal,
  onModelReady,
}: SceneCanvasProps) {
  const isUserDraggingRef = useRef(false);

  const handleInteractionChange = useCallback((interacting: boolean) => {
    isUserDraggingRef.current = interacting;
  }, []);

  return (
    <div className="pointer-events-auto fixed inset-0 z-10">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0.24, 0.5, 2.38], fov: 36, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Suspense fallback={null}>
          <SceneLighting
            scrollStateRef={scrollStateRef}
            rimLightingEnabled={rimLightingEnabled}
          />
          <NoirSentinelModel
            scrollStateRef={scrollStateRef}
            wireframeOverride={wireframeOverride}
            isUserDraggingRef={isUserDraggingRef}
            onModelReady={onModelReady}
          />
          <CameraRig
            scrollStateRef={scrollStateRef}
            resetSignal={resetSignal}
            onInteractionChange={handleInteractionChange}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
