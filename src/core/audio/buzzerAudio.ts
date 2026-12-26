/**
 * Lightweight cross-platform piezo buzzer audio engine.
 * - On Web: uses the built-in Web Audio API (no external audio files or packages).
 * - On Native (iOS / Android): safely no-ops if Web Audio API is unavailable.
 */

interface AudioHandle {
  ctx: AudioContext;
  osc: OscillatorNode;
  gain: GainNode;
}

const activeHandles = new Map<string, AudioHandle>();

function getAudioContextConstructor(): (new () => AudioContext) | null {
  if (typeof globalThis === 'undefined') return null;
  const g = globalThis as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return g.AudioContext ?? g.webkitAudioContext ?? null;
}

export function startBuzzerTone(id: string, frequencyHz = 2400): void {
  const existing = activeHandles.get(id);
  if (existing) {
    try {
      existing.osc.frequency.setValueAtTime(
        Math.max(200, Math.min(5000, frequencyHz)),
        existing.ctx.currentTime,
      );
    } catch {
      // Ignore audio state transition errors
    }
    return;
  }

  const Ctor = getAudioContextConstructor();
  if (!Ctor) return;

  try {
    const ctx = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(
      Math.max(200, Math.min(5000, frequencyHz)),
      ctx.currentTime,
    );

    // Gentle volume so piezo beep sounds authentic without clipping speakers
    gain.gain.setValueAtTime(0.035, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    activeHandles.set(id, { ctx, osc, gain });
  } catch {
    // Browser autoplay policy may block until user gesture; fail gracefully
  }
}

export function stopBuzzerTone(id: string): void {
  const handle = activeHandles.get(id);
  if (!handle) return;
  activeHandles.delete(id);
  try {
    handle.osc.stop();
    handle.osc.disconnect();
    handle.gain.disconnect();
    void handle.ctx.close();
  } catch {
    // Ignore cleanup errors
  }
}
