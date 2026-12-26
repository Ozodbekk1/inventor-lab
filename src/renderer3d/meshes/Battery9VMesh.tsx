import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ComponentSimState } from '../../core/simulation/types';

interface Props {
  simState?: ComponentSimState;
  isSimulating: boolean;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

/**
 * 1:1 realistic PP3 9V Alkaline Battery:
 * - Rounded-corner rectangular metallic jacket (matte obsidian lower + brushed copper upper third)
 * - Crimped steel bottom & top end-caps
 * - Authentic round male positive (+) snap stud with red polarity ring & recessed dimple
 * - Authentic flared hexagonal female negative (-) snap socket
 */
export const Battery9VMesh: React.FC<Props> = ({ simState, isSimulating }) => {
  const shorted = isSimulating && simState?.shorted === true;

  const { lowerGeo, copperGeo, capGeo } = useMemo(() => {
    const bodyShape = createRoundedRectShape(1.66, 1.06, 0.16);
    const lower = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.82,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });

    const copper = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });

    const capShape = createRoundedRectShape(1.56, 0.96, 0.12);
    const cap = new THREE.ExtrudeGeometry(capShape, {
      depth: 0.06,
      bevelEnabled: false,
    });

    return { lowerGeo: lower, copperGeo: copper, capGeo: cap };
  }, []);

  useEffect(() => {
    return () => {
      lowerGeo.dispose();
      copperGeo.dispose();
      capGeo.dispose();
    };
  }, [lowerGeo, copperGeo, capGeo]);

  return (
    <group>
      {/* Ground contact shadow */}
      <mesh position={[0, 0.008, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.0, 2.95]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      {/* Main matte obsidian lower jacket */}
      <mesh geometry={lowerGeo} position={[0, 0.56, -0.56]}>
        <meshStandardMaterial
          color={shorted ? '#7F1D1D' : '#14171F'}
          emissive={shorted ? '#DC2626' : '#000000'}
          emissiveIntensity={shorted ? 0.55 : 0}
          roughness={0.42}
          metalness={0.28}
        />
      </mesh>

      {/* Iconic brushed copper-gold upper jacket */}
      <mesh geometry={copperGeo} position={[0, 0.56, -1.26]}>
        <meshStandardMaterial
          color="#C97A2B"
          roughness={0.24}
          metalness={0.78}
        />
      </mesh>

      {/* Subtle brushed metallic stripe divider between copper & black */}
      <mesh position={[0, 0.56, -0.565]}>
        <boxGeometry args={[1.715, 1.115, 0.03]} />
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Rear brushed stainless steel crimped end-plate */}
      <mesh geometry={capGeo} position={[0, 0.56, 1.25]}>
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Front recessed phenolic terminal plate */}
      <mesh geometry={capGeo} position={[0, 0.56, -1.32]}>
        <meshStandardMaterial color="#0F172A" roughness={0.75} />
      </mesh>

      {/* Positive (+) Male Snap Stud (left, x = -0.38) */}
      <group position={[-0.38, 0.56, -1.39]}>
        {/* Red insulator washer */}
        <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.03, 18]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
        {/* Nickel-plated male snap stud */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.16, 0.18, 20]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.15} />
        </mesh>
        {/* Center stud dimple */}
        <mesh position={[0, 0, -0.092]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.015, 14]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* Negative (-) Flared Hexagonal Female Snap Socket (right, x = +0.38) */}
      <group position={[0.38, 0.56, -1.39]}>
        {/* Outer hexagonal flared crown */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.19, 0.18, 6]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.18} />
        </mesh>
        {/* Dark inner socket cavity */}
        <mesh position={[0, 0, -0.065]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.08, 6]} />
          <meshStandardMaterial color="#1E293B" roughness={0.85} />
        </mesh>
      </group>

      {/* Top gold "9V" badge accent */}
      <mesh position={[0, 1.112, 0.15]}>
        <boxGeometry args={[0.85, 0.008, 0.22]} />
        <meshStandardMaterial color="#D97706" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
};
