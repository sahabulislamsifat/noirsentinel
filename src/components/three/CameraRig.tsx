'use client';

import type { ComponentRef, MutableRefObject } from 'react';
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ScrollChoreographyState } from '@/types/showcase';

interface CameraRigProps {
  scrollStateRef: MutableRefObject<ScrollChoreographyState>;
  resetSignal: number;
  onInteractionChange: (interacting: boolean) => void;
}

const TEMP_CAM_POS = new THREE.Vector3();
const TEMP_TARGET = new THREE.Vector3();

export function CameraRig({
  scrollStateRef,
  resetSignal,
  onInteractionChange,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  const isDraggingRef = useRef(false);
  const manualOrbitOffsetRef = useRef(false);
  const lastProgressRef = useRef(0);
  const resetActiveRef = useRef(false);

  useEffect(() => {
    if (resetSignal > 0) {
      manualOrbitOffsetRef.current = false;
      resetActiveRef.current = true;
    }
  }, [resetSignal]);

  useFrame(({ camera, size }, delta) => {
    const progress = scrollStateRef.current.progress;
    const isMobile = size.width < 768;

    // If scroll position moves noticeably, gently re-engage choreographed camera path
    if (Math.abs(progress - lastProgressRef.current) > 0.004) {
      manualOrbitOffsetRef.current = false;
      lastProgressRef.current = progress;
    }

    // Smooth camera transition between Stage 1 upper-body framing (0%) and Stage 2 full-body framing (70%+)
    const camMix = THREE.MathUtils.smoothstep(progress, 0.05, 0.72);
    const isNarrowDesktop = !isMobile && size.width < 1220;

    const heroCamX = isMobile ? 0.0 : 0.22;
    const heroCamY = isMobile ? 0.44 : 0.50;
    const heroCamZ = isMobile ? 3.25 : isNarrowDesktop ? 2.52 : 2.38;
    const heroTargetX = isMobile ? 0.0 : isNarrowDesktop ? -0.30 : -0.24;
    const heroTargetY = isMobile ? 0.22 : 0.46;

    const blueprintCamX = 0.0;
    const blueprintCamY = isMobile ? -0.22 : 0.12;
    const blueprintCamZ = isMobile ? 5.65 : isNarrowDesktop ? 5.10 : 4.70;
    const blueprintTargetX = 0.0;
    const blueprintTargetY = isMobile ? -0.34 : 0.08;

    TEMP_CAM_POS.set(
      THREE.MathUtils.lerp(heroCamX, blueprintCamX, camMix),
      THREE.MathUtils.lerp(heroCamY, blueprintCamY, camMix),
      THREE.MathUtils.lerp(heroCamZ, blueprintCamZ, camMix),
    );

    TEMP_TARGET.set(
      THREE.MathUtils.lerp(heroTargetX, blueprintTargetX, camMix),
      THREE.MathUtils.lerp(heroTargetY, blueprintTargetY, camMix),
      0,
    );

    const controls = controlsRef.current;

    if (!isDraggingRef.current && (!manualOrbitOffsetRef.current || resetActiveRef.current)) {
      const dampSpeed = resetActiveRef.current ? 7.5 : 5.5;
      camera.position.set(
        THREE.MathUtils.damp(camera.position.x, TEMP_CAM_POS.x, dampSpeed, delta),
        THREE.MathUtils.damp(camera.position.y, TEMP_CAM_POS.y, dampSpeed, delta),
        THREE.MathUtils.damp(camera.position.z, TEMP_CAM_POS.z, dampSpeed, delta),
      );

      if (controls) {
        controls.target.set(
          THREE.MathUtils.damp(controls.target.x, TEMP_TARGET.x, dampSpeed, delta),
          THREE.MathUtils.damp(controls.target.y, TEMP_TARGET.y, dampSpeed, delta),
          THREE.MathUtils.damp(controls.target.z, TEMP_TARGET.z, dampSpeed, delta),
        );
        controls.update();
      }

      if (resetActiveRef.current && camera.position.distanceTo(TEMP_CAM_POS) < 0.015) {
        resetActiveRef.current = false;
      }
    } else if (controls) {
      controls.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.82}
      onStart={() => {
        isDraggingRef.current = true;
        manualOrbitOffsetRef.current = true;
        resetActiveRef.current = false;
        onInteractionChange(true);
      }}
      onEnd={() => {
        isDraggingRef.current = false;
        onInteractionChange(false);
      }}
    />
  );
}
