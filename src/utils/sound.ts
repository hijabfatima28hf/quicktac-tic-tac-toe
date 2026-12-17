import {Mark} from '../types';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
) {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playMoveSound(mark: Mark, enabled: boolean) {
  if (!enabled) return;
  if (mark === 'X') {
    playTone(520, 0.09, 'triangle', 0.09);
  } else {
    playTone(410, 0.09, 'sine', 0.09);
  }
}

export function playWinSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0.08, 0);
  playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.1, 0.16);
}

export function playDrawSound(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.12, 'sine', 0.07, 0);
  playTone(349.23, 0.18, 'sine', 0.07, 0.1);
}

export function playLoseSound(enabled: boolean) {
  if (!enabled) return;
  playTone(349.23, 0.14, 'triangle', 0.07, 0);
  playTone(293.66, 0.2, 'triangle', 0.07, 0.11);
}
