import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getResistorColorBands } from '../../core/components/catalog';
import { ComponentSimState } from '../../core/simulation/types';

interface Props {
  resistanceOhms: number;
  simState?: ComponentSimState;
  isSimulating: boolean;
}

/**
 * 1:1 realistic 1/4W Axial Carbon-Film Resistor:
 * - Authentic smooth peanut / dog-bone contoured ceramic body (LatheGeometry)
 * - Glossy lacquered beige ceramic finish
 * - 4 precision EIA color code rings + metallic gold ±5% tolerance band
 * - Smoothly curved bent tinned-copper axial leads (TubeGeometry) seated on pads
 */
export const ResistorMesh: React.FC<Props> = ({
  resistanceOhms,
  simState,
  isSimulating,
}) => {
  const bands = useMemo(() => getResistorColorBands(resistanceOhms), [resistanceOhms]);
  const overpowered = isSimulating && simState?.overpowered === true;

  const { bodyGeo, leftLeadGeo, rightLeadGeo } = useMemo(() => {
    // Classic axial resistor hourglass profile rotated around Y, then oriented along X
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.05, -0.62),
      new THREE.Vector2(0.18, -0.6),
      new THREE.Vector2(0.245, -0.52),
      new THREE.Vector2(0.245, -0.38),
      new THREE.Vector2(0.205, -0.26),
      new THREE.Vector2(0.195, 0.0),
      new THREE.Vector2(0.205, 0.26),
      new THREE.Vector2(0.245, 0.38),
      new THREE.Vector2(0.245, 0.52),
      new THREE.Vector2(0.18, 0.6),
      new THREE.Vector2(0.05, 0.62),
    ];
    const body = new THREE.LatheGeometry(profile, 24);
    body.rotateZ(Math.PI / 2);

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 0.36, 0),
      new THREE.Vector3(-0.92, 0.36, 0),
      new THREE.Vector3(-1.03, 0.32, 0),
      new THREE.Vector3(-1.05, 0.2, 0),
      new THREE.Vector3(-1.05, 0.02, 0),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.6, 0.36, 0),
      new THREE.Vector3(0.92, 0.36, 0),
      new THREE.Vector3(1.03, 0.32, 0),
      new THREE.Vector3(1.05, 0.2, 0),
      new THREE.Vector3(1.05, 0.02, 0),
    ]);

    return {
      bodyGeo: body,
      leftLeadGeo: new THREE.TubeGeometry(leftCurve, 16, 0.042, 10, false),
      rightLeadGeo: new THREE.TubeGeometry(rightCurve, 16, 0.042, 10, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      leftLeadGeo.dispose();
      rightLeadGeo.dispose();
    };
  }, [bodyGeo, leftLeadGeo, rightLeadGeo]);

  // Band positions & radii matched to the contoured dog-bone ceramic body
  const bandSpecs: Array<{ x: number; r: number; w: number; metalness: number }> = [
    { x: -0.43, r: 0.249, w: 0.09, metalness: 0.08 },
    { x: -0.17, r: 0.206, w: 0.085, metalness: 0.08 },
    { x: 0.06, r: 0.204, w: 0.085, metalness: 0.08 },
    { x: 0.42, r: 0.249, w: 0.085, metalness: 0.78 }, // Gold tolerance band
  ];

  return (
    <group>
      {/* Soft shadow strip on bench */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.3, 0.65]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.38} depthWrite={false} />
      </mesh>

      {/* Bent tinned-copper axial leads */}
      <mesh geometry={leftLeadGeo}>
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
      <mesh geometry={rightLeadGeo}>
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>

      {/* Solder pad collars at base of leads */}
      <mesh position={[-1.05, 0.02, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 14]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[1.05, 0.02, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 14]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Contoured ceramic resistor body */}
      <mesh geometry={bodyGeo} position={[0, 0.36, 0]}>
        <meshStandardMaterial
          color={overpowered ? '#EA580C' : '#DEC195'}
          emissive={overpowered ? '#F97316' : '#000000'}
          emissiveIntensity={overpowered ? 0.75 : 0}
          roughness={0.28}
          metalness={0.06}
        />
      </mesh>

      {/* 4 Precision EIA Color Code Bands */}
      {bandSpecs.map((spec, idx) => (
        <mesh
          key={idx}
          position={[spec.x, 0.36, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[spec.r, spec.r, spec.w, 22]} />
          <meshStandardMaterial
            color={bands[idx]}
            roughness={0.26}
            metalness={spec.metalness}
          />
        </mesh>
      ))}
    </group>
  );
};
