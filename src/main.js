import * as THREE from 'three';
import './style.css';
import {
  PLACES, PLACE_IDS, VEHICLES, VEHICLE_IDS, THINGS,
  TIME_CLOCK_LABEL, GUJARATI_DIALOGUES,
} from './game/kutchData.js';
import { TIME_SETTINGS, createSkyDome, buildKutchWorld, addOSMBuildingsToWorld } from './game/worldBuilder.js';
import { createVehicleMesh } from './game/vehicles.js';
import { spawnCrowdAndTraffic } from './game/npcs.js';
import { fetchBhujOSM } from './game/osmLoader.js';
import {
  updateEngineAudio, stopEngine, playHorn, playChime, playBumpThud, speakGujarati,
} from './game/sound.js';

// ---- State ----
const pick = {
  where: 'bhuj',
  how: 'scooter',
  lastVehicle: 'scooter',
  time: 'sunset',
  weather: 'clear',
  thing: 'look',
  quality: 'auto',
  sound: true,
};

let exploring = false;
let paused = false;
let pauseTab = 'controls';
let photoMode = false;
let camMode = 0;
let currentPlace = PLACES.bhuj;
let nearbyHotspot = null;
const collectedKites = new Set();

const player = {
  x: 0, y: 0, vy: 0, z: 38, yaw: 0, speed: 0, camYawOffset: 0, camPitch: 0.25,
};

const keys = {};
const joy = { x: 0, y: 0 };

// ---- Three.js Renderer ----
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 650);

const hemiLight = new THREE.HemisphereLight(0xffc08c, 0x6e4266, 1.05);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xffb36b, 1.6);
scene.add(sunLight);

let skyDome = null;
let worldGroup = null;
let vehicleObj = null;
let crowd = { peds: [], traffic: [] };
let anim = { blades: [], boats: [], kites: [], markers: [], collectibles: [] };

function applyQuality() {
  const map = { low: 0.85, medium: Math.min(window.devicePixelRatio, 1.35), high: Math.min(window.devicePixelRatio, 2), auto: Math.min(window.devicePixelRatio, 1.5) };
  renderer.setPixelRatio(map[pick.quality] || 1.35);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}
applyQuality();

function applyLighting() {
  const cfg = TIME_SETTINGS[pick.time] || TIME_SETTINGS.sunset;
  const fogDensity = pick.weather === 'mist' ? 0.011 : pick.weather === 'breeze' ? 0.005 : 0.0036;
  scene.fog = new THREE.FogExp2(cfg.fog, fogDensity);
  hemiLight.color.setHex(cfg.hemiSky);
  hemiLight.groundColor.setHex(cfg.hemiGround);
  hemiLight.intensity = cfg.hemiIntensity;
  sunLight.color.setHex(cfg.sunColor);
  sunLight.intensity = cfg.sunIntensity;
  sunLight.position.set(...cfg.sunPos);
  if (skyDome) scene.remove(skyDome);
  skyDome = createSkyDome(pick.time);
  scene.add(skyDome);
  if (vehicleObj) vehicleObj.beam.intensity = cfg.nightGlow;
}

function rebuildVehicle() {
  if (vehicleObj) scene.remove(vehicleObj.group);
  vehicleObj = createVehicleMesh(pick.how);
  vehicleObj.group.position.set(player.x, player.y, player.z);
  vehicleObj.group.rotation.y = player.yaw;
  vehicleObj.beam.intensity = (TIME_SETTINGS[pick.time] || TIME_SETTINGS.sunset).nightGlow;
  scene.add(vehicleObj.group);
}

function loadPlace(placeId) {
  const actualId = placeId === 'any' ? PLACE_IDS[Math.floor(Math.random() * PLACE_IDS.length)] : placeId;
  currentPlace = PLACES[actualId] || PLACES.bhuj;

  if (worldGroup) scene.remove(worldGroup);
  anim = { blades: [], boats: [], kites: [], markers: [], collectibles: [] };
  applyLighting();
  worldGroup = buildKutchWorld(scene, currentPlace.id, pick.time, anim);
  crowd = spawnCrowdAndTraffic(worldGroup, currentPlace.id);

  // Hotspot beacons
  currentPlace.hotspots.forEach((h) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 10, 28), new THREE.MeshBasicMaterial({ color: 0xffc629 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(h.x, 0.25, h.z);
    worldGroup.add(ring);

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85),
      new THREE.MeshStandardMaterial({ color: 0xffc629, emissive: 0xe58a00, emissiveIntensity: 0.7 })
    );
    gem.position.set(h.x, 2.8, h.z);
    worldGroup.add(gem);
    anim.markers.push(gem);
  });

  player.x = currentPlace.spawn.x;
  player.y = 0;
  player.vy = 0;
  player.z = currentPlace.spawn.z;
  player.yaw = currentPlace.spawn.yaw;
  player.speed = 0;
  player.camYawOffset = 0;
  nearbyHotspot = null;
  rebuildVehicle();

  if (currentPlace.id === 'bhuj') {
    const targetWorld = worldGroup;
    fetchBhujOSM(currentPlace.lat, currentPlace.lon).then((osm) => {
      if (osm && targetWorld === worldGroup) addOSMBuildingsToWorld(targetWorld, osm);
    });
  }
}

function getNearestLandmarkName() {
  let best = currentPlace.name;
  let bestD = Infinity;
  for (const h of currentPlace.hotspots) {
    const d = Math.hypot(player.x - h.x, player.z - h.z);
    if (d < bestD) { bestD = d; best = h.title; }
  }
  return best;
}

// ---- Start Screen ----
const startEl = document.getElementById('start');
const goBtn = document.getElementById('go');
const goFill = goBtn.querySelector('i');
const goText = goBtn.querySelector('span');
const veil = startEl.querySelector('.veil');
const sheetTitle = document.getElementById('sheet-title');
const hereEn = document.getElementById('here-en');
const hereGu = document.getElementById('here-gu');
const isTouch = window.matchMedia('(pointer: coarse)').matches;

startEl.querySelector('[data-sheet=how]').innerHTML = Object.values(VEHICLES)
  .map((v) => `<button data-v="${v.id}"><svg><use href="#v-${v.id}"/></svg>${v.name}</button>`).join('');
startEl.querySelector('[data-sheet=thing]').innerHTML = Object.values(THINGS)
  .map((t) => `<button data-v="${t.id}"><svg><use href="#t-${t.id}"/></svg><span><b>${t.name}</b><small>${t.desc}</small></span></button>`).join('');
document.getElementById('keys-guide').innerHTML = (isTouch
  ? [['Left pad', 'Walk or steer'], ['Drag', 'Look around'], ['Bottom button', 'Get in/out or interact'], ['Round map', 'Open full Kutch map']]
  : [['W A S D', 'Walk or drive'], ['Shift', 'Run / Boost'], ['E', 'Get in, get out, interact'], ['H', 'Horn / Bell'], ['1 to 8', 'Change vehicle'], ['Esc', 'Pause Menu']]
).map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');

function syncStartUI() {
  startEl.dataset.time = pick.time;
  const p = pick.where === 'any' ? { name: 'Surprise me', gujarati: 'કંઈક નવું' } : PLACES[pick.where];
  hereEn.textContent = p.name;
  hereGu.textContent = p.gujarati;
  startEl.querySelectorAll('[data-k]').forEach((group) => {
    const k = group.dataset.k;
    const val = k === 'sound' ? (pick.sound ? '1' : '0') : pick[k];
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === val ? 'true' : 'false'));
  });
  const howBtn = startEl.querySelector('[data-open=how]');
  howBtn.querySelector('b').textContent = VEHICLES[pick.how].name;
  howBtn.querySelector('use').setAttribute('href', `#v-${pick.how}`);
  const thingBtn = startEl.querySelector('[data-open=thing]');
  thingBtn.querySelector('b').textContent = THINGS[pick.thing].name;
  thingBtn.querySelector('use').setAttribute('href', `#t-${pick.thing}`);
}

function openSheet(name) {
  veil.hidden = !name;
  if (!name) return;
  sheetTitle.textContent = { how: 'Choose a vehicle', thing: 'Things to do', set: 'Settings' }[name] || '';
  startEl.querySelectorAll('[data-sheet]').forEach((d) => { d.hidden = d.dataset.sheet !== name; });
}

startEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) { if (e.target === veil) openSheet(null); return; }
  if (btn === goBtn) { if (goBtn.classList.contains('on')) enterGame(); return; }
  if (btn.dataset.open) { openSheet(btn.dataset.open); return; }
  if (btn.classList.contains('done')) { openSheet(null); return; }

  const group = btn.closest('[data-k]');
  if (!group) return;
  const k = group.dataset.k, v = btn.dataset.v;
  if (k === 'quality') { pick.quality = v; applyQuality(); }
  else if (k === 'sound') { pick.sound = v === '1'; }
  else if (k === 'where') { pick.where = v; loadPlace(v); btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }
  else if (k === 'time') { pick.time = v; loadPlace(pick.where); }
  else if (k === 'how') { pick.how = v; if (v !== 'foot') pick.lastVehicle = v; rebuildVehicle(); openSheet(null); }
  else if (k === 'thing') {
    pick.thing = v;
    if (THINGS[v].defaultVeh) { pick.how = THINGS[v].defaultVeh; if (pick.how !== 'foot') pick.lastVehicle = pick.how; rebuildVehicle(); }
    openSheet(null);
  }
  syncStartUI();
});

let loadPct = 0;
const loadTimer = setInterval(() => {
  loadPct = Math.min(100, loadPct + 20);
  goFill.style.transform = `scaleX(${loadPct / 100})`;
  if (loadPct >= 100) { clearInterval(loadTimer); goBtn.classList.add('on'); goText.textContent = 'Start'; }
  else goText.textContent = `Loading Kutch, ${loadPct}%`;
}, 80);

// ---- Exact Reference In-Game HUD ----
const ui = document.getElementById('ui');
let mapCtx = null;
let hudSpeedEl = null;
let hudKiteEl = null;
let hudClockEl = null;
let hudStatusBtn = null;
let centerPill = null;
let shoutEl = null;
let shoutTimer = null;
let bannerEl = null;
let pauseRoot = null;
let hudRoot = null;
let photoHintEl = null;

function showNpcShout(text, speakText) {
  if (shoutEl) {
    shoutEl.innerHTML = `<span>🗣️</span><span>"${text}"</span>`;
    shoutEl.hidden = false;
    clearTimeout(shoutTimer);
    shoutTimer = setTimeout(() => { if (shoutEl) shoutEl.hidden = true; }, 2600);
  }
  speakGujarati(speakText || text, pick.sound);
}

function updateHUDLabels() {
  const v = VEHICLES[pick.how];
  if (hudStatusBtn) {
    hudStatusBtn.innerHTML = `<svg><use href="#v-${v.id}"/></svg><span>${v.statusName}</span>`;
  }
  if (hudClockEl) hudClockEl.innerHTML = `<span class="gold">☀️</span> ${TIME_CLOCK_LABEL[pick.time] || '6:00 pm'}`;
  if (hudKiteEl) hudKiteEl.innerHTML = `<span class="gold">🪁</span> ${collectedKites.size}/40`;
  updateCenterActionPill();
}

function updateCenterActionPill() {
  if (!centerPill) return;
  if (nearbyHotspot) {
    centerPill.className = 'center-action-pill landmark';
    centerPill.innerHTML = `<span class="key-badge">E</span><span>${nearbyHotspot.emoji} ${nearbyHotspot.action}</span>`;
  } else if (pick.how !== 'foot') {
    centerPill.className = 'center-action-pill';
    centerPill.innerHTML = `<span class="key-badge">E</span><span>Get out</span>`;
  } else {
    const vName = VEHICLES[pick.lastVehicle]?.name || 'Scooter';
    centerPill.className = 'center-action-pill';
    centerPill.innerHTML = `<span class="key-badge">E</span><span>Get on ${vName}</span>`;
  }
}

function handlePrimaryAction() {
  if (nearbyHotspot) {
    playChime(pick.sound);
    openStoryModal(nearbyHotspot);
  } else if (pick.how !== 'foot') {
    pick.lastVehicle = pick.how;
    pick.how = 'foot';
    stopEngine();
    rebuildVehicle();
    syncStartUI();
    updateHUDLabels();
  } else {
    pick.how = pick.lastVehicle || 'scooter';
    rebuildVehicle();
    syncStartUI();
    updateHUDLabels();
  }
}

function buildHUD() {
  ui.innerHTML = `
    <div id="hud-root">
      <div class="hud-top-bar">
        <div class="hud-pill-group">
          <button class="hud-chip" id="hud-kites"><span class="gold">🪁</span> 0/40</button>
          <button class="hud-chip" id="hud-clock"><span class="gold">☀️</span> 6:00 pm</button>
        </div>

        <div class="hud-right-pill">
          <button id="hud-status"></button>
          <button id="hud-cam" class="hud-cam-wrap" title="Change camera (C)">📷<span class="hud-cam-key">C</span></button>
          <button id="hud-menu" title="Pause Menu (Esc)">☰</button>
        </div>
      </div>

      <div class="hud-banner" id="hud-banner">
        <b>Ride with W A S D, look with mouse or drag</b>
        <span>Press E to get in/out or interact. Honk with H. Watch out for people!</span>
      </div>

      <div class="npc-shout" id="npc-shout" hidden></div>

      <!-- Bottom-Left Cream Street Mini-Map -->
      <div class="street-map-wrap" id="street-map" title="Open Map and places (M)">
        <canvas id="street-radar" width="180" height="180"></canvas>
      </div>

      <!-- Bottom-Center E Get out / Interact Pill -->
      <button class="center-action-pill" id="center-pill"></button>

      <!-- Bottom-Right Speedometer + Horn -->
      <div class="speed-box">
        <button class="horn-circle" id="horn-btn" title="Horn (H)">📣</button>
        <div class="speed-pill" id="hud-speed">0<small>km/h</small></div>
      </div>

      <!-- Mobile Touch Joystick -->
      <div class="joy-base" id="joy-base">
        <div class="joy-knob" id="joy-knob"></div>
      </div>
    </div>

    <div class="photo-hint" id="photo-hint" hidden>Photo Mode — Press P or Tap here to exit</div>
    <div id="pause-root"></div>
  `;

  hudRoot = document.getElementById('hud-root');
  pauseRoot = document.getElementById('pause-root');
  photoHintEl = document.getElementById('photo-hint');
  mapCtx = document.getElementById('street-radar').getContext('2d');
  hudSpeedEl = document.getElementById('hud-speed');
  hudKiteEl = document.getElementById('hud-kites');
  hudClockEl = document.getElementById('hud-clock');
  hudStatusBtn = document.getElementById('hud-status');
  centerPill = document.getElementById('center-pill');
  shoutEl = document.getElementById('npc-shout');
  bannerEl = document.getElementById('hud-banner');

  setTimeout(() => { if (bannerEl) bannerEl.style.opacity = '0'; }, 6500);
  setTimeout(() => { if (bannerEl) bannerEl.hidden = true; }, 7000);

  updateHUDLabels();

  document.getElementById('hud-menu').onclick = () => openPauseMenu('controls');
  document.getElementById('hud-clock').onclick = () => openPauseMenu('time');
  document.getElementById('street-map').onclick = () => openPauseMenu('map');
  hudStatusBtn.onclick = () => openPauseMenu('vehicles');
  document.getElementById('hud-cam').onclick = cycleCamera;
  photoHintEl.onclick = togglePhotoMode;
  centerPill.onclick = handlePrimaryAction;
  document.getElementById('horn-btn').onclick = () => playHorn(pick.how, pick.sound);

  // Touch Joystick
  const base = document.getElementById('joy-base');
  const knob = document.getElementById('joy-knob');
  const updateJoy = (cx, cy) => {
    const r = base.getBoundingClientRect();
    const maxR = r.width / 2 - 20;
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joy.x = dx / maxR; joy.y = dy / maxR;
  };
  const resetJoy = () => { knob.style.transform = 'translate(0px, 0px)'; joy.x = 0; joy.y = 0; };
  base.addEventListener('pointerdown', (e) => { base.setPointerCapture(e.pointerId); updateJoy(e.clientX, e.clientY); });
  base.addEventListener('pointermove', (e) => { if (e.buttons === 1 || e.pointerType === 'touch') updateJoy(e.clientX, e.clientY); });
  base.addEventListener('pointerup', resetJoy);
  base.addEventListener('pointercancel', resetJoy);
}

function togglePhotoMode() {
  photoMode = !photoMode;
  if (hudRoot) hudRoot.classList.toggle('hud-hidden', photoMode);
  if (photoHintEl) photoHintEl.hidden = !photoMode;
}

function cycleCamera() {
  camMode = (camMode + 1) % 3;
}

function resetToRoad() {
  player.x = currentPlace.spawn.x; player.y = 0; player.vy = 0;
  player.z = currentPlace.spawn.z; player.yaw = currentPlace.spawn.yaw; player.speed = 0;
}

function openPauseMenu(tab = 'controls') {
  paused = true;
  pauseTab = tab;
  stopEngine();
  if (photoMode) togglePhotoMode();
  renderPauseMenu();
}

function closePauseMenu() {
  paused = false;
  if (pauseRoot) pauseRoot.innerHTML = '';
}

function renderPauseMenu() {
  if (!pauseRoot || !paused) return;
  const v = VEHICLES[pick.how];
  const clockStr = TIME_CLOCK_LABEL[pick.time] || '6:00 pm';
  const nearName = getNearestLandmarkName();

  let contentHTML = '';
  if (pauseTab === 'controls') {
    const rows = [
      ['W A S D', 'Walk or drive'],
      ['Shift', 'Run on foot or boost speed'],
      ['E', 'Get in, get out, eat dabeli, interact'],
      ['Mouse', 'Drag to look around 360°'],
      ['Space', 'Jump on foot, or handbrake'],
      ['H', 'Horn / Bicycle bell'],
      ['C', 'Change camera (Chase / Wide / First-person)'],
      ['R', 'Back to the road'],
      ['1 to 8', 'Change vehicle instantly'],
      ['P', 'Photo mode'],
      ['V or Tab', 'Choose a vehicle'],
      ['M', 'Map and places'],
      ['Esc', 'Pause Menu'],
    ];
    contentHTML = `<h2>Controls</h2><div class="ctrl-list">${rows.map(([k, d]) => `<span class="ctrl-key">${k}</span><span class="ctrl-desc">${d}</span>`).join('')}</div>`;
  } else if (pauseTab === 'map') {
    contentHTML = `
      <h2>Map and places</h2>
      <div class="pm-grid">${Object.values(PLACES).map((p) => `<button class="pm-card ${p.id === currentPlace.id ? 'active' : ''}" data-action="place" data-val="${p.id}"><b>${p.name} • ${p.gujarati}</b><span>${p.desc}</span></button>`).join('')}</div>
      <div class="pm-label">Jump directly to ${currentPlace.name} landmarks:</div>
      <div class="pm-grid">${currentPlace.hotspots.map((h) => `<button class="pm-card" data-action="spot" data-x="${h.x}" data-z="${h.z}" data-val="${h.title}"><b>${h.emoji} ${h.title}</b><span>${h.action}</span></button>`).join('')}</div>
    `;
  } else if (pauseTab === 'things') {
    contentHTML = `<h2>Things to do</h2><div class="pm-grid">${Object.values(THINGS).map((t) => `<button class="pm-card ${pick.thing === t.id ? 'active' : ''}" data-action="thing" data-val="${t.id}"><b>${t.name}</b><span>${t.desc}</span></button>`).join('')}</div>`;
  } else if (pauseTab === 'vehicles') {
    contentHTML = `<h2>Choose a vehicle</h2><div class="pm-veh-grid">${Object.values(VEHICLES).map((veh, idx) => `<button class="pm-veh-btn ${pick.how === veh.id ? 'active' : ''}" data-action="veh" data-val="${veh.id}"><svg><use href="#v-${veh.id}"/></svg><span>${idx + 1}. ${veh.name}</span></button>`).join('')}</div>`;
  } else if (pauseTab === 'time') {
    contentHTML = `
      <h2>Time and weather</h2>
      <div class="pm-label">Time of day</div>
      <div class="pm-pills">${['morning', 'noon', 'sunset', 'night'].map((t) => `<button class="${pick.time === t ? 'active' : ''}" data-action="time" data-val="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
      <div class="pm-label">Weather</div>
      <div class="pm-pills" style="grid-template-columns:repeat(3,1fr)">${[['clear', 'Clear Sky'], ['breeze', 'Desert Breeze'], ['mist', 'Morning Mist']].map(([w, lbl]) => `<button class="${pick.weather === w ? 'active' : ''}" data-action="weather" data-val="${w}">${lbl}</button>`).join('')}</div>
    `;
  } else if (pauseTab === 'settings') {
    contentHTML = `
      <h2>Settings</h2>
      <div class="pm-label">Picture quality</div>
      <div class="pm-pills">${[['auto', 'Auto'], ['low', 'Fast'], ['medium', 'Balanced'], ['high', 'Best']].map(([q, lbl]) => `<button class="${pick.quality === q ? 'active' : ''}" data-action="quality" data-val="${q}">${lbl}</button>`).join('')}</div>
      <div class="pm-label">Engine Sound & Gujarati NPC Voice</div>
      <div class="pm-pills" style="grid-template-columns:1fr 1fr"><button class="${pick.sound ? 'active' : ''}" data-action="sound" data-val="1">On</button><button class="${!pick.sound ? 'active' : ''}" data-action="sound" data-val="0">Off</button></div>
      <div class="pm-label">Start screen</div>
      <button class="pm-card" data-action="title" style="width:100%;text-align:center"><b>Back to Start Screen</b></button>
    `;
  } else {
    contentHTML = `<h2>Credits</h2><div class="credits-box"><p><b>કચ્છ — Ride Around Kutch</b> — 3D open-world exploration of Bhuj, White Rann, Mandvi Beach, Kalo Dungar, Dholavira & Smritivan.</p><p>Built with Three.js, procedural Indian street textures, Web Audio engine synthesizer, Gujarati voice reactions, and live OpenStreetMap 3D buildings.</p></div>`;
  }

  pauseRoot.innerHTML = `
    <div class="pause-veil" id="pause-veil">
      <div class="pause-box">
        <aside class="pause-side">
          <div class="pause-status"><svg><use href="#v-${v.id}"/></svg><div><b>${v.statusName}</b><small>${clockStr}, Near ${nearName}</small></div></div>
          <button class="pause-continue" id="pause-continue">Continue</button>
          <nav class="pause-nav">
            <button class="${pauseTab === 'map' ? 'active' : ''}" data-tab="map"><span class="nav-ico">🗺️</span>Map and places</button>
            <button class="${pauseTab === 'things' ? 'active' : ''}" data-tab="things"><span class="nav-ico">☆</span>Things to do</button>
            <button class="${pauseTab === 'vehicles' ? 'active' : ''}" data-tab="vehicles"><span class="nav-ico">🛵</span>Choose a vehicle</button>
            <button class="${pauseTab === 'time' ? 'active' : ''}" data-tab="time"><span class="nav-ico">☀️</span>Time and weather</button>
            <button class="${pauseTab === 'settings' ? 'active' : ''}" data-tab="settings"><span class="nav-ico">🎛️</span>Settings</button>
            <button class="${pauseTab === 'controls' ? 'active' : ''}" data-tab="controls"><span class="nav-ico">⌨️</span>Controls</button>
            <button class="${pauseTab === 'credits' ? 'active' : ''}" data-tab="credits"><span class="nav-ico">ⓘ</span>Credits</button>
          </nav>
        </aside>
        <main class="pause-main">${contentHTML}</main>
      </div>
    </div>
  `;

  document.getElementById('pause-continue').onclick = closePauseMenu;
  document.getElementById('pause-veil').onclick = (e) => {
    if (e.target.id === 'pause-veil') { closePauseMenu(); return; }
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) { pauseTab = tabBtn.dataset.tab; renderPauseMenu(); return; }
    const actBtn = e.target.closest('[data-action]');
    if (!actBtn) return;
    const act = actBtn.dataset.action, val = actBtn.dataset.val;
    if (act === 'place') { pick.where = val; loadPlace(val); syncStartUI(); updateHUDLabels(); playChime(pick.sound); closePauseMenu(); }
    else if (act === 'spot') { player.x = parseFloat(actBtn.dataset.x); player.z = parseFloat(actBtn.dataset.z) + 5; player.speed = 0; closePauseMenu(); }
    else if (act === 'thing') { pick.thing = val; if (THINGS[val].defaultVeh) { pick.how = THINGS[val].defaultVeh; rebuildVehicle(); } syncStartUI(); updateHUDLabels(); renderPauseMenu(); }
    else if (act === 'veh') { pick.how = val; if (val !== 'foot') pick.lastVehicle = val; rebuildVehicle(); syncStartUI(); updateHUDLabels(); playChime(pick.sound); renderPauseMenu(); }
    else if (act === 'time') { pick.time = val; loadPlace(currentPlace.id); syncStartUI(); updateHUDLabels(); renderPauseMenu(); }
    else if (act === 'weather') { pick.weather = val; applyLighting(); renderPauseMenu(); }
    else if (act === 'quality') { pick.quality = val; applyQuality(); syncStartUI(); renderPauseMenu(); }
    else if (act === 'sound') { pick.sound = val === '1'; syncStartUI(); renderPauseMenu(); }
    else if (act === 'title') { closePauseMenu(); exitToMenu(); }
  };
}

function openStoryModal(h) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-veil';
  wrap.innerHTML = `<div class="modal-card"><div class="story-emoji">${h.emoji}</div><h2 class="story-title">${h.title}</h2><p class="story-body">${h.detail}</p><button class="story-cta">Continue Exploring ${currentPlace.name}</button></div>`;
  wrap.onclick = (e) => { if (e.target === wrap || e.target.classList.contains('story-cta')) wrap.remove(); };
  ui.appendChild(wrap);
}

function enterGame() {
  exploring = true;
  paused = false;
  startEl.classList.add('bye');
  setTimeout(() => { startEl.hidden = true; }, 560);
  buildHUD();
  playChime(pick.sound);
}

function exitToMenu() {
  exploring = false; paused = false; photoMode = false;
  stopEngine();
  ui.innerHTML = '';
  startEl.hidden = false;
  requestAnimationFrame(() => startEl.classList.remove('bye'));
}

// ---- Controls ----
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', (e) => { if (!exploring || paused) return; dragging = true; lastX = e.clientX; lastY = e.clientY; });
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  player.camYawOffset -= (e.clientX - lastX) * 0.0055;
  player.camPitch = Math.max(0.1, Math.min(0.66, player.camPitch + (e.clientY - lastY) * 0.004));
  lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointerup', () => { dragging = false; });

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!exploring) return;
  if (e.code === 'Escape') { e.preventDefault(); paused ? closePauseMenu() : openPauseMenu('controls'); return; }
  if (e.code === 'Tab' || e.code === 'KeyV') { e.preventDefault(); (paused && pauseTab === 'vehicles') ? closePauseMenu() : openPauseMenu('vehicles'); return; }
  if (e.code === 'KeyM') { (paused && pauseTab === 'map') ? closePauseMenu() : openPauseMenu('map'); return; }
  if (paused) return;

  if (e.code === 'KeyE') handlePrimaryAction();
  else if (e.code === 'KeyH') playHorn(pick.how, pick.sound);
  else if (e.code === 'KeyC') cycleCamera();
  else if (e.code === 'KeyP') togglePhotoMode();
  else if (e.code === 'KeyR') resetToRoad();
  else if (e.code === 'Space') {
    e.preventDefault();
    if (pick.how === 'foot' && player.y <= 0.02) player.vy = 7.5;
    else player.speed *= 0.22;
  } else if (e.key >= '1' && e.key <= '8') {
    const idx = parseInt(e.key, 10) - 1;
    if (VEHICLE_IDS[idx]) {
      pick.how = VEHICLE_IDS[idx];
      if (pick.how !== 'foot') pick.lastVehicle = pick.how;
      rebuildVehicle(); syncStartUI(); updateHUDLabels(); playChime(pick.sound);
    }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); applyQuality(); });

// ---- Cream Street Mini-Map (Exact Match to Screenshot 17 & 18) ----
function drawStreetMiniMap() {
  if (!mapCtx) return;
  const w = 180, h = 180, cx = 90, cy = 90;
  mapCtx.clearRect(0, 0, w, h);

  // Cream map background
  mapCtx.fillStyle = '#f8f1d4';
  mapCtx.fillRect(0, 0, w, h);

  mapCtx.save();
  mapCtx.translate(cx, cy);
  mapCtx.rotate(player.yaw);

  const scale = 1.05;

  // Draw streets on mini-map
  mapCtx.fillStyle = '#ffffff';
  mapCtx.strokeStyle = '#d4c8a1';
  mapCtx.lineWidth = 2;
  const rx = -player.x * scale;
  const rz = -player.z * scale;
  // Main north-south road
  mapCtx.fillRect(rx - 8, rz - 180, 16, 360);
  mapCtx.strokeRect(rx - 8, rz - 180, 16, 360);
  // Cross east-west road
  mapCtx.fillRect(rx - 180, rz + 16 * scale - 7, 360, 14);
  mapCtx.strokeRect(rx - 180, rz + 16 * scale - 7, 360, 14);

  // Hamirsar Lake on Bhuj mini-map
  if (currentPlace.id === 'bhuj') {
    mapCtx.fillStyle = '#9fd8ec';
    mapCtx.beginPath();
    mapCtx.arc(rx - 44 * scale, rz - 2 * scale, 26, 0, Math.PI * 2);
    mapCtx.fill();
  }

  // Landmarks as blue/gold dots
  currentPlace.hotspots.forEach((spot) => {
    const px = (spot.x - player.x) * scale;
    const py = (spot.z - player.z) * scale;
    mapCtx.fillStyle = '#2b59c3';
    mapCtx.beginPath();
    mapCtx.arc(px, py, 5, 0, Math.PI * 2);
    mapCtx.fill();
    mapCtx.strokeStyle = '#ffffff';
    mapCtx.lineWidth = 1.8;
    mapCtx.stroke();
  });

  // North 'N' badge rotating on rim
  mapCtx.restore();
  const nAngle = -player.yaw - Math.PI / 2;
  const nx = cx + Math.cos(nAngle) * 72;
  const ny = cy + Math.sin(nAngle) * 72;
  mapCtx.fillStyle = '#26235c';
  mapCtx.beginPath();
  mapCtx.arc(nx, ny, 10, 0, Math.PI * 2);
  mapCtx.fill();
  mapCtx.fillStyle = '#ffffff';
  mapCtx.font = 'bold 11px sans-serif';
  mapCtx.textAlign = 'center';
  mapCtx.textBaseline = 'middle';
  mapCtx.fillText('N', nx, ny + 0.5);

  // Dark navy player chevron in center
  mapCtx.fillStyle = '#26235c';
  mapCtx.beginPath();
  mapCtx.moveTo(cx, cy - 10);
  mapCtx.lineTo(cx - 7, cy + 8);
  mapCtx.lineTo(cx, cy + 4);
  mapCtx.lineTo(cx + 7, cy + 8);
  mapCtx.closePath();
  mapCtx.fill();
}

// ---- Main Game Loop ----
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  const windMult = pick.weather === 'breeze' ? 2.2 : 1.0;
  anim.blades.forEach((b) => { b.rotation.z -= dt * 1.9 * windMult; });
  anim.boats.forEach((b, i) => { b.position.y = 0.4 + Math.sin(t * 1.8 + i) * 0.18; b.rotation.z = Math.sin(t * 1.4 + i) * 0.05; });
  anim.kites.forEach((k, i) => { k.position.y += Math.sin(t * 2.1 + i) * 0.025 * windMult; k.rotation.z = Math.PI / 4 + Math.sin(t * 2.6 + i) * 0.16; });
  anim.markers.forEach((m, i) => { m.rotation.y += dt * 1.8; m.position.y = 2.7 + Math.sin(t * 2.5 + i) * 0.35; });

  // Animate Walking NPCs & AI Auto Traffic (even in background preview so city feels ALIVE!)
  crowd.peds.forEach((p) => {
    p.z += p.dir * p.speed * dt;
    if (p.z > 75) { p.dir = -1; p.mesh.rotation.y = Math.PI; }
    if (p.z < -75) { p.dir = 1; p.mesh.rotation.y = 0; }
    p.mesh.position.set(p.x, Math.abs(Math.sin(t * 6 + p.phase)) * 0.12, p.z);
    if (p.cooldown > 0) p.cooldown -= dt;
  });

  crowd.traffic.forEach((tr) => {
    tr.z += tr.dir * tr.speed * dt;
    if (tr.z > 110) tr.z = -110;
    if (tr.z < -110) tr.z = 110;
    tr.mesh.position.set(tr.x, 0, tr.z);
    if (tr.cooldown > 0) tr.cooldown -= dt;
  });

  if (!exploring) {
    // Live moving drone shot over alive Bhuj/Kutch streets!
    const radius = 36;
    const angle = t * 0.16;
    camera.position.set(Math.sin(angle) * radius, 12 + Math.sin(t * 0.45) * 1.6, Math.cos(angle) * radius - 4);
    camera.lookAt(0, 3.5, -10);
    if (vehicleObj) vehicleObj.group.visible = false;
  } else if (!paused) {
    if (vehicleObj) vehicleObj.group.visible = camMode !== 2;

    let throttle = 0, steer = 0;
    if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
    if (keys['KeyS'] || keys['ArrowDown']) throttle -= 0.7;
    if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
    if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;
    if (Math.abs(joy.y) > 0.08) throttle += -joy.y;
    if (Math.abs(joy.x) > 0.08) steer += -joy.x;

    throttle = Math.max(-0.7, Math.min(1, throttle));
    steer = Math.max(-1, Math.min(1, steer));

    const veh = VEHICLES[pick.how];
    const sprintMult = (keys['ShiftLeft'] || keys['ShiftRight']) ? 1.5 : 1.0;
    const targetSpeed = throttle * veh.maxSpeed * sprintMult;
    player.speed += (targetSpeed - player.speed) * Math.min(1, dt * 6);

    if (Math.abs(steer) > 0.04) player.yaw += steer * dt * 2.1;

    player.x -= Math.sin(player.yaw) * player.speed * dt;
    player.z -= Math.cos(player.yaw) * player.speed * dt;
    player.x = Math.max(-145, Math.min(145, player.x));
    player.z = Math.max(-145, Math.min(145, player.z));

    if (player.y > 0 || player.vy !== 0) {
      player.y += player.vy * dt;
      player.vy -= 20 * dt;
      if (player.y <= 0) { player.y = 0; player.vy = 0; }
    }

    // Continuous realistic engine audio for Scooter/Activa, Bike, Auto, Thar, Chhakdo
    const speedRatio = Math.abs(player.speed) / veh.maxSpeed;
    updateEngineAudio(speedRatio, pick.how, pick.sound);

    if (vehicleObj) {
      vehicleObj.group.position.set(player.x, player.y, player.z);
      vehicleObj.group.rotation.y = player.yaw;
      vehicleObj.group.rotation.z = steer * 0.08;
      vehicleObj.wheels.forEach((w) => { w.rotation.x -= player.speed * dt * 1.1; });
    }

    // Check collisions with Walking Pedestrians -> Gujarati Voice Reaction!
    for (const p of crowd.peds) {
      const d = Math.hypot(player.x - p.x, player.z - p.z);
      if (d < 2.2 && p.cooldown <= 0 && Math.abs(player.speed) > 1.2) {
        p.cooldown = 3.5;
        player.speed *= 0.25;
        playBumpThud(pick.sound);
        const line = GUJARATI_DIALOGUES[Math.floor(Math.random() * GUJARATI_DIALOGUES.length)];
        showNpcShout(line.text, line.speak);
      }
    }

    // Check collisions with AI Traffic Autos -> Horn + Gujarati Reaction!
    for (const tr of crowd.traffic) {
      const d = Math.hypot(player.x - tr.x, player.z - tr.z);
      if (d < 3.0 && tr.cooldown <= 0) {
        tr.cooldown = 3.5;
        player.speed *= -0.2;
        playHorn('auto', pick.sound);
        showNpcShout('Arey joine chalav bhai!', 'Arey joine chalav bhai!');
      }
    }

    // Check Collectible Kites
    for (const c of anim.collectibles) {
      if (c.taken) continue;
      c.mesh.rotation.y += dt * 2.2;
      c.mesh.position.y = 2.0 + Math.sin(t * 3 + c.x) * 0.35;
      if (Math.hypot(player.x - c.x, player.z - c.z) < 3.2) {
        c.taken = true;
        c.mesh.visible = false;
        collectedKites.add(c.id);
        playChime(pick.sound);
        updateHUDLabels();
      }
    }

    // Camera modes
    const totalYaw = player.yaw + player.camYawOffset;
    if (camMode === 2) {
      camera.position.set(player.x, player.y + 2.2, player.z);
      camera.lookAt(player.x - Math.sin(totalYaw) * 20, player.y + 2.0 - (player.camPitch - 0.25) * 10, player.z - Math.cos(totalYaw) * 20);
    } else {
      const dist = camMode === 1 ? 15 : (pick.how === 'foot' ? 6.5 : 8.5);
      const camX = player.x + Math.sin(totalYaw) * dist;
      const camZ = player.z + Math.cos(totalYaw) * dist;
      const camY = player.y + 2.8 + Math.sin(player.camPitch) * dist * 0.58;
      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 8));
      camera.lookAt(player.x, player.y + 1.6, player.z);
    }

    if (hudSpeedEl) {
      const kmh = Math.round(speedRatio * veh.maxKmh);
      hudSpeedEl.innerHTML = `${kmh}<small>km/h</small>`;
    }

    let nearest = null, bestD = 12;
    for (const h of currentPlace.hotspots) {
      const d = Math.hypot(player.x - h.x, player.z - h.z);
      if (d < bestD) { bestD = d; nearest = h; }
    }
    if (nearest?.id !== nearbyHotspot?.id) {
      nearbyHotspot = nearest;
      updateCenterActionPill();
    }

    drawStreetMiniMap();
  }

  renderer.render(scene, camera);
}

syncStartUI();
loadPlace('bhuj');
loop();
