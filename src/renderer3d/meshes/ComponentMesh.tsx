import React from 'react';
import { ThreeEvent } from '@react-three/fiber';
import { getComponentDefinition } from '../../core/components/catalog';
import { PinDefinition, PlacedComponent } from '../../core/components/types';
import { PinRef } from '../../core/circuit/types';
import { ComponentSimState } from '../../core/simulation/types';
import { ArduinoUnoMesh } from './ArduinoUnoMesh';
import { Battery9VMesh } from './Battery9VMesh';
import { BreadboardMesh } from './BreadboardMesh';
import { LedMesh } from './LedMesh';
import { ResistorMesh } from './ResistorMesh';
import { PushButtonMesh, ToggleSwitchMesh } from './SwitchMesh';
import { Esp32Mesh, RaspberryPiMesh } from './McuBoardsMesh';
import {
  BuzzerMesh,
  CapacitorMesh,
  Lcd1602Mesh,
  PotentiometerMesh,
  RelayMesh,
  RgbLedMesh,
  SolarPanelMesh,
} from './ElectronicsExtraMesh';
import {
  LightSensorMesh,
  PirSensorMesh,
  SoilMoistureMesh,
  TempHumidityMesh,
  UltrasonicMesh,
} from './SensorsMesh';
import {
  CoolingFanMesh,
  DcMotorMesh,
  RobotChassisMesh,
  ServoMotorMesh,
  WaterPumpMesh,
} from './ActuatorsRoboticsMesh';
import {
  Battery4xAAMesh,
  Diode1N4007Mesh,
  FlameSensorMesh,
  IrReceiverMesh,
  JoystickMesh,
  OledSsd1306Mesh,
  SevenSegmentMesh,
  TransistorNpnMesh,
} from './MorePartsMesh';
import { LabelBadge } from './LabelBadge';
import { getRegisteredGltfModel } from '../gltf/modelRegistry';
import { GltfComponentModel } from '../gltf/GltfComponentModel';

interface ComponentMeshProps {
  component: PlacedComponent;
  isSelected: boolean;
  isWireMode: boolean;
  isMeasureMode: boolean;
  showLabels: boolean;
  pendingWireStart: PinRef | null;
  multimeterProbeA: PinRef | null;
  multimeterProbeB: PinRef | null;
  isSimulating: boolean;
  simState?: ComponentSimState;
  onSelect: (id: string) => void;
  onInspect: (id: string) => void;
  onStartDrag: (id: string, startX: number, startZ: number) => void;
  onEndDrag: () => void;
  onPinPress: (ref: PinRef) => void;
  onQuickToggleSwitch: (id: string) => void;
}

function getPinColor(pin: PinDefinition, isPendingStart: boolean): string {
  if (isPendingStart) return '#FACC15';
  if (pin.polarity === 'positive' || pin.kind === 'anode' || pin.kind === 'power_pos') {
    return '#EF4444';
  }
  if (pin.polarity === 'negative' || pin.kind === 'cathode' || pin.kind === 'ground' || pin.kind === 'power_neg') {
    return '#475569';
  }
  if (pin.kind === 'digital_io') return '#38BDF8';
  if (pin.kind === 'analog_in') return '#A78BFA';
  if (pin.kind === 'breadboard') return '#10B981';
  return '#10B981';
}

function getPinBadgeColors(pin: PinDefinition, isPendingStart: boolean): {
  bg: [number, number, number, number];
  border: [number, number, number, number];
  fg: [number, number, number, number];
} {
  if (isPendingStart) {
    return {
      bg: [250, 204, 21, 245],
      border: [254, 240, 138, 255],
      fg: [15, 23, 42, 255],
    };
  }
  if (pin.polarity === 'positive' || pin.kind === 'anode' || pin.kind === 'power_pos') {
    return {
      bg: [69, 10, 10, 235],
      border: [239, 68, 68, 240],
      fg: [254, 226, 226, 255],
    };
  }
  if (pin.polarity === 'negative' || pin.kind === 'cathode' || pin.kind === 'ground' || pin.kind === 'power_neg') {
    return {
      bg: [15, 23, 42, 235],
      border: [148, 163, 184, 230],
      fg: [226, 232, 240, 255],
    };
  }
  if (pin.kind === 'digital_io') {
    return {
      bg: [8, 47, 73, 235],
      border: [56, 189, 248, 240],
      fg: [224, 242, 254, 255],
    };
  }
  if (pin.kind === 'analog_in') {
    return {
      bg: [46, 16, 101, 235],
      border: [167, 139, 250, 240],
      fg: [237, 233, 254, 255],
    };
  }
  return {
    bg: [6, 48, 38, 235],
    border: [16, 185, 129, 240],
    fg: [209, 250, 229, 255],
  };
}

/**
 * Formats a concise, unmistakable silkscreen pin label for 3D rendering.
 */
function formatPinBadgeText(pin: PinDefinition): string {
  const cleaned = pin.label
    .replace(/\s*\([^)]*\)/g, '') // strip parenthetical hints like (Red), (Org)
    .trim();
  return cleaned || pin.id.toUpperCase();
}

export const ComponentMesh: React.FC<ComponentMeshProps> = ({
  component,
  isSelected,
  isWireMode,
  isMeasureMode,
  showLabels,
  pendingWireStart,
  multimeterProbeA,
  multimeterProbeB,
  isSimulating,
  simState,
  onSelect,
  onInspect,
  onStartDrag,
  onEndDrag,
  onPinPress,
  onQuickToggleSwitch,
}) => {
  const def = getComponentDefinition(component.type);
  const rotYRad = (component.rotationY * Math.PI) / 180;

  const handleBodyPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (
      isSimulating &&
      !isWireMode &&
      (component.type === 'push_button' || component.type === 'toggle_switch')
    ) {
      onQuickToggleSwitch(component.id);
      onSelect(component.id);
      return;
    }
    onSelect(component.id);
    if (!isWireMode) {
      onStartDrag(component.id, e.point.x, e.point.z);
    }
  };

  const handleBodyPointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onEndDrag();
  };

  const handleBodyDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onEndDrag();
    onInspect(component.id);
  };

  const renderBody = () => {
    switch (component.type) {
      case 'battery_9v':
        return <Battery9VMesh simState={simState} isSimulating={isSimulating} />;
      case 'arduino_uno':
        return (
          <ArduinoUnoMesh
            powered={component.properties.powered !== false}
            d13High={component.properties.d13High !== false}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'breadboard_mini':
        return <BreadboardMesh />;
      case 'resistor':
        return (
          <ResistorMesh
            resistanceOhms={Number(component.properties.resistanceOhms ?? 330)}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'led':
        return (
          <LedMesh
            color={component.properties.color}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'push_button':
        return <PushButtonMesh pressed={component.properties.pressed === true} />;
      case 'toggle_switch':
        return <ToggleSwitchMesh closed={component.properties.closed !== false} />;
      case 'esp32_devkit':
        return (
          <Esp32Mesh
            powered={component.properties.powered !== false}
            gpio2High={component.properties.gpio2High !== false}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'raspberry_pi':
        return (
          <RaspberryPiMesh
            powered={component.properties.powered !== false}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'solar_panel':
        return <SolarPanelMesh sunlightPct={Number(component.properties.sunlightPct ?? 85)} />;
      case 'capacitor':
        return <CapacitorMesh />;
      case 'potentiometer':
        return <PotentiometerMesh wiperPct={Number(component.properties.wiperPct ?? 50)} />;
      case 'relay_module':
        return <RelayMesh simState={simState} isSimulating={isSimulating} />;
      case 'rgb_led':
        return <RgbLedMesh simState={simState} isSimulating={isSimulating} />;
      case 'buzzer':
        return (
          <BuzzerMesh
            id={component.id}
            soundEnabled={component.properties.soundEnabled === true}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'lcd_1602':
        return (
          <Lcd1602Mesh
            backlight={String(component.properties.backlight ?? 'green')}
            presetMessage={String(component.properties.presetMessage ?? 'INVENTOR LAB')}
            simState={simState}
            isSimulating={isSimulating}
          />
        );
      case 'sensor_ultrasonic':
        return <UltrasonicMesh simState={simState} isSimulating={isSimulating} />;
      case 'sensor_temp_humidity':
        return <TempHumidityMesh />;
      case 'sensor_soil_moisture':
        return <SoilMoistureMesh simState={simState} isSimulating={isSimulating} />;
      case 'sensor_light':
        return <LightSensorMesh lightPct={Number(component.properties.lightPct ?? 80)} />;
      case 'sensor_pir':
        return <PirSensorMesh simState={simState} isSimulating={isSimulating} />;
      case 'dc_motor':
        return <DcMotorMesh simState={simState} isSimulating={isSimulating} />;
      case 'servo_motor':
        return <ServoMotorMesh simState={simState} isSimulating={isSimulating} />;
      case 'cooling_fan':
        return <CoolingFanMesh simState={simState} isSimulating={isSimulating} />;
      case 'water_pump':
        return <WaterPumpMesh simState={simState} isSimulating={isSimulating} />;
      case 'robot_chassis':
        return <RobotChassisMesh simState={simState} isSimulating={isSimulating} />;
      case 'battery_4xaa':
        return <Battery4xAAMesh />;
      case 'diode_1n4007':
        return <Diode1N4007Mesh />;
      case 'transistor_npn':
        return <TransistorNpnMesh enabled={component.properties.enabled !== false} />;
      case 'seven_segment':
        return (
          <SevenSegmentMesh
            digit={Number(component.properties.digit ?? 8)}
            powered={isSimulating}
          />
        );
      case 'oled_ssd1306':
        return (
          <OledSsd1306Mesh
            text={String(component.properties.screenText ?? 'INVENTOR LAB')}
            powered={isSimulating}
          />
        );
      case 'joystick_module':
        return (
          <JoystickMesh
            axisX={Number(component.properties.axisX ?? 50)}
            axisY={Number(component.properties.axisY ?? 50)}
          />
        );
      case 'sensor_flame':
        return (
          <FlameSensorMesh
            flameDetected={component.properties.flameDetected !== false}
            powered={isSimulating}
          />
        );
      case 'ir_receiver':
        return <IrReceiverMesh signalActive={isSimulating && component.properties.signalActive === true} />;
    }
  };

  const hw = def.footprint.width / 2 + 0.22;
  const hd = def.footprint.depth / 2 + 0.22;
  const gltfSpec = getRegisteredGltfModel(component.type);
  const pinInteractiveMode = isWireMode || isMeasureMode;

  return (
    <group
      position={[component.position.x, component.position.y, component.position.z]}
      rotation={[0, rotYRad, 0]}
    >
      {/* Interactive 1:1 hardware mesh (supports optional external .glb/.gltf CAD override) */}
      <group
        onPointerDown={handleBodyPointerDown}
        onPointerUp={handleBodyPointerUp}
        onDoubleClick={handleBodyDoubleClick}
      >
        {gltfSpec ? (
          <GltfComponentModel spec={gltfSpec} fallback={renderBody()} />
        ) : (
          renderBody()
        )}
      </group>

      {/* Sleek CAD corner-bracket selection outline on the ESD mat */}
      {isSelected && (
        <group position={[0, 0.022, 0]}>
          <mesh position={[0, 0, -hd]}>
            <boxGeometry args={[hw * 2, 0.015, 0.045]} />
            <meshBasicMaterial color="#06B6D4" />
          </mesh>
          <mesh position={[0, 0, hd]}>
            <boxGeometry args={[hw * 2, 0.015, 0.045]} />
            <meshBasicMaterial color="#06B6D4" />
          </mesh>
          <mesh position={[-hw, 0, 0]}>
            <boxGeometry args={[0.045, 0.015, hd * 2]} />
            <meshBasicMaterial color="#06B6D4" />
          </mesh>
          <mesh position={[hw, 0, 0]}>
            <boxGeometry args={[0.045, 0.015, hd * 2]} />
            <meshBasicMaterial color="#06B6D4" />
          </mesh>
        </group>
      )}

      {/* Interactive Pin Targets + crisp always-visible Pin Labels */}
      {def.pins.map((pin) => {
        const isPendingStart =
          pendingWireStart?.componentId === component.id &&
          pendingWireStart?.pinId === pin.id;
        const isProbeA =
          multimeterProbeA?.componentId === component.id &&
          multimeterProbeA?.pinId === pin.id;
        const isProbeB =
          multimeterProbeB?.componentId === component.id &&
          multimeterProbeB?.pinId === pin.id;
        const isHighlighted = isPendingStart || isProbeA || isProbeB;
        const pinColor = isProbeA
          ? '#EF4444'
          : isProbeB
            ? '#FACC15'
            : getPinColor(pin, isPendingStart);
        const isBreadboard = component.type === 'breadboard_mini';

        // Keep breadboard sockets compact; show crisp interactive pin pads on every component
        const visualRadius = isHighlighted
          ? 0.2
          : pinInteractiveMode
            ? isBreadboard
              ? 0.13
              : 0.165
            : isBreadboard
              ? 0.06
              : 0.095;

        // Place pin label slightly outward along the pin's side so it never overlaps the metal pad
        const badgeColors = getPinBadgeColors(pin, isPendingStart);
        const outZ =
          Math.abs(pin.localPosition.z) >= Math.abs(pin.localPosition.x) * 0.6
            ? pin.localPosition.z >= 0
              ? 0.34
              : -0.34
            : 0;
        const outX = outZ === 0 ? (pin.localPosition.x >= 0 ? 0.34 : -0.34) : 0;

        // Show floating pin badges when labels are ON (and always when highlighted / wire / measure mode)
        const showPinLabel =
          !isBreadboard &&
          (isHighlighted ||
            pinInteractiveMode ||
            (showLabels &&
              (isSelected ||
                (component.type !== 'arduino_uno' && component.type !== 'esp32_devkit'))));

        return (
          <group
            key={pin.id}
            position={[
              pin.localPosition.x,
              pin.localPosition.y + (pinInteractiveMode ? 0.04 : 0),
              pin.localPosition.z,
            ]}
          >
            <mesh
              onPointerDown={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                onPinPress({ componentId: component.id, pinId: pin.id });
              }}
            >
              <sphereGeometry args={[visualRadius, 14, 10]} />
              <meshStandardMaterial
                color={pinInteractiveMode || isHighlighted ? pinColor : '#CBD5E1'}
                emissive={isHighlighted ? pinColor : pinInteractiveMode ? pinColor : '#000000'}
                emissiveIntensity={isHighlighted ? 1.6 : pinInteractiveMode ? 0.75 : 0}
                roughness={0.25}
                metalness={pinInteractiveMode ? 0.2 : 0.85}
                transparent={!pinInteractiveMode && !isHighlighted}
                opacity={!pinInteractiveMode && !isHighlighted ? 0.85 : 1}
              />
            </mesh>

            {showPinLabel && (
              <LabelBadge
                text={formatPinBadgeText(pin)}
                position={[outX, pinInteractiveMode ? 0.2 : 0.14, outZ]}
                height={component.type === 'robot_chassis' ? 0.24 : 0.2}
                bg={badgeColors.bg}
                border={badgeColors.border}
                fg={badgeColors.fg}
                onPress={() => onPinPress({ componentId: component.id, pinId: pin.id })}
              />
            )}
          </group>
        );
      })}

      {/* Full component nameplate label on the ESD mat front edge */}
      {showLabels && (
        <LabelBadge
          text={def.name}
          position={[0, 0.045, def.footprint.depth / 2 + 0.56]}
          height={0.3}
          bg={isSelected ? [6, 78, 104, 245] : [8, 15, 29, 232]}
          border={isSelected ? [34, 211, 238, 255] : [100, 116, 139, 190]}
          fg={[248, 250, 252, 255]}
          onPress={() => onSelect(component.id)}
        />
      )}
    </group>
  );
};
