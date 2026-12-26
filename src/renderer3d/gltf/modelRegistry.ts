import { ComponentType } from '../../core/components/types';

export interface GltfModelSpec {
  /** Direct HTTPS or local bundled URL to a .glb or .gltf CAD model. */
  url: string;
  /** Uniform scale factor to align with workbench world units (1 unit ≈ 1 cm). */
  scale?: number;
  /** Optional local [x, y, z] alignment offset. */
  positionOffset?: [number, number, number];
  /** Optional Euler [x, y, z] rotation in radians. */
  rotationOffset?: [number, number, number];
}

/**
 * Registry of optional external .glb / .gltf CAD models (e.g., KiCad, GrabCAD, Sketchfab).
 *
 * When a ComponentType has an entry here, ComponentMesh loads the GLB/GLTF model
 * and automatically falls back to the built-in procedural 3D mesh if offline or loading fails.
 *
 * Example:
 *   arduino_uno: {
 *     url: 'https://example.com/models/arduino_uno_r3.glb',
 *     scale: 1,
 *     positionOffset: [0, 0, 0],
 *   },
 */
export const GLTF_MODEL_REGISTRY: Partial<Record<ComponentType, GltfModelSpec>> = {};

export function getRegisteredGltfModel(type: ComponentType): GltfModelSpec | undefined {
  return GLTF_MODEL_REGISTRY[type];
}

export function registerGltfModel(type: ComponentType, spec: GltfModelSpec): void {
  GLTF_MODEL_REGISTRY[type] = spec;
}
