'use client';

import type { MutableRefObject } from 'react';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  blueprintFresnelFragmentShader,
  blueprintFresnelVertexShader,
} from '@/shaders/blueprintFresnelShader';
import type { NormalizedBoundsInfo, ScrollChoreographyState } from '@/types/showcase';

interface NoirSentinelModelProps {
  scrollStateRef: MutableRefObject<ScrollChoreographyState>;
  wireframeOverride: boolean;
  isUserDraggingRef: MutableRefObject<boolean>;
  onModelReady: (bounds: NormalizedBoundsInfo) => void;
}

const DARK_CORE_COLOR = new THREE.Color('#090b10');
const LIGHT_CORE_COLOR = new THREE.Color('#f4f5f7');
const DARK_WIRE_COLOR = new THREE.Color('#38bdf8');
const LIGHT_WIRE_COLOR = new THREE.Color('#0f172a');
const DARK_FRESNEL_COLOR = new THREE.Color('#7dd3fc');
const LIGHT_FRESNEL_COLOR = new THREE.Color('#1e3a8a');

interface BlueprintGeometriesProps {
  geometries: Array<{
    geometry: THREE.BufferGeometry;
    matrix: THREE.Matrix4;
  }>;
}

const BlueprintGeometries = memo(function BlueprintGeometries({
  geometries,
}: BlueprintGeometriesProps) {
  const fresnelUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#7dd3fc') },
      uOpacity: { value: 0 },
      uPower: { value: 2.35 },
    }),
    [],
  );

  return (
    <>
      {geometries.map((item, idx) => (
        <group key={idx} matrixAutoUpdate={false} matrix={item.matrix}>
          <mesh geometry={item.geometry} renderOrder={1} userData={{ layer: 'core' }}>
            <meshBasicMaterial
              color="#090b10"
              transparent
              opacity={0}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={2}
              polygonOffsetUnits={2}
            />
          </mesh>
          <mesh geometry={item.geometry} renderOrder={2} userData={{ layer: 'wire' }}>
            <meshBasicMaterial
              color="#38bdf8"
              wireframe
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={item.geometry} renderOrder={3} userData={{ layer: 'fresnel' }}>
            <shaderMaterial
              vertexShader={blueprintFresnelVertexShader}
              fragmentShader={blueprintFresnelFragmentShader}
              uniforms={fresnelUniforms}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </>
  );
});

useGLTF.preload('/models/hero.glb', '/draco/');

export function NoirSentinelModel({
  scrollStateRef,
  wireframeOverride,
  isUserDraggingRef,
  onModelReady,
}: NoirSentinelModelProps) {
  const { scene } = useGLTF('/models/hero.glb', '/draco/');

  const pivotRef = useRef<THREE.Group>(null);
  const pbrGroupRef = useRef<THREE.Group>(null);
  const blueprintGroupRef = useRef<THREE.Group>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);
  const readyNotifiedRef = useRef(false);
  const blueprintOpacityRef = useRef(0);

  // Normalize loaded GLB using Box3: uniform height 2.4, centered X/Z, bottom anchored at y = -1.2
  const normalizedAsset = useMemo(() => {
    const clonedScene = scene.clone(true);

    clonedScene.position.set(0, 0, 0);
    clonedScene.rotation.set(0, 0, 0);
    clonedScene.scale.set(1, 1, 1);
    clonedScene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const rawHeight = size.y > 0 ? size.y : 0.12;
    const uniformScale = 2.4 / rawHeight;
    const offsetX = -center.x * uniformScale;
    const offsetZ = -center.z * uniformScale;
    const offsetY = -1.2 - box.min.y * uniformScale;

    const geometries: Array<{
      geometry: THREE.BufferGeometry;
      matrix: THREE.Matrix4;
    }> = [];

    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.updateMatrixWorld(true);
        geometries.push({
          geometry: mesh.geometry,
          matrix: mesh.matrixWorld.clone(),
        });

        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const clonedMaterials = materials.map((mat) => {
          const matClone = mat.clone() as THREE.MeshStandardMaterial;
          if (matClone.isMeshStandardMaterial) {
            // Preserve embedded baseColor, metallicRoughness, and normal WebP textures intact
            matClone.envMapIntensity = 1.25;
          }
          return matClone;
        });

        mesh.material = Array.isArray(mesh.material)
          ? clonedMaterials
          : clonedMaterials[0];
      }
    });

    return {
      clonedScene,
      offset: [offsetX, offsetY, offsetZ] as [number, number, number],
      uniformScale,
      boundsInfo: {
        rawHeight,
        uniformScale,
        normalizedHeight: rawHeight * uniformScale,
        bottomY: box.min.y * uniformScale + offsetY,
        topY: box.max.y * uniformScale + offsetY,
      } satisfies NormalizedBoundsInfo,
      geometries,
    };
  }, [scene]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = media.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
    };
    media.addEventListener('change', onChange);

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  useEffect(() => {
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onModelReady(normalizedAsset.boundsInfo);
    }
  }, [normalizedAsset.boundsInfo, onModelReady]);

  useFrame(({ clock }, delta) => {
    const { pbrDim, blueprintMix, polarity } = scrollStateRef.current;
    const effectiveBlueprint = wireframeOverride ? 1 : blueprintMix;

    // 1. Dim and cross-fade PBR materials via pbrGroupRef
    const pbrOpacity = THREE.MathUtils.clamp(1 - effectiveBlueprint, 0, 1);
    const dimEnvIntensity = THREE.MathUtils.lerp(1.3, 0.42, pbrDim);

    if (pbrGroupRef.current) {
      pbrGroupRef.current.visible = pbrOpacity > 0.015;
      pbrGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
              const stdMat = mat as THREE.MeshStandardMaterial;
              stdMat.envMapIntensity = THREE.MathUtils.damp(
                stdMat.envMapIntensity,
                dimEnvIntensity,
                8,
                delta,
              );
              stdMat.opacity = THREE.MathUtils.damp(stdMat.opacity, pbrOpacity, 9, delta);
              const needsTransparency = stdMat.opacity < 0.99;
              if (stdMat.transparent !== needsTransparency) {
                stdMat.transparent = needsTransparency;
                stdMat.depthWrite = !needsTransparency;
                stdMat.needsUpdate = true;
              }
            }
          }
        }
      });
    }

    // 2. Update occluded blueprint core, wireframe topology, and Fresnel silhouette pass
    const bpOpacity = THREE.MathUtils.damp(
      blueprintOpacityRef.current,
      effectiveBlueprint,
      9,
      delta,
    );
    blueprintOpacityRef.current = bpOpacity;

    if (blueprintGroupRef.current) {
      blueprintGroupRef.current.visible = bpOpacity > 0.015;
      blueprintGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const layer = mesh.userData.layer as string | undefined;

          if (layer === 'core') {
            const coreMat = mesh.material as THREE.MeshBasicMaterial;
            coreMat.color.copy(DARK_CORE_COLOR).lerp(LIGHT_CORE_COLOR, polarity);
            coreMat.opacity = bpOpacity;
            coreMat.depthWrite = bpOpacity > 0.25;
          } else if (layer === 'wire') {
            const wireMat = mesh.material as THREE.MeshBasicMaterial;
            wireMat.color.copy(DARK_WIRE_COLOR).lerp(LIGHT_WIRE_COLOR, polarity);
            wireMat.opacity = bpOpacity * THREE.MathUtils.lerp(0.34, 0.28, polarity);
          } else if (layer === 'fresnel') {
            const fresnelMat = mesh.material as THREE.ShaderMaterial;
            fresnelMat.uniforms.uColor.value
              .copy(DARK_FRESNEL_COLOR)
              .lerp(LIGHT_FRESNEL_COLOR, polarity);
            fresnelMat.uniforms.uOpacity.value = bpOpacity * 0.72;
          }
        }
      });
    }

    // 3. Smooth cursor-reactive micro-rotation + gentle blueprint inspection sweep
    if (pivotRef.current && !isUserDraggingRef.current) {
      const motionFactor = reducedMotionRef.current ? 0 : 1;
      const baseYaw =
        blueprintMix > 0.65
          ? Math.sin(clock.getElapsedTime() * 0.28) * 0.26 * motionFactor
          : 0;
      const targetYaw =
        baseYaw + pointerTargetRef.current.x * 0.14 * motionFactor * (1 - blueprintMix * 0.45);
      const targetPitch =
        pointerTargetRef.current.y * 0.045 * motionFactor * (1 - blueprintMix * 0.6);

      pivotRef.current.rotation.y = THREE.MathUtils.damp(
        pivotRef.current.rotation.y,
        targetYaw,
        4.5,
        delta,
      );
      pivotRef.current.rotation.x = THREE.MathUtils.damp(
        pivotRef.current.rotation.x,
        targetPitch,
        4.5,
        delta,
      );
    }
  });

  return (
    <group ref={pivotRef} name="NoirSentinelPivot">
      <group
        position={normalizedAsset.offset}
        scale={[
          normalizedAsset.uniformScale,
          normalizedAsset.uniformScale,
          normalizedAsset.uniformScale,
        ]}
      >
        {/* Embedded PBR Asset Layer */}
        <group ref={pbrGroupRef}>
          <primitive object={normalizedAsset.clonedScene} />
        </group>

        {/* Occluded Blueprint & Wireframe Pass */}
        <group ref={blueprintGroupRef} visible={false}>
          <BlueprintGeometries geometries={normalizedAsset.geometries} />
        </group>
      </group>
    </group>
  );
}
