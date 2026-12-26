import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { pinKey } from '../core/circuit/types';
import { useLabStore } from '../store/useLabStore';
import { CameraOrbitState, CameraRig, clampCameraState } from './CameraRig';
import { ComponentMesh } from './meshes/ComponentMesh';
import { getPinWorldPosition } from './pinWorldPosition';
import { createEsdMatTexture } from './textures';
import { WireMesh } from './WireMesh';

export type CameraGestureMode = 'orbit' | 'pan';

interface WorkbenchSceneProps {
  cameraStateRef: React.MutableRefObject<CameraOrbitState>;
  cameraGestureMode: CameraGestureMode;
  isMultiTouchRef: React.MutableRefObject<boolean>;
}

/**
 * Tactile 3D electronics engineering workbench:
 * - Authentic deep-slate ESD silicone soldering mat with corner organizer pockets
 * - Brushed anodized aluminum desk frame & ruler scale border
 * - Crisp dual-tone studio lighting optimized for metallic pins & translucent LED epoxy
 * - Seamless 1-finger component dragging & camera orbit/pan that yields cleanly to 2-finger pinch gestures
 */
export const WorkbenchScene: React.FC<WorkbenchSceneProps> = ({
  cameraStateRef,
  cameraGestureMode,
  isMultiTouchRef,
}) => {
  const components = useLabStore((s) => s.components);
  const wires = useLabStore((s) => s.wires);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const selectedWireId = useLabStore((s) => s.selectedWireId);
  const activeTool = useLabStore((s) => s.activeTool);
  const showLabels = useLabStore((s) => s.showLabels);
  const pendingWireStart = useLabStore((s) => s.pendingWireStart);
  const multimeterProbeA = useLabStore((s) => s.multimeterProbeA);
  const multimeterProbeB = useLabStore((s) => s.multimeterProbeB);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const simulationResult = useLabStore((s) => s.simulationResult);

  const selectComponent = useLabStore((s) => s.selectComponent);
  const inspectComponent = useLabStore((s) => s.inspectComponent);
  const selectWire = useLabStore((s) => s.selectWire);
  const inspectWire = useLabStore((s) => s.inspectWire);
  const clearSelection = useLabStore((s) => s.clearSelection);
  const moveComponent = useLabStore((s) => s.moveComponent);
  const handlePinPress = useLabStore((s) => s.handlePinPress);
  const updateComponentProperty = useLabStore((s) => s.updateComponentProperty);

  const draggingCompIdRef = useRef<string | null>(null);
  const dragStartPointRef = useRef<{ x: number; z: number } | null>(null);
  const dragRecordedRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const lastTapRef = useRef<{ kind: 'component' | 'wire'; id: string; timeMs: number } | null>(
    null,
  );
  const cameraDragRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    moved: boolean;
    mode: CameraGestureMode;
  }>({ active: false, lastX: 0, lastY: 0, moved: false, mode: 'orbit' });

  const componentMap = useMemo(() => {
    const map = new Map<string, (typeof components)[number]>();
    for (const c of components) {
      map.set(c.id, c);
    }
    return map;
  }, [components]);

  const DOUBLE_TAP_MS = 450;
  const DRAG_THRESHOLD = 0.28;

  const handleComponentTap = (id: string) => {
    const now = Date.now();
    const prev = lastTapRef.current;
    if (prev && prev.kind === 'component' && prev.id === id && now - prev.timeMs <= DOUBLE_TAP_MS) {
      lastTapRef.current = null;
      draggingCompIdRef.current = null;
      dragStartPointRef.current = null;
      inspectComponent(id);
      return;
    }
    lastTapRef.current = { kind: 'component', id, timeMs: now };
    selectComponent(id);
  };

  const handleWireTap = (wireId: string) => {
    const now = Date.now();
    const prev = lastTapRef.current;
    if (prev && prev.kind === 'wire' && prev.id === wireId && now - prev.timeMs <= DOUBLE_TAP_MS) {
      lastTapRef.current = null;
      inspectWire(wireId);
      return;
    }
    lastTapRef.current = { kind: 'wire', id: wireId, timeMs: now };
    selectWire(wireId);
  };

  const handleStartDragComponent = (id: string, startX: number, startZ: number) => {
    if (isMultiTouchRef.current) return;
    draggingCompIdRef.current = id;
    dragStartPointRef.current = { x: startX, z: startZ };
    dragRecordedRef.current = false;
    dragMovedRef.current = false;
  };

  const handleEndDragComponent = () => {
    draggingCompIdRef.current = null;
    dragStartPointRef.current = null;
    dragRecordedRef.current = false;
    dragMovedRef.current = false;
  };

  const handleQuickToggleSwitch = (id: string) => {
    const comp = componentMap.get(id);
    if (!comp) return;
    if (comp.type === 'push_button') {
      updateComponentProperty(id, 'pressed', !(comp.properties.pressed === true));
    } else if (comp.type === 'toggle_switch') {
      updateComponentProperty(id, 'closed', !(comp.properties.closed !== false));
    }
  };

  const handleBenchPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isMultiTouchRef.current || draggingCompIdRef.current) return;
    const nativeEvt = e.nativeEvent as unknown as {
      button?: number;
      shiftKey?: boolean;
      touches?: unknown[];
    };
    if (nativeEvt?.touches && nativeEvt.touches.length >= 2) {
      cameraDragRef.current.active = false;
      return;
    }
    const isRightOrShift = nativeEvt?.button === 2 || nativeEvt?.shiftKey === true;
    cameraDragRef.current = {
      active: true,
      lastX: e.clientX ?? 0,
      lastY: e.clientY ?? 0,
      moved: false,
      mode: isRightOrShift ? 'pan' : cameraGestureMode,
    };
  };

  const handleBenchPointerMove = (e: ThreeEvent<PointerEvent>) => {
    // Always yield immediately when 2-finger pinch-zoom / pan is active
    if (isMultiTouchRef.current) {
      handleEndDragComponent();
      cameraDragRef.current.active = false;
      return;
    }

    if (draggingCompIdRef.current) {
      const origin = dragStartPointRef.current;
      if (origin && !dragMovedRef.current) {
        const dist = Math.hypot(e.point.x - origin.x, e.point.z - origin.z);
        if (dist < DRAG_THRESHOLD) {
          return;
        }
      }
      e.stopPropagation();
      dragMovedRef.current = true;
      lastTapRef.current = null;
      const recordNow = !dragRecordedRef.current;
      dragRecordedRef.current = true;
      moveComponent(
        draggingCompIdRef.current,
        { x: e.point.x, y: 0, z: e.point.z },
        recordNow,
      );
      return;
    }

    const drag = cameraDragRef.current;
    if (!drag.active) return;

    const cx = e.clientX ?? drag.lastX;
    const cy = e.clientY ?? drag.lastY;
    const dx = cx - drag.lastX;
    const dy = cy - drag.lastY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      drag.moved = true;
    }
    drag.lastX = cx;
    drag.lastY = cy;

    const cam = cameraStateRef.current;
    if (drag.mode === 'orbit') {
      cam.theta -= dx * 0.0082;
      cam.phi -= dy * 0.0072;
    } else {
      const panScale = cam.radius * 0.0017;
      const cosT = Math.cos(cam.theta);
      const sinT = Math.sin(cam.theta);
      cam.targetX -= (dx * cosT + dy * sinT) * panScale;
      cam.targetZ -= (-dx * sinT + dy * cosT) * panScale;
    }
    clampCameraState(cam);
  };

  const handleBenchPointerUp = () => {
    if (draggingCompIdRef.current) {
      draggingCompIdRef.current = null;
      dragRecordedRef.current = false;
      return;
    }
    if (cameraDragRef.current.active && !cameraDragRef.current.moved && !isMultiTouchRef.current) {
      clearSelection();
    }
    cameraDragRef.current.active = false;
  };

  const gridMajorColor = useMemo(() => new THREE.Color('#1E3A5F'), []);
  const gridMinorColor = useMemo(() => new THREE.Color('#16263E'), []);
  const esdMatTex = useMemo(() => createEsdMatTexture(), []);
  useEffect(() => () => esdMatTex.dispose(), [esdMatTex]);

  return (
    <>
      <color attach="background" args={['#0B0F17']} />
      <fog attach="fog" args={['#0B0F17', 28, 56]} />

      <CameraRig cameraStateRef={cameraStateRef} />

      {/* Crisp 5-light maker studio rig for realistic metallic PCB, brushed steel & LED epoxy reflections */}
      <hemisphereLight args={['#F1F5F9', '#0B1220', 1.15]} />
      <directionalLight position={[10, 16, 11]} intensity={1.75} color="#FFFBEB" />
      <directionalLight position={[-12, 11, -8]} intensity={0.78} color="#38BDF8" />
      <directionalLight position={[0, 7, -14]} intensity={0.48} color="#E2E8F0" />
      <directionalLight position={[0, 4, 14]} intensity={0.32} color="#CBD5E1" />

      {/* Outer dark studio tabletop */}
      <mesh position={[0, -0.34, 0]}>
        <boxGeometry args={[24, 0.3, 18]} />
        <meshStandardMaterial color="#0D131F" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Anodized brushed-aluminum bench bezel */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[17.6, 0.24, 13.1]} />
        <meshStandardMaterial color="#334155" roughness={0.34} metalness={0.76} />
      </mesh>

      {/* Authentic deep-blue-slate ESD silicone soldering mat with micro-grain & ruler texture */}
      <mesh position={[0, -0.09, 0]}>
        <boxGeometry args={[17.0, 0.18, 12.5]} />
        <meshStandardMaterial color="#0F1C2E" roughness={0.8} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16.85, 12.35]} />
        <meshStandardMaterial map={esdMatTex} roughness={0.76} metalness={0.04} />
      </mesh>

      {/* Molded silicone perimeter lip around ESD mat */}
      <mesh position={[0, 0.02, -6.18]}>
        <boxGeometry args={[16.9, 0.06, 0.14]} />
        <meshStandardMaterial color="#172A45" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.02, 6.18]}>
        <boxGeometry args={[16.9, 0.06, 0.14]} />
        <meshStandardMaterial color="#172A45" roughness={0.72} />
      </mesh>
      <mesh position={[-8.42, 0.02, 0]}>
        <boxGeometry args={[0.14, 0.06, 12.4]} />
        <meshStandardMaterial color="#172A45" roughness={0.72} />
      </mesh>
      <mesh position={[8.42, 0.02, 0]}>
        <boxGeometry args={[0.14, 0.06, 12.4]} />
        <meshStandardMaterial color="#172A45" roughness={0.72} />
      </mesh>

      {/* Magnetic recessed screw/part tray pockets along top edge of ESD mat */}
      {[-6.2, -3.6, -1.0, 1.6, 4.2, 6.4].map((tx, idx) => (
        <mesh key={idx} position={[tx, 0.005, -5.55]}>
          <boxGeometry args={[2.1, 0.015, 0.72]} />
          <meshStandardMaterial color="#0B1524" roughness={0.85} />
        </mesh>
      ))}

      {/* Precision silkscreen ruler accent stripe along front edge */}
      <mesh position={[0, 0.006, 5.65]}>
        <boxGeometry args={[15.6, 0.005, 0.04]} />
        <meshStandardMaterial color="#0EA5E9" roughness={0.4} transparent opacity={0.45} />
      </mesh>

      {/* Precision 0.5cm snapping grid */}
      <gridHelper args={[15, 30, gridMajorColor, gridMinorColor]} position={[0, 0.007, 0.1]} />

      {/* Invisible interactive XZ ground raycast plane for dragging & camera gestures */}
      <mesh
        position={[0, 0.004, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={handleBenchPointerDown}
        onPointerMove={handleBenchPointerMove}
        onPointerUp={handleBenchPointerUp}
        onPointerOut={handleBenchPointerUp}
      >
        <planeGeometry args={[52, 52]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Placed 1:1 3D Electronic Components */}
      {components.map((comp) => (
        <ComponentMesh
          key={comp.id}
          component={comp}
          isSelected={selectedComponentId === comp.id}
          isWireMode={activeTool === 'wire'}
          isMeasureMode={activeTool === 'measure'}
          showLabels={showLabels}
          pendingWireStart={pendingWireStart}
          multimeterProbeA={multimeterProbeA}
          multimeterProbeB={multimeterProbeB}
          isSimulating={isSimulating}
          simState={simulationResult?.components[comp.id]}
          onSelect={handleComponentTap}
          onInspect={inspectComponent}
          onStartDrag={handleStartDragComponent}
          onEndDrag={handleEndDragComponent}
          onPinPress={handlePinPress}
          onQuickToggleSwitch={handleQuickToggleSwitch}
        />
      ))}

      {/* Interactive 3D DuPont Jumper Wires with animated current-flow particles */}
      {wires.map((wire) => {
        const fromComp = componentMap.get(wire.from.componentId);
        const toComp = componentMap.get(wire.to.componentId);
        if (!fromComp || !toComp) return null;
        const fromPos = getPinWorldPosition(fromComp, wire.from.pinId);
        const toPos = getPinWorldPosition(toComp, wire.to.pinId);
        if (!fromPos || !toPos) return null;

        const voltage = simulationResult?.pinVoltages[pinKey(wire.from)];
        const toVoltage = simulationResult?.pinVoltages[pinKey(wire.to)];
        const fromCurrent = simulationResult?.components[wire.from.componentId]?.currentA ?? 0;
        const toCurrent = simulationResult?.components[wire.to.componentId]?.currentA ?? 0;
        const currentMagnitudeA = Math.max(fromCurrent, toCurrent);

        return (
          <WireMesh
            key={wire.id}
            wire={wire}
            fromPos={fromPos}
            toPos={toPos}
            isSelected={selectedWireId === wire.id}
            energizedVoltageV={voltage}
            toVoltageV={toVoltage}
            currentMagnitudeA={currentMagnitudeA}
            isSimulating={isSimulating}
            onSelect={handleWireTap}
            onInspect={inspectWire}
          />
        );
      })}
    </>
  );
};
