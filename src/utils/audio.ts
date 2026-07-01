// Web Audio API Sound Synthesizer for high-fidelity interactive feedback
// Since browser autoplay policies require user interaction, the audio context is initialized lazily.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Resume context if it was suspended (autoplay prevention)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a correct tap sound with pitch scaling based on progress
 * @param index Current index (e.g., 0 to N-1)
 * @param total Total numbers to tap
 */
export function playTapCorrect(index: number, total: number) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  // Scaled pitch: starting from ~330Hz (E4) up to ~880Hz (A5)
  const minFreq = 330;
  const maxFreq = 880;
  const ratio = total > 1 ? index / (total - 1) : 0.5;
  const freq = minFreq + (maxFreq - minFreq) * ratio;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  // Exponential decay
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.16);
}

/**
 * Play a low buzzer sound for an incorrect tap
 */
export function playTapIncorrect() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(110, ctx.currentTime); // Low A2 frequency

  // Fast decline
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.25);

  // Extra low modulator to make it buzz
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(105, ctx.currentTime);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  gain2.gain.setValueAtTime(0.2, ctx.currentTime);
  gain2.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.25);

  osc.start(ctx.currentTime);
  osc2.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.25);
  osc2.stop(ctx.currentTime + 0.25);
}

/**
 * Play a countdown beep (short high tone)
 */
export function playCountdown() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5

  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.11);
}

/**
 * Play a game start beep (longer higher tone)
 */
export function playStart() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(1046.5, ctx.currentTime); // C6

  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.31);
}

/**
 * Play a game clear victory fanfare
 */
export function playSuccess() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // Ascending arpeggio: C5 -> E5 -> G5 -> C6
  const notes = [523.25, 659.25, 783.99, 1046.50];
  const durations = [0.1, 0.1, 0.1, 0.4];
  const startOffsets = [0, 0.1, 0.2, 0.3];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + startOffsets[idx]);

    gain.gain.setValueAtTime(0.12, now + startOffsets[idx]);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffsets[idx] + durations[idx]);

    osc.start(now + startOffsets[idx]);
    osc.stop(now + startOffsets[idx] + durations[idx] + 0.05);
  });
}
