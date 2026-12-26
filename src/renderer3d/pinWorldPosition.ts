import { getComponentDefinition } from '../core/components/catalog';
import { PlacedComponent, Vec3 } from '../core/components/types';

/**
 * Computes exact world-space 3D coordinates of a pin on a placed component,
 * accounting for position and Y-axis rotation (in degrees).
 */
export function getPinWorldPosition(
  component: PlacedComponent,
  pinId: string,
): Vec3 | null {
  const def = getComponentDefinition(component.type);
  const pin = def.pins.find((p) => p.id === pinId);
  if (!pin) return null;

  const rad = (component.rotationY * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const lx = pin.localPosition.x;
  const ly = pin.localPosition.y;
  const lz = pin.localPosition.z;

  // Standard Three.js right-handed Y rotation:
  // x' = x * cos(theta) + z * sin(theta)
  // z' = -x * sin(theta) + z * cos(theta)
  const wx = component.position.x + lx * cos + lz * sin;
  const wy = component.position.y + ly;
  const wz = component.position.z - lx * sin + lz * cos;

  return { x: wx, y: wy, z: wz };
}
