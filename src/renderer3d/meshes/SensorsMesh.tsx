import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentSimState } from '../../core/simulation/types';
import { createLdrFaceTexture, createUltrasonicMeshTexture } from '../textures';

/* ─── HC-SR04 Ultrasonic Distance Sensor ──────────────────────────────────── */
export const UltrasonicMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const powered = isSimulating && simState?.sensor?.powered === true;
  const triggered = isSimulating && simState?.sensor?.triggered === true;
  const pulseRef = useRef<THREE.Mesh>(null);
  const meshTex = useMemo(() => createUltrasonicMeshTexture(), []);
  useEffect(() => () => meshTex.dispose(), [meshTex]);

  useFrame(({ clock }) => {
    if (!pulseRef.current || !powered) return;
    const t = (clock.getElapsedTime() * 1.8) % 1;
    pulseRef.current.position.z = -0.55 - t * 1.65;
    const s = 0.65 + t * 0.9;
    pulseRef.current.scale.set(s, s, 1);
    const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (1 - t) * (triggered ? 0.72 : 0.32);
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.75, 1.4]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Iconic cobalt-blue HC-SR04 PCB */}
      <mesh position={[0, 0.56, 0.14]}>
        <boxGeometry args={[2.55, 1.02, 0.14]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.38} />
      </mesh>
      {/* Twin brushed-aluminum ultrasonic transducer cans (T & R) with fine metallic mesh */}
      {[-0.68, 0.68].map((x, idx) => (
        <group key={idx} position={[x, 0.58, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.45, 0.45, 0.62, 28]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
          </mesh>
          {/* Outer brushed bevel rim */}
          <mesh position={[0, -0.31, 0]}>
            <torusGeometry args={[0.42, 0.035, 8, 24]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Perforated acoustic mesh grille */}
          <mesh position={[0, -0.318, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.39, 24]} />
            <meshStandardMaterial map={meshTex} metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Center metallic acoustic cone glint */}
          <mesh position={[0, -0.326, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.012, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Center metallic 4MHz crystal */}
      <mesh position={[0, 0.96, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.08, 0.26, 6, 12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Trigger status indicator LED */}
      <mesh position={[0, 0.56, 0.06]}>
        <boxGeometry args={[0.14, 0.14, 0.08]} />
        <meshStandardMaterial
          color={triggered ? '#22C55E' : powered ? '#38BDF8' : '#1E293B'}
          emissive={triggered ? '#22C55E' : powered ? '#38BDF8' : '#000000'}
          emissiveIntensity={triggered ? 2.4 : powered ? 1.2 : 0}
        />
      </mesh>
      {/* 3 Bottom pins (VCC, OUT, GND) */}
      {[-0.54, 0, 0.54].map((px, i) => (
        <mesh key={i} position={[px, 0.14, 0.42]}>
          <boxGeometry args={[0.07, 0.24, 0.35]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}
      {/* Animated acoustic sonar pulse ring */}
      {powered && (
        <mesh ref={pulseRef} position={[0, 0.58, -0.7]}>
          <ringGeometry args={[0.38, 0.46, 24]} />
          <meshBasicMaterial
            color={triggered ? '#22C55E' : '#38BDF8'}
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};

/* ─── DHT22 Temperature & Humidity Sensor ─────────────────────────────────── */
export const TempHumidityMesh: React.FC = () => (
  <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.55, 1.05]} />
      <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
    </mesh>
    {/* Iconic white rectangular vented DHT22 casing */}
    <mesh position={[0, 0.88, 0]}>
      <boxGeometry args={[1.28, 1.22, 0.68]} />
      <meshStandardMaterial color="#F1F5F9" roughness={0.42} />
    </mesh>
    {/* Top mounting tab */}
    <mesh position={[0, 1.56, 0.22]}>
      <boxGeometry args={[1.05, 0.28, 0.12]} />
      <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
    </mesh>
    {/* Ventilation grille louvers */}
    {[-0.3, -0.1, 0.1, 0.3].map((y, i) => (
      <mesh key={i} position={[0, 0.88 + y, -0.35]}>
        <boxGeometry args={[0.88, 0.075, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
    ))}
    {/* 3 Metallic legs */}
    {[-0.38, 0, 0.38].map((px, i) => (
      <mesh key={i} position={[px, 0.16, 0.2]}>
        <boxGeometry args={[0.07, 0.32, 0.26]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
      </mesh>
    ))}
  </group>
);

/* ─── Capacitive Soil Moisture Sensor ─────────────────────────────────────── */
export const SoilMoistureMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const powered = isSimulating && simState?.sensor?.powered === true;
  const dryAlert = isSimulating && simState?.sensor?.triggered === true;

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.65, 3.15]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* Top matte-black electronics head PCB */}
      <mesh position={[0, 0.14, -0.82]}>
        <boxGeometry args={[1.38, 0.14, 1.24]} />
        <meshStandardMaterial color="#111827" roughness={0.44} />
      </mesh>
      {/* Twin long black + gold-plated fork sensing prongs */}
      {[-0.36, 0.36].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.14, 0.56]}>
            <boxGeometry args={[0.38, 0.12, 1.65]} />
            <meshStandardMaterial color="#18181B" roughness={0.48} />
          </mesh>
          <mesh position={[x, 0.208, 0.56]}>
            <boxGeometry args={[0.24, 0.015, 1.48]} />
            <meshStandardMaterial color="#EAB308" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {/* Blue trimmer potentiometer on head */}
      <mesh position={[0.26, 0.28, -0.78]}>
        <boxGeometry args={[0.36, 0.2, 0.36]} />
        <meshStandardMaterial color="#2563EB" roughness={0.4} />
      </mesh>
      {/* Power LED & Dry Trigger LED */}
      <mesh position={[-0.42, 0.24, -0.62]}>
        <boxGeometry args={[0.14, 0.07, 0.1]} />
        <meshStandardMaterial
          color={powered ? '#EF4444' : '#7F1D1D'}
          emissive={powered ? '#EF4444' : '#000000'}
          emissiveIntensity={powered ? 2.0 : 0}
        />
      </mesh>
      <mesh position={[-0.42, 0.24, -0.92]}>
        <boxGeometry args={[0.14, 0.07, 0.1]} />
        <meshStandardMaterial
          color={dryAlert ? '#22C55E' : '#14532D'}
          emissive={dryAlert ? '#22C55E' : '#000000'}
          emissiveIntensity={dryAlert ? 2.4 : 0}
        />
      </mesh>
    </group>
  );
};

/* ─── CdS Photoresistor (LDR) Light Sensor ────────────────────────────────── */
export const LightSensorMesh: React.FC<{ lightPct: number }> = ({ lightPct }) => {
  const faceTex = useMemo(() => createLdrFaceTexture(), []);
  useEffect(() => () => faceTex.dispose(), [faceTex]);

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.62, 22]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* Twin tinned leads */}
      <mesh position={[-0.38, 0.22, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.42, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
      <mesh position={[0.38, 0.22, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.42, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
      {/* Ceramic disc body */}
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.18, 28]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.34} />
      </mesh>
      {/* Authentic crimson serpentine CdS photo-conductive face texture */}
      <mesh position={[0, 0.635, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.49, 28]} />
        <meshStandardMaterial
          map={faceTex}
          emissive="#F59E0B"
          emissiveIntensity={(lightPct / 100) * 0.35}
          roughness={0.2}
        />
      </mesh>
      {/* Glossy clear epoxy lens dome */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.48, 0.5, 0.04, 28]} />
        <meshStandardMaterial
          color="#FFFFFF"
          transparent
          opacity={0.18}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
};

/* ─── HC-SR501 PIR Motion Sensor ──────────────────────────────────────────── */
export const PirSensorMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const triggered = isSimulating && simState?.sensor?.triggered === true;
  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.05, 2.05]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Green square HC-SR501 carrier PCB */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[1.86, 0.14, 1.86]} />
        <meshStandardMaterial color="#15803D" roughness={0.42} />
      </mesh>
      {/* White square base collar */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[1.45, 0.3, 1.45]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      {/* Iconic faceted geodesic white Fresnel dome */}
      <mesh position={[0, 0.62, 0]}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshStandardMaterial
          color={triggered ? '#FEF3C7' : '#F8FAFC'}
          emissive={triggered ? '#F97316' : '#000000'}
          emissiveIntensity={triggered ? 1.15 : 0}
          roughness={0.35}
          flatShading
        />
      </mesh>
      {/* Twin orange trim-pots along front edge */}
      {[-0.45, 0.45].map((x, i) => (
        <mesh key={i} position={[x, 0.26, -0.78]}>
          <boxGeometry args={[0.26, 0.14, 0.24]} />
          <meshStandardMaterial color="#EA580C" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};
