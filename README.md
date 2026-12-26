# Inventor Lab

An interactive, mobile-first **3D Engineering Sandbox Game** built with **React Native, Expo, TypeScript, Three.js, React Three Fiber, and Zustand**. Build electronic circuits on a 3D workbench with procedural hardware models, wire real breadboard rails and pins, simulate circuits with a deterministic Modified Nodal Analysis DC solver, and progress through guided Learn missions and Engineering Challenges.

## Features in This Vertical Slice

- **3D Engineering Workbench**: Anti-static lab bench, 0.5-unit snapping grid, custom cross-platform spherical camera (Orbit, Pan, Zoom, 3D/Top presets), component drag-and-drop, 90° rotation, deletion, and 40-step Undo/Redo.
- **Procedural 3D Component Library** (zero Blender dependency):
  - **Arduino UNO R3** (5V, 3.3V, GND, controllable D13/D12 pins, glowing ON & L LEDs)
  - **Solderless Breadboard** (real internal `+`/`-` power rails and isolated vertical strips)
  - **DC Battery Pack** (3V / 5V / 9V / 12V with realistic `0.5 Ω` internal resistance)
  - **Axial Resistor** (selectable `100 Ω` – `10 kΩ` with dynamic 4-band EIA color rings & 0.25W thermal warning)
  - **5mm LED** (Red, Green, Yellow, Blue, White with real forward voltages `Vf`, current-driven glow & dynamic lighting, reverse-bias diagnostics, and burnout above 35 mA)
  - **Tactile Push Button** & **Slide Toggle Switch** (physical animated actuators & live toggling)
- **Graph-Based Circuit Model & Deterministic DC Solver**: Union-Find netlist builder + Modified Nodal Analysis (MNA) linear solver + iterative piecewise-linear diode solver, cleanly decoupled from 3D rendering with an `ISimulationSolver` extension point for a future SPICE solver.
- **4 Core Game Modes**: Learn Mode (3 interactive missions), Invent Mode, Challenge Mode (Dual LED Power Balance), and Project Gallery (starter templates + local AsyncStorage save/duplicate/delete), plus XP, Levels, and Achievements.

## Getting Started

```bash
cd /home/antigravity/inventor-lab
npm install --legacy-peer-deps
```

### Run Typecheck & Unit Tests
```bash
npm run typecheck
npm test
```

### Run on Web, Android, or iOS
```bash
# Interactive Web Preview (Metro + React Three Fiber)
npm run web

# Android / iOS (Expo Go or Expo Development Build)
npm run android
npm run ios
```

> **Note on Real Devices**: `expo-gl` runs best in an Expo Development Build (`npx expo prebuild` / EAS Build) or Expo Go matching Expo SDK 58. See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the full 3D compatibility audit and [`docs/ROADMAP.md`](./docs/ROADMAP.md) for upcoming milestones.
