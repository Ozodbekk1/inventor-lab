import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createBadgeLabelTexture } from '../silkscreenTexture';

interface LabelBadgeProps {
  text: string;
  position: [number, number, number];
  height?: number;
  bg?: [number, number, number, number];
  border?: [number, number, number, number];
  fg?: [number, number, number, number];
  flat?: boolean;
  onPress?: () => void;
}

/**
 * Pure-Three.js crisp 3D label badge rendered as a DataTexture plane.
 * Works identically on iOS (expo-gl), Android (expo-gl), and Web.
 */
export const LabelBadge: React.FC<LabelBadgeProps> = ({
  text,
  position,
  height = 0.24,
  bg,
  border,
  fg,
  flat = true,
  onPress,
}) => {
  const { texture, aspect } = useMemo(
    () =>
      createBadgeLabelTexture(text, {
        bg,
        border,
        fg,
        scale: 3,
        padX: 10,
        padY: 6,
      }),
    [text, bg, border, fg],
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const width = height * aspect;

  return (
    <mesh
      position={position}
      rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
      onPointerDown={
        onPress
          ? (e) => {
              e.stopPropagation();
              onPress();
            }
          : undefined
      }
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
};
