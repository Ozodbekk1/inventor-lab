import { create } from 'zustand';
import {
  pickDefaultWireColor,
  validateWireConnection,
} from '../core/circuit/graph';
import { PinRef, Wire } from '../core/circuit/types';
import {
  getComponentDefinition,
  getDefaultProperties,
} from '../core/components/catalog';
import {
  ComponentType,
  PlacedComponent,
  PropertyValue,
  Vec3,
} from '../core/components/types';
import { getMissionById, STARTER_TEMPLATES } from '../core/missions/definitions';
import { GameMode, MissionValidationResult } from '../core/missions/types';
import { defaultSimulationEngine } from '../core/simulation/engine';
import { SimulationResult } from '../core/simulation/types';

export type WorkspaceTool = 'select' | 'wire' | 'measure';

interface CircuitSnapshot {
  components: PlacedComponent[];
  wires: Wire[];
}

export interface LabState {
  projectId: string | null;
  projectName: string;
  mode: GameMode;
  activeMissionId: string | null;
  components: PlacedComponent[];
  wires: Wire[];

  selectedComponentId: string | null;
  selectedWireId: string | null;
  inspectorOpen: boolean;
  activeTool: WorkspaceTool;
  pendingWireStart: PinRef | null;
  snapToGrid: boolean;
  showLabels: boolean;
  gridSize: number;

  multimeterOpen: boolean;
  multimeterProbeA: PinRef | null;
  multimeterProbeB: PinRef | null;

  isSimulating: boolean;
  simulationResult: SimulationResult | null;
  missionValidation: MissionValidationResult | null;
  toastMessage: { text: string; tone: 'info' | 'warning' | 'error' | 'success' } | null;

  past: CircuitSnapshot[];
  future: CircuitSnapshot[];

  // Actions
  loadMission: (missionId: string) => void;
  loadTemplate: (templateId: string) => void;
  loadCustomProject: (params: {
    id: string;
    name: string;
    components: PlacedComponent[];
    wires: Wire[];
  }) => void;
  setProjectName: (name: string) => void;
  setActiveTool: (tool: WorkspaceTool) => void;
  toggleSnapToGrid: () => void;
  toggleShowLabels: () => void;
  toggleMultimeter: () => void;
  clearMultimeterProbes: () => void;
  selectComponent: (id: string | null) => void;
  inspectComponent: (id: string) => void;
  selectWire: (id: string | null) => void;
  inspectWire: (id: string) => void;
  openInspector: () => void;
  closeInspector: () => void;
  clearSelection: () => void;
  cancelPendingWire: () => void;

  addComponent: (type: ComponentType, position?: Vec3) => PlacedComponent;
  moveComponent: (id: string, nextPos: Vec3, recordHistory?: boolean) => void;
  nudgeComponent: (id: string, dx: number, dz: number) => void;
  rotateSelectedComponent: () => void;
  deleteSelected: () => void;
  updateComponentProperty: (id: string, key: string, value: PropertyValue) => void;

  handlePinPress: (ref: PinRef) => void;
  addWire: (from: PinRef, to: PinRef, color?: string) => boolean;
  deleteWire: (wireId: string) => void;

  toggleSimulation: () => void;
  setSimulating: (running: boolean) => void;
  runSimulationOnce: () => void;

  undo: () => void;
  redo: () => void;
  clearToast: () => void;
  showToast: (text: string, tone?: 'info' | 'warning' | 'error' | 'success') => void;
}

const MAX_HISTORY = 40;

function cloneSnapshot(components: PlacedComponent[], wires: Wire[]): CircuitSnapshot {
  return {
    components: JSON.parse(JSON.stringify(components)) as PlacedComponent[],
    wires: JSON.parse(JSON.stringify(wires)) as Wire[],
  };
}

function snapValue(val: number, gridSize: number, enabled: boolean): number {
  if (!enabled) return Number(val.toFixed(2));
  return Math.round(val / gridSize) * gridSize;
}

function clampToBench(val: number): number {
  return Math.max(-7, Math.min(7, val));
}

function findNextFreePosition(existing: PlacedComponent[], gridSize: number): Vec3 {
  const candidates: Array<[number, number]> = [
    [0, 0],
    [0, 2.5],
    [0, -2.5],
    [3, 0],
    [-3, 0],
    [3, 2.5],
    [-3, 2.5],
    [3, -2.5],
    [-3, -2.5],
    [5.5, 0],
    [-5.5, 0],
  ];
  for (const [cx, cz] of candidates) {
    const occupied = existing.some(
      (c) => Math.hypot(c.position.x - cx, c.position.z - cz) < 1.6,
    );
    if (!occupied) {
      return {
        x: Math.round(cx / gridSize) * gridSize,
        y: 0,
        z: Math.round(cz / gridSize) * gridSize,
      };
    }
  }
  const offset = (existing.length % 5) - 2;
  return { x: offset * 1.5, y: 0, z: 3.5 };
}

function computeDerived(
  components: PlacedComponent[],
  wires: Wire[],
  isSimulating: boolean,
  activeMissionId: string | null,
): {
  simulationResult: SimulationResult | null;
  missionValidation: MissionValidationResult | null;
} {
  const sim = defaultSimulationEngine.evaluate(components, wires);
  const mission = activeMissionId ? getMissionById(activeMissionId) : undefined;
  const missionValidation = mission
    ? mission.evaluate(components, wires, sim, isSimulating)
    : null;
  return {
    simulationResult: isSimulating ? sim : null,
    missionValidation,
  };
}

const initialTemplate = STARTER_TEMPLATES[0]!;

export const useLabStore = create<LabState>((set, get) => ({
  projectId: null,
  projectName: initialTemplate.name,
  mode: 'invent',
  activeMissionId: null,
  components: JSON.parse(JSON.stringify(initialTemplate.components)) as PlacedComponent[],
  wires: JSON.parse(JSON.stringify(initialTemplate.wires)) as Wire[],

  selectedComponentId: null,
  selectedWireId: null,
  inspectorOpen: false,
  activeTool: 'select',
  pendingWireStart: null,
  snapToGrid: true,
  showLabels: true,
  gridSize: 0.5,

  multimeterOpen: false,
  multimeterProbeA: null,
  multimeterProbeB: null,

  isSimulating: false,
  simulationResult: null,
  missionValidation: null,
  toastMessage: null,

  past: [],
  future: [],

  loadMission: (missionId) => {
    const mission = getMissionById(missionId);
    if (!mission) return;
    const components = JSON.parse(JSON.stringify(mission.initialComponents)) as PlacedComponent[];
    const wires = JSON.parse(JSON.stringify(mission.initialWires)) as Wire[];
    const derived = computeDerived(components, wires, false, mission.id);
    set({
      projectId: null,
      projectName: mission.title,
      mode: mission.mode,
      activeMissionId: mission.id,
      components,
      wires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      activeTool: 'wire',
      pendingWireStart: null,
      isSimulating: false,
      past: [],
      future: [],
      toastMessage: { text: `Mission loaded: ${mission.title}`, tone: 'info' },
      ...derived,
    });
  },

  loadTemplate: (templateId) => {
    const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId) ?? STARTER_TEMPLATES[0]!;
    const components = JSON.parse(JSON.stringify(tpl.components)) as PlacedComponent[];
    const wires = JSON.parse(JSON.stringify(tpl.wires)) as Wire[];
    set({
      projectId: null,
      projectName: tpl.name,
      mode: 'invent',
      activeMissionId: null,
      components,
      wires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      activeTool: 'select',
      pendingWireStart: null,
      isSimulating: false,
      simulationResult: null,
      missionValidation: null,
      past: [],
      future: [],
      toastMessage: { text: `Loaded: ${tpl.name}`, tone: 'info' },
    });
  },

  loadCustomProject: ({ id, name, components, wires }) => {
    const clonedComps = JSON.parse(JSON.stringify(components)) as PlacedComponent[];
    const clonedWires = JSON.parse(JSON.stringify(wires)) as Wire[];
    set({
      projectId: id,
      projectName: name,
      mode: 'invent',
      activeMissionId: null,
      components: clonedComps,
      wires: clonedWires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      activeTool: 'select',
      pendingWireStart: null,
      isSimulating: false,
      simulationResult: null,
      missionValidation: null,
      past: [],
      future: [],
      toastMessage: { text: `Opened "${name}"`, tone: 'info' },
    });
  },

  setProjectName: (name) => set({ projectName: name }),

  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      pendingWireStart: null,
      ...(tool === 'wire' ? { selectedWireId: null, inspectorOpen: false } : {}),
    }),

  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),

  toggleShowLabels: () => set((s) => ({ showLabels: !s.showLabels })),

  toggleMultimeter: () =>
    set((s) => {
      const opening = !s.multimeterOpen;
      return {
        multimeterOpen: opening,
        activeTool: opening ? 'measure' : s.activeTool === 'measure' ? 'select' : s.activeTool,
        pendingWireStart: null,
        toastMessage: opening
          ? { text: 'Multimeter ready — tap any 2 pins to measure V / mA / Ω', tone: 'info' }
          : s.toastMessage,
      };
    }),

  clearMultimeterProbes: () =>
    set({ multimeterProbeA: null, multimeterProbeB: null }),

  selectComponent: (id) =>
    set((state) => ({
      selectedComponentId: id,
      selectedWireId: null,
      // Keep inspector closed on single click; close if switching to a different component
      inspectorOpen: id !== null && state.selectedComponentId === id ? state.inspectorOpen : false,
    })),

  inspectComponent: (id) =>
    set({
      selectedComponentId: id,
      selectedWireId: null,
      inspectorOpen: true,
    }),

  selectWire: (id) =>
    set((state) => ({
      selectedWireId: id,
      selectedComponentId: null,
      inspectorOpen: id !== null && state.selectedWireId === id ? state.inspectorOpen : false,
    })),

  inspectWire: (id) =>
    set({
      selectedWireId: id,
      selectedComponentId: null,
      inspectorOpen: true,
    }),

  openInspector: () =>
    set((state) => ({
      inspectorOpen: Boolean(state.selectedComponentId || state.selectedWireId),
    })),

  closeInspector: () => set({ inspectorOpen: false }),

  clearSelection: () =>
    set({
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      pendingWireStart: null,
    }),

  cancelPendingWire: () => set({ pendingWireStart: null }),

  addComponent: (type, position) => {
    const state = get();
    const def = getComponentDefinition(type);
    const sameCount = state.components.filter((c) => c.type === type).length;
    const pos = position ?? findNextFreePosition(state.components, state.gridSize);
    const snappedPos: Vec3 = {
      x: clampToBench(snapValue(pos.x, state.gridSize, state.snapToGrid)),
      y: 0,
      z: clampToBench(snapValue(pos.z, state.gridSize, state.snapToGrid)),
    };
    const comp: PlacedComponent = {
      id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      label: `${def.shortName} ${sameCount + 1}`,
      position: snappedPos,
      rotationY: 0,
      properties: getDefaultProperties(type),
    };

    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    const nextComponents = [...state.components, comp];
    const derived = computeDerived(
      nextComponents,
      state.wires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      components: nextComponents,
      selectedComponentId: comp.id,
      selectedWireId: null,
      inspectorOpen: false,
      activeTool: 'select',
      past: nextPast,
      future: [],
      toastMessage: { text: `Placed ${comp.label} · Double-tap to inspect`, tone: 'info' },
      ...derived,
    });
    return comp;
  },

  moveComponent: (id, nextPos, recordHistory = true) => {
    const state = get();
    const snapped: Vec3 = {
      x: clampToBench(snapValue(nextPos.x, state.gridSize, state.snapToGrid)),
      y: 0,
      z: clampToBench(snapValue(nextPos.z, state.gridSize, state.snapToGrid)),
    };
    const nextPast = recordHistory
      ? [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)]
      : state.past;

    set({
      components: state.components.map((c) =>
        c.id === id ? { ...c, position: snapped } : c,
      ),
      past: nextPast,
      future: recordHistory ? [] : state.future,
    });
  },

  nudgeComponent: (id, dx, dz) => {
    const state = get();
    const target = state.components.find((c) => c.id === id);
    if (!target) return;
    get().moveComponent(
      id,
      {
        x: target.position.x + dx,
        y: 0,
        z: target.position.z + dz,
      },
      true,
    );
  },

  rotateSelectedComponent: () => {
    const state = get();
    if (!state.selectedComponentId) return;
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    set({
      components: state.components.map((c) =>
        c.id === state.selectedComponentId
          ? { ...c, rotationY: (c.rotationY + 90) % 360 }
          : c,
      ),
      past: nextPast,
      future: [],
    });
  },

  deleteSelected: () => {
    const state = get();
    if (state.selectedWireId) {
      get().deleteWire(state.selectedWireId);
      return;
    }
    if (!state.selectedComponentId) return;
    const targetId = state.selectedComponentId;
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    const nextComponents = state.components.filter((c) => c.id !== targetId);
    const nextWires = state.wires.filter(
      (w) => w.from.componentId !== targetId && w.to.componentId !== targetId,
    );
    const derived = computeDerived(
      nextComponents,
      nextWires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      components: nextComponents,
      wires: nextWires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      pendingWireStart: null,
      past: nextPast,
      future: [],
      toastMessage: { text: 'Component deleted', tone: 'info' },
      ...derived,
    });
  },

  updateComponentProperty: (id, key, value) => {
    const state = get();
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    const nextComponents = state.components.map((c) =>
      c.id === id ? { ...c, properties: { ...c.properties, [key]: value } } : c,
    );
    const derived = computeDerived(
      nextComponents,
      state.wires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      components: nextComponents,
      past: nextPast,
      future: [],
      ...derived,
    });
  },

  handlePinPress: (ref) => {
    const state = get();
    // Multimeter probe mode: tap 1st pin = Red Probe (A), 2nd pin = Black Probe (B)
    if (state.activeTool === 'measure') {
      const comp = state.components.find((c) => c.id === ref.componentId);
      const pin = comp
        ? getComponentDefinition(comp.type).pins.find((p) => p.id === ref.pinId)
        : undefined;
      if (!state.multimeterProbeA || state.multimeterProbeB) {
        set({
          multimeterOpen: true,
          multimeterProbeA: ref,
          multimeterProbeB: null,
          toastMessage: {
            text: `Red Probe (A): ${comp?.label ?? 'Part'} (${pin?.label ?? ref.pinId}) — tap 2nd pin`,
            tone: 'info',
          },
        });
      } else {
        set({
          multimeterOpen: true,
          multimeterProbeB: ref,
          toastMessage: {
            text: `Black Probe (B): ${comp?.label ?? 'Part'} (${pin?.label ?? ref.pinId})`,
            tone: 'success',
          },
        });
      }
      return;
    }

    // Always allow quick pin-to-pin wiring if user taps pins in wire mode,
    // or start wiring automatically if user taps a pin directly!
    if (!state.pendingWireStart) {
      const comp = state.components.find((c) => c.id === ref.componentId);
      const pin = comp
        ? getComponentDefinition(comp.type).pins.find((p) => p.id === ref.pinId)
        : undefined;
      set({
        activeTool: 'wire',
        pendingWireStart: ref,
        toastMessage: {
          text: `Wiring from ${comp?.label ?? 'Component'} (${pin?.label ?? ref.pinId}) — tap destination pin`,
          tone: 'info',
        },
      });
      return;
    }

    if (
      state.pendingWireStart.componentId === ref.componentId &&
      state.pendingWireStart.pinId === ref.pinId
    ) {
      set({ pendingWireStart: null, toastMessage: { text: 'Wire cancelled', tone: 'info' } });
      return;
    }

    get().addWire(state.pendingWireStart, ref);
  },

  addWire: (from, to, color) => {
    const state = get();
    const check = validateWireConnection(state.components, state.wires, from, to);
    if (!check.valid) {
      set({
        pendingWireStart: null,
        toastMessage: { text: check.reason ?? 'Invalid wire connection', tone: 'error' },
      });
      return false;
    }

    const wireColor = color ?? pickDefaultWireColor(state.components, from, to);
    const newWire: Wire = {
      id: `wire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      from,
      to,
      color: wireColor,
    };

    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    const nextWires = [...state.wires, newWire];
    const derived = computeDerived(
      state.components,
      nextWires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      wires: nextWires,
      pendingWireStart: null,
      past: nextPast,
      future: [],
      toastMessage: check.warning
        ? { text: check.warning, tone: 'warning' }
        : { text: 'Wire connected', tone: 'success' },
      ...derived,
    });
    return true;
  },

  deleteWire: (wireId) => {
    const state = get();
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(state.components, state.wires)];
    const nextWires = state.wires.filter((w) => w.id !== wireId);
    const derived = computeDerived(
      state.components,
      nextWires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      wires: nextWires,
      selectedWireId: state.selectedWireId === wireId ? null : state.selectedWireId,
      past: nextPast,
      future: [],
      toastMessage: { text: 'Wire removed', tone: 'info' },
      ...derived,
    });
  },

  toggleSimulation: () => {
    const state = get();
    get().setSimulating(!state.isSimulating);
  },

  setSimulating: (running) => {
    const state = get();
    const derived = computeDerived(
      state.components,
      state.wires,
      running,
      state.activeMissionId,
    );
    set({
      isSimulating: running,
      pendingWireStart: null,
      ...derived,
    });
  },

  runSimulationOnce: () => {
    const state = get();
    const derived = computeDerived(
      state.components,
      state.wires,
      state.isSimulating,
      state.activeMissionId,
    );
    set(derived);
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;
    const previous = state.past[state.past.length - 1]!;
    const nextPast = state.past.slice(0, -1);
    const nextFuture = [cloneSnapshot(state.components, state.wires), ...state.future].slice(0, MAX_HISTORY);
    const derived = computeDerived(
      previous.components,
      previous.wires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      components: previous.components,
      wires: previous.wires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      pendingWireStart: null,
      past: nextPast,
      future: nextFuture,
      ...derived,
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const next = state.future[0]!;
    const nextFuture = state.future.slice(1);
    const nextPast = [...state.past, cloneSnapshot(state.components, state.wires)].slice(-MAX_HISTORY);
    const derived = computeDerived(
      next.components,
      next.wires,
      state.isSimulating,
      state.activeMissionId,
    );

    set({
      components: next.components,
      wires: next.wires,
      selectedComponentId: null,
      selectedWireId: null,
      inspectorOpen: false,
      pendingWireStart: null,
      past: nextPast,
      future: nextFuture,
      ...derived,
    });
  },

  clearToast: () => set({ toastMessage: null }),
  showToast: (text, tone = 'info') => set({ toastMessage: { text, tone } }),
}));
