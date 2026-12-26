# Inventor Lab — Technical Architecture

## 1. Existing Repository Audit

Before making any changes, the mounted workspace repository (`/home/antigravity/Ozodbekk1/rabbitmq-nestjs-starter`) was inspected:

- **Repository**: `rabbitmq-nestjs-starter` (Turborepo + Yarn 1.22.22 monorepo).
- **Contents**: `apps/api-gateway`, `apps/orders-service`, `apps/notifications-service`, `packages/shared` (`@repo/shared`), and `cli/` (`create-nestjs-rmq` scaffolding CLI).
- **Architectural decision**: That repository is an independent RabbitMQ + NestJS microservices starter template. Rather than polluting it or introducing Yarn 1 workspace hoisting conflicts with Expo/Metro, **Inventor Lab** was scaffolded cleanly as a standalone React Native + Expo + TypeScript application at `/home/antigravity/inventor-lab`, keeping `rabbitmq-nestjs-starter` untouched and clean. Per the project rules, no backend microservices were added for this vertical slice; local persistence handles saved projects and progression until accounts, cloud sync, or community sharing are required.

---

## 2. Mobile 3D Stack Evaluation (2026 Package Compatibility)

Live npm registry peer dependencies were audited before committing to a rendering stack:

| Stack Option | Verified Package Versions | Pros | Limitations / Risks | Verdict |
| --- | --- | --- | --- | --- |
| **Three.js + `@react-three/fiber` + `expo-gl`** | `expo@58.1.5`, `expo-gl@58.0.4`, `react@19.3.0`, `react-native@0.88.2`, `@react-three/fiber@9.8.2` (`expo-gl >=11.0`, `react >=19 <19.4`, `react-native >=0.78`), `three@0.180+` | Unified TypeScript codebase across iOS, Android, and Web; procedural 3D primitives & curved jumper wires without Blender; direct Zustand integration with zero serialization bridge; fast Web + Expo Go/Dev Client iteration. | `expo-gl` executes WebGL on the JS thread (OpenGL ES translation over Metal on iOS); DOM-bound `@react-three/drei` helpers like `OrbitControls` and `<Html>` are unreliable on native and must be avoided in favor of custom camera/gesture rigs. | **Selected for Vertical Slice & MVP** (with decoupled `renderer3d/` adapter). |
| **`react-native-filament` (Google Filament C++ + Bullet3)** | `react-native-filament@1.11.0` | Native Metal/Vulkan PBR rendering on background C++ thread + built-in Bullet3 rigid-body physics. | No Web target; requires native prebuild/NDK/CMake + `react-native-worklets-core`; better suited to pre-authored `.glb` assets than dynamic procedural geometry. | **Recommended Future Renderer Upgrade** if heavy robotics physics exceeds JS-thread WebGL budgets. |
| **Unity as a Library (`react-native-unity`)** | External native engine | Best-in-class visuals, PhysX physics, massive asset ecosystem. | Splits codebase into C# + TypeScript, adds 30–60 MB binary overhead, complicates Expo/EAS builds, introduces async JSON bridge latency. | Deferred unless high-DOF rigid-body robotics + complex shaders outgrow RN-native renderers. |
| **`react-native-wgpu` (WebGPU)** | `react-native-wgpu@0.5.17` | Native Metal/Vulkan/Dawn backend for future Three.js `WebGPURenderer`. | Pre-1.0 ecosystem; Expo compatibility still maturing. | Monitor for Phase 4+. |

### Key Portability Safeguard
Every core module (`src/core/` and `src/store/`) has **zero imports** from React Native, Expo, or Three.js. If the 3D viewport is later migrated to `react-native-filament`, `react-native-wgpu`, or Unity, only `src/renderer3d/` needs a new adapter.

---

## 3. Modular Layer Architecture

```text
app/                          Expo Router navigation (Hub, 3D Lab, Missions, Gallery)
  └── src/ui/                 Mobile-first dark-lab HUD (TopBar, ToolRail, Inventory, Properties, MissionHud, Diagnostics)
  └── src/renderer3d/         Decoupled Three.js / R3F viewport (platform-split LabCanvas.native.tsx & .web.tsx)
        ├── CameraRig.tsx     Custom damped spherical orbit/pan/zoom (no DOM OrbitControls)
        ├── WorkbenchScene.tsx Bench, snapping grid, raycast dragging, lighting
        ├── WireMesh.tsx      CatmullRomCurve3 + TubeGeometry arched jumper wires with GPU disposal
        └── meshes/           Procedural PBR primitives (Arduino UNO, Breadboard, Battery, Resistor, LED, Switches)
  └── src/store/              Zustand state management (useLabStore with 40-step Undo/Redo, useProgressStore)
  └── src/core/               100% pure TypeScript domain engine (Node-testable, renderer-agnostic)
        ├── components/       Metadata, pins, internal breadboard buses, EIA resistor color bands, LED Vf specs
        ├── circuit/          Union-Find netlist builder, wire validator, short-circuit detector
        ├── simulation/       ISimulationSolver interface + DcMnaSolver (Modified Nodal Analysis + PWL diode)
        │   └── mcu/          Arduino UNO (5V) & ESP32 (3.3V) target specs + sandboxed AST runtime boundary
        ├── missions/         Learn & Challenge missions with physics-backed objective validators
        └── persistence/      Versioned AsyncStorage / localStorage repository
```

---

## 4. Simulation Engine Honesty & SPICE Extension Point

### What Is Simulated Deterministically Today (`DcMnaSolver`, `dc-piecewise-linear`)
- **Circuit Topology**: Disjoint-set union builds canonical electrical nets combining user wires with internal conductive buses (breadboard `+`/`-` horizontal rails, vertical `A/B` and `C/D` strips isolated across the center trench, and Arduino shared `GND` pins).
- **Modified Nodal Analysis (MNA)**: Solves KCL/KVL linear systems via Gaussian elimination with partial pivoting (`G · V = I`) plus tiny `GMIN = 1e-9 S` grounding stabilization so disconnected subcircuits never produce `NaN`.
- **Voltage Sources**: 9V Battery (`0.5 Ω` internal resistance) and Arduino UNO 5V (`0.2 Ω`) / 3.3V (`0.3 Ω`) / Digital GPIO (`25 Ω`) modeled as Norton equivalents, enabling real voltage sag and short-circuit detection (`> 2 A`).
- **LED Diode Model**: Iterative piecewise-linear diode solver (`Vf` by color: Red 2.0V, Yellow 2.1V, Green 2.2V, Blue 3.1V, White 3.2V + `15 Ω` dynamic resistance when forward-biased; `10 MΩ` reverse leakage). Computes real current in mA, drives visual LED brightness & dynamic `pointLight` intensity, warns on overcurrent (`> 28 mA`), burns out (`> 38 mA`), and flags reverse polarity.
- **Resistors & Switches**: Linear `V = I·R` with `0.25 W` thermal power warning; switches toggle cleanly between `0.05 Ω` (closed) and `100 MΩ` (open).

### Current Approximations & Limitations (Explicitly Disclosed in UI)
1. **Steady-State DC Only**: No time-domain transient AC/RC/RL solver yet (capacitors/inductors are deferred until transient integration or SPICE is plugged in).
2. **Piecewise-Linear LED**: Approximates the exponential Shockley diode curve with `Vf + Rd`.
3. **Microcontrollers**: Arduino UNO models regulated power rails and controllable digital output states (`D13`, `D12`), NOT cycle-accurate ATmega328P instruction emulation. User code will execute strictly client-side in a bounded sandboxed AST interpreter — never unsandboxed on a server.

### SPICE Solver Extension Point
`SimulationEngine` depends strictly on `ISimulationSolver` (`src/core/simulation/types.ts`). A future WASM-compiled SPICE engine (e.g., `ngspice-wasm`) can implement `ISimulationSolver.solve()` to enable full nonlinear analog, capacitor/inductor transient, transistor, and op-amp simulation without modifying UI or 3D code.
