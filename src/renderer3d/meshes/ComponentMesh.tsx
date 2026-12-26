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

interface ComponentMeshProps {
  component: PlacedComponent;
  isSelected: boolean;
  isWireMode: boolean;
  pendingWireStart: PinRef | null;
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

export const ComponentMesh: React.FC<ComponentMeshProps> = ({
  component,
  isSelected,
  isWireMode,
  pendingWireStart,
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
        return <BuzzerMesh simState={simState} isSimulating={isSimulating} />;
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
    }
  };

  const hw = def.footprint.width / 2 + 0.22;
  const hd = def.footprint.depth / 2 + 0.22;

  return (
    <group
      position={[component.position.x, component.position.y, component.position.z]}
      rotation={[0, rotYRad, 0]}
    >
      {/* Interactive 1:1 hardware mesh */}
      <group
        onPointerDown={handleBodyPointerDown}
        onPointerUp={handleBodyPointerUp}
        onDoubleClick={handleBodyDoubleClick}
      >
        {renderBody()}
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

      {/* Interactive Pin Targets: subtle realistic metal pads normally, high-visibility glowing rings in Wire Mode */}
      {def.pins.map((pin) => {
        const isPendingStart =
          pendingWireStart?.componentId === component.id &&
          pendingWireStart?.pinId === pin.id;
        const pinColor = getPinColor(pin, isPendingStart);
        const isBreadboard = component.type === 'breadboard_mini';

        // In normal Select mode, keep pins unobtrusive so 1:1 hardware details shine;
        // in Wire mode, scale up interactive glowing connection sockets for easy mobile tapping!
        const visualRadius = isPendingStart
          ? 0.2
          : isWireMode
            ? isBreadboard
              ? 0.13
              : 0.165
            : isBreadboard
              ? 0.06
              : 0.085;

        return (
          <group
            key={pin.id}
            position={[
              pin.localPosition.x,
              pin.localPosition.y + (isWireMode ? 0.04 : 0),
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
                color={isWireMode || isPendingStart ? pinColor : '#CBD5E1'}
                emissive={isPendingStart ? '#FACC15' : isWireMode ? pinColor : '#000000'}
                emissiveIntensity={isPendingStart ? 1.6 : isWireMode ? 0.75 : 0}
                roughness={0.25}
                metalness={isWireMode ? 0.2 : 0.85}
                transparent={!isWireMode && !isPendingStart}
                opacity={!isWireMode && !isPendingStart ? 0.72 : 1}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
