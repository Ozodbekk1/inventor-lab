import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Wire } from '../core/circuit/types';
import { Vec3 } from '../core/components/types';

interface WireMeshProps {
  wire: Wire;
  fromPos: Vec3;
  toPos: Vec3;
  isSelected: boolean;
  energizedVoltageV?: number;
  toVoltageV?: number;
  currentMagnitudeA?: number;
  isSimulating: boolean;
  onSelect: (wireId: string) => void;
  onInspect: (wireId: string) => void;
}

const PARTICLE_COUNT = 4;

/**
 * 1:1 realistic male-to-male DuPont jumper wire:
 * - Matte black square DuPont plastic housings seated vertically at both endpoints
 * - Gleaming gold-plated pin tips entering the sockets
 * - Smooth silicone-insulated flexible cable curving naturally out of each DuPont boot
 * - Animated glowing current-flow particles moving along energized wires proportional to current
 */
export const WireMesh: React.FC<WireMeshProps> = ({
  wire,
  fromPos,
  toPos,
  isSelected,
  energizedVoltageV,
  toVoltageV,
  currentMagnitudeA = 0,
  isSimulating,
  onSelect,
  onInspect,
}) => {
  const particleGroupRef = useRef<THREE.Group>(null);
  const progressRef = useRef<number>(0);

  const { geometry, curve } = useMemo(() => {
    const start = new THREE.Vector3(fromPos.x, fromPos.y + 0.24, fromPos.z);
    const end = new THREE.Vector3(toPos.x, toPos.y + 0.24, toPos.z);
    const dist = start.distanceTo(end);
    const archHeight = Math.min(2.3, Math.max(0.45, dist * 0.22));

    // Exit vertically from each DuPont housing before arching gracefully across the bench
    const exitStart = new THREE.Vector3(
      fromPos.x + (toPos.x - fromPos.x) * 0.08,
      Math.max(start.y, end.y) + archHeight * 0.62,
      fromPos.z + (toPos.z - fromPos.z) * 0.08,
    );

    const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
    mid.y = Math.max(start.y, end.y) + archHeight;

    const exitEnd = new THREE.Vector3(
      toPos.x - (toPos.x - fromPos.x) * 0.08,
      Math.max(start.y, end.y) + archHeight * 0.62,
      toPos.z - (toPos.z - fromPos.z) * 0.08,
    );

    const wireCurve = new THREE.CatmullRomCurve3([start, exitStart, mid, exitEnd, end]);
    const tubeGeo = new THREE.TubeGeometry(wireCurve, 28, isSelected ? 0.075 : 0.052, 10, false);
    return { geometry: tubeGeo, curve: wireCurve };
  }, [fromPos.x, fromPos.y, fromPos.z, toPos.x, toPos.y, toPos.z, isSelected]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const vFrom = energizedVoltageV ?? 0;
  const vTo = toVoltageV ?? vFrom;
  const isEnergized = isSimulating && Math.abs(vFrom) > 0.25;
  const showCurrentParticles = isSimulating && (currentMagnitudeA > 0.0015 || Math.abs(vFrom) > 0.4);
  const flowSpeed = Math.min(1.4, Math.max(0.18, 0.16 + currentMagnitudeA * 6.5));
  const flowDirection = vFrom >= vTo ? 1 : -1;
  const displayColor = isSelected ? '#38BDF8' : wire.color;

  useFrame((_, delta) => {
    if (!showCurrentParticles || !particleGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    progressRef.current = (progressRef.current + dt * flowSpeed * flowDirection + 1) % 1;
    const children = particleGroupRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const mesh = children[i];
      if (!mesh) continue;
      const t = (progressRef.current + i / PARTICLE_COUNT) % 1;
      const pt = curve.getPointAt(t);
      mesh.position.copy(pt);
    }
  });

  const renderDuPontConnector = (pos: Vec3) => (
    <group position={[pos.x, pos.y, pos.z]}>
      {/* Gold-plated male header pin seated into socket */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[0.045, 0.14, 0.045]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Matte black square DuPont plastic housing */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.125, 0.26, 0.125]} />
        <meshStandardMaterial
          color={isSelected ? '#0284C7' : '#111827'}
          roughness={0.5}
          metalness={0.12}
        />
      </mesh>
      {/* Strain-relief boot collar */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.058, 0.068, 0.05, 10]} />
        <meshStandardMaterial color={displayColor} roughness={0.45} />
      </mesh>
    </group>
  );

  const particleColor = currentMagnitudeA > 0.03 ? '#FDE047' : '#38BDF8';

  return (
    <group>
      <mesh
        geometry={geometry}
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onSelect(wire.id);
        }}
        onDoubleClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onInspect(wire.id);
        }}
      >
        <meshStandardMaterial
          color={displayColor}
          emissive={isSelected ? '#38BDF8' : isEnergized ? displayColor : '#000000'}
          emissiveIntensity={isSelected ? 0.85 : isEnergized ? 0.28 : 0}
          roughness={0.38}
          metalness={0.08}
        />
      </mesh>

      {/* Live animated current-flow electron particles along energized wires */}
      {showCurrentParticles && (
        <group ref={particleGroupRef}>
          {Array.from({ length: PARTICLE_COUNT }, (_, idx) => (
            <mesh key={idx}>
              <sphereGeometry args={[0.088, 10, 8]} />
              <meshBasicMaterial color={particleColor} transparent opacity={0.92} />
            </mesh>
          ))}
        </group>
      )}

      {renderDuPontConnector(fromPos)}
      {renderDuPontConnector(toPos)}
    </group>
  );
};
