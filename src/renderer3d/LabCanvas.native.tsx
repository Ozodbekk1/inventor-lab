import React from 'react';
import { Canvas } from '@react-three/fiber/native';

interface LabCanvasProps {
  children: React.ReactNode;
}

export const LabCanvas: React.FC<LabCanvasProps> = ({ children }) => {
  return (
    <Canvas
      camera={{ fov: 42, near: 0.1, far: 100, position: [5.5, 9, 10] }}
      gl={{ antialias: true }}
      style={{ flex: 1 }}
    >
      {children}
    </Canvas>
  );
};
