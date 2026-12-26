import React, { useEffect, useMemo } from 'react';
import { ComponentSimState } from '../../core/simulation/types';
import { createRoundedPcbGeometry } from '../geometryHelpers';
import { createEsp32SilkscreenTexture } from '../silkscreenTexture';

interface Esp32Props {
  powered: boolean;
  gpio2High: boolean;
  simState?: ComponentSimState;
  isSimulating: boolean;
}

/**
 * 1:1 realistic ESP32 DevKit v1:
 * - Matte black PCB with white pin silkscreen (3.3V, GND, IO2, IO4, IO18, IO32)
 * - Brushed-aluminum ESP-WROOM-32 RF shield can + exposed gold PCB Wi-Fi meander antenna
 * - Micro-USB connector, EN & BOOT tactile buttons, CP2102 UART chip, red PWR & blue GPIO2 LEDs
 */
export const Esp32Mesh: React.FC<Esp32Props> = ({
  powered,
  gpio2High,
  simState,
  isSimulating,
}) => {
  const { silkTex, pcbGeo } = useMemo(
    () => ({
      silkTex: createEsp32SilkscreenTexture(),
      pcbGeo: createRoundedPcbGeometry(3.9, 2.18, 0.14, 0.12, 0.018),
    }),
    [],
  );
  useEffect(
    () => () => {
      silkTex.dispose();
      pcbGeo.dispose();
    },
    [silkTex, pcbGeo],
  );

  const pwrOn = isSimulating && powered;
  const blueLedOn = isSimulating && powered && gpio2High;
  const shorted = isSimulating && simState?.shorted === true;

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.1, 2.4]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Matte black beveled ESP32 DevKit PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.14, 0]}>
        <meshStandardMaterial color={shorted ? '#7F1D1D' : '#111827'} roughness={0.38} metalness={0.12} />
      </mesh>

      {/* Silkscreen pin labels */}
      <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.9, 2.2]} />
        <meshBasicMaterial map={silkTex} transparent depthWrite={false} />
      </mesh>

      {/* Brushed stainless-steel ESP-WROOM-32 RF Shield Can */}
      <mesh position={[0.72, 0.34, 0]}>
        <boxGeometry args={[1.38, 0.26, 1.32]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Exposed Gold PCB Wi-Fi Meander Antenna at right tip */}
      <mesh position={[1.65, 0.218, 0]}>
        <boxGeometry args={[0.42, 0.012, 1.1]} />
        <meshStandardMaterial color="#18181B" roughness={0.6} />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((z, i) => (
        <mesh key={i} position={[1.66, 0.226, z]}>
          <boxGeometry args={[0.32, 0.008, 0.08]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}

      {/* Micro-USB silver port with dark recessed cavity on left edge */}
      <group position={[-1.82, 0.27, 0]}>
        <mesh>
          <boxGeometry args={[0.42, 0.16, 0.56]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.21, 0, 0]}>
          <boxGeometry args={[0.02, 0.09, 0.42]} />
          <meshStandardMaterial color="#090D16" roughness={0.9} />
        </mesh>
      </group>

      {/* EN and BOOT micro tactile buttons */}
      {[-0.45, 0.45].map((z, i) => (
        <group key={i} position={[-1.48, 0.26, z]}>
          <mesh>
            <boxGeometry args={[0.24, 0.1, 0.18]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.06, 12]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Top & bottom black header rails with gold male pins */}
      <group position={[-0.25, 0.31, -0.92]}>
        <mesh>
          <boxGeometry args={[2.8, 0.2, 0.22]} />
          <meshStandardMaterial color="#090D16" roughness={0.6} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => -1.24 + i * 0.225).map((px, i) => (
          <mesh key={i} position={[px, 0.14, 0]}>
            <boxGeometry args={[0.036, 0.12, 0.036]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      </group>
      <group position={[-0.25, 0.31, 0.92]}>
        <mesh>
          <boxGeometry args={[2.8, 0.2, 0.22]} />
          <meshStandardMaterial color="#090D16" roughness={0.6} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => -1.24 + i * 0.225).map((px, i) => (
          <mesh key={i} position={[px, 0.14, 0]}>
            <boxGeometry args={[0.036, 0.12, 0.036]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Red PWR LED & Blue GPIO2 onboard LED */}
      <mesh position={[-1.12, 0.24, 0.32]}>
        <boxGeometry args={[0.12, 0.06, 0.08]} />
        <meshStandardMaterial
          color={pwrOn ? '#EF4444' : '#7F1D1D'}
          emissive={pwrOn ? '#EF4444' : '#000000'}
          emissiveIntensity={pwrOn ? 2.2 : 0}
        />
      </mesh>
      <mesh position={[-1.12, 0.24, -0.32]}>
        <boxGeometry args={[0.12, 0.06, 0.08]} />
        <meshStandardMaterial
          color={blueLedOn ? '#38BDF8' : '#1E3A8A'}
          emissive={blueLedOn ? '#38BDF8' : '#000000'}
          emissiveIntensity={blueLedOn ? 2.4 : 0}
        />
      </mesh>
    </group>
  );
};

interface RaspberryPiProps {
  powered: boolean;
  simState?: ComponentSimState;
  isSimulating: boolean;
}

/**
 * 1:1 realistic Raspberry Pi 4 Model B:
 * - Iconic emerald-green PCB with 4 gold mounting rings
 * - Broadcom silver metal SoC heat spreader + LPDDR4 RAM IC
 * - Dual stacked USB-3.0 (blue) & USB-2.0 (black) metal cages + RJ45 Ethernet jack
 * - 40-pin 2x20 gold GPIO pin header, USB-C power & micro-HDMI ports
 */
export const RaspberryPiMesh: React.FC<RaspberryPiProps> = ({
  powered,
  simState,
  isSimulating,
}) => {
  const pwrOn = isSimulating && powered;
  const shorted = isSimulating && simState?.shorted === true;
  const pcbGeo = useMemo(() => createRoundedPcbGeometry(4.8, 3.18, 0.14, 0.14, 0.018), []);
  useEffect(() => () => pcbGeo.dispose(), [pcbGeo]);

  return (
    <group>
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.05, 3.45]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.44} depthWrite={false} />
      </mesh>

      {/* Iconic emerald green beveled Raspberry Pi PCB */}
      <mesh geometry={pcbGeo} position={[0, 0.14, 0]}>
        <meshStandardMaterial color={shorted ? '#991B1B' : '#15803D'} roughness={0.35} metalness={0.12} />
      </mesh>

      {/* 4 Gold mounting rings with recessed dark through-holes */}
      {([
        [-2.1, -1.32],
        [-2.1, 1.32],
        [0.95, -1.32],
        [0.95, 1.32],
      ] as Array<[number, number]>).map(([hx, hz], idx) => (
        <group key={idx} position={[hx, 0.215, hz]}>
          <mesh>
            <cylinderGeometry args={[0.14, 0.14, 0.02, 16]} />
            <meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.006, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.025, 14]} />
            <meshStandardMaterial color="#090D16" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Broadcom BCM2711 Metallic Heat Spreader SoC */}
      <mesh position={[-0.65, 0.27, 0.05]}>
        <boxGeometry args={[0.88, 0.14, 0.88]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Black LPDDR4 RAM chip */}
      <mesh position={[0.25, 0.25, 0.25]}>
        <boxGeometry args={[0.58, 0.1, 0.72]} />
        <meshStandardMaterial color="#18181B" roughness={0.5} />
      </mesh>

      {/* Stacked Metal RJ45 Ethernet Port (right-top) */}
      <group position={[2.02, 0.56, -0.88]}>
        <mesh>
          <boxGeometry args={[0.92, 0.72, 0.82]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0.46, 0, 0]}>
          <boxGeometry args={[0.04, 0.46, 0.54]} />
          <meshStandardMaterial color="#0F172A" roughness={0.9} />
        </mesh>
      </group>

      {/* Stacked USB 3.0 Dual Port (blue tongues) */}
      <group position={[2.06, 0.56, 0.05]}>
        <mesh>
          <boxGeometry args={[0.84, 0.72, 0.72]} />
          <meshStandardMaterial color="#D8E0E8" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0.42, 0.14, 0]}>
          <boxGeometry args={[0.05, 0.1, 0.5]} />
          <meshStandardMaterial color="#2563EB" roughness={0.4} />
        </mesh>
        <mesh position={[0.42, -0.14, 0]}>
          <boxGeometry args={[0.05, 0.1, 0.5]} />
          <meshStandardMaterial color="#2563EB" roughness={0.4} />
        </mesh>
      </group>

      {/* Stacked USB 2.0 Dual Port */}
      <group position={[2.06, 0.56, 0.96]}>
        <mesh>
          <boxGeometry args={[0.84, 0.72, 0.72]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0.42, 0.14, 0]}>
          <boxGeometry args={[0.05, 0.1, 0.5]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <mesh position={[0.42, -0.14, 0]}>
          <boxGeometry args={[0.05, 0.1, 0.5]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
      </group>

      {/* 40-Pin 2x20 Gold GPIO Header along top edge */}
      <group position={[-0.35, 0.34, -1.26]}>
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[3.15, 0.14, 0.34]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        {Array.from({ length: 14 }, (_, i) => -1.42 + i * 0.22).map((px, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[px, 0.12, -0.07]}>
              <boxGeometry args={[0.04, 0.26, 0.04]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[px, 0.12, 0.07]}>
              <boxGeometry args={[0.04, 0.26, 0.04]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.92} roughness={0.18} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Bottom USB-C Power + Dual Micro-HDMI + 3.5mm Audio Jack */}
      <mesh position={[-1.55, 0.28, 1.48]}>
        <boxGeometry args={[0.44, 0.18, 0.32]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[-0.85, 0.26, 1.48]}>
        <boxGeometry args={[0.34, 0.14, 0.28]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[-0.25, 0.26, 1.48]}>
        <boxGeometry args={[0.34, 0.14, 0.28]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0.45, 0.32, 1.38]}>
        <boxGeometry args={[0.34, 0.3, 0.56]} />
        <meshStandardMaterial color="#18181B" roughness={0.55} />
      </mesh>

      {/* PWR (red) & ACT (green) status LEDs */}
      <mesh position={[-2.18, 0.24, 0.55]}>
        <boxGeometry args={[0.14, 0.06, 0.1]} />
        <meshStandardMaterial
          color={pwrOn ? '#EF4444' : '#7F1D1D'}
          emissive={pwrOn ? '#EF4444' : '#000000'}
          emissiveIntensity={pwrOn ? 2.2 : 0}
        />
      </mesh>
      <mesh position={[-2.18, 0.24, 0.35]}>
        <boxGeometry args={[0.14, 0.06, 0.1]} />
        <meshStandardMaterial
          color={pwrOn ? '#22C55E' : '#14532D'}
          emissive={pwrOn ? '#22C55E' : '#000000'}
          emissiveIntensity={pwrOn ? 1.8 : 0}
        />
      </mesh>
    </group>
  );
};
