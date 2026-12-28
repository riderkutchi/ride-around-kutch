let audioCtx = null;

function getCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq = 520, duration = 0.12, type = 'sine', volume = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playHorn(vehicleId, enabled) {
  if (!enabled) return;
  if (vehicleId === 'bicycle') {
    playTone(1320, 0.14, 'triangle', 0.1);
    setTimeout(() => playTone(1760, 0.16, 'triangle', 0.09), 90);
  } else if (vehicleId === 'auto' || vehicleId === 'scooter') {
    playTone(460, 0.14, 'sawtooth', 0.07);
    setTimeout(() => playTone(460, 0.16, 'sawtooth', 0.07), 170);
  } else if (vehicleId === 'thar' || vehicleId === 'chhakdo') {
    playTone(260, 0.24, 'sawtooth', 0.08);
    playTone(328, 0.24, 'sawtooth', 0.06);
  } else if (vehicleId === 'camel') {
    playTone(220, 0.2, 'triangle', 0.08);
    setTimeout(() => playTone(190, 0.22, 'triangle', 0.07), 160);
  } else {
    playTone(640, 0.1, 'sine', 0.07);
  }
}

export function playChime(enabled) {
  if (!enabled) return;
  playTone(587.33, 0.14, 'sine', 0.08);
  setTimeout(() => playTone(880, 0.22, 'sine', 0.08), 110);
}
