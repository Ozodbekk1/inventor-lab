import * as THREE from 'three';

/**
 * Reusable pure-Three.js geometry helpers for realistic beveled CAD-style
 * electronic housings, PCBs, and frames. Runs identically on Web, iOS, and Android.
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r);
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Creates a rounded-corner horizontal PCB slab sitting centered on X/Z,
 * with total height = depth + 2 * bevelThickness.
 */
export function createRoundedPcbGeometry(
  width: number,
  depth: number,
  thickness = 0.12,
  cornerRadius = 0.14,
  bevelSize = 0.018,
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(
    Math.max(0.1, width - bevelSize * 2),
    Math.max(0.1, depth - bevelSize * 2),
    Math.max(0.02, cornerRadius - bevelSize),
  );
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Creates a rounded-corner square fan frame with a true circular central bore.
 */
export function createFanFrameGeometry(
  outerSize: number,
  boreRadius: number,
  thickness: number,
  cornerRadius = 0.22,
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(outerSize, outerSize, cornerRadius);
  const hole = new THREE.Path();
  hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  // Corner mounting screw holes
  const m = outerSize / 2 - 0.18;
  const screwOffsets: Array<[number, number]> = [
    [-m, -m],
    [m, -m],
    [-m, m],
    [m, m],
  ];
  for (const [sx, sy] of screwOffsets) {
    const sh = new THREE.Path();
    sh.absarc(sx, sy, 0.09, 0, Math.PI * 2, true);
    shape.holes.push(sh);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Creates a realistic ribbed tire ring geometry with outer chamfer.
 */
export function createTireGeometry(
  outerRadius: number,
  innerRadius: number,
  width: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.rotateY(Math.PI / 2);
  geo.center();
  return geo;
}
