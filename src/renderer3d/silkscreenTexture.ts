import * as THREE from 'three';

/**
 * Compact 5x7 uppercase + digit + symbol bitmap font.
 * Pure TypeScript -> generates crisp THREE.DataTexture silkscreen graphics
 * identically on iOS (expo-gl), Android (expo-gl), and Web without DOM Canvas.
 */
const FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '~': ['00000', '01001', '10110', '00000', '00000', '00000', '00000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '/': ['00001', '00010', '00100', '00100', '01000', '10000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

class PixelSurface {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  setPixel(x: number, y: number, r: number, g: number, b: number, a = 255): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const idx = (iy * this.width + ix) * 4;
    this.data[idx] = r;
    this.data[idx + 1] = g;
    this.data[idx + 2] = b;
    this.data[idx + 3] = a;
  }

  fillRect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: [number, number, number, number],
  ): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.width, Math.ceil(x + w));
    const y1 = Math.min(this.height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.setPixel(px, py, color[0], color[1], color[2], color[3]);
      }
    }
  }

  drawRectOutline(
    x: number,
    y: number,
    w: number,
    h: number,
    thickness: number,
    color: [number, number, number, number],
  ): void {
    this.fillRect(x, y, w, thickness, color);
    this.fillRect(x, y + h - thickness, w, thickness, color);
    this.fillRect(x, y, thickness, h, color);
    this.fillRect(x + w - thickness, y, thickness, h, color);
  }

  drawText(
    text: string,
    centerX: number,
    centerY: number,
    scale: number,
    color: [number, number, number, number],
  ): void {
    const upper = text.toUpperCase();
    const charW = 5 * scale;
    const spacing = 1 * scale;
    const totalW = upper.length * (charW + spacing) - spacing;
    const totalH = 7 * scale;
    const startX = Math.round(centerX - totalW / 2);
    const startY = Math.round(centerY - totalH / 2);

    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT_5X7[upper[i]!] ?? FONT_5X7[' ']!;
      const gx = startX + i * (charW + spacing);
      for (let row = 0; row < 7; row++) {
        const line = glyph[row]!;
        for (let col = 0; col < 5; col++) {
          if (line[col] === '1') {
            this.fillRect(gx + col * scale, startY + row * scale, scale, scale, color);
          }
        }
      }
    }
  }

  toDataTexture(): THREE.DataTexture {
    const tex = new THREE.DataTexture(
      this.data,
      this.width,
      this.height,
      THREE.RGBAFormat,
    );
    tex.flipY = true;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }
}

/**
 * Generates crisp white PCB silkscreen labels mapped 1:1 to the Arduino UNO R3
 * top surface (4.4 x 3.05 world units), positioned cleanly clear of all SMD parts.
 */
export function createArduinoPcbSilkscreenTexture(): THREE.DataTexture {
  const W = 512;
  const H = 356;
  const surface = new PixelSurface(W, H);

  const WHITE: [number, number, number, number] = [248, 250, 252, 255];
  const TEAL_DARK: [number, number, number, number] = [0, 92, 100, 255];
  const SOFT_WHITE: [number, number, number, number] = [226, 240, 246, 235];

  const toPx = (lx: number) => ((lx + 2.2) / 4.4) * W;
  const toPy = (lz: number) => ((lz + 1.525) / 3.05) * H;

  // --- Top Digital Header Pin Labels (all 5 active pins completely unobstructed) ---
  const topPins: Array<{ x: number; label: string }> = [
    { x: -1.55, label: 'GND' },
    { x: -0.95, label: 'D13' },
    { x: -0.35, label: 'D12' },
    { x: 0.25, label: 'D11' },
    { x: 0.85, label: 'D9' },
  ];
  for (const p of topPins) {
    const px = toPx(p.x);
    surface.fillRect(px - 1, toPy(-1.16), 3, 7, WHITE);
    surface.drawText(p.label, px, toPy(-1.02), 2, WHITE);
  }
  surface.drawText('DIGITAL PWM~', toPx(-0.15), toPy(-0.82), 1.6, SOFT_WHITE);

  // --- Bottom Power & Analog Pin Labels (unobstructed; capacitors moved upward) ---
  const bottomPins: Array<{ x: number; label: string }> = [
    { x: -1.55, label: '3.3V' },
    { x: -0.95, label: '5V' },
    { x: -0.35, label: 'GND' },
    { x: 0.85, label: 'A0' },
  ];
  for (const p of bottomPins) {
    const px = toPx(p.x);
    surface.fillRect(px - 1, toPy(1.11), 3, 7, WHITE);
    surface.drawText(p.label, px, toPy(0.98), 2, WHITE);
  }
  surface.drawText('POWER', toPx(-0.95), toPy(0.76), 1.6, SOFT_WHITE);
  surface.drawText('ANALOG IN', toPx(0.95), toPy(0.76), 1.6, SOFT_WHITE);

  // --- Center-Right "ARDUINO" + "[UNO] R3" Silkscreen Branding ---
  surface.drawText('ARDUINO', toPx(0.76), toPy(-0.46), 2.5, WHITE);

  const badgeW = 54;
  const badgeH = 22;
  const badgeX = toPx(0.48) - badgeW / 2;
  const badgeY = toPy(-0.18) - badgeH / 2;
  surface.fillRect(badgeX, badgeY, badgeW, badgeH, WHITE);
  surface.drawText('UNO', toPx(0.48), toPy(-0.18), 2, TEAL_DARK);
  surface.drawText('R3', toPx(1.06), toPy(-0.18), 2, WHITE);

  // --- Status LED & Connector Labels (cleanly separated from LEDs) ---
  surface.drawText('ON', toPx(1.48), toPy(0.92), 1.7, WHITE);
  surface.drawText('L', toPx(1.22), toPy(-0.78), 1.7, WHITE);
  surface.drawText('TX', toPx(0.68), toPy(-0.66), 1.5, SOFT_WHITE);
  surface.drawText('RX', toPx(0.28), toPy(-0.66), 1.5, SOFT_WHITE);
  surface.drawText('ICSP', toPx(1.86), toPy(0.58), 1.5, SOFT_WHITE);

  // Clean outer silkscreen border
  surface.drawRectOutline(14, 10, W - 28, H - 20, 2, [200, 235, 240, 120]);

  return surface.toDataTexture();
}

/**
 * Generates laser-etched "ATMEGA328P-PU" marking texture for the DIP-28 chip top.
 */
export function createAtmegaChipTexture(): THREE.DataTexture {
  const W = 256;
  const H = 64;
  const surface = new PixelSurface(W, H);
  surface.drawText('ATMEGA328P-PU', W / 2 + 6, H / 2, 2.2, [206, 216, 228, 240]);
  return surface.toDataTexture();
}

/**
 * Generates crisp white silkscreen pin & RF-shield markings for ESP32 DevKit v1.
 */
export function createEsp32SilkscreenTexture(): THREE.DataTexture {
  const W = 384;
  const H = 220;
  const surface = new PixelSurface(W, H);
  const WHITE: [number, number, number, number] = [242, 248, 252, 250];
  const SOFT: [number, number, number, number] = [195, 214, 230, 220];

  const toPx = (lx: number) => ((lx + 1.95) / 3.9) * W;
  const toPy = (lz: number) => ((lz + 1.1) / 2.2) * H;

  surface.drawText('GND', toPx(-1.25), toPy(-0.62), 1.6, WHITE);
  surface.drawText('IO2', toPx(-0.65), toPy(-0.62), 1.6, WHITE);
  surface.drawText('IO4', toPx(-0.05), toPy(-0.62), 1.6, WHITE);
  surface.drawText('IO18', toPx(0.55), toPy(-0.62), 1.6, WHITE);

  surface.drawText('3.3V', toPx(-1.25), toPy(0.62), 1.6, WHITE);
  surface.drawText('GND', toPx(-0.65), toPy(0.62), 1.6, WHITE);
  surface.drawText('IO32', toPx(0.55), toPy(0.62), 1.6, WHITE);
  surface.drawText('ESP32', toPx(-0.85), toPy(0.0), 2.0, SOFT);

  return surface.toDataTexture();
}

/**
 * Generates live 16x2 character LCD screen texture (green or blue backlight).
 */
export function createLcdScreenTexture(
  line1: string,
  line2: string,
  powered: boolean,
  backlight: 'green' | 'blue',
): THREE.DataTexture {
  const W = 384;
  const H = 128;
  const surface = new PixelSurface(W, H);

  const bg: [number, number, number, number] = !powered
    ? backlight === 'blue'
      ? [18, 32, 58, 255]
      : [42, 62, 34, 255]
    : backlight === 'blue'
      ? [22, 92, 214, 255]
      : [132, 218, 72, 255];

  const fg: [number, number, number, number] =
    backlight === 'blue' ? [236, 248, 255, 255] : [18, 42, 14, 255];

  surface.fillRect(0, 0, W, H, bg);

  if (powered) {
    // Subtle 16x2 character cell grid backdrop
    const cellBg: [number, number, number, number] =
      backlight === 'blue' ? [16, 76, 190, 255] : [116, 200, 60, 255];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 16; col++) {
        surface.fillRect(16 + col * 22, 20 + row * 48, 18, 36, cellBg);
      }
    }
    surface.drawText(line1.slice(0, 16), W / 2, 38, 3.2, fg);
    surface.drawText(line2.slice(0, 16), W / 2, 86, 2.8, fg);
  }

  return surface.toDataTexture();
}

/**
 * Generates a crisp pill-style 3D label texture (pure TypeScript DataTexture)
 * that renders identically on iOS, Android (expo-gl), and Web.
 */
export function createBadgeLabelTexture(
  text: string,
  options?: {
    bg?: [number, number, number, number];
    border?: [number, number, number, number];
    fg?: [number, number, number, number];
    scale?: number;
    padX?: number;
    padY?: number;
  },
): { texture: THREE.DataTexture; aspect: number } {
  const upper = text.toUpperCase().trim() || '?';
  const scale = options?.scale ?? 3;
  const padX = options?.padX ?? 12;
  const padY = options?.padY ?? 8;
  const bg: [number, number, number, number] = options?.bg ?? [8, 15, 29, 232];
  const border: [number, number, number, number] = options?.border ?? [56, 189, 248, 220];
  const fg: [number, number, number, number] = options?.fg ?? [248, 250, 252, 255];

  const charW = 5 * scale;
  const spacing = 1 * scale;
  const textW = Math.max(charW, upper.length * (charW + spacing) - spacing);
  const textH = 7 * scale;

  const W = Math.max(32, Math.ceil(textW + padX * 2));
  const H = Math.max(20, Math.ceil(textH + padY * 2));

  const surface = new PixelSurface(W, H);
  surface.fillRect(0, 0, W, H, bg);
  surface.drawRectOutline(0, 0, W, H, 2, border);
  surface.drawText(upper, W / 2, H / 2, scale, fg);

  return {
    texture: surface.toDataTexture(),
    aspect: W / H,
  };
}

