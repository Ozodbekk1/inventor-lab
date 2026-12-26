import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getLedColorSpec } from '../../core/components/catalog';
import { PropertyValue } from '../../core/components/types';
import { ComponentSimState } from '../../core/simulation/types';

interface Props {
  color: PropertyValue | undefined;
  simState?: ComponentSimState;
  isSimulating: boolean;
}

/**
 * 1:1 realistic 5mm T-1 3/4 Epoxy LED:
 * - Translucent glossy epoxy lens dome with authentic flat-side cathode rim flange
 * - Visible internal silver lead-frame (wide cathode reflector cup/anvil + slender anode post)
 * - Tiny glowing semiconductor LED die inside the reflector cup + ultra-fine gold bond wire
 * - Formed metallic legs with red anode polarity collar + dynamic volumetric glow & pointLight
 */
export const LedMesh: React.FC<Props> = ({ color, simState, isSimulating }) => {
  const spec = getLedColorSpec(color);
  const led = isSimulating ? simState?.led : undefined;
  const status = led?.status ?? 'off';
  const brightness = led?.brightness ?? 0;
  const isLit = status === 'lit' || status === 'dim' || status === 'overcurrent';
  const isBurned = status === 'burned_out';

  const domeColor = isBurned ? '#27272A' : isLit ? spec.hexOn : spec.hexOff;
  const emissiveColor = isBurned ? '#7F1D1D' : isLit ? spec.glowHex : '#000000';
  const emissiveIntensity = isBurned ? 0.3 : isLit ? 0.65 + brightness * 2.4 : 0;

  // Authentic flat-side cathode flange + curved legs
  const { flangeGeo, anodeLegGeo, cathodeLegGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    const r = 0.43;
    // Circle with flat cut on +X (cathode) side, matching real 5mm LEDs!
    const flatX = 0.35;
    const angle = Math.acos(flatX / r);
    shape.absarc(0, 0, r, angle, Math.PI * 2 - angle, false);
    shape.lineTo(flatX, Math.sin(angle) * r);
    shape.closePath();

    const flange = new THREE.ExtrudeGeometry(shape, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    flange.rotateX(Math.PI / 2);

    const aCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.44, 0),
      new THREE.Vector3(-0.18, 0.3, 0),
      new THREE.Vector3(-0.36, 0.24, 0),
      new THREE.Vector3(-0.38, 0.02, 0),
    ]);
    const cCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 0.44, 0),
      new THREE.Vector3(0.18, 0.3, 0),
      new THREE.Vector3(0.36, 0.24, 0),
      new THREE.Vector3(0.38, 0.02, 0),
    ]);

    return {
      flangeGeo: flange,
      anodeLegGeo: new THREE.TubeGeometry(aCurve, 14, 0.042, 8, false),
      cathodeLegGeo: new THREE.TubeGeometry(cCurve, 14, 0.042, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      flangeGeo.dispose();
      anodeLegGeo.dispose();
      cathodeLegGeo.dispose();
    };
  }, [flangeGeo, anodeLegGeo, cathodeLegGeo]);

  return (
    <group>
      {/* Soft bench shadow */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.62, 20]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>

      {/* Formed tinned-steel Anode (+) and Cathode (-) legs */}
      <mesh geometry={anodeLegGeo}>
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
      <mesh geometry={cathodeLegGeo}>
        <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Tiny red polarity sleeve on Anode (+) leg for clear educational readability */}
      <mesh position={[-0.38, 0.14, 0]}>
        <cylinderGeometry args={[0.068, 0.068, 0.09, 12]} />
        <meshStandardMaterial color="#EF4444" roughness={0.35} />
      </mesh>

      {/* Internal metallic lead-frame visible through translucent epoxy dome */}
      {/* Cathode Anvil / Reflector Cup (wider metallic flag on +X side) */}
      <mesh position={[0.09, 0.64, 0]}>
        <boxGeometry args={[0.16, 0.34, 0.045]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Anode Post (slender pillar on -X side) */}
      <mesh position={[-0.12, 0.62, 0]}>
        <boxGeometry args={[0.075, 0.32, 0.045]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Semiconductor Emitter Die seated in reflector cup */}
      <mesh position={[0.05, 0.82, 0]}>
        <boxGeometry args={[0.09, 0.07, 0.07]} />
        <meshStandardMaterial
          color={isBurned ? '#18181B' : isLit ? '#FFFFFF' : spec.hexOn}
          emissive={isBurned ? '#DC2626' : isLit ? spec.glowHex : '#000000'}
          emissiveIntensity={isBurned ? 0.6 : isLit ? 4.5 : 0}
        />
      </mesh>

      {/* Authentic flat-side molded lower flange */}
      <mesh geometry={flangeGeo} position={[0, 0.52, 0]}>
        <meshStandardMaterial
          color={domeColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity * 0.5}
          roughness={0.15}
          metalness={0.05}
          transparent
          opacity={isBurned ? 0.92 : 0.72}
        />
      </mesh>

      {/* Translucent glossy epoxy shaft */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.6, 26]} />
        <meshStandardMaterial
          color={domeColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.1}
          metalness={0.04}
          transparent
          opacity={isBurned ? 0.9 : isLit ? 0.84 : 0.58}
        />
      </mesh>

      {/* Glossy hemispherical 5mm dome top */}
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.36, 26, 18]} />
        <meshStandardMaterial
          color={domeColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity * 1.2}
          roughness={0.08}
          metalness={0.04}
          transparent
          opacity={isBurned ? 0.9 : isLit ? 0.88 : 0.6}
        />
      </mesh>

      {/* Layered soft bloom halo when lit */}
      {isLit && (
        <>
          <mesh position={[0, 1.04, 0]}>
            <sphereGeometry args={[0.52 + brightness * 0.14, 18, 14]} />
            <meshBasicMaterial
              color={spec.glowHex}
              transparent
              opacity={0.22 + brightness * 0.25}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 1.04, 0]}>
            <sphereGeometry args={[0.78 + brightness * 0.24, 16, 12]} />
            <meshBasicMaterial
              color={spec.glowHex}
              transparent
              opacity={0.08 + brightness * 0.12}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Real dynamic light cast onto neighboring components & lab bench */}
      {isLit && (
        <pointLight
          position={[0, 1.35, 0]}
          color={spec.glowHex}
          intensity={2.0 + brightness * 5.2}
          distance={6.2}
          decay={2}
        />
      )}
    </group>
  );
};
