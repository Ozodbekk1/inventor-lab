import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * 1:1 realistic MB-102 style solderless breadboard:
 * - Matte white ABS shell with beveled rim & foam adhesive underside
 * - Molded interlocking side dovetail tabs & slots
 * - Recessed 0.3" central DIP channel
 * - Crisp red (+) and blue (-) power rail stripes
 * - GPU-instanced recessed tie-point square sockets with internal metallic clip glint
 */
export const BreadboardMesh: React.FC = () => {
  const holeMeshRef = useRef<THREE.InstancedMesh>(null);
  const clipMeshRef = useRef<THREE.InstancedMesh>(null);

  const socketPositions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    // 6 columns matching interactive strips + cosmetic intermediate tie points for authentic look
    const cols = 12;
    const startX = -1.98;
    const stepX = 0.36;
    const topRows = [-0.62, -0.43, -0.24];
    const botRows = [0.24, 0.43, 0.62];

    for (let c = 0; c < cols; c++) {
      const x = startX + c * stepX;
      for (const z of topRows) pts.push([x, z]);
      for (const z of botRows) pts.push([x, z]);
    }

    // Power rail tie-point clusters along top (+) and bottom (-)
    const railXs = [-1.65, -1.28, -0.55, -0.18, 0.55, 0.92, 1.65, 2.02];
    for (const x of railXs) {
      pts.push([x, -1.15]);
      pts.push([x, 1.15]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const holeMesh = holeMeshRef.current;
    const clipMesh = clipMeshRef.current;
    if (!holeMesh || !clipMesh) return;

    const dummy = new THREE.Object3D();
    socketPositions.forEach(([x, z], idx) => {
      dummy.position.set(x, 0.338, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      holeMesh.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 0.332, z);
      dummy.updateMatrix();
      clipMesh.setMatrixAt(idx, dummy.matrix);
    });
    holeMesh.instanceMatrix.needsUpdate = true;
    clipMesh.instanceMatrix.needsUpdate = true;
  }, [socketPositions]);

  return (
    <group>
      {/* Soft contact shadow on bench */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.05, 3.12]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Dark foam adhesive mounting pad underneath */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[4.72, 0.05, 2.78]} />
        <meshStandardMaterial color="#1E293B" roughness={0.9} />
      </mesh>

      {/* Main white ABS molded plastic body */}
      <mesh position={[0, 0.19, 0]}>
        <boxGeometry args={[4.8, 0.28, 2.86]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.48} metalness={0.04} />
      </mesh>

      {/* Raised crisp outer bezel border strips (left/right/top/bottom) */}
      <mesh position={[0, 0.332, -1.39]}>
        <boxGeometry args={[4.8, 0.02, 0.08]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.332, 1.39]}>
        <boxGeometry args={[4.8, 0.02, 0.08]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>

      {/* Authentic interlocking side dovetail tabs */}
      {[-0.85, 0.85].map((z, idx) => (
        <mesh key={idx} position={[2.45, 0.18, z]}>
          <boxGeometry args={[0.12, 0.22, 0.28]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.18, -1.48]}>
        <boxGeometry args={[0.32, 0.22, 0.12]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>

      {/* Recessed center 0.3" DIP IC ravine */}
      <mesh position={[0, 0.328, 0]}>
        <boxGeometry args={[4.52, 0.045, 0.22]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <boxGeometry args={[4.48, 0.02, 0.14]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.8} />
      </mesh>

      {/* Top Red (+) Power Rail Bus Line */}
      <mesh position={[0, 0.336, -1.3]}>
        <boxGeometry args={[4.35, 0.008, 0.048]} />
        <meshStandardMaterial color="#DC2626" roughness={0.35} />
      </mesh>
      {/* + symbol on top rail */}
      <mesh position={[-2.24, 0.337, -1.15]}>
        <boxGeometry args={[0.12, 0.008, 0.032]} />
        <meshStandardMaterial color="#DC2626" />
      </mesh>
      <mesh position={[-2.24, 0.337, -1.15]}>
        <boxGeometry args={[0.032, 0.008, 0.12]} />
        <meshStandardMaterial color="#DC2626" />
      </mesh>

      {/* Bottom Blue (-) Ground Rail Bus Line */}
      <mesh position={[0, 0.336, 1.3]}>
        <boxGeometry args={[4.35, 0.008, 0.048]} />
        <meshStandardMaterial color="#2563EB" roughness={0.35} />
      </mesh>
      {/* - symbol on bottom rail */}
      <mesh position={[-2.24, 0.337, 1.15]}>
        <boxGeometry args={[0.12, 0.008, 0.032]} />
        <meshStandardMaterial color="#2563EB" />
      </mesh>

      {/* Subtle power rail separator grooves */}
      <mesh position={[0, 0.333, -0.92]}>
        <boxGeometry args={[4.55, 0.012, 0.035]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.333, 0.92]}>
        <boxGeometry args={[4.55, 0.012, 0.035]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
      </mesh>

      {/* Instanced recessed dark tie-point socket holes */}
      <instancedMesh
        ref={holeMeshRef}
        args={[undefined, undefined, socketPositions.length]}
      >
        <boxGeometry args={[0.115, 0.018, 0.115]} />
        <meshStandardMaterial color="#0F172A" roughness={0.9} />
      </instancedMesh>

      {/* Instanced internal metallic spring clip glint */}
      <instancedMesh
        ref={clipMeshRef}
        args={[undefined, undefined, socketPositions.length]}
      >
        <boxGeometry args={[0.055, 0.014, 0.055]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.25} />
      </instancedMesh>
    </group>
  );
};
