'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import * as THREE from 'three';
import {
  iridescentSphereFragmentShader,
  iridescentSphereVertexShader,
} from '@/shaders/iridescentSphereShader';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

interface ShaderOrbProps {
  progressNormalized: number;
  reducedMotion: boolean;
}

function IridescentShaderSphere({ progressNormalized, reducedMotion }: ShaderOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame(({ clock }, delta) => {
    const material = shaderRef.current;
    if (material) {
      material.uniforms.uTime.value = clock.getElapsedTime();
      material.uniforms.uProgress.value = THREE.MathUtils.damp(
        material.uniforms.uProgress.value,
        progressNormalized,
        6,
        delta,
      );
      material.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += delta * 0.24;
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.45) * 0.12;
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[0.92, 48]} />
      <shaderMaterial
        ref={shaderRef}
        vertexShader={iridescentSphereVertexShader}
        fragmentShader={iridescentSphereFragmentShader}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

interface PreloaderProps {
  modelReady: boolean;
  onComplete: () => void;
}

export function Preloader({ modelReady, onComplete }: PreloaderProps) {
  const { progress, active } = useProgress();
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);
  const [graceElapsed, setGraceElapsed] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const displayRef = useRef(0);

  // Prevent infinite hold if external HDR preset stalls after local GLB is already ready
  useEffect(() => {
    if (!modelReady) return;
    const timer = window.setTimeout(() => setGraceElapsed(true), 2200);
    return () => window.clearTimeout(timer);
  }, [modelReady]);

  const targetProgress = useMemo(() => {
    if (modelReady && (!active || progress >= 100 || graceElapsed)) {
      return 100;
    }
    const clamped = Math.min(99, Math.max(0, Math.round(progress)));
    return modelReady ? Math.max(88, clamped) : Math.min(92, clamped);
  }, [active, graceElapsed, modelReady, progress]);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const prev = displayRef.current;
      if (prev < targetProgress) {
        const step = reducedMotion
          ? targetProgress - prev
          : Math.max(1.2, (targetProgress - prev) * 0.16);
        const next = Math.min(targetProgress, prev + step);
        const snapped = targetProgress - next < 0.25 ? targetProgress : next;
        displayRef.current = snapped;
        setDisplayProgress(snapped);
      }
      if (displayRef.current < targetProgress) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, targetProgress]);

  const readyToDismiss = modelReady && displayProgress >= 100;

  useEffect(() => {
    if (!readyToDismiss) return;

    const startExit = window.setTimeout(() => {
      setIsExiting(true);
    }, reducedMotion ? 60 : 180);

    const finishExit = window.setTimeout(() => {
      setIsUnmounted(true);
      onComplete();
    }, reducedMotion ? 140 : 780);

    return () => {
      window.clearTimeout(startExit);
      window.clearTimeout(finishExit);
    };
  }, [onComplete, readyToDismiss, reducedMotion]);

  if (isUnmounted) return null;

  const roundedPercent = Math.min(100, Math.round(displayProgress));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading Noir Sentinel 3D asset, ${roundedPercent} percent`}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] transition-all duration-700 ease-out ${
        isExiting ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle radial atmospheric halo behind sphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.14)_0%,rgba(129,140,248,0.06)_42%,transparent_72%)] blur-2xl"
      />

      {/* Central Iridescent Glassmorphic Shader Sphere */}
      <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full border border-white/12 shadow-[inset_0_0_28px_rgba(255,255,255,0.06)] backdrop-blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full border border-white/[0.05]"
        />
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 3.0], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          className="h-full w-full"
        >
          <IridescentShaderSphere
            progressNormalized={roundedPercent / 100}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>

      {/* Loading Percentage Readout */}
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-6 bg-white/25" aria-hidden="true" />
          <span className="font-mono text-[11px] tracking-[0.34em] text-white/70 uppercase">
            LOADING
          </span>
          <span className="h-[1px] w-6 bg-white/25" aria-hidden="true" />
        </div>
        <div className="font-mono text-2xl font-medium tracking-[0.14em] text-white tabular-nums">
          {String(roundedPercent).padStart(2, '0')}
          <span className="ml-0.5 text-sm text-white/50">%</span>
        </div>
      </div>
    </div>
  );
}
