'use client';

import type { MutableRefObject } from 'react';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import type { ScrollChoreographyState } from '@/types/showcase';

interface SceneLightingProps {
  scrollStateRef: MutableRefObject<ScrollChoreographyState>;
  rimLightingEnabled: boolean;
}

export function SceneLighting({
  scrollStateRef,
  rimLightingEnabled,
}: SceneLightingProps) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLeftRef = useRef<THREE.SpotLight>(null);
  const rimRightRef = useRef<THREE.SpotLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);

  useFrame((_, delta) => {
    const { pbrDim, blueprintMix } = scrollStateRef.current;
    // Attenuate hero studio lights smoothly during 0%->40% dimming and 40%->70% blueprint crossfade
    const heroFade = 1 - pbrDim * 0.52;
    const pbrVisibility = 1 - blueprintMix * 0.72;
    const lightMultiplier = heroFade * pbrVisibility;

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        0.24 * lightMultiplier + blueprintMix * 0.35,
        8,
        delta,
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        2.35 * lightMultiplier,
        8,
        delta,
      );
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.damp(
        fillLightRef.current.intensity,
        0.65 * lightMultiplier,
        8,
        delta,
      );
    }

    const rimTarget = rimLightingEnabled ? 1 : 0;
    if (rimLeftRef.current) {
      rimLeftRef.current.intensity = THREE.MathUtils.damp(
        rimLeftRef.current.intensity,
        42 * rimTarget * heroFade * (1 - blueprintMix * 0.85),
        8,
        delta,
      );
    }

    if (rimRightRef.current) {
      rimRightRef.current.intensity = THREE.MathUtils.damp(
        rimRightRef.current.intensity,
        36 * rimTarget * heroFade * (1 - blueprintMix * 0.85),
        8,
        delta,
      );
    }
  });

  return (
    <>
      <Environment preset="city" environmentIntensity={0.85} />
      <ambientLight ref={ambientRef} intensity={0.24} color="#dfe7f2" />

      {/* Primary Key Light */}
      <directionalLight
        ref={keyLightRef}
        position={[2.8, 3.6, 3.4]}
        intensity={2.35}
        color="#f8fafc"
      />

      {/* Subtle Low Fill */}
      <directionalLight
        ref={fillLightRef}
        position={[-1.4, -1.6, 2.5]}
        intensity={0.65}
        color="#94a3b8"
      />

      {/* Studio Rim Lights for Crisp Metallic Armor Edge Highlights */}
      <spotLight
        ref={rimLeftRef}
        position={[-3.0, 2.3, -2.4]}
        angle={0.55}
        penumbra={0.85}
        intensity={42}
        distance={14}
        color="#7dd3fc"
      />
      <spotLight
        ref={rimRightRef}
        position={[3.1, 1.9, -2.6]}
        angle={0.52}
        penumbra={0.85}
        intensity={36}
        distance={14}
        color="#e2e8f0"
      />
    </>
  );
}
