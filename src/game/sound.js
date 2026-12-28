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

function beep(freq, dur, type = 'sine', vol = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playHorn(vehId, enabled) {
  if (!enabled) return;
  if (vehId === 'bicycle') {
    beep(1320, 0.14, 'triangle', 0.1);
    setTimeout(() => beep(1760, 0.16, 'triangle', 0.09), 90);
  } else if (vehId === 'auto' || vehId === 'scooter') {
    beep(480, 0.12, 'sawtooth', 0.06);
    setTimeout(() => beep(480, 0.15, 'sawtooth', 0.06), 160);
  } else if (vehId === 'thar' || vehId === 'chhakdo') {
    beep(250, 0.24, 'sawtooth', 0.07);
    beep(315, 0.24, 'sawtooth', 0.05);
  } else if (vehId === 'camel') {
    beep(210, 0.18, 'triangle', 0.08);
    setTimeout(() => beep(180, 0.22, 'triangle', 0.07), 150);
  } else {
    beep(660, 0.1, 'sine', 0.07);
  }
}

export function playChime(enabled) {
  if (!enabled) return;
  beep(587.33, 0.14, 'sine', 0.08);
  setTimeout(() => beep(880, 0.22, 'sine', 0.08), 110);
}
