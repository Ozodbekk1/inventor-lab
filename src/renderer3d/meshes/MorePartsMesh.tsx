import React, { useEffect, useMemo } from 'react';
import { createRoundedPcbGeometry } from '../geometryHelpers';
import { createBadgeLabelTexture } from '../silkscreenTexture';

/* ─── 4×AA 6V Battery Pack ────────────────────────────────────────────────── */
export const Battery4xAAMesh: React.FC = () => {
  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.3, 2.5]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* Black molded holder tray */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.1, 0.22, 2.3]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </mesh>
      {/* Side retention walls */}
      <mesh position={[0, 0.42, -1.08]}>
        <boxGeometry args={[3.1, 0.48, 0.12]} />
        <meshStandardMaterial color="#18181B" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.42, 1.08]}>
        <boxGeometry args={[3.1, 0.48, 0.12]} />
        <meshStandardMaterial color="#18181B" roughness={0.55} />
      </mesh>
      {/* 4 Visible AA cells (black body + copper positive band) */}
      {[-0.78, -0.26, 0.26, 0.78].map((z, idx) => (
        <group key={idx} position={[0, 0.42, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 2.65, 18]} />
            <meshStandardMaterial color="#18181B" roughness={0.38} metalness={0.22} />
          </mesh>
          <mesh position={[0, idx % 2 === 0 ? -0.95 : 0.95, 0]}>
            <cylinderGeometry args={[0.245, 0.245, 0.72, 18]} />
            <meshStandardMaterial color="#C97A2B" metalness={0.78} roughness={0.24} />
          </mesh>
          <mesh position={[0, idx % 2 === 0 ? -1.36 : 1.36, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Red + and Black - wire exit lugs */}
      <mesh position={[1.58, 0.34, -0.45]}>
        <boxGeometry args={[0.22, 0.2, 0.22]} />
        <meshStandardMaterial color="#EF4444" roughness={0.4} />
      </mesh>
      <mesh position={[1.58, 0.34, 0.45]}>
        <boxGeometry args={[0.22, 0.2, 0.22]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
    </group>
  );
};

/* ─── 1N4007 Rectifier Diode ──────────────────────────────────────────────── */
export const Diode1N4007Mesh: React.FC = () => (
  <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.2, 0.55]} />
      <meshBasicMaterial color="#020617" transparent opacity={0.38} depthWrite={false} />
    </mesh>
    {/* Axial tinned-copper leads */}
    <mesh position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 2.0, 10]} />
      <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
    </mesh>
    {/* Matte black epoxy DO-41 body */}
    <mesh position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.21, 0.21, 0.96, 20]} />
      <meshStandardMaterial color="#111827" roughness={0.45} />
    </mesh>
    {/* Iconic silver cathode polarity band */}
    <mesh position={[0.31, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.216, 0.216, 0.16, 20]} />
      <meshStandardMaterial color="#E2E8F0" metalness={0.75} roughness={0.28} />
    </mesh>
  </group>
);

/* ─── 2N2222 NPN Transistor (TO-92) ───────────────────────────────────────── */
export const TransistorNpnMesh: React.FC<{ enabled: boolean }> = ({ enabled }) => (
  <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.68, 20]} />
      <meshBasicMaterial color="#020617" transparent opacity={0.38} depthWrite={false} />
    </mesh>
    {/* 3 Silver TO-92 legs: C, B, E */}
    {[-0.42, 0, 0.42].map((x, i) => (
      <mesh key={i} position={[x, 0.26, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 0.52, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
    ))}
    {/* Classic D-shaped black TO-92 epoxy package */}
    <mesh position={[0, 0.72, -0.02]}>
      <cylinderGeometry args={[0.38, 0.38, 0.58, 18, 1, false, 0, Math.PI]} />
      <meshStandardMaterial color="#111827" roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.72, 0.04]}>
      <boxGeometry args={[0.74, 0.58, 0.12]} />
      <meshStandardMaterial color="#18181B" roughness={0.45} />
    </mesh>
    {/* Subtle status indicator dot */}
    <mesh position={[0, 1.015, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 0.02, 12]} />
      <meshStandardMaterial
        color={enabled ? '#A78BFA' : '#334155'}
        emissive={enabled ? '#A78BFA' : '#000000'}
        emissiveIntensity={enabled ? 1.4 : 0}
      />
    </mesh>
  </group>
);

/* ─── 7-Segment LED Display ───────────────────────────────────────────────── */
const SEGMENT_MAP: Record<number, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  // [a(top), b(tr), c(br), d(bot), e(bl), f(tl), g(mid)]
  0: [true, true, true, true, true, true, false],
  1: [false, true, true, false, false, false, false],
  2: [true, true, false, true, true, false, true],
  3: [true, true, true, true, false, false, true],
  4: [false, true, true, false, false, true, true],
  5: [true, false, true, true, false, true, true],
  6: [true, false, true, true, true, true, true],
  7: [true, true, true, false, false, false, false],
  8: [true, true, true, true, true, true, true],
  9: [true, true, true, true, false, true, true],
};

export const SevenSegmentMesh: React.FC<{
  digit: number;
  powered: boolean;
}> = ({ digit, powered }) => {
  const safeDigit = Math.max(0, Math.min(9, Math.round(digit)));
  const segs = SEGMENT_MAP[safeDigit] ?? SEGMENT_MAP[8]!;

  const segColor = (on: boolean) =>
    powered && on ? '#EF4444' : '#27272A';
  const segEmissive = (on: boolean) =>
    powered && on ? '#EF4444' : '#000000';

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 2.7]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* White lower casing */}
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[1.82, 0.42, 2.42]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      {/* Matte black front face */}
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[1.82, 0.04, 2.42]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} />
      </mesh>
      {/* 7 LED segments */}
      <mesh position={[0, 0.486, -0.78]}><boxGeometry args={[0.78, 0.02, 0.14]} /><meshStandardMaterial color={segColor(segs[0])} emissive={segEmissive(segs[0])} emissiveIntensity={powered && segs[0] ? 2.4 : 0} /></mesh>
      <mesh position={[0.42, 0.486, -0.4]}><boxGeometry args={[0.14, 0.02, 0.66]} /><meshStandardMaterial color={segColor(segs[1])} emissive={segEmissive(segs[1])} emissiveIntensity={powered && segs[1] ? 2.4 : 0} /></mesh>
      <mesh position={[0.42, 0.486, 0.4]}><boxGeometry args={[0.14, 0.02, 0.66]} /><meshStandardMaterial color={segColor(segs[2])} emissive={segEmissive(segs[2])} emissiveIntensity={powered && segs[2] ? 2.4 : 0} /></mesh>
      <mesh position={[0, 0.486, 0.78]}><boxGeometry args={[0.78, 0.02, 0.14]} /><meshStandardMaterial color={segColor(segs[3])} emissive={segEmissive(segs[3])} emissiveIntensity={powered && segs[3] ? 2.4 : 0} /></mesh>
      <mesh position={[-0.42, 0.486, 0.4]}><boxGeometry args={[0.14, 0.02, 0.66]} /><meshStandardMaterial color={segColor(segs[4])} emissive={segEmissive(segs[4])} emissiveIntensity={powered && segs[4] ? 2.4 : 0} /></mesh>
      <mesh position={[-0.42, 0.486, -0.4]}><boxGeometry args={[0.14, 0.02, 0.66]} /><meshStandardMaterial color={segColor(segs[5])} emissive={segEmissive(segs[5])} emissiveIntensity={powered && segs[5] ? 2.4 : 0} /></mesh>
      <mesh position={[0, 0.486, 0]}><boxGeometry args={[0.78, 0.02, 0.14]} /><meshStandardMaterial color={segColor(segs[6])} emissive={segEmissive(segs[6])} emissiveIntensity={powered && segs[6] ? 2.4 : 0} /></mesh>
      {/* Decimal point dot */}
      <mesh position={[0.66, 0.486, 0.78]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 14]} />
        <meshStandardMaterial color={powered ? '#EF4444' : '#27272A'} emissive={powered ? '#EF4444' : '#000000'} emissiveIntensity={powered ? 2.2 : 0} />
      </mesh>
    </group>
  );
};

/* ─── OLED 128×64 I2C Screen (SSD1306) ────────────────────────────────────── */
export const OledSsd1306Mesh: React.FC<{
  text: string;
  powered: boolean;
}> = ({ text, powered }) => {
  const pcbGeo = useMemo(() => createRoundedPcbGeometry(2.75, 2.38, 0.12, 0.12, 0.016), []);
  const { texture: screenTex } = useMemo(
    () =>
      createBadgeLabelTexture(powered ? text : 'OFF', {
        bg: powered ? [2, 6, 18, 255] : [12, 16, 26, 255],
        border: powered ? [56, 189, 248, 240] : [51, 65, 85, 160],
        fg: powered ? [125, 211, 252, 255] : [51, 65, 85, 160],
        scale: 3,
        padX: 16,
        padY: 16,
      }),
    [text, powered],
  );
  useEffect(
    () => () => {
      pcbGeo.dispose();
      screenTex.dispose();
    },
    [pcbGeo, screenTex],
  );

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.95, 2.55]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* Blue SSD1306 breakout PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#1D4ED8" roughness={0.36} metalness={0.14} />
      </mesh>
      {/* 4 Gold mounting rings */}
      {([[-1.12, -0.94], [1.12, -0.94], [-1.12, 0.94], [1.12, 0.94]] as Array<[number, number]>).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.188, z]}>
          <cylinderGeometry args={[0.1, 0.1, 0.018, 14]} />
          <meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {/* Glossy black OLED glass panel */}
      <mesh position={[0, 0.24, 0.14]}>
        <boxGeometry args={[2.42, 0.14, 1.56]} />
        <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.4} />
      </mesh>
      {/* Active monochrome pixel display */}
      <mesh position={[0, 0.314, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.16, 1.15]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
      {/* 4-Pin I2C header */}
      <mesh position={[0, 0.22, -1.04]}>
        <boxGeometry args={[1.9, 0.12, 0.2]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
    </group>
  );
};

/* ─── Dual-Axis Analog Joystick Module ─────────────────────────────────────── */
export const JoystickMesh: React.FC<{ axisX: number; axisY: number }> = ({
  axisX,
  axisY,
}) => {
  const pcbGeo = useMemo(() => createRoundedPcbGeometry(2.45, 2.45, 0.12, 0.12, 0.016), []);
  useEffect(() => () => pcbGeo.dispose(), [pcbGeo]);

  // Tilt thumbstick ±28° based on 0..100% X/Y properties
  const tiltZ = -((axisX - 50) / 50) * 0.45;
  const tiltX = ((axisY - 50) / 50) * 0.45;

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.65, 2.65]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      {/* Black joystick carrier PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#111827" roughness={0.44} />
      </mesh>
      {/* Metal gimbal housing */}
      <mesh position={[0, 0.4, -0.15]}>
        <boxGeometry args={[1.38, 0.48, 1.38]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.86} roughness={0.24} />
      </mesh>
      {/* Tilting rubberized thumbstick cap */}
      <group position={[0, 0.62, -0.15]} rotation={[tiltX, 0, tiltZ]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.5, 16]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.56, 0.48, 0.18, 24]} />
          <meshStandardMaterial color="#18181B" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.635, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.02, 22]} />
          <meshStandardMaterial color="#334155" roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
};

/* ─── IR Flame Sensor Module ──────────────────────────────────────────────── */
export const FlameSensorMesh: React.FC<{ flameDetected: boolean; powered: boolean }> = ({
  flameDetected,
  powered,
}) => {
  const pcbGeo = useMemo(() => createRoundedPcbGeometry(1.42, 2.25, 0.12, 0.1, 0.015), []);
  useEffect(() => () => pcbGeo.dispose(), [pcbGeo]);
  const alertOn = powered && flameDetected;

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 2.55]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Blue comparator PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#1E3A8A" roughness={0.4} />
      </mesh>
      {/* Forward-pointing black IR photodiode LED */}
      <mesh position={[0, 0.24, -1.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.45, 18]} />
        <meshStandardMaterial color="#09090B" roughness={0.14} metalness={0.3} />
      </mesh>
      {/* Blue trim-pot */}
      <mesh position={[0.22, 0.28, 0.1]}>
        <boxGeometry args={[0.38, 0.22, 0.38]} />
        <meshStandardMaterial color="#0284C7" roughness={0.38} />
      </mesh>
      {/* Trigger Alert LED */}
      <mesh position={[-0.36, 0.22, 0.45]}>
        <boxGeometry args={[0.14, 0.08, 0.12]} />
        <meshStandardMaterial
          color={alertOn ? '#F97316' : '#431407'}
          emissive={alertOn ? '#F97316' : '#000000'}
          emissiveIntensity={alertOn ? 2.4 : 0}
        />
      </mesh>
    </group>
  );
};

/* ─── VS1838B IR Receiver ─────────────────────────────────────────────────── */
export const IrReceiverMesh: React.FC<{ signalActive: boolean }> = ({ signalActive }) => (
  <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.62, 20]} />
      <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
    </mesh>
    {/* 3 Silver pins */}
    {[-0.35, 0, 0.35].map((x, i) => (
      <mesh key={i} position={[x, 0.16, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.32, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.16} />
      </mesh>
    ))}
    {/* Brushed metallic shield cage */}
    <mesh position={[0, 0.56, 0]}>
      <boxGeometry args={[0.92, 0.58, 0.52]} />
      <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
    </mesh>
    {/* Glossy dark IR lens dome */}
    <mesh position={[0, 0.56, -0.26]}>
      <sphereGeometry args={[0.24, 18, 14]} />
      <meshStandardMaterial
        color={signalActive ? '#F43F5E' : '#0F172A'}
        emissive={signalActive ? '#F43F5E' : '#000000'}
        emissiveIntensity={signalActive ? 1.8 : 0}
        roughness={0.12}
      />
    </mesh>
  </group>
);
