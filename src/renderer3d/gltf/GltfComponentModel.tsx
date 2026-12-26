import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GltfModelSpec } from './modelRegistry';

const sceneCache = new Map<string, THREE.Group>();
const loader = new GLTFLoader();

interface GltfComponentModelProps {
  spec: GltfModelSpec;
  fallback: React.ReactNode;
}

/**
 * Loads an optional external .glb/.gltf CAD model using Three.js GLTFLoader.
 * Clones cached geometry per instance and seamlessly renders `fallback` while
 * loading or if the network/file fails.
 */
export const GltfComponentModel: React.FC<GltfComponentModelProps> = ({
  spec,
  fallback,
}) => {
  const [model, setModel] = useState<THREE.Group | null>(() => {
    const cached = sceneCache.get(spec.url);
    return cached ? cached.clone(true) : null;
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = sceneCache.get(spec.url);
    if (cached) {
      setModel(cached.clone(true));
      setFailed(false);
      return;
    }

    loader.load(
      spec.url,
      (gltf) => {
        if (!active) return;
        sceneCache.set(spec.url, gltf.scene);
        setModel(gltf.scene.clone(true));
        setFailed(false);
      },
      undefined,
      () => {
        if (!active) return;
        setFailed(true);
      },
    );

    return () => {
      active = false;
    };
  }, [spec.url]);

  if (failed || !model) {
    return <>{fallback}</>;
  }

  return (
    <primitive
      object={model}
      scale={spec.scale ?? 1}
      position={spec.positionOffset ?? [0, 0, 0]}
      rotation={spec.rotationOffset ?? [0, 0, 0]}
    />
  );
};
