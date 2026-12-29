const SFX_MUTE_KEY = 'redtail_sfx_muted_v1';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (isSfxMuted()) return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return null;
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => undefined);
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Ignore audio hardware/headless browser errors
  }
}

export function isSfxMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SFX_MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SFX_MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function playClueFound(streak = 1): void {
  const boost = Math.min(Math.max(0, streak - 1), 6) * 45;
  playTone(587.33 + boost, 0.12, 'triangle', 0.08, 0);
  playTone(880 + boost, 0.18, 'triangle', 0.09, 0.07);
}

export function playWrongGuess(): void {
  playTone(190, 0.14, 'sawtooth', 0.05, 0);
  playTone(155, 0.18, 'sawtooth', 0.04, 0.08);
}

export function playMechanicSolved(): void {
  playTone(523.25, 0.11, 'sine', 0.08, 0);
  playTone(659.25, 0.11, 'sine', 0.08, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.09, 0.16);
}

export function playCaseClosed(passed: boolean): void {
  if (passed) {
    playTone(523.25, 0.12, 'triangle', 0.09, 0);
    playTone(659.25, 0.12, 'triangle', 0.09, 0.09);
    playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
    playTone(1046.5, 0.34, 'triangle', 0.1, 0.27);
  } else {
    playTone(392.0, 0.18, 'sine', 0.07, 0);
    playTone(349.23, 0.25, 'sine', 0.06, 0.14);
  }
}

export function playUiClick(): void {
  playTone(660, 0.05, 'triangle', 0.04, 0);
}

export function playStageAdvance(): void {
  playTone(440, 0.09, 'triangle', 0.06, 0);
  playTone(659.25, 0.14, 'triangle', 0.07, 0.07);
}

export function playStampSlam(): void {
  playTone(130, 0.14, 'sine', 0.11, 0);
  playTone(65, 0.16, 'triangle', 0.09, 0.03);
  playTone(920, 0.05, 'square', 0.03, 0.01);
}

export function playComboFanfare(streak = 3): void {
  const boost = Math.min(Math.max(0, streak - 2), 5) * 35;
  playTone(587.33 + boost, 0.09, 'triangle', 0.07, 0);
  playTone(739.99 + boost, 0.09, 'triangle', 0.07, 0.07);
  playTone(987.77 + boost, 0.18, 'triangle', 0.08, 0.14);
}
