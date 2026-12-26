import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { startBuzzerTone, stopBuzzerTone } from '../../core/audio/buzzerAudio';
import { ComponentSimState } from '../../core/simulation/types';
import { createRoundedPcbGeometry } from '../geometryHelpers';
import { createLcdScreenTexture } from '../silkscreenTexture';
import { createRelaySilkscreenTexture, createSolarCellTexture } from '../textures';

/* ─── 6V Photovoltaic Solar Panel ─────────────────────────────────────────── */
export const SolarPanelMesh: React.FC<{ sunlightPct: number }> = ({ sunlightPct }) => {
  const sheen = 0.08 + (sunlightPct / 100) * 0.22;
  const cellTex = useMemo(() => createSolarCellTexture(), []);
  useEffect(() => () => cellTex.dispose(), [cellTex]);

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 2.7]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Brushed anodized aluminum base frame */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.6, 0.2, 2.5]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Raised aluminum perimeter lip framing the glass */}
      <mesh position={[0, 0.26, -1.19]}>
        <boxGeometry args={[3.6, 0.09, 0.12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.26, 1.19]}>
        <boxGeometry args={[3.6, 0.09, 0.12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-1.74, 0.26, 0]}>
        <boxGeometry args={[0.12, 0.09, 2.26]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[1.74, 0.26, 0]}>
        <boxGeometry args={[0.12, 0.09, 2.26]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Authentic monocrystalline silicon wafer with chamfered cells & busbars */}
      <mesh position={[0, 0.228, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.36, 2.26]} />
        <meshStandardMaterial
          map={cellTex}
          emissive="#0284C7"
          emissiveIntensity={sheen}
          roughness={0.12}
          metalness={0.35}
        />
      </mesh>
      {/* Terminal lugs at front edge */}
      <mesh position={[-1.25, 0.16, 1.3]}>
        <boxGeometry args={[0.24, 0.14, 0.22]} />
        <meshStandardMaterial color="#EF4444" roughness={0.4} />
      </mesh>
      <mesh position={[1.25, 0.16, 1.3]}>
        <boxGeometry args={[0.24, 0.14, 0.22]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
    </group>
  );
};

/* ─── Polarized Electrolytic Capacitor ────────────────────────────────────── */
export const CapacitorMesh: React.FC = () => (
  <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.56, 20]} />
      <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
    </mesh>
    {/* Twin metallic radial legs */}
    <mesh position={[-0.34, 0.18, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.36, 10]} />
      <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
    </mesh>
    <mesh position={[0.34, 0.18, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.36, 10]} />
      <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.18} />
    </mesh>
    {/* Navy blue aluminum electrolytic can */}
    <mesh position={[0, 0.82, 0]}>
      <cylinderGeometry args={[0.42, 0.42, 1.06, 24]} />
      <meshStandardMaterial color="#1D4ED8" roughness={0.3} metalness={0.25} />
    </mesh>
    {/* Vertical silver negative (-) polarity stripe */}
    <mesh position={[0.37, 0.82, 0]}>
      <boxGeometry args={[0.12, 1.02, 0.2]} />
      <meshStandardMaterial color="#E2E8F0" roughness={0.35} metalness={0.35} />
    </mesh>
    {/* Brushed aluminum pressure-relief top disc with scored cross */}
    <mesh position={[0, 1.355, 0]}>
      <cylinderGeometry args={[0.38, 0.4, 0.04, 24]} />
      <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.18} />
    </mesh>
    <mesh position={[0, 1.38, 0]}>
      <boxGeometry args={[0.56, 0.01, 0.035]} />
      <meshStandardMaterial color="#64748B" />
    </mesh>
    <mesh position={[0, 1.38, 0]}>
      <boxGeometry args={[0.035, 0.01, 0.56]} />
      <meshStandardMaterial color="#64748B" />
    </mesh>
  </group>
);

/* ─── 10kΩ Rotary Potentiometer ───────────────────────────────────────────── */
export const PotentiometerMesh: React.FC<{ wiperPct: number }> = ({ wiperPct }) => {
  // Maps 0..100% smoothly to -135 deg .. +135 deg
  const knobAngleRad = ((wiperPct / 100) * 270 - 135) * (Math.PI / 180);
  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 22]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Blue phenolic base & brushed-steel circular housing */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.68, 0.68, 0.36, 24]} />
        <meshStandardMaterial color="#1E3A8A" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.66, 0.68, 0.14, 24]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Threaded silver bushing nut */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.24, 6]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Rotating knurled knob with bright cyan position indicator line */}
      <group position={[0, 0.98, 0]} rotation={[0, -knobAngleRad, 0]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.46, 0.56, 20]} />
          <meshStandardMaterial color="#18181B" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.285, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.02, 20]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, -0.18]}>
          <boxGeometry args={[0.06, 0.03, 0.26]} />
          <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.6} />
        </mesh>
      </group>
      {/* 3 Front terminal pins */}
      {[-0.52, 0, 0.52].map((px, i) => (
        <mesh key={i} position={[px, 0.18, 0.72]}>
          <boxGeometry args={[0.1, 0.26, 0.22]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

/* ─── 5V SPDT Electromagnetic Relay Module ────────────────────────────────── */
export const RelayMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const energized = isSimulating && simState?.relay?.energized === true;
  const { pcbGeo, relayLabelTex } = useMemo(
    () => ({
      pcbGeo: createRoundedPcbGeometry(2.2, 1.76, 0.14, 0.12, 0.018),
      relayLabelTex: createRelaySilkscreenTexture(),
    }),
    [],
  );
  useEffect(
    () => () => {
      pcbGeo.dispose();
      relayLabelTex.dispose();
    },
    [pcbGeo, relayLabelTex],
  );

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.35, 1.95]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Beveled dark-blue relay breakout PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.1, 0]}>
        <meshStandardMaterial color="#1E3A8A" roughness={0.38} metalness={0.12} />
      </mesh>
      {/* Iconic sky-blue SRD-05VDC-SL-C electromagnetic relay cube + white silkscreen top */}
      <mesh position={[-0.12, 0.66, 0]}>
        <boxGeometry args={[1.15, 0.98, 1.05]} />
        <meshStandardMaterial color="#0284C7" roughness={0.28} metalness={0.08} />
      </mesh>
      <mesh position={[-0.12, 1.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.08, 0.96]} />
        <meshBasicMaterial map={relayLabelTex} transparent depthWrite={false} />
      </mesh>
      {/* Green 3-way screw terminal block on right (NO / COM / NC) */}
      <mesh position={[0.78, 0.42, 0]}>
        <boxGeometry args={[0.48, 0.52, 1.48]} />
        <meshStandardMaterial color="#15803D" roughness={0.44} />
      </mesh>
      {[-0.48, 0, 0.48].map((z, i) => (
        <group key={i} position={[0.78, 0.69, z]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
          </mesh>
          {/* Phillips cross slot */}
          <mesh position={[0, 0.024, 0]}>
            <boxGeometry args={[0.14, 0.01, 0.025]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.024, 0]}>
            <boxGeometry args={[0.025, 0.01, 0.14]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Glowing green energized indicator LED */}
      <mesh position={[-0.86, 0.22, 0]}>
        <boxGeometry args={[0.16, 0.08, 0.12]} />
        <meshStandardMaterial
          color={energized ? '#22C55E' : '#14532D'}
          emissive={energized ? '#22C55E' : '#000000'}
          emissiveIntensity={energized ? 2.5 : 0}
        />
      </mesh>
    </group>
  );
};

/* ─── 5mm Common-Cathode RGB LED ──────────────────────────────────────────── */
export const RgbLedMesh: React.FC<{
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ simState, isSimulating }) => {
  const rgb = isSimulating ? simState?.rgbLed : undefined;
  const lit = rgb?.lit === true;
  const hex = lit ? rgb.hexColor : '#E2E8F0';
  const maxB = rgb ? Math.max(rgb.r, rgb.g, rgb.b) : 0;

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.68, 20]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* 4 Legs: R, GND, G, B */}
      {[
        { x: -0.56, col: '#EF4444' },
        { x: -0.18, col: '#334155' },
        { x: 0.2, col: '#22C55E' },
        { x: 0.58, col: '#3B82F6' },
      ].map((leg, i) => (
        <group key={i}>
          <mesh position={[leg.x, 0.16, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.34, 10]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[leg.x, 0.12, 0]}>
            <cylinderGeometry args={[0.064, 0.064, 0.07, 10]} />
            <meshStandardMaterial color={leg.col} />
          </mesh>
        </group>
      ))}
      {/* Diffused milky 5mm dome blending live RGB color */}
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.14, 24]} />
        <meshStandardMaterial color={hex} emissive={lit ? hex : '#000000'} emissiveIntensity={lit ? 1.1 : 0} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.62, 24]} />
        <meshStandardMaterial color={hex} emissive={lit ? hex : '#000000'} emissiveIntensity={lit ? 0.8 + maxB * 2.2 : 0} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.11, 0]}>
        <sphereGeometry args={[0.38, 24, 16]} />
        <meshStandardMaterial color={hex} emissive={lit ? hex : '#000000'} emissiveIntensity={lit ? 0.9 + maxB * 2.4 : 0} roughness={0.15} />
      </mesh>
      {lit && (
        <>
          <mesh position={[0, 1.0, 0]}>
            <sphereGeometry args={[0.64, 18, 14]} />
            <meshBasicMaterial color={hex} transparent opacity={0.26} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 1.35, 0]} color={hex} intensity={2.2 + maxB * 4.5} distance={6} decay={2} />
        </>
      )}
    </group>
  );
};

/* ─── 5V Active Piezo Buzzer (with animated acoustic rings + real tone) ──── */
export const BuzzerMesh: React.FC<{
  id?: string;
  soundEnabled?: boolean;
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ id = 'buzzer', soundEnabled = false, simState, isSimulating }) => {
  const sounding = isSimulating && simState?.buzzer?.sounding === true;
  const freqHz = simState?.buzzer?.frequencyHz ?? 2400;
  const waveRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (sounding && soundEnabled) {
      startBuzzerTone(id, freqHz);
    } else {
      stopBuzzerTone(id);
    }
    return () => {
      stopBuzzerTone(id);
    };
  }, [id, sounding, soundEnabled, freqHz]);

  useFrame(({ clock }) => {
    if (!waveRef.current) return;
    if (sounding) {
      const t = (clock.getElapsedTime() * 3.2) % 1;
      const scale = 0.75 + t * 1.45;
      waveRef.current.scale.set(scale, scale, 1);
      const mat = waveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.72;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 22]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Matte-black cylindrical active piezo housing */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.74, 26]} />
        <meshStandardMaterial color="#18181B" roughness={0.45} />
      </mesh>
      {/* Centered acoustic port & brass piezo disc glimpse */}
      <mesh position={[0, 0.795, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.03, 18]} />
        <meshStandardMaterial color="#09090B" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.785, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.015, 16]} />
        <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Polarity + mark */}
      <mesh position={[-0.36, 0.796, 0]}>
        <boxGeometry args={[0.14, 0.01, 0.035]} />
        <meshStandardMaterial color="#F8FAFC" />
      </mesh>
      <mesh position={[-0.36, 0.796, 0]}>
        <boxGeometry args={[0.035, 0.01, 0.14]} />
        <meshStandardMaterial color="#F8FAFC" />
      </mesh>
      {/* Pins */}
      <mesh position={[-0.45, 0.14, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.28, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.45, 0.14, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.28, 10]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Animated acoustic wave ring when sounding */}
      {sounding && (
        <mesh ref={waveRef} position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35, 0.44, 24]} />
          <meshBasicMaterial color="#F59E0B" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* ─── 16×2 Character LCD Display (with live backlit screen text!) ─────────── */
export const Lcd1602Mesh: React.FC<{
  backlight: string;
  presetMessage: string;
  simState?: ComponentSimState;
  isSimulating: boolean;
}> = ({ backlight, presetMessage, simState, isSimulating }) => {
  const powered = isSimulating && simState?.lcd?.powered === true;
  const line1 = simState?.lcd?.line1 ?? presetMessage;
  const line2 = simState?.lcd?.line2 ?? '';
  const styleKey = backlight === 'blue' ? 'blue' : 'green';

  const screenTex = useMemo(
    () => createLcdScreenTexture(line1, line2, powered, styleKey),
    [line1, line2, powered, styleKey],
  );

  useEffect(() => () => screenTex.dispose(), [screenTex]);

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.7, 2.3]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* Green HD44780 carrier PCB */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[4.5, 0.14, 2.08]} />
        <meshStandardMaterial color="#15803D" roughness={0.4} />
      </mesh>
      {/* 4 Brass corner mounting holes */}
      {([
        [-2.05, -0.86],
        [2.05, -0.86],
        [-2.05, 0.86],
        [2.05, 0.86],
      ] as Array<[number, number]>).map(([hx, hz], idx) => (
        <mesh key={idx} position={[hx, 0.215, hz]}>
          <cylinderGeometry args={[0.11, 0.11, 0.02, 14]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}
      {/* 16-pin header bar along top-left edge */}
      <mesh position={[-0.85, 0.3, -0.88]}>
        <boxGeometry args={[2.1, 0.2, 0.2]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </mesh>
      {/* Matte black metal LCD bezel frame */}
      <mesh position={[0, 0.42, 0.12]}>
        <boxGeometry args={[3.9, 0.44, 1.48]} />
        <meshStandardMaterial color="#18181B" roughness={0.42} metalness={0.35} />
      </mesh>
      {/* Live 16x2 Backlit LCD Screen */}
      <mesh position={[0, 0.646, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.45, 1.15]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
    </group>
  );
};
