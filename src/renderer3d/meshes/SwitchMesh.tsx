import React from 'react';

interface PushButtonProps {
  pressed: boolean;
}

/**
 * 1:1 realistic 6x6mm Omron-style 4-pin PCB tactile push button:
 * - Matte black thermoset square body
 * - Brushed stainless-steel top clamping bezel with 4 corner alignment rivets
 * - 4 silver gull-wing solder legs
 * - Tactile stepped plunger cap that physically depresses when pressed
 */
export const PushButtonMesh: React.FC<PushButtonProps> = ({ pressed }) => {
  const rivets: Array<[number, number]> = [
    [-0.4, -0.4],
    [0.4, -0.4],
    [-0.4, 0.4],
    [0.4, 0.4],
  ];

  return (
    <group>
      {/* Bench contact shadow */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.62, 1.4]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>

      {/* Square matte black thermoset body */}
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[1.1, 0.34, 1.1]} />
        <meshStandardMaterial color="#18181B" roughness={0.55} />
      </mesh>

      {/* Brushed stainless-steel retaining cover plate */}
      <mesh position={[0, 0.395, 0]}>
        <boxGeometry args={[1.06, 0.04, 1.06]} />
        <meshStandardMaterial color="#D8E0E8" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Side crimped steel retaining tabs */}
      <mesh position={[0, 0.25, -0.56]}>
        <boxGeometry args={[0.38, 0.26, 0.035]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.25, 0.56]}>
        <boxGeometry args={[0.38, 0.26, 0.035]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* 4 Melted black corner mounting bosses */}
      {rivets.map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 0.425, rz]}>
          <cylinderGeometry args={[0.075, 0.085, 0.04, 12]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
      ))}

      {/* Stepped cylindrical plunger collar + tactile button cap */}
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.36, 0.39, 0.07, 22]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} />
      </mesh>
      <mesh position={[0, pressed ? 0.49 : 0.61, 0]}>
        <cylinderGeometry args={[0.31, 0.325, 0.22, 24]} />
        <meshStandardMaterial
          color={pressed ? '#10B981' : '#334155'}
          emissive={pressed ? '#10B981' : '#000000'}
          emissiveIntensity={pressed ? 0.5 : 0}
          roughness={0.32}
        />
      </mesh>
      {/* Subtle tactile center cap dish ring */}
      <mesh position={[0, pressed ? 0.602 : 0.722, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.012, 20]} />
        <meshStandardMaterial
          color={pressed ? '#34D399' : '#1E293B'}
          roughness={0.4}
        />
      </mesh>

      {/* 4 Silver gull-wing side legs */}
      {[-0.36, 0.36].map((lz, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[-0.64, 0.14, lz]}>
            <boxGeometry args={[0.24, 0.06, 0.12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[-0.73, 0.08, lz]}>
            <boxGeometry args={[0.06, 0.16, 0.12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0.64, 0.14, lz]}>
            <boxGeometry args={[0.24, 0.06, 0.12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0.73, 0.08, lz]}>
            <boxGeometry args={[0.06, 0.16, 0.12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

interface ToggleSwitchProps {
  closed: boolean;
}

/**
 * 1:1 realistic miniature PCB SPST Slide Switch:
 * - Stamped brushed-steel metal outer body with side mounting ears
 * - Dark phenolic bottom insulator plate + 3 silver solder pins
 * - Recessed black track with ridged tactile sliding thumb actuator
 */
export const ToggleSwitchMesh: React.FC<ToggleSwitchProps> = ({ closed }) => {
  const knobX = closed ? 0.25 : -0.25;

  return (
    <group>
      {/* Bench contact shadow */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.85, 1.05]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.4} depthWrite={false} />
      </mesh>

      {/* Dark phenolic lower insulator wafer */}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[1.42, 0.1, 0.72]} />
        <meshStandardMaterial color="#451A03" roughness={0.75} />
      </mesh>

      {/* Stamped brushed stainless-steel casing */}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[1.46, 0.3, 0.76]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.24} />
      </mesh>

      {/* Recessed top slider slot */}
      <mesh position={[0, 0.435, 0]}>
        <boxGeometry args={[0.96, 0.03, 0.34]} />
        <meshStandardMaterial color="#090D16" roughness={0.9} />
      </mesh>

      {/* ON status indicator LED bar inside track */}
      <mesh position={[0.38, 0.438, 0]}>
        <boxGeometry args={[0.12, 0.02, 0.22]} />
        <meshStandardMaterial
          color={closed ? '#10B981' : '#334155'}
          emissive={closed ? '#10B981' : '#000000'}
          emissiveIntensity={closed ? 1.2 : 0}
        />
      </mesh>

      {/* Ridged tactile black/emerald sliding thumb handle */}
      <group position={[knobX, 0.58, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.3, 0.34]} />
          <meshStandardMaterial
            color={closed ? '#0F766E' : '#1E293B'}
            roughness={0.38}
          />
        </mesh>
        {/* Tactile grip ribs on top of slider */}
        {[-0.1, 0, 0.1].map((rx, i) => (
          <mesh key={i} position={[rx, 0.155, 0]}>
            <boxGeometry args={[0.04, 0.025, 0.3]} />
            <meshStandardMaterial
              color={closed ? '#2DD4BF' : '#64748B'}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Left & right tinned terminal tabs */}
      <mesh position={[-0.79, 0.15, 0]}>
        <boxGeometry args={[0.16, 0.08, 0.18]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
      </mesh>
      <mesh position={[0.79, 0.15, 0]}>
        <boxGeometry args={[0.16, 0.08, 0.18]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
      </mesh>
    </group>
  );
};
