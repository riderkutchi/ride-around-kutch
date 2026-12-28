import * as THREE from 'three';
import './style.css';
import { PLACES, PLACE_IDS, VEHICLES, THINGS } from './game/kutchData.js';
import { TIME_SETTINGS, createSkyDome, buildKutchWorld, addOSMBuildingsToWorld } from './game/worldBuilder.js';
import { createVehicleMesh } from './game/vehicles.js';
import { fetchBhujOSM } from './game/osmLoader.js';
import { playHorn, playChime } from './game/sound.js';

// ---- App State ----
const pick = {
  where: 'bhuj',
  how: 'bicycle',
  time: 'sunset',
  thing: 'look',
  quality: 'auto',
  sound: true,
};

let exploring = false;
let currentPlace = PLACES.bhuj;
let nearbyHotspot = null;
let osmLoadedCount = 0;

const player = {
  x: 0,
  z: 36,
  yaw: 0,
  speed: 0,
  camYawOffset: 0,
  camPitch: 0.28,
};

const keys = {};
const joy = { x: 0, y: 0 };

// ---- Three.js Engine Setup ----
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 650);

const hemiLight = new THREE.HemisphereLight(0xffb380, 0x5c366e, 1.0);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffae66, 1.55);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 300;
sunLight.shadow.camera.left = -80;
sunLight.shadow.camera.right = 80;
sunLight.shadow.camera.top = 80;
sunLight.shadow.camera.bottom = -80;
scene.add(sunLight);

let skyDome = null;
let worldGroup = null;
let vehicleObj = null;
let anim = { blades: [], boats: [], kites: [], waters: [], clouds: [], markers: [] };

function applyQuality() {
  const map = {
    low: 0.85,
    medium: Math.min(window.devicePixelRatio, 1.35),
    high: Math.min(window.devicePixelRatio, 2),
    auto: Math.min(window.devicePixelRatio, 1.5),
  };
  renderer.setPixelRatio(map[pick.quality] || 1.35);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}
applyQuality();

function applyLighting() {
  const cfg = TIME_SETTINGS[pick.time] || TIME_SETTINGS.sunset;
  scene.fog = new THREE.FogExp2(cfg.fog, 0.0042);
  hemiLight.color.setHex(cfg.hemiSky);
  hemiLight.groundColor.setHex(cfg.hemiGround);
  hemiLight.intensity = cfg.hemiIntensity;
  sunLight.color.setHex(cfg.sunColor);
  sunLight.intensity = cfg.sunIntensity;
  sunLight.position.set(...cfg.sunPos);

  if (skyDome) scene.remove(skyDome);
  skyDome = createSkyDome(pick.time);
  scene.add(skyDome);

  if (vehicleObj) {
    vehicleObj.beam.intensity = cfg.nightGlow;
  }
}

function rebuildVehicle() {
  if (vehicleObj) scene.remove(vehicleObj.group);
  vehicleObj = createVehicleMesh(pick.how);
  vehicleObj.group.position.set(player.x, 0, player.z);
  vehicleObj.group.rotation.y = player.yaw;
  const cfg = TIME_SETTINGS[pick.time] || TIME_SETTINGS.sunset;
  vehicleObj.beam.intensity = cfg.nightGlow;
  scene.add(vehicleObj.group);
}

function loadPlace(placeId) {
  const actualId = placeId === 'any'
    ? PLACE_IDS[Math.floor(Math.random() * PLACE_IDS.length)]
    : placeId;
  currentPlace = PLACES[actualId] || PLACES.bhuj;
  osmLoadedCount = 0;

  if (worldGroup) scene.remove(worldGroup);
  anim = { blades: [], boats: [], kites: [], waters: [], clouds: [], markers: [] };
  applyLighting();
  worldGroup = buildKutchWorld(scene, currentPlace.id, pick.time, anim);

  // Add glowing golden hotspot beacons
  currentPlace.hotspots.forEach((h) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.16, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xffc629 })
    );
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
  player.z = currentPlace.spawn.z;
  player.yaw = currentPlace.spawn.yaw;
  player.speed = 0;
  player.camYawOffset = 0;
  nearbyHotspot = null;
  rebuildVehicle();

  // Load real OpenStreetMap 3D buildings in Bhuj City asynchronously
  if (currentPlace.id === 'bhuj') {
    const targetWorld = worldGroup;
    fetchBhujOSM(currentPlace.lat, currentPlace.lon).then((osm) => {
      if (osm && targetWorld === worldGroup) {
        addOSMBuildingsToWorld(targetWorld, osm);
        osmLoadedCount = osm.buildings.length;
        updateHUDLabels();
      }
    });
  }
}

// ---- Start Screen Wiring ----
const startEl = document.getElementById('start');
const goBtn = document.getElementById('go');
const goFill = goBtn.querySelector('i');
const goText = goBtn.querySelector('span');
const veil = startEl.querySelector('.veil');
const sheetTitle = document.getElementById('sheet-title');
const hereEn = document.getElementById('here-en');
const hereGu = document.getElementById('here-gu');

const isTouch = window.matchMedia('(pointer: coarse)').matches;

// Populate Vehicle & Activity Bottom Sheets
startEl.querySelector('[data-sheet=how]').innerHTML = Object.values(VEHICLES)
  .map((v) => `<button data-v="${v.id}"><svg><use href="#v-${v.id}"/></svg>${v.name}</button>`)
  .join('');

startEl.querySelector('[data-sheet=thing]').innerHTML = Object.values(THINGS)
  .map((t) => `<button data-v="${t.id}"><svg><use href="#t-${t.id}"/></svg><span><b>${t.name}</b><small>${t.desc}</small></span></button>`)
  .join('');

document.getElementById('keys-guide').innerHTML = (isTouch
  ? [['Left pad', 'Walk or steer'], ['Drag', 'Look around'], ['Yellow button', 'Appears near Kutch landmarks'], ['Round map', 'Open full Kutch map']]
  : [['W A S D', 'Walk or drive'], ['Drag Mouse', 'Look around'], ['E', 'Interact at landmarks'], ['M', 'Open Kutch Map'], ['Esc', 'Back to Menu']]
).map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');

function syncStartUI() {
  startEl.dataset.time = pick.time;
  const p = pick.where === 'any' ? { name: 'Surprise me', gujarati: 'કંઈક નવું' } : PLACES[pick.where];
  hereEn.textContent = p.name;
  hereGu.textContent = p.gujarati;

  startEl.querySelectorAll('[data-k]').forEach((group) => {
    const k = group.dataset.k;
    const val = k === 'sound' ? (pick.sound ? '1' : '0') : pick[k];
    group.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.v === val ? 'true' : 'false');
    });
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
  const titles = { how: 'Choose a vehicle', thing: 'Things to do', set: 'Settings' };
  sheetTitle.textContent = titles[name] || '';
  startEl.querySelectorAll('[data-sheet]').forEach((d) => {
    d.hidden = d.dataset.sheet !== name;
  });
}

startEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) {
    if (e.target === veil) openSheet(null);
    return;
  }
  if (btn === goBtn) {
    if (!goBtn.classList.contains('on')) return;
    enterGame();
    return;
  }
  if (btn.dataset.open) {
    openSheet(btn.dataset.open);
    return;
  }
  if (btn.classList.contains('done')) {
    openSheet(null);
    return;
  }

  const group = btn.closest('[data-k]');
  if (!group) return;
  const k = group.dataset.k;
  const v = btn.dataset.v;

  if (k === 'quality') {
    pick.quality = v;
    applyQuality();
  } else if (k === 'sound') {
    pick.sound = v === '1';
  } else if (k === 'where') {
    pick.where = v;
    loadPlace(v);
    btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  } else if (k === 'time') {
    pick.time = v;
    loadPlace(pick.where);
  } else if (k === 'how') {
    pick.how = v;
    rebuildVehicle();
    openSheet(null);
  } else if (k === 'thing') {
    pick.thing = v;
    if (THINGS[v].defaultVeh) {
      pick.how = THINGS[v].defaultVeh;
      rebuildVehicle();
    }
    openSheet(null);
  }
  syncStartUI();
});

// Smooth fast loader bar
let loadPct = 0;
const loadTimer = setInterval(() => {
  loadPct = Math.min(100, loadPct + 20);
  goFill.style.transform = `scaleX(${loadPct / 100})`;
  if (loadPct >= 100) {
    clearInterval(loadTimer);
    goBtn.classList.add('on');
    goText.textContent = 'Start';
  } else {
    goText.textContent = `Loading Kutch, ${loadPct}%`;
  }
}, 90);

// ---- In-Game HUD ----
const ui = document.getElementById('ui');
let radarCtx = null;
let hudSpeedEl = null;
let hudVehBtn = null;
let hudOsmEl = null;
let yellowBtn = null;
let toastEl = null;
let toastTimeout = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    if (toastEl) toastEl.hidden = true;
  }, 3200);
}

function updateHUDLabels() {
  if (!hudVehBtn) return;
  const v = VEHICLES[pick.how];
  hudVehBtn.innerHTML = `<svg><use href="#v-${v.id}"/></svg><span>${currentPlace.name} • ${v.name}</span>`;
  if (hudOsmEl) {
    hudOsmEl.hidden = !(currentPlace.id === 'bhuj' && osmLoadedCount > 0);
    hudOsmEl.textContent = `Live OSM: ${osmLoadedCount} 3D buildings`;
  }
}

function buildHUD() {
  ui.innerHTML = `
    <div class="hud-top">
      <div class="hud-left">
        <button class="hud-btn" id="hud-menu">← Menu</button>
      </div>
      <div class="hud-center">
        <button class="hud-btn" id="hud-veh"></button>
        <div class="hud-speed" id="hud-speed">0 km/h</div>
        <div class="osm-badge" id="hud-osm" hidden></div>
      </div>
      <div class="round-map-wrap" id="round-map" title="Open Big Kutch Map (M)">
        <canvas id="radar" width="140" height="140"></canvas>
        <span class="round-map-label">MAP</span>
      </div>
    </div>

    <div class="toast" id="hud-toast" hidden></div>

    <div class="joy-base" id="joy-base">
      <div class="joy-knob" id="joy-knob"></div>
    </div>

    <div class="hud-actions">
      <button class="yellow-btn" id="yellow-btn" hidden></button>
      <button class="hud-round-btn" id="horn-btn" title="Horn / Bell">📣</button>
    </div>
  `;

  radarCtx = document.getElementById('radar').getContext('2d');
  hudSpeedEl = document.getElementById('hud-speed');
  hudVehBtn = document.getElementById('hud-veh');
  hudOsmEl = document.getElementById('hud-osm');
  yellowBtn = document.getElementById('yellow-btn');
  toastEl = document.getElementById('hud-toast');
  updateHUDLabels();

  document.getElementById('hud-menu').onclick = exitToMenu;
  document.getElementById('round-map').onclick = openBigMapModal;
  hudVehBtn.onclick = cycleVehicleInGame;

  document.getElementById('horn-btn').onclick = () => {
    playHorn(pick.how, pick.sound);
    showToast(`Riding ${VEHICLES[pick.how].name} in ${currentPlace.name}!`);
  };

  yellowBtn.onclick = () => {
    if (!nearbyHotspot) return;
    playChime(pick.sound);
    openStoryModal(nearbyHotspot);
  };

  // Virtual Joystick
  const base = document.getElementById('joy-base');
  const knob = document.getElementById('joy-knob');
  const updateJoy = (cx, cy) => {
    const r = base.getBoundingClientRect();
    const maxR = r.width / 2 - 20;
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joy.x = dx / maxR;
    joy.y = dy / maxR;
  };
  const resetJoy = () => {
    knob.style.transform = 'translate(0px, 0px)';
    joy.x = 0;
    joy.y = 0;
  };
  base.addEventListener('pointerdown', (e) => {
    base.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  base.addEventListener('pointermove', (e) => {
    if (e.buttons === 1 || e.pointerType === 'touch') updateJoy(e.clientX, e.clientY);
  });
  base.addEventListener('pointerup', resetJoy);
  base.addEventListener('pointercancel', resetJoy);
}

function cycleVehicleInGame() {
  const ids = Object.keys(VEHICLES);
  const next = ids[(ids.indexOf(pick.how) + 1) % ids.length];
  pick.how = next;
  rebuildVehicle();
  syncStartUI();
  updateHUDLabels();
  playChime(pick.sound);
  showToast(`Switched vehicle to ${VEHICLES[next].name}`);
}

function openStoryModal(h) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-veil';
  wrap.innerHTML = `
    <div class="modal-card">
      <div class="story-emoji">${h.emoji}</div>
      <h2 class="story-title">${h.title}</h2>
      <p class="story-body">${h.detail}</p>
      <button class="story-cta">Continue Exploring ${currentPlace.name}</button>
    </div>
  `;
  wrap.onclick = (e) => {
    if (e.target === wrap || e.target.classList.contains('story-cta')) wrap.remove();
  };
  ui.appendChild(wrap);
}

function openBigMapModal() {
  const wrap = document.createElement('div');
  wrap.className = 'modal-veil';
  wrap.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <h2>Kutch Map — Fast Travel</h2>
        <button class="modal-close">Done</button>
      </div>
      <div class="big-map-grid">
        ${Object.values(PLACES).map((p) => `
          <button class="map-place-card ${p.id === currentPlace.id ? 'active' : ''}" data-pid="${p.id}">
            <b>${p.name} • ${p.gujarati}</b>
            <span>${p.desc}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  wrap.onclick = (e) => {
    if (e.target === wrap || e.target.classList.contains('modal-close')) {
      wrap.remove();
      return;
    }
    const card = e.target.closest('[data-pid]');
    if (card) {
      pick.where = card.dataset.pid;
      loadPlace(pick.where);
      syncStartUI();
      updateHUDLabels();
      playChime(pick.sound);
      showToast(`Fast-travelled to ${currentPlace.name}!`);
      wrap.remove();
    }
  };
  ui.appendChild(wrap);
}

function enterGame() {
  exploring = true;
  startEl.classList.add('bye');
  setTimeout(() => { startEl.hidden = true; }, 560);
  buildHUD();
  playChime(pick.sound);
  showToast(`Welcome to ${currentPlace.name}! Use Left Pad or WASD to ride.`);
}

function exitToMenu() {
  exploring = false;
  ui.innerHTML = '';
  startEl.hidden = false;
  requestAnimationFrame(() => startEl.classList.remove('bye'));
}

// ---- Drag-to-Look & Keyboard Controls ----
let dragging = false;
let lastX = 0;
let lastY = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (!exploring) return;
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  player.camYawOffset -= dx * 0.0055;
  player.camPitch = Math.max(0.12, Math.min(0.68, player.camPitch + dy * 0.004));
});
window.addEventListener('pointerup', () => { dragging = false; });

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!exploring) return;
  if (e.code === 'KeyE' && nearbyHotspot) {
    playChime(pick.sound);
    openStoryModal(nearbyHotspot);
  } else if (e.code === 'KeyM') {
    openBigMapModal();
  } else if (e.code === 'Escape') {
    exitToMenu();
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  applyQuality();
});

// ---- Live Round Radar Mini-Map Drawer ----
function drawRadar() {
  if (!radarCtx) return;
  const w = 140;
  const h = 140;
  const cx = w / 2;
  const cy = h / 2;

  radarCtx.clearRect(0, 0, w, h);
  radarCtx.fillStyle = '#1b1d3d';
  radarCtx.fillRect(0, 0, w, h);

  // Subtle radar rings
  radarCtx.strokeStyle = 'rgba(255,255,255,0.14)';
  radarCtx.lineWidth = 1.5;
  [26, 48].forEach((r) => {
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, r, 0, Math.PI * 2);
    radarCtx.stroke();
  });

  // Hotspots relative to player heading
  const scale = 0.85;
  const cos = Math.cos(player.yaw);
  const sin = Math.sin(player.yaw);

  currentPlace.hotspots.forEach((spot) => {
    const dx = spot.x - player.x;
    const dz = spot.z - player.z;
    const rx = (dx * cos - dz * sin) * scale;
    const ry = (dx * sin + dz * cos) * scale;
    const px = Math.max(12, Math.min(w - 12, cx + rx));
    const py = Math.max(12, Math.min(h - 12, cy + ry));

    radarCtx.fillStyle = '#ffc629';
    radarCtx.beginPath();
    radarCtx.arc(px, py, 5.5, 0, Math.PI * 2);
    radarCtx.fill();
  });

  // Player heading arrow in center
  radarCtx.fillStyle = '#ffffff';
  radarCtx.beginPath();
  radarCtx.moveTo(cx, cy - 10);
  radarCtx.lineTo(cx - 7, cy + 7);
  radarCtx.lineTo(cx + 7, cy + 7);
  radarCtx.closePath();
  radarCtx.fill();
}

// ---- Main Animation Loop ----
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  // Animate world elements
  anim.blades.forEach((b) => { b.rotation.z -= dt * 1.9; });
  anim.boats.forEach((b, i) => {
    b.position.y = 0.4 + Math.sin(t * 1.8 + i) * 0.18;
    b.rotation.z = Math.sin(t * 1.4 + i) * 0.05;
  });
  anim.kites.forEach((k, i) => {
    k.position.y += Math.sin(t * 2.1 + i) * 0.025;
    k.position.x += Math.cos(t * 1.4 + i) * 0.025;
    k.rotation.z = Math.PI / 4 + Math.sin(t * 2.6 + i) * 0.16;
  });
  anim.markers.forEach((m, i) => {
    m.rotation.y += dt * 1.8;
    m.position.y = 2.7 + Math.sin(t * 2.5 + i) * 0.35;
  });
  anim.clouds.forEach((c) => {
    c.position.x += dt * 1.2;
    if (c.position.x > 160) c.position.x = -160;
  });

  if (!exploring) {
    // Cinematic drone flight around the selected Kutch landmark
    const radius = 44;
    const angle = t * 0.16;
    camera.position.set(
      Math.sin(angle) * radius,
      15 + Math.sin(t * 0.45) * 2.2,
      Math.cos(angle) * radius - 6
    );
    camera.lookAt(0, 4, -12);
    if (vehicleObj) vehicleObj.group.visible = false;
  } else {
    if (vehicleObj) vehicleObj.group.visible = true;

    let throttle = 0;
    let steer = 0;
    if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
    if (keys['KeyS'] || keys['ArrowDown']) throttle -= 0.7;
    if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
    if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;

    if (Math.abs(joy.y) > 0.08) throttle += -joy.y;
    if (Math.abs(joy.x) > 0.08) steer += -joy.x;

    throttle = Math.max(-0.7, Math.min(1, throttle));
    steer = Math.max(-1, Math.min(1, steer));

    const veh = VEHICLES[pick.how];
    const targetSpeed = throttle * veh.maxSpeed;
    player.speed += (targetSpeed - player.speed) * Math.min(1, dt * 6);

    if (Math.abs(steer) > 0.04) {
      player.yaw += steer * dt * 2.1;
    }

    player.x -= Math.sin(player.yaw) * player.speed * dt;
    player.z -= Math.cos(player.yaw) * player.speed * dt;
    player.x = Math.max(-140, Math.min(140, player.x));
    player.z = Math.max(-140, Math.min(140, player.z));

    // Update 3D Vehicle transform & spinning wheels
    if (vehicleObj) {
      vehicleObj.group.position.set(player.x, 0, player.z);
      vehicleObj.group.rotation.y = player.yaw;
      vehicleObj.group.rotation.z = steer * 0.07;
      vehicleObj.wheels.forEach((w) => {
        w.rotation.x -= player.speed * dt * 0.9;
      });
    }

    // Smooth third-person follow camera
    const totalYaw = player.yaw + player.camYawOffset;
    const dist = pick.how === 'foot' ? 7.5 : 10.5;
    const camX = player.x + Math.sin(totalYaw) * dist;
    const camZ = player.z + Math.cos(totalYaw) * dist;
    const camY = 3.2 + Math.sin(player.camPitch) * dist * 0.65;

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 8));
    camera.lookAt(player.x, 1.8, player.z);

    if (hudSpeedEl) {
      const kmh = Math.round((Math.abs(player.speed) / veh.maxSpeed) * veh.maxKmh);
      hudSpeedEl.textContent = `${kmh} km/h`;
    }

    // Check proximity to hotspots
    let nearest = null;
    let bestD = 12;
    for (const h of currentPlace.hotspots) {
      const d = Math.hypot(player.x - h.x, player.z - h.z);
      if (d < bestD) {
        bestD = d;
        nearest = h;
      }
    }
    if (nearest?.id !== nearbyHotspot?.id) {
      nearbyHotspot = nearest;
      if (yellowBtn) {
        if (nearest) {
          yellowBtn.hidden = false;
          yellowBtn.innerHTML = `<span>${nearest.emoji}</span><span>${nearest.action}</span>`;
        } else {
          yellowBtn.hidden = true;
        }
      }
    }

    drawRadar();
  }

  renderer.render(scene, camera);
}

// Boot
syncStartUI();
loadPlace('bhuj');
loop();
