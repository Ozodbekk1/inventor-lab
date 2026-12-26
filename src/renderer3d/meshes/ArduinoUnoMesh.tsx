import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ComponentSimState } from '../../core/simulation/types';
import {
  createArduinoPcbSilkscreenTexture,
  createAtmegaChipTexture,
} from '../silkscreenTexture';

interface Props {
  powered: boolean;
  d13High: boolean;
  simState?: ComponentSimState;
  isSimulating: boolean;
}

/**
 * 1:1 procedural CAD-inspired Arduino UNO R3:
 * - Authentic notched Arduino teal PCB contour with 4 brass mounting holes
 * - Brushed steel USB-B connector + 2.1mm DC barrel jack with brass center pin
 * - ATmega328P-PU 28-pin DIP IC seated in socket with 28 silver legs & pin-1 notch
 * - ATmega16U2 SMD MCU, 16 MHz oval crystal, 2 electrolytic SMD caps, SOT-223 regulator
 * - 6-pin gold ICSP header, tactile reset switch, multi-pin female headers & status LEDs
 */
export const ArduinoUnoMesh: React.FC<Props> = ({
  powered,
  d13High,
  simState,
  isSimulating,
}) => {
  const isPowerLedOn = isSimulating && powered;
  const isD13LedOn = isSimulating && powered && d13High;
  const shorted = isSimulating && simState?.shorted === true;

  // Authentic Arduino UNO asymmetric notched PCB silhouette
  const pcbGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 2.2;
    const d = 1.52;
    shape.moveTo(-w, -d);
    shape.lineTo(w - 0.22, -d);
    shape.lineTo(w, -d + 0.22);
    shape.lineTo(w, d - 0.35);
    shape.lineTo(w - 0.14, d - 0.22);
    shape.lineTo(w - 0.14, d - 0.04);
    shape.lineTo(w - 0.22, d);
    shape.lineTo(-w, d);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const { pcbSilkscreenTex, atmegaTex } = useMemo(
    () => ({
      pcbSilkscreenTex: createArduinoPcbSilkscreenTexture(),
      atmegaTex: createAtmegaChipTexture(),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      pcbGeometry.dispose();
      pcbSilkscreenTex.dispose();
      atmegaTex.dispose();
    };
  }, [pcbGeometry, pcbSilkscreenTex, atmegaTex]);

  const dipLegOffsets = useMemo(
    () => Array.from({ length: 14 }, (_, i) => -0.94 + i * 0.144),
    [],
  );

  const mountingHoles: Array<[number, number]> = [
    [-1.45, -1.02],
    [-1.45, 1.02],
    [1.82, -1.08],
    [1.76, 1.04],
  ];

  const topSocketXs = useMemo(
    () => Array.from({ length: 14 }, (_, i) => -1.55 + i * 0.24),
    [],
  );
  const botSocketXs = useMemo(
    () => Array.from({ length: 12 }, (_, i) => -1.55 + i * 0.26),
    [],
  );

  return (
    <group>
      {/* Soft contact shadow beneath PCB */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 3.25]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Main iconic notched Arduino teal PCB */}
      <mesh geometry={pcbGeometry} position={[0, 0.22, 0]}>
        <meshStandardMaterial
          color={shorted ? '#991B1B' : '#007C84'}
          roughness={0.34}
          metalness={0.14}
        />
      </mesh>

      {/* Crisp white PCB silkscreen markings & pin labels (5V, 3.3V, GND, D13..D9, A0, ARDUINO UNO R3) */}
      <mesh position={[0, 0.242, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3.05]} />
        <meshBasicMaterial
          map={pcbSilkscreenTex}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* 4 Brass-ringed mounting holes */}
      {mountingHoles.map(([hx, hz], idx) => (
        <group key={idx} position={[hx, 0.24, hz]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 0.02, 16]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.005, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.03, 14]} />
            <meshStandardMaterial color="#090E1A" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Brushed stainless-steel USB-B Type-B connector */}
      <group position={[-2.02, 0.49, -0.62]}>
        <mesh>
          <boxGeometry args={[0.92, 0.56, 0.72]} />
          <meshStandardMaterial color="#D8E0E8" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Recessed front port cavity */}
        <mesh position={[-0.455, 0.01, 0]}>
          <boxGeometry args={[0.04, 0.4, 0.5]} />
          <meshStandardMaterial color="#0F172A" roughness={0.85} />
        </mesh>
        {/* Internal white USB plastic tongue */}
        <mesh position={[-0.42, 0.01, 0]}>
          <boxGeometry args={[0.08, 0.14, 0.26]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
      </group>

      {/* Black 2.1mm DC Barrel Power Jack */}
      <group position={[-1.95, 0.44, 0.86]}>
        <mesh>
          <boxGeometry args={[0.88, 0.48, 0.54]} />
          <meshStandardMaterial color="#18181B" roughness={0.55} />
        </mesh>
        {/* Barrel front bore */}
        <mesh position={[-0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.04, 18]} />
          <meshStandardMaterial color="#09090B" roughness={0.9} />
        </mesh>
        {/* Brass center power pin */}
        <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>

      {/* SOT-223 Voltage Regulator + copper heatsink tab (clear of 3.3V/5V labels) */}
      <group position={[-1.42, 0.29, 0.22]}>
        <mesh>
          <boxGeometry args={[0.34, 0.12, 0.22]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
        <mesh position={[-0.2, -0.02, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.18]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* 2 Metallic SMD Electrolytic Capacitors (47uF) clear of 3.3V/5V silkscreen */}
      {[-1.02, -0.66].map((cx, i) => (
        <group key={i} position={[cx, 0.36, 0.22]}>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.3, 0.06, 0.3]} />
            <meshStandardMaterial color="#1E293B" roughness={0.6} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.135, 0.135, 0.24, 18]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.122, -0.05]}>
            <boxGeometry args={[0.2, 0.01, 0.08]} />
            <meshStandardMaterial color="#0F172A" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* ATmega16U2 QFP USB-Serial Chip */}
      <group position={[-1.12, 0.27, -0.46]} rotation={[0, Math.PI / 4, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.08, 0.36]} />
          <meshStandardMaterial color="#111827" roughness={0.48} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.42, 0.02, 0.3]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.3, 0.02, 0.42]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>

      {/* Oval 16.000 MHz Metallic Crystal Oscillator */}
      <group position={[-0.62, 0.31, -0.24]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.085, 0.26, 6, 12]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
        </mesh>
      </group>

      {/* ATmega328P-PU 28-pin DIP IC seated in black DIP socket */}
      <group position={[0.52, 0.31, 0.24]}>
        {/* Socket base */}
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[2.16, 0.1, 0.56]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
        {/* Main DIP-28 epoxy IC package */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[2.06, 0.18, 0.48]} />
          <meshStandardMaterial color="#18181B" roughness={0.45} />
        </mesh>
        {/* Semicircular Pin-1 orientation notch */}
        <mesh position={[-1.01, 0.172, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.015, 14]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        {/* Laser-etched ATMEGA328P-PU silkscreen marking */}
        <mesh position={[0.04, 0.175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.86, 0.42]} />
          <meshBasicMaterial map={atmegaTex} transparent depthWrite={false} />
        </mesh>
        {/* 28 Silver DIP pins (14 top + 14 bottom) */}
        {dipLegOffsets.map((lx, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[lx, 0.0, -0.27]}>
              <boxGeometry args={[0.045, 0.18, 0.06]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh position={[lx, 0.0, 0.27]}>
              <boxGeometry args={[0.045, 0.18, 0.06]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.2} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* 6-Pin Gold ICSP Header (2x3 upright pins) */}
      <group position={[1.86, 0.34, 0.18]}>
        <mesh position={[0, -0.07, 0]}>
          <boxGeometry args={[0.28, 0.1, 0.44]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
        {[-0.07, 0.07].map((px, xi) =>
          [-0.13, 0, 0.13].map((pz, zi) => (
            <mesh key={`${xi}-${zi}`} position={[px, 0.06, pz]}>
              <boxGeometry args={[0.035, 0.22, 0.035]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
            </mesh>
          )),
        )}
      </group>

      {/* Authentic Tactile RESET Button (tucked in top-left corner clear of GND label) */}
      <group position={[-1.96, 0.3, -1.24]}>
        <mesh>
          <boxGeometry args={[0.28, 0.12, 0.22]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.07, 0.075, 0.09, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
      </group>

      {/* Top Digital Pin Female Header Rail with recessed pin sockets */}
      <group position={[0.0, 0.37, -1.32]}>
        <mesh>
          <boxGeometry args={[3.55, 0.28, 0.26]} />
          <meshStandardMaterial color="#111827" roughness={0.52} />
        </mesh>
        {topSocketXs.map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.145, 0]}>
            <boxGeometry args={[0.1, 0.015, 0.1]} />
            <meshStandardMaterial color="#020617" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Bottom Power & Analog Pin Female Header Rail */}
      <group position={[-0.12, 0.37, 1.32]}>
        <mesh>
          <boxGeometry args={[3.3, 0.28, 0.26]} />
          <meshStandardMaterial color="#111827" roughness={0.52} />
        </mesh>
        {botSocketXs.map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.145, 0]}>
            <boxGeometry args={[0.1, 0.015, 0.1]} />
            <meshStandardMaterial color="#020617" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* 4 SMD Status LEDs: ON (green), L (amber), TX, RX (clear of silkscreen text) */}
      <mesh position={[1.48, 0.27, 0.72]}>
        <boxGeometry args={[0.14, 0.07, 0.09]} />
        <meshStandardMaterial
          color={isPowerLedOn ? '#22C55E' : '#14532D'}
          emissive={isPowerLedOn ? '#22C55E' : '#000000'}
          emissiveIntensity={isPowerLedOn ? 2.1 : 0}
        />
      </mesh>
      <mesh position={[1.22, 0.27, -0.94]}>
        <boxGeometry args={[0.14, 0.07, 0.09]} />
        <meshStandardMaterial
          color={isD13LedOn ? '#F59E0B' : '#78350F'}
          emissive={isD13LedOn ? '#FBBF24' : '#000000'}
          emissiveIntensity={isD13LedOn ? 2.1 : 0}
        />
      </mesh>
      <mesh position={[0.68, 0.27, -0.82]}>
        <boxGeometry args={[0.12, 0.06, 0.08]} />
        <meshStandardMaterial color="#78350F" roughness={0.4} />
      </mesh>
      <mesh position={[0.28, 0.27, -0.82]}>
        <boxGeometry args={[0.12, 0.06, 0.08]} />
        <meshStandardMaterial color="#78350F" roughness={0.4} />
      </mesh>
    </group>
  );
};
