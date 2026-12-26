import React from 'react';
import { Canvas } from '@react-three/fiber';

interface LabCanvasProps {
  children: React.ReactNode;
}

export const LabCanvas: React.FC<LabCanvasProps> = ({ children }) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 42, near: 0.1, far: 100, position: [5.5, 9, 10] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
    >
      {children}
    </Canvas>
  );
};
