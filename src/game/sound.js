// Real-time Web Audio Engine Synthesizer (Activa, Motorbike, Auto, Thar, Chhakdo) + Gujarati NPC Voice!

let audioCtx = null;
let engineNodes = null;
let engineRunning = false;
let lastSpeakTime = 0;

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

const ENGINE_PROFILES = {
  scooter:    { baseHz: 56, maxHz: 165, type: 'sawtooth', subHz: 28, filterHz: 320, vol: 0.055 }, // Smooth Activa CVT hum
  motorcycle: { baseHz: 46, maxHz: 150, type: 'sawtooth', subHz: 23, filterHz: 440, vol: 0.068 }, // Thumpy bike exhaust
  auto:       { baseHz: 62, maxHz: 175, type: 'square',   subHz: 31, filterHz: 360, vol: 0.045 }, // Classic Auto phat-phat
  chhakdo:    { baseHz: 42, maxHz: 118, type: 'square',   subHz: 21, filterHz: 290, vol: 0.055 }, // Diesel Chhakdo
  thar:       { baseHz: 38, maxHz: 112, type: 'sawtooth', subHz: 19, filterHz: 260, vol: 0.065 }, // Deep 4x4 Thar rumble
};

export function startEngine(vehId, soundEnabled) {
  stopEngine();
  if (!soundEnabled || !ENGINE_PROFILES[vehId]) return;
  const ctx = getCtx();
  if (!ctx) return;

  const p = ENGINE_PROFILES[vehId];
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = p.type;
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(p.baseHz, ctx.currentTime);
  osc2.frequency.setValueAtTime(p.subHz, ctx.currentTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(p.filterHz, ctx.currentTime);
  filter.Q.setValueAtTime(3.2, ctx.currentTime);

  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(p.vol * 0.65, ctx.currentTime + 0.18);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start();
  osc2.start();
  engineNodes = { osc1, osc2, filter, gain, profile: p, vehId };
  engineRunning = true;
}

export function updateEngineAudio(speedRatio, vehId, soundEnabled) {
  if (!soundEnabled) {
    if (engineRunning) stopEngine();
    return;
  }
  if (!ENGINE_PROFILES[vehId]) {
    if (engineRunning) stopEngine();
    return;
  }
  if (!engineRunning || engineNodes?.vehId !== vehId) {
    startEngine(vehId, soundEnabled);
  }
  if (!engineNodes || !audioCtx) return;

  const { osc1, osc2, filter, gain, profile } = engineNodes;
  const r = Math.min(1.2, Math.max(0, speedRatio));
  const now = audioCtx.currentTime;

  // Realistic flutter + pitch climb as you accelerate
  const flutter = Math.sin(now * 28) * (1.8 + r * 3.5);
  const targetHz = profile.baseHz + (profile.maxHz - profile.baseHz) * r + flutter;
  osc1.frequency.setTargetAtTime(targetHz, now, 0.08);
  osc2.frequency.setTargetAtTime(targetHz * 0.5, now, 0.08);
  filter.frequency.setTargetAtTime(profile.filterHz + r * 520, now, 0.08);
  gain.gain.setTargetAtTime(profile.vol * (0.55 + r * 0.75), now, 0.08);
}

export function stopEngine() {
  if (!engineNodes) return;
  try {
    engineNodes.osc1.stop();
    engineNodes.osc2.stop();
    engineNodes.gain.disconnect();
  } catch {}
  engineNodes = null;
  engineRunning = false;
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
    beep(1380, 0.14, 'triangle', 0.11);
    setTimeout(() => beep(1820, 0.16, 'triangle', 0.09), 90);
  } else if (vehId === 'scooter' || vehId === 'auto') {
    // Classic Indian Activa / Auto "Peep-Peep!"
    beep(510, 0.11, 'sawtooth', 0.07);
    setTimeout(() => beep(510, 0.14, 'sawtooth', 0.07), 150);
  } else if (vehId === 'motorcycle') {
    beep(430, 0.18, 'sawtooth', 0.08);
  } else if (vehId === 'thar' || vehId === 'chhakdo') {
    beep(245, 0.25, 'sawtooth', 0.075);
    beep(310, 0.25, 'sawtooth', 0.06);
  } else if (vehId === 'camel') {
    beep(220, 0.18, 'triangle', 0.08);
    setTimeout(() => beep(185, 0.22, 'triangle', 0.07), 150);
  } else {
    beep(660, 0.1, 'sine', 0.07);
  }
}

export function playChime(enabled) {
  if (!enabled) return;
  beep(587.33, 0.14, 'sine', 0.08);
  setTimeout(() => beep(880, 0.22, 'sine', 0.08), 110);
}

export function playBumpThud(enabled) {
  if (!enabled) return;
  beep(110, 0.16, 'triangle', 0.12);
}

export function speakGujarati(phrase, enabled) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const now = performance.now();
  if (now - lastSpeakTime < 2200) return;
  lastSpeakTime = now;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(phrase);
    const voices = window.speechSynthesis.getVoices();
    const indianVoice = voices.find((v) => /gu-IN|hi-IN|en-IN/i.test(v.lang));
    if (indianVoice) utter.voice = indianVoice;
    utter.lang = indianVoice?.lang || 'hi-IN';
    utter.rate = 1.05;
    utter.pitch = 1.05;
    utter.volume = 0.95;
    window.speechSynthesis.speak(utter);
  } catch {}
}
