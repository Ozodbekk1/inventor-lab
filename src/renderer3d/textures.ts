import * as THREE from 'three';

type RGBA = [number, number, number, number];

function createDataTex(
  data: Uint8Array,
  width: number,
  height: number,
  wrap: THREE.Wrapping = THREE.ClampToEdgeWrapping,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.flipY = true;
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function setPx(data: Uint8Array, w: number, h: number, x: number, y: number, c: RGBA) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
  const i = (iy * w + ix) * 4;
  data[i] = c[0];
  data[i + 1] = c[1];
  data[i + 2] = c[2];
  data[i + 3] = c[3];
}

function fillRect(
  data: Uint8Array,
  w: number,
  h: number,
  x: number,
  y: number,
  rw: number,
  rh: number,
  c: RGBA,
) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(w, Math.ceil(x + rw));
  const y1 = Math.min(h, Math.ceil(y + rh));
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = (py * w + px) * 4;
      data[i] = c[0];
      data[i + 1] = c[1];
      data[i + 2] = c[2];
      data[i + 3] = c[3];
    }
  }
}

/**
 * Generates an authentic deep-blue silicone ESD soldering mat texture
 * with subtle anti-static micro-grain, precision cutting-mat grid lines,
 * ruler tick marks along the bottom edge, and center crosshair.
 */
export function createEsdMatTexture(): THREE.DataTexture {
  const W = 512;
  const H = 384;
  const data = new Uint8Array(W * H * 4);

  // Deterministic pseudo-random silicone micro-grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const grain = Math.floor((rand() - 0.5) * 8);
      const i = (y * W + x) * 4;
      data[i] = Math.max(0, Math.min(255, 16 + grain));
      data[i + 1] = Math.max(0, Math.min(255, 31 + grain));
      data[i + 2] = Math.max(0, Math.min(255, 52 + grain));
      data[i + 3] = 255;
    }
  }

  // Subtle cutting-mat sub-grid
  const minor: RGBA = [26, 48, 76, 255];
  const major: RGBA = [36, 68, 108, 255];
  const step = 16;
  for (let x = step; x < W; x += step) {
    const isMaj = x % (step * 4) === 0;
    fillRect(data, W, H, x, 16, 1, H - 32, isMaj ? major : minor);
  }
  for (let y = step; y < H; y += step) {
    const isMaj = y % (step * 4) === 0;
    fillRect(data, W, H, 16, y, W - 32, 1, isMaj ? major : minor);
  }

  // Center alignment crosshairs
  const accent: RGBA = [14, 165, 233, 210];
  fillRect(data, W, H, W / 2 - 14, H / 2, 28, 1, accent);
  fillRect(data, W, H, W / 2, H / 2 - 14, 1, 28, accent);

  // Crisp cyan metric ruler ticks along bottom edge
  const rulerY = H - 24;
  fillRect(data, W, H, 24, rulerY, W - 48, 2, [56, 189, 248, 255]);
  for (let x = 24; x <= W - 24; x += 8) {
    const idx = (x - 24) / 8;
    const tickH = idx % 8 === 0 ? 12 : idx % 4 === 0 ? 8 : 5;
    fillRect(data, W, H, x, rulerY - tickH, idx % 8 === 0 ? 2 : 1, tickH, [125, 211, 252, 255]);
  }

  // Outer perimeter silkscreen border
  fillRect(data, W, H, 12, 12, W - 24, 2, major);
  fillRect(data, W, H, 12, H - 14, W - 24, 2, major);
  fillRect(data, W, H, 12, 12, 2, H - 24, major);
  fillRect(data, W, H, W - 14, 12, 2, H - 24, major);

  return createDataTex(data, W, H);
}

/**
 * Generates an authentic monocrystalline solar panel texture with chamfered
 * deep-indigo silicon cells, silver collector fingers, and vertical busbars.
 */
export function createSolarCellTexture(): THREE.DataTexture {
  const W = 512;
  const H = 356;
  const data = new Uint8Array(W * H * 4);

  // White backsheet visible between cells
  fillRect(data, W, H, 0, 0, W, H, [226, 234, 244, 255]);

  const cols = 6;
  const rows = 4;
  const gap = 4;
  const cw = (W - gap * (cols + 1)) / cols;
  const ch = (H - gap * (rows + 1)) / rows;
  const cellDark: RGBA = [12, 34, 84, 255];
  const cellMid: RGBA = [18, 48, 112, 255];
  const finger: RGBA = [148, 174, 206, 170];
  const busbar: RGBA = [226, 232, 240, 255];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = Math.round(gap + c * (cw + gap));
      const cy = Math.round(gap + r * (ch + gap));
      fillRect(data, W, H, cx, cy, cw, ch, cellDark);

      // Slight chamfered corners on monocrystalline cells
      const corner = 7;
      for (let d = 0; d < corner; d++) {
        const len = corner - d;
        fillRect(data, W, H, cx, cy + d, len, 1, [226, 234, 244, 255]);
        fillRect(data, W, H, cx + cw - len, cy + d, len, 1, [226, 234, 244, 255]);
        fillRect(data, W, H, cx, cy + ch - 1 - d, len, 1, [226, 234, 244, 255]);
        fillRect(data, W, H, cx + cw - len, cy + ch - 1 - d, len, 1, [226, 234, 244, 255]);
      }

      // Subtle crystalline sheen band
      fillRect(data, W, H, cx + 6, cy + 8, cw - 12, Math.floor(ch * 0.25), cellMid);

      // Fine silver horizontal collector fingers
      for (let fy = cy + 6; fy < cy + ch - 4; fy += 6) {
        fillRect(data, W, H, cx + 2, fy, cw - 4, 1, finger);
      }

      // Dual vertical silver busbars
      fillRect(data, W, H, cx + cw * 0.3, cy, 2, ch, busbar);
      fillRect(data, W, H, cx + cw * 0.7, cy, 2, ch, busbar);
    }
  }

  return createDataTex(data, W, H);
}

/**
 * Generates a fine perforated metallic mesh pattern for HC-SR04 ultrasonic
 * transducer faces.
 */
export function createUltrasonicMeshTexture(): THREE.DataTexture {
  const S = 128;
  const data = new Uint8Array(S * S * 4);

  fillRect(data, S, S, 0, 0, S, S, [148, 163, 184, 255]);
  for (let y = 0; y < S; y += 6) {
    for (let x = 0; x < S; x += 6) {
      const offset = (y / 6) % 2 === 0 ? 0 : 3;
      const hx = x + offset;
      fillRect(data, S, S, hx, y, 4, 4, [24, 32, 48, 255]);
      setPx(data, S, S, hx + 1, y + 1, [12, 18, 28, 255]);
      setPx(data, S, S, hx + 2, y + 1, [12, 18, 28, 255]);
      setPx(data, S, S, hx + 1, y + 2, [12, 18, 28, 255]);
      setPx(data, S, S, hx + 2, y + 2, [12, 18, 28, 255]);
    }
  }
  return createDataTex(data, S, S);
}

/**
 * Generates the iconic crimson CdS serpentine zig-zag track for a 5mm LDR photoresistor.
 */
export function createLdrFaceTexture(): THREE.DataTexture {
  const S = 128;
  const data = new Uint8Array(S * S * 4);
  const bg: RGBA = [234, 179, 8, 255]; // Amber ceramic base
  const track: RGBA = [185, 28, 28, 255]; // Crimson CdS semiconductor
  const lead: RGBA = [226, 232, 240, 255];

  fillRect(data, S, S, 0, 0, S, S, bg);

  // Inner circle boundary
  const c = S / 2;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > 54) {
        setPx(data, S, S, x, y, [217, 119, 6, 255]);
      }
      if (d > 60) {
        setPx(data, S, S, x, y, [180, 130, 50, 0]);
      }
    }
  }

  // Serpentine zig-zag CdS tracks
  const bands = 6;
  const startY = 24;
  const stepY = 14;
  for (let b = 0; b < bands; b++) {
    const y = startY + b * stepY;
    fillRect(data, S, S, 24, y, S - 48, 7, track);
    if (b < bands - 1) {
      const turnX = b % 2 === 0 ? S - 31 : 24;
      fillRect(data, S, S, turnX, y, 7, stepY + 7, track);
    }
  }

  // Left & right silver electrode terminals
  fillRect(data, S, S, 10, c - 8, 14, 16, lead);
  fillRect(data, S, S, S - 24, c - 8, 14, 16, lead);

  return createDataTex(data, S, S);
}

/**
 * Generates crisp white top-label markings for the iconic sky-blue SRD-05VDC-SL-C relay.
 */
export function createRelaySilkscreenTexture(): THREE.DataTexture {
  const W = 256;
  const H = 224;
  const data = new Uint8Array(W * H * 4);
  const white: RGBA = [248, 250, 252, 235];
  const soft: RGBA = [224, 242, 254, 190];

  // Outer fine border
  fillRect(data, W, H, 12, 12, W - 24, 3, soft);
  fillRect(data, W, H, 12, H - 15, W - 24, 3, soft);
  fillRect(data, W, H, 12, 12, 3, H - 24, soft);
  fillRect(data, W, H, W - 15, 12, 3, H - 24, soft);

  // Stylized brand bar + spec bars (legible at workbench scale)
  fillRect(data, W, H, 34, 38, 110, 12, white);
  fillRect(data, W, H, 34, 62, 188, 10, white);
  fillRect(data, W, H, 34, 84, 152, 7, soft);
  fillRect(data, W, H, 34, 102, 132, 7, soft);

  // Simple coil + switch schematic on lower half
  fillRect(data, W, H, 40, 150, 32, 28, soft);
  fillRect(data, W, H, 44, 154, 24, 20, [2, 132, 199, 255]);
  fillRect(data, W, H, 92, 162, 60, 4, white);
  fillRect(data, W, H, 152, 146, 54, 4, white);
  fillRect(data, W, H, 152, 178, 54, 4, white);
  fillRect(data, W, H, 132, 162, 32, 3, white);

  return createDataTex(data, W, H);
}

/**
 * Generates realistic diagonal rubber tire tread texture for DC motor & robot wheels.
 */
export function createTireTreadTexture(): THREE.DataTexture {
  const W = 256;
  const H = 64;
  const data = new Uint8Array(W * H * 4);
  const rubber: RGBA = [22, 24, 29, 255];
  const groove: RGBA = [10, 12, 15, 255];

  fillRect(data, W, H, 0, 0, W, H, rubber);
  for (let x = 0; x < W; x += 16) {
    fillRect(data, W, H, x, 0, 5, H, groove);
    fillRect(data, W, H, x + 8, H / 2 - 4, 5, 8, groove);
  }
  return createDataTex(data, W, H, THREE.RepeatWrapping);
}
