import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentSimState } from '../../core/simulation/types';
import {
  createFanFrameGeometry,
  createRoundedPcbGeometry,
  createTireGeometry,
} from '../geometryHelpers';
import { createTireTreadTexture } from '../textures';

/* ─── Brushed DC Motor + Animated Maker Wheel ─────────────────────────────── */
export const DcMotorMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const wheelRef = useRef<THREE.Group>(null);
  const running = isSimulating && simState?.motor?.running === true;
  const rpm = simState?.motor?.rpm ?? 0;
  const dir = simState?.motor?.direction ?? 1;

  const { tireGeo, treadTex } = useMemo(
    () => ({
      tireGeo: createTireGeometry(0.62, 0.41, 0.32),
      treadTex: createTireTreadTexture(),
    }),
    [],
  );
  useEffect(
    () => () => {
      tireGeo.dispose();
      treadTex.dispose();
    },
    [tireGeo, treadTex],
  );

  useFrame((_, delta) => {
    if (wheelRef.current && running) {
      const radPerSec = Math.min(28, (rpm / 60) * Math.PI * 2 * 0.5);
      wheelRef.current.rotation.x += radPerSec * dir * Math.min(delta, 0.05);
    }
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.7]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Mounting cradle */}
      <mesh position={[-0.25, 0.14, 0]}>
        <boxGeometry args={[1.45, 0.24, 0.9]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      {/* Brushed steel cylindrical DC motor can */}
      <mesh position={[-0.25, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.46, 0.46, 1.55, 24]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* White nylon rear end-bell with copper terminal tabs */}
      <mesh position={[-1.08, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.45, 0.45, 0.18, 22]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
      </mesh>
      <mesh position={[-1.18, 0.52, -0.25]}>
        <boxGeometry args={[0.16, 0.14, 0.08]} />
        <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[-1.18, 0.52, 0.25]}>
        <boxGeometry args={[0.16, 0.14, 0.08]} />
        <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Rotating shaft + yellow-spoked rubber wheel */}
      <group ref={wheelRef} position={[0.88, 0.62, 0]}>
        <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.45, 12]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
        </mesh>
        {/* Chamfered rubber tire ring with tread texture */}
        <mesh geometry={tireGeo}>
          <meshStandardMaterial map={treadTex} roughness={0.86} metalness={0.05} />
        </mesh>
        {/* Yellow wheel hub */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.42, 0.34, 20]} />
          <meshStandardMaterial color="#FACC15" roughness={0.34} />
        </mesh>
        {/* Metallic axle nut */}
        <mesh position={[0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 6]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Contrast spoke bar so rotation speed & direction are unmistakable */}
        <mesh position={[0.19, 0, 0]}>
          <boxGeometry args={[0.02, 0.72, 0.11]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
        <mesh position={[0.19, 0, 0]}>
          <boxGeometry args={[0.02, 0.11, 0.72]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/* ─── SG90 Micro Servo Motor (with smooth sweeping horn arm!) ─────────────── */
export const ServoMotorMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const hornRef = useRef<THREE.Group>(null);
  const targetDeg = isSimulating && simState?.servo?.powered ? simState.servo.angleDeg : 0;

  useFrame((_, delta) => {
    if (!hornRef.current) return;
    const targetRad = ((targetDeg - 90) * Math.PI) / 180;
    const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * 10);
    hornRef.current.rotation.y += (targetRad - hornRef.current.rotation.y) * alpha;
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.3, 1.25]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Translucent cobalt-blue SG90 body */}
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[1.55, 1.05, 0.82]} />
        <meshStandardMaterial color="#2563EB" roughness={0.24} transparent opacity={0.86} />
      </mesh>
      {/* Side mounting ears */}
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[2.12, 0.12, 0.82]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.3} transparent opacity={0.9} />
      </mesh>
      {/* Upper gearbox dome */}
      <mesh position={[0.32, 1.18, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.24, 20]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.25} transparent opacity={0.88} />
      </mesh>
      {/* Animated white nylon servo horn arm */}
      <group ref={hornRef} position={[0.32, 1.38, 0]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.16, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.32} />
        </mesh>
        <mesh position={[0.42, 0.02, 0]}>
          <boxGeometry args={[0.92, 0.08, 0.18]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
      {/* 3-wire ribbon exit block on left */}
      <mesh position={[-0.86, 0.24, 0]}>
        <boxGeometry args={[0.24, 0.14, 0.66]} />
        <meshStandardMaterial color="#18181B" roughness={0.6} />
      </mesh>
    </group>
  );
};

/* ─── 5V 7-Blade Axial Cooling Fan ────────────────────────────────────────── */
export const CoolingFanMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const rotorRef = useRef<THREE.Group>(null);
  const running = isSimulating && simState?.motor?.running === true;
  const rpm = simState?.motor?.rpm ?? 0;

  const frameGeo = useMemo(() => createFanFrameGeometry(2.28, 0.96, 0.56, 0.24), []);
  useEffect(() => () => frameGeo.dispose(), [frameGeo]);

  useFrame((_, delta) => {
    if (rotorRef.current && running) {
      const speed = Math.min(35, (rpm / 60) * 0.45);
      rotorRef.current.rotation.y -= speed * Math.min(delta, 0.05);
    }
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.45, 2.45]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* True rounded-corner fan housing with circular bore & 4 corner mounting holes */}
      <mesh geometry={frameGeo} position={[0, 0.34, 0]}>
        <meshStandardMaterial color="#18181B" roughness={0.46} metalness={0.14} />
      </mesh>
      {/* Rear 4-spoke stator motor guard */}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, i) => (
        <mesh key={i} position={[Math.cos(ang) * 0.62, 0.14, Math.sin(ang) * 0.62]} rotation={[0, -ang, 0]}>
          <boxGeometry args={[0.72, 0.04, 0.06]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>
      ))}
      {/* Spinning 7-blade impeller */}
      <group ref={rotorRef} position={[0, 0.36, 0]}>
        <mesh>
          <cylinderGeometry args={[0.34, 0.34, 0.44, 20]} />
          <meshStandardMaterial color="#0F172A" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.225, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 18]} />
          <meshStandardMaterial color="#06B6D4" roughness={0.35} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (i * Math.PI * 2) / 7).map((ang, i) => (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0.58, 0, 0]} rotation={[0.38, 0, 0]}>
              <boxGeometry args={[0.64, 0.05, 0.28]} />
              <meshStandardMaterial color="#334155" roughness={0.38} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/* ─── Mini Centrifugal Water Pump (with animated water plume!) ────────────── */
export const WaterPumpMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const running = isSimulating && simState?.motor?.running === true;
  const jetRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!jetRef.current || !running) return;
    const t = clock.getElapsedTime() * 5;
    jetRef.current.children.forEach((child, idx) => {
      const phase = (t + idx * 0.33) % 1;
      child.position.y = 1.48 + phase * 1.15;
      child.position.x = 0.22 + phase * 0.55;
      const s = 1 - phase * 0.45;
      child.scale.setScalar(s);
    });
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 1.7]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* White waterproof centrifugal pump body */}
      <mesh position={[0, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 1.5, 24]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.34} />
      </mesh>
      {/* Cyan intake shroud collar */}
      <mesh position={[0.78, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.44, 0.24, 20]} />
        <meshStandardMaterial color="#0EA5E9" roughness={0.35} />
      </mesh>
      {/* Vertical outlet hose barb nozzle */}
      <mesh position={[0.22, 1.18, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.58, 16]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
      </mesh>
      {/* Animated sparkling cyan water droplets spraying out when pumping */}
      {running && (
        <group ref={jetRef}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0.22, 1.5, 0]}>
              <sphereGeometry args={[0.14, 12, 10]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#0EA5E9"
                emissiveIntensity={1.4}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ─── 2WD Smart Robot Car Chassis + Onboard L298N Motor Driver ───────────── */
export const RobotChassisMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const leftWheelRef = useRef<THREE.Group>(null);
  const rightWheelRef = useRef<THREE.Group>(null);
  const robot = isSimulating ? simState?.robot : undefined;
  const leftRpm = robot?.leftRpm ?? 0;
  const rightRpm = robot?.rightRpm ?? 0;
  const powered = robot?.powered === true;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (leftWheelRef.current && leftRpm > 0) {
      leftWheelRef.current.rotation.x -= (leftRpm / 60) * Math.PI * 2 * dt;
    }
    if (rightWheelRef.current && rightRpm > 0) {
      rightWheelRef.current.rotation.x -= (rightRpm / 60) * Math.PI * 2 * dt;
    }
  });

  const { tireGeo, treadTex, chassisGeo } = useMemo(
    () => ({
      tireGeo: createTireGeometry(0.62, 0.41, 0.32),
      treadTex: createTireTreadTexture(),
      chassisGeo: createRoundedPcbGeometry(2.55, 3.1, 0.14, 0.26, 0.02),
    }),
    [],
  );
  useEffect(
    () => () => {
      tireGeo.dispose();
      treadTex.dispose();
      chassisGeo.dispose();
    },
    [tireGeo, treadTex, chassisGeo],
  );

  const renderWheel = (side: -1 | 1, ref: React.RefObject<THREE.Group | null>) => (
    <group ref={ref} position={[side * 1.56, 0.62, 0.38]}>
      {/* Chamfered rubber tire ring with tread texture */}
      <mesh geometry={tireGeo}>
        <meshStandardMaterial map={treadTex} roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Yellow maker wheel rim */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.34, 20]} />
        <meshStandardMaterial color="#FACC15" roughness={0.34} />
      </mesh>
      {/* Metallic center axle nut */}
      <mesh position={[side * 0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.05, 6]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Contrast spoke bar for visible speed & direction */}
      <mesh position={[side * 0.18, 0, 0]}>
        <boxGeometry args={[0.02, 0.72, 0.1]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
    </group>
  );

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.75, 3.35]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* Beveled smoked carbon-acrylic 2WD chassis deck */}
      <mesh geometry={chassisGeo} position={[0, 0.56, 0]}>
        <meshStandardMaterial color="#1E293B" roughness={0.28} metalness={0.38} />
      </mesh>
      {/* Twin yellow TT gearboxes underneath deck */}
      <mesh position={[-0.86, 0.36, 0.38]}>
        <boxGeometry args={[0.85, 0.36, 0.46]} />
        <meshStandardMaterial color="#EAB308" roughness={0.38} />
      </mesh>
      <mesh position={[0.86, 0.36, 0.38]}>
        <boxGeometry args={[0.85, 0.36, 0.46]} />
        <meshStandardMaterial color="#EAB308" roughness={0.38} />
      </mesh>
      {/* Front steel swivel caster ball */}
      <mesh position={[0, 0.22, -1.05]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Onboard iconic RED L298N Dual H-Bridge Motor Driver Module */}
      <group position={[0, 0.72, 0.15]}>
        <mesh>
          <boxGeometry args={[1.45, 0.12, 1.45]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.42} />
        </mesh>
        {/* Finned black anodized aluminum heatsink (5 individual cooling fins!) */}
        <group position={[0, 0.34, 0.15]}>
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[0.88, 0.14, 0.44]} />
            <meshStandardMaterial color="#0F172A" metalness={0.82} roughness={0.3} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((fx, i) => (
            <mesh key={i} position={[fx, 0.06, 0]}>
              <boxGeometry args={[0.06, 0.48, 0.44]} />
              <meshStandardMaterial color="#1E293B" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
        </group>
        {/* L298N power LED */}
        <mesh position={[-0.48, 0.1, -0.45]}>
          <boxGeometry args={[0.14, 0.08, 0.12]} />
          <meshStandardMaterial
            color={powered ? '#22C55E' : '#14532D'}
            emissive={powered ? '#22C55E' : '#000000'}
            emissiveIntensity={powered ? 2.2 : 0}
          />
        </mesh>
      </group>
      {/* Front 4-pin header block (VCC, GND, L_IN, R_IN) */}
      <mesh position={[0, 0.72, -1.42]}>
        <boxGeometry args={[2.35, 0.18, 0.24]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
      {/* Front LED headlights when driving */}
      {[-0.85, 0.85].map((hx, i) => (
        <mesh key={i} position={[hx, 0.56, -1.56]}>
          <boxGeometry args={[0.24, 0.1, 0.06]} />
          <meshStandardMaterial
            color={leftRpm > 0 || rightRpm > 0 ? '#E0F2FE' : '#334155'}
            emissive={leftRpm > 0 || rightRpm > 0 ? '#38BDF8' : '#000000'}
            emissiveIntensity={leftRpm > 0 || rightRpm > 0 ? 2.4 : 0}
          />
        </mesh>
      ))}
      {/* Independent spinning Left & Right drive wheels */}
      {renderWheel(-1, leftWheelRef)}
      {renderWheel(1, rightWheelRef)}
    </group>
  );
};
